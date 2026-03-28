-- =============================================================================
-- Migration: 20260327000000_initial_schema.sql
-- Society Helpdesk (MAMCHS) — Initial schema
-- =============================================================================
-- Run via: supabase db push  OR  paste into Supabase SQL editor
-- =============================================================================


-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- enables complaint full-text search


-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM ('resident', 'staff', 'admin', 'chairman');

CREATE TYPE complaint_status AS ENUM (
  'new',
  'acknowledged',
  'in_progress',
  'resolved',
  'closed',
  'breached'
);

CREATE TYPE complaint_priority AS ENUM (
  'critical',
  'high',
  'medium',
  'normal',
  'low'
);

CREATE TYPE complaint_category AS ENUM (
  'Garbage & Sanitation',
  'Road & Footpath Damage',
  'Street Lighting',
  'Water Supply',
  'Sewage & Drain Blockage',
  'Security Concern',
  'Street Vendor Encroachment',
  'Stray Animals',
  'Park & Green Area',
  'Unauthorized Construction',
  'Noise Complaint',
  'Parking Violation',
  'Power Outage',
  'Society Office Complaint',
  'Other'
);


-- ============================================================
-- SHARED HELPER: set updated_at on every UPDATE
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;


-- ============================================================
-- TABLE: ticket_sequences
-- Tracks the last issued sequence number per calendar year so
-- we can generate MAMCHS-YYYY-NNNNN ticket IDs atomically.
-- No public access — only accessible via generate_ticket_id().
-- ============================================================
CREATE TABLE ticket_sequences (
  year     INTEGER PRIMARY KEY,
  last_val INTEGER NOT NULL DEFAULT 0
);

CREATE OR REPLACE FUNCTION generate_ticket_id()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
  v_next INTEGER;
BEGIN
  -- Upsert: first complaint of the year seeds the row, then increments
  INSERT INTO ticket_sequences (year, last_val)
  VALUES (v_year, 1)
  ON CONFLICT (year) DO UPDATE
    SET last_val = ticket_sequences.last_val + 1
  RETURNING last_val INTO v_next;

  -- Format: MAMCHS-2026-00001
  RETURN 'MAMCHS-' || v_year || '-' || LPAD(v_next::TEXT, 5, '0');
END;
$$;


-- ============================================================
-- TABLE: profiles
-- One row per auth.users entry.
-- Covers all roles: resident, staff, admin, chairman.
-- Note: NOT a separate "residents" and "staff" table — all users
-- share this table; the role column distinguishes them.
-- ============================================================
CREATE TABLE profiles (
  id           UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role         user_role   NOT NULL DEFAULT 'resident',
  full_name    TEXT        NOT NULL,
  phone        TEXT,
  block        TEXT,           -- society block, e.g. 'A', 'B', 'C-1'
  house_number TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-create a profile row when a new user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE((NEW.raw_user_meta_data ->> 'role')::user_role, 'resident')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Prevent any user from escalating their own role via a direct UPDATE.
-- Role changes must go through an admin using a server-side action.
CREATE OR REPLACE FUNCTION prevent_role_self_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role != OLD.role
     AND (SELECT role FROM profiles WHERE id = auth.uid()) NOT IN ('admin', 'chairman')
  THEN
    RAISE EXCEPTION 'Only admin or chairman can change a user role';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_guard_role
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  WHEN (OLD.role IS DISTINCT FROM NEW.role)
  EXECUTE FUNCTION prevent_role_self_escalation();


-- ============================================================
-- TABLE: sla_config
-- Configurable SLA thresholds per priority level.
-- Seeded with values from CLAUDE.md; admins can adjust via UI.
-- ============================================================
CREATE TABLE sla_config (
  priority          complaint_priority PRIMARY KEY,
  acknowledge_hours INTEGER            NOT NULL,
  resolve_hours     INTEGER            NOT NULL,
  updated_at        TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

CREATE TRIGGER sla_config_updated_at
  BEFORE UPDATE ON sla_config
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Default values — mirror the SLA table in CLAUDE.md
INSERT INTO sla_config (priority, acknowledge_hours, resolve_hours) VALUES
  ('critical',  2,   24),   -- 2h ack,  24h resolve
  ('high',      4,   48),   -- 4h ack,  48h resolve
  ('medium',    8,   72),   -- 8h ack,  72h resolve
  ('normal',   24,  120),   -- 24h ack,  5 work days
  ('low',      48,  240);   -- 48h ack, 10 work days


-- ============================================================
-- TABLE: complaints
-- ============================================================
CREATE TABLE complaints (
  id           UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id    TEXT               UNIQUE NOT NULL DEFAULT generate_ticket_id(),
  reporter_id  UUID               NOT NULL REFERENCES profiles(id),
  assigned_to  UUID               REFERENCES profiles(id),
  category     complaint_category NOT NULL,
  priority     complaint_priority NOT NULL DEFAULT 'normal',
  status       complaint_status   NOT NULL DEFAULT 'new',
  title        TEXT               NOT NULL CHECK (char_length(title) BETWEEN 5 AND 200),
  description  TEXT               NOT NULL CHECK (char_length(description) >= 10),
  location     TEXT,               -- free-text: block / street / landmark
  is_anonymous BOOLEAN            NOT NULL DEFAULT FALSE,

  -- SLA deadlines — computed by trigger on INSERT from sla_config
  sla_acknowledge_due_at TIMESTAMPTZ,
  sla_resolve_due_at     TIMESTAMPTZ,

  -- Milestone timestamps — set by trigger when status changes
  acknowledged_at TIMESTAMPTZ,
  resolved_at     TIMESTAMPTZ,
  closed_at       TIMESTAMPTZ,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_reporter    ON complaints(reporter_id);
CREATE INDEX idx_complaints_assigned    ON complaints(assigned_to);
CREATE INDEX idx_complaints_status      ON complaints(status);
CREATE INDEX idx_complaints_priority    ON complaints(priority);
CREATE INDEX idx_complaints_category    ON complaints(category);
CREATE INDEX idx_complaints_created_at  ON complaints(created_at DESC);
-- Full-text search across title and description
CREATE INDEX idx_complaints_fts ON complaints
  USING GIN (to_tsvector('english', title || ' ' || description));

CREATE TRIGGER complaints_updated_at
  BEFORE UPDATE ON complaints
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Compute SLA deadlines from sla_config when a complaint is first inserted
CREATE OR REPLACE FUNCTION set_complaint_sla()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_ack_hours INTEGER;
  v_res_hours INTEGER;
BEGIN
  SELECT acknowledge_hours, resolve_hours
    INTO v_ack_hours, v_res_hours
    FROM sla_config
   WHERE priority = NEW.priority;

  NEW.sla_acknowledge_due_at := NOW() + (v_ack_hours || ' hours')::INTERVAL;
  NEW.sla_resolve_due_at     := NOW() + (v_res_hours || ' hours')::INTERVAL;
  RETURN NEW;
END;
$$;

CREATE TRIGGER complaints_set_sla
  BEFORE INSERT ON complaints
  FOR EACH ROW EXECUTE FUNCTION set_complaint_sla();

-- Record milestone timestamps when the status transitions
CREATE OR REPLACE FUNCTION set_complaint_milestones()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'acknowledged' AND OLD.acknowledged_at IS NULL THEN
    NEW.acknowledged_at := NOW();
  END IF;
  IF NEW.status = 'resolved' AND OLD.resolved_at IS NULL THEN
    NEW.resolved_at := NOW();
  END IF;
  IF NEW.status = 'closed' AND OLD.closed_at IS NULL THEN
    NEW.closed_at := NOW();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER complaints_milestones
  BEFORE UPDATE ON complaints
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION set_complaint_milestones();


-- ============================================================
-- TABLE: complaint_updates
-- Immutable audit log of every status change and staff note.
-- Rows are never updated or deleted — INSERT only.
-- ============================================================
CREATE TABLE complaint_updates (
  id           UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID             NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  updated_by   UUID             NOT NULL REFERENCES profiles(id),
  status_from  complaint_status,             -- NULL for notes with no status change
  status_to    complaint_status NOT NULL,
  note         TEXT,                          -- optional free-text note from staff
  created_at   TIMESTAMPTZ      NOT NULL DEFAULT NOW()
  -- No updated_at: this table is append-only
);

CREATE INDEX idx_complaint_updates_complaint ON complaint_updates(complaint_id);
CREATE INDEX idx_complaint_updates_created   ON complaint_updates(created_at DESC);

-- Auto-insert an audit row when a complaint's status changes.
-- auth.uid() works here because Supabase passes the JWT session
-- through to SECURITY DEFINER functions via the connection context.
CREATE OR REPLACE FUNCTION log_complaint_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to)
  VALUES (NEW.id, auth.uid(), OLD.status, NEW.status);
  RETURN NEW;
END;
$$;

CREATE TRIGGER complaints_log_status
  AFTER UPDATE ON complaints
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION log_complaint_status_change();


-- ============================================================
-- TABLE: complaint_photos
-- Metadata only. Actual files stored in a PRIVATE Supabase
-- Storage bucket named 'complaint-photos'. Access via
-- signed URLs generated server-side — never public URLs.
-- ============================================================
CREATE TABLE complaint_photos (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID        NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  storage_path TEXT        NOT NULL, -- path inside 'complaint-photos' bucket
  uploaded_by  UUID        NOT NULL REFERENCES profiles(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaint_photos_complaint ON complaint_photos(complaint_id);


-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
-- Helper: returns the role of the currently authenticated user.
-- STABLE + SECURITY DEFINER so it can be called cheaply inside policies.
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;


-- ---- ticket_sequences (no public access) -------------------
ALTER TABLE ticket_sequences ENABLE ROW LEVEL SECURITY;
-- Intentionally no policies: only reachable via generate_ticket_id() SECURITY DEFINER


-- ---- profiles ----------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Every user can read their own profile
CREATE POLICY "profiles: own read"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Admin and chairman can read all profiles (for assignment, directory, etc.)
CREATE POLICY "profiles: admin read all"
  ON profiles FOR SELECT
  USING (current_user_role() IN ('admin', 'chairman'));

-- Staff can read all profiles EXCEPT the reporters of anonymous complaints.
-- This stops staff from looking up who filed an anonymous complaint.
-- NOTE: application query helpers (lib/supabase/) must also avoid
-- joining reporter info when is_anonymous = true.
CREATE POLICY "profiles: staff read (exclude anonymous reporters)"
  ON profiles FOR SELECT
  USING (
    current_user_role() = 'staff'
    AND id NOT IN (
      SELECT reporter_id FROM complaints WHERE is_anonymous = TRUE
    )
  );

-- Users can update their own profile (role changes blocked by trigger)
CREATE POLICY "profiles: own update"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admin and chairman can update any profile (e.g. assigning staff role)
CREATE POLICY "profiles: admin update all"
  ON profiles FOR UPDATE
  USING (current_user_role() IN ('admin', 'chairman'));


-- ---- sla_config --------------------------------------------
ALTER TABLE sla_config ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can read SLA thresholds (shown in UI)
CREATE POLICY "sla_config: authenticated read"
  ON sla_config FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only admin and chairman can modify SLA values
CREATE POLICY "sla_config: admin write"
  ON sla_config FOR ALL
  USING (current_user_role() IN ('admin', 'chairman'))
  WITH CHECK (current_user_role() IN ('admin', 'chairman'));


-- ---- complaints --------------------------------------------
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- Residents: read own complaints only
CREATE POLICY "complaints: resident read own"
  ON complaints FOR SELECT
  USING (
    current_user_role() = 'resident'
    AND reporter_id = auth.uid()
  );

-- Residents: submit new complaints (reporter_id must be self)
CREATE POLICY "complaints: resident insert"
  ON complaints FOR INSERT
  WITH CHECK (
    current_user_role() = 'resident'
    AND reporter_id = auth.uid()
  );

-- Staff: read all complaints (assigned + unassigned + all)
CREATE POLICY "complaints: staff read all"
  ON complaints FOR SELECT
  USING (current_user_role() = 'staff');

-- Staff: update status and notes, but NOT delete
CREATE POLICY "complaints: staff update"
  ON complaints FOR UPDATE
  USING (current_user_role() = 'staff')
  WITH CHECK (current_user_role() = 'staff');

-- Admin and chairman: full read
CREATE POLICY "complaints: admin read all"
  ON complaints FOR SELECT
  USING (current_user_role() IN ('admin', 'chairman'));

-- Admin and chairman: full update (reassign, change priority, etc.)
CREATE POLICY "complaints: admin update"
  ON complaints FOR UPDATE
  USING (current_user_role() IN ('admin', 'chairman'))
  WITH CHECK (current_user_role() IN ('admin', 'chairman'));

-- Only admin/chairman can permanently delete a complaint
CREATE POLICY "complaints: admin delete"
  ON complaints FOR DELETE
  USING (current_user_role() IN ('admin', 'chairman'));


-- ---- complaint_updates (audit log) -------------------------
ALTER TABLE complaint_updates ENABLE ROW LEVEL SECURITY;

-- Residents: read the timeline for their own complaints
CREATE POLICY "complaint_updates: resident read own"
  ON complaint_updates FOR SELECT
  USING (
    current_user_role() = 'resident'
    AND complaint_id IN (
      SELECT id FROM complaints WHERE reporter_id = auth.uid()
    )
  );

-- Staff, admin, chairman: read all audit entries
CREATE POLICY "complaint_updates: staff+ read all"
  ON complaint_updates FOR SELECT
  USING (current_user_role() IN ('staff', 'admin', 'chairman'));

-- Staff, admin, chairman: insert notes (updated_by must be self)
CREATE POLICY "complaint_updates: staff+ insert"
  ON complaint_updates FOR INSERT
  WITH CHECK (
    current_user_role() IN ('staff', 'admin', 'chairman')
    AND updated_by = auth.uid()
  );

-- No UPDATE or DELETE policies on complaint_updates — the log is immutable.


-- ---- complaint_photos --------------------------------------
ALTER TABLE complaint_photos ENABLE ROW LEVEL SECURITY;

-- Residents: read photos for their own complaints
CREATE POLICY "complaint_photos: resident read own"
  ON complaint_photos FOR SELECT
  USING (
    current_user_role() = 'resident'
    AND complaint_id IN (
      SELECT id FROM complaints WHERE reporter_id = auth.uid()
    )
  );

-- Residents: upload photos to their own complaints (uploaded_by must be self)
CREATE POLICY "complaint_photos: resident insert own"
  ON complaint_photos FOR INSERT
  WITH CHECK (
    current_user_role() = 'resident'
    AND uploaded_by = auth.uid()
    AND complaint_id IN (
      SELECT id FROM complaints WHERE reporter_id = auth.uid()
    )
  );

-- Staff, admin, chairman: read all photos (for investigation/verification)
CREATE POLICY "complaint_photos: staff+ read"
  ON complaint_photos FOR SELECT
  USING (current_user_role() IN ('staff', 'admin', 'chairman'));

-- Staff, admin, chairman: upload photos (e.g. site visit documentation)
CREATE POLICY "complaint_photos: staff+ insert"
  ON complaint_photos FOR INSERT
  WITH CHECK (
    current_user_role() IN ('staff', 'admin', 'chairman')
    AND uploaded_by = auth.uid()
  );

-- Only admin/chairman can delete photos
CREATE POLICY "complaint_photos: admin delete"
  ON complaint_photos FOR DELETE
  USING (current_user_role() IN ('admin', 'chairman'));
