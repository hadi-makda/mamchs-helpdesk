import { createServiceClient } from '@/lib/supabase/service'
import type { ComplaintCategory, ComplaintStatus } from '@/types'

export interface TrackedComplaint {
  ticket_id: string
  category: ComplaintCategory
  title: string
  location: string | null
  status: ComplaintStatus
  created_at: string
  sla_resolve_due_at: string | null
  updates: TrackedUpdate[]
}

export interface TrackedUpdate {
  id: string
  status_from: ComplaintStatus | null
  status_to: ComplaintStatus
  note: string | null
  created_at: string
}

// Public lookup by ticket ID — uses the service client to bypass RLS.
// Safe: we explicitly select only non-sensitive columns and never join reporter profile.
export async function getComplaintByTicketId(
  ticketId: string,
): Promise<TrackedComplaint | null> {
  const supabase = createServiceClient()
  const normalised = ticketId.trim().toUpperCase()

  const { data: complaint, error } = await supabase
    .from('complaints')
    .select('id, ticket_id, category, title, location, status, created_at, sla_resolve_due_at')
    .eq('ticket_id', normalised)
    .single()

  if (error || !complaint) return null

  const { data: updates } = await supabase
    .from('complaint_updates')
    .select('id, status_from, status_to, note, created_at')
    .eq('complaint_id', complaint.id)
    .order('created_at', { ascending: true })

  return {
    ticket_id:          complaint.ticket_id,
    category:           complaint.category,
    title:              complaint.title,
    location:           complaint.location,
    status:             complaint.status,
    created_at:         complaint.created_at,
    sla_resolve_due_at: complaint.sla_resolve_due_at,
    updates:            (updates ?? []) as TrackedUpdate[],
  }
}
