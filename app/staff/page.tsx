import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getStaffComplaints, getStaffSummary } from '@/lib/supabase/complaints'
import { SummaryRow } from '@/components/staff/SummaryRow'
import { ComplaintsList } from '@/components/staff/ComplaintsList'

export const metadata = { title: 'Staff Dashboard — MAMCHS Helpdesk' }

const STAFF_ROLES = ['staff', 'admin', 'chairman'] as const

export default async function StaffDashboardPage() {
  // ── Auth + role check (server-side — middleware alone is not enough) ────────
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/staff/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (!profile || !STAFF_ROLES.includes(profile.role as typeof STAFF_ROLES[number])) {
    redirect('/staff/login')
  }

  // ── Data fetching ──────────────────────────────────────────────────────────
  const [complaints, summary] = await Promise.all([
    getStaffComplaints(),
    getStaffSummary(),
  ])

  // Sort: overdue complaints first, then ascending by SLA resolve deadline
  const now = Date.now()
  const sorted = [...complaints].sort((a, b) => {
    const aMs = a.sla_resolve_due_at ? new Date(a.sla_resolve_due_at).getTime() : Infinity
    const bMs = b.sla_resolve_due_at ? new Date(b.sla_resolve_due_at).getTime() : Infinity
    const aOverdue = aMs < now ? 0 : 1
    const bOverdue = bMs < now ? 0 : 1
    if (aOverdue !== bOverdue) return aOverdue - bOverdue
    return aMs - bMs
  })

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-gray-900">Staff Dashboard</h1>
            <p className="text-[11px] text-gray-400">MAMCHS Helpdesk</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">{profile.full_name || user.email}</p>
            <p className="text-[11px] text-gray-400 capitalize">{profile.role}</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <SummaryRow summary={summary} />

        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Open Complaints
          </h2>
          <ComplaintsList complaints={sorted} />
        </div>
      </main>
    </div>
  )
}
