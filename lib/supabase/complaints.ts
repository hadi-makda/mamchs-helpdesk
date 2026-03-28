import { createClient } from '@/lib/supabase/server'
import type { ComplaintCategory, ComplaintPriority, ComplaintStatus } from '@/types'

// Shape of a complaint as returned by getStaffComplaints — includes joined reporter profile
export interface StaffComplaint {
  id: string
  ticket_id: string
  category: ComplaintCategory
  title: string
  location: string | null
  status: ComplaintStatus
  priority: ComplaintPriority
  is_anonymous: boolean
  sla_acknowledge_due_at: string | null
  sla_resolve_due_at: string | null
  created_at: string
  reporter: {
    phone: string | null
    full_name: string
    house_number: string | null
    block: string | null
  } | null
}

export interface StaffSummary {
  open: number
  overdue: number
  resolvedToday: number
}

// Fetch open complaints visible to staff, with reporter contact info.
// Anonymous complaints return reporter: null (blocked by RLS).
export async function getStaffComplaints(): Promise<StaffComplaint[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('complaints')
    .select(`
      id, ticket_id, category, title, location,
      status, priority, is_anonymous,
      sla_acknowledge_due_at, sla_resolve_due_at, created_at,
      reporter:profiles!reporter_id ( phone, full_name, house_number, block )
    `)
    .in('status', ['new', 'acknowledged', 'in_progress'])

  if (error) {
    console.error('[getStaffComplaints]', error)
    return []
  }

  // Cast because Supabase type inference can't resolve the joined shape from hand-crafted types
  return (data ?? []) as unknown as StaffComplaint[]
}

export async function getStaffSummary(): Promise<StaffSummary> {
  const supabase = await createClient()

  const now = new Date().toISOString()
  const todayMidnight = new Date()
  todayMidnight.setHours(0, 0, 0, 0)

  const [openRes, overdueRes, resolvedTodayRes] = await Promise.all([
    supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', ['new', 'acknowledged', 'in_progress']),

    supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true })
      .in('status', ['new', 'acknowledged', 'in_progress'])
      .lt('sla_resolve_due_at', now),

    supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'resolved')
      .gte('resolved_at', todayMidnight.toISOString()),
  ])

  return {
    open:          openRes.count          ?? 0,
    overdue:       overdueRes.count       ?? 0,
    resolvedToday: resolvedTodayRes.count ?? 0,
  }
}
