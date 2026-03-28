// Hand-crafted types mirroring the schema in supabase/migrations/001_initial_schema.sql
// Replace this file by running:
//   npx supabase gen types typescript --project-id qjmokqvoxhxaolduumds > types/database.ts
// after pushing the migration to Supabase.

export type UserRole = 'resident' | 'staff' | 'admin' | 'chairman'

export type ComplaintStatus =
  | 'new'
  | 'acknowledged'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'breached'

export type ComplaintPriority = 'critical' | 'high' | 'medium' | 'normal' | 'low'

export type ComplaintCategory =
  | 'Garbage & Sanitation'
  | 'Road & Footpath Damage'
  | 'Street Lighting'
  | 'Water Supply'
  | 'Sewage & Drain Blockage'
  | 'Security Concern'
  | 'Street Vendor Encroachment'
  | 'Stray Animals'
  | 'Park & Green Area'
  | 'Unauthorized Construction'
  | 'Noise Complaint'
  | 'Parking Violation'
  | 'Power Outage'
  | 'Society Office Complaint'
  | 'Other'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: UserRole
          full_name: string
          phone: string | null
          block: string | null
          house_number: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role?: UserRole
          full_name: string
          phone?: string | null
          block?: string | null
          house_number?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: UserRole
          full_name?: string
          phone?: string | null
          block?: string | null
          house_number?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      complaints: {
        Row: {
          id: string
          ticket_id: string
          reporter_id: string
          assigned_to: string | null
          category: ComplaintCategory
          priority: ComplaintPriority
          status: ComplaintStatus
          title: string
          description: string
          location: string | null
          is_anonymous: boolean
          sla_acknowledge_due_at: string | null
          sla_resolve_due_at: string | null
          acknowledged_at: string | null
          resolved_at: string | null
          closed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ticket_id?: string
          reporter_id: string
          assigned_to?: string | null
          category: ComplaintCategory
          priority?: ComplaintPriority
          status?: ComplaintStatus
          title: string
          description: string
          location?: string | null
          is_anonymous?: boolean
          sla_acknowledge_due_at?: string | null
          sla_resolve_due_at?: string | null
          acknowledged_at?: string | null
          resolved_at?: string | null
          closed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          ticket_id?: string
          reporter_id?: string
          assigned_to?: string | null
          category?: ComplaintCategory
          priority?: ComplaintPriority
          status?: ComplaintStatus
          title?: string
          description?: string
          location?: string | null
          is_anonymous?: boolean
          sla_acknowledge_due_at?: string | null
          sla_resolve_due_at?: string | null
          acknowledged_at?: string | null
          resolved_at?: string | null
          closed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      complaint_updates: {
        Row: {
          id: string
          complaint_id: string
          updated_by: string
          status_from: ComplaintStatus | null
          status_to: ComplaintStatus
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          complaint_id: string
          updated_by: string
          status_from?: ComplaintStatus | null
          status_to: ComplaintStatus
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          complaint_id?: string
          updated_by?: string
          status_from?: ComplaintStatus | null
          status_to?: ComplaintStatus
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      complaint_photos: {
        Row: {
          id: string
          complaint_id: string
          storage_path: string
          uploaded_by: string
          created_at: string
        }
        Insert: {
          id?: string
          complaint_id: string
          storage_path: string
          uploaded_by: string
          created_at?: string
        }
        Update: {
          id?: string
          complaint_id?: string
          storage_path?: string
          uploaded_by?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      complaint_status: ComplaintStatus
      complaint_priority: ComplaintPriority
      complaint_category: ComplaintCategory
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
