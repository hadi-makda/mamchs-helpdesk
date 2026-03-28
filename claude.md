# Society Helpdesk — Project Context for Claude Code

## What this project is
A complaint registration and management system for a residential housing society in Karachi, Pakistan knows as MAMCHS.
Residents submit complaints via a web app. Staff manage and resolve them. Management tracks performance.

## Tech stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions)
- **Deployment**: Vercel
- **Notifications**: Resend (email) + Twilio (SMS/WhatsApp - Phase 2)
- **Charts**: Recharts

## Before writing any code
1. Explain your approach in plain English first
2. List every file you plan to create or modify
3. Flag any security implications before proceeding
4. Ask if anything is unclear rather than assuming

## Project structure rules
- All pages go in `app/` using the Next.js App Router convention
- All Supabase queries go in `lib/supabase/` — never inline DB calls in components
- All TypeScript types go in `types/` — define types before writing logic
- Reusable UI components go in `components/ui/`
- Feature-specific components go in `components/[feature]/`
- Environment variables go in `.env.local` — never hardcode credentials anywhere

## Database rules (critical)
- Every Supabase table MUST have Row Level Security (RLS) enabled — no exceptions
- Residents can only read/write their own complaints
- Staff can read complaints assigned to them + all unassigned complaints
- Staff can update status/notes but cannot delete complaints
- Only admin role can see the reporter's identity on anonymous complaints
- Only admin role can delete or permanently close complaints
- Always add `created_at` and `updated_at` timestamps to every table
- Use UUIDs as primary keys, not integers

## Security rules
- Never expose the Supabase service role key to the frontend — service role is server-side only
- Complaint photos go to a PRIVATE Supabase storage bucket, accessed via signed URLs only
- All admin routes must check for admin role server-side, not just client-side
- Sanitize all user inputs before storing
- Audit log every status change: who changed it, from what, to what, when

## Complaint categories (fixed list — do not invent new ones)
Garbage & Sanitation, Road & Footpath Damage, Street Lighting, Water Supply,
Sewage & Drain Blockage, Security Concern, Street Vendor Encroachment,
Stray Animals, Park & Green Area, Unauthorized Construction,
Noise Complaint, Parking Violation, Power Outage, Society Office Complaint, Other

## Priority levels and SLA hours
| Priority  | Acknowledge | Resolve     | Example categories                  |
|-----------|-------------|-------------|-------------------------------------|
| Critical  | 2 hours     | 24 hours    | Sewage overflow, major road damage  |
| High      | 4 hours     | 48 hours    | Security concern, street lighting   |
| Medium    | 8 hours     | 72 hours    | Garbage, water supply               |
| Normal    | 24 hours    | 5 work days | Vendor encroachment, parking        |
| Low       | 48 hours    | 10 work days| Park maintenance, noise             |

SLA breach = auto-escalate to admin. Unresolved past deadline = WhatsApp alert to chairman.

## Ticket ID format
Auto-generate as `MAMCHS-YYYY-NNNNN` (e.g. MAMCHS-2026-00042). Sequential per year, zero-padded to 5 digits. Never expose internal UUIDs to residents.

## User roles
- `resident` — can submit complaints, track own complaints, reopen if unsatisfied
- `staff` — can view assigned + unassigned complaints, update status, add notes
- `admin` — full access, can see reporter identity, reassign, view analytics, generate reports
- `chairman` — same as admin, receives all SLA breach alerts

## UI/UX rules
- Mobile-first — most residents will use this on a phone
- All form labels in English with Urdu translation below (e.g. "Description / تفصیل")
- Keep forms short — if a step has more than 5 fields, break it into two steps
- Always show the ticket ID prominently after submission — resident needs to write it down
- Status colors: New=gray, Acknowledged=blue, In Progress=amber, Resolved=green, Closed=teal, Breached=red
- Loading states on every button that triggers an async action
- Error messages must be human-readable, not technical

## What NOT to do
- Do not use `any` type in TypeScript — always define proper types
- Do not put business logic in React components — keep components presentational
- Do not use `useEffect` for data fetching — use Supabase's server-side helpers or React Query
- Do not implement soft-delete using a boolean flag — use Supabase's built-in archive pattern
- Do not skip error handling — every async function needs a try/catch
- Do not generate placeholder or lorem ipsum content — use realistic Pakistani society context

## Coding style
- Prefer `async/await` over `.then()` chains
- Use named exports, not default exports, for components
- Keep files under 200 lines — split if longer
- Comment any non-obvious logic in plain English