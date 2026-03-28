import type { StaffComplaint } from '@/lib/supabase/complaints'
import type { ComplaintStatus } from '@/types'

// ── SLA helpers ───────────────────────────────────────────────────────────────

type SlaLevel = 'on_track' | 'due_soon' | 'overdue'

function getSlaLevel(slaAt: string | null): SlaLevel {
  if (!slaAt) return 'on_track'
  const diffMs = new Date(slaAt).getTime() - Date.now()
  if (diffMs < 0) return 'overdue'
  if (diffMs < 4 * 60 * 60 * 1000) return 'due_soon'
  return 'on_track'
}

function formatTimeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime()
  const mins   = Math.floor(diffMs / 60_000)
  if (mins < 60)   return `${mins}m ago`
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`
  return `${Math.floor(mins / 1440)}d ago`
}

function formatSlaTime(slaAt: string | null): string {
  if (!slaAt) return '—'
  const diffMs = new Date(slaAt).getTime() - Date.now()
  if (diffMs < 0) {
    const overMins = Math.floor(-diffMs / 60_000)
    if (overMins < 60)   return `${overMins}m overdue`
    if (overMins < 1440) return `${Math.floor(overMins / 60)}h overdue`
    return `${Math.floor(overMins / 1440)}d overdue`
  }
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 60)   return `due in ${mins}m`
  if (mins < 1440) return `due in ${Math.floor(mins / 60)}h`
  return `due in ${Math.floor(mins / 1440)}d`
}

// ── Sub-components ────────────────────────────────────────────────────────────

const SLA_STYLES: Record<SlaLevel, string> = {
  on_track: 'bg-emerald-100 text-emerald-700',
  due_soon: 'bg-amber-100  text-amber-700',
  overdue:  'bg-red-100    text-red-700',
}

function SlaBadge({ slaAt }: { slaAt: string | null }) {
  const level = getSlaLevel(slaAt)
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${SLA_STYLES[level]}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {formatSlaTime(slaAt)}
    </span>
  )
}

// ── Next-action button config ─────────────────────────────────────────────────

export type ActionType = 'acknowledge' | 'in_progress' | 'resolve'

const NEXT_ACTION: Partial<Record<ComplaintStatus, { label: string; type: ActionType; style: string }>> = {
  new:          { label: 'Acknowledge',  type: 'acknowledge', style: 'bg-blue-600 hover:bg-blue-700 text-white' },
  acknowledged: { label: 'In Progress',  type: 'in_progress', style: 'bg-amber-500 hover:bg-amber-600 text-white' },
  in_progress:  { label: 'Mark Resolved', type: 'resolve',    style: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
}

// ── Card ──────────────────────────────────────────────────────────────────────

interface ComplaintCardProps {
  complaint: StaffComplaint
  onAction: (id: string, type: ActionType) => void
  isActioning: boolean
}

export function ComplaintCard({ complaint, onAction, isActioning }: ComplaintCardProps) {
  const slaLevel = getSlaLevel(complaint.sla_resolve_due_at)
  const isOverdue = slaLevel === 'overdue'
  const subcategory = complaint.title.includes(' — ') ? complaint.title.split(' — ')[1] : null
  const action = NEXT_ACTION[complaint.status]

  return (
    <div className={`bg-white rounded-xl border shadow-sm p-4 space-y-3 ${isOverdue ? 'border-red-300' : 'border-gray-200'}`}>

      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-bold text-gray-900">{complaint.ticket_id}</span>
            <SlaBadge slaAt={complaint.sla_resolve_due_at} />
          </div>
          <p className="mt-0.5 text-sm font-medium text-gray-800 truncate">{complaint.category}</p>
          {subcategory && (
            <p className="text-xs text-gray-500 truncate">{subcategory}</p>
          )}
        </div>
        <span className="shrink-0 text-[10px] text-gray-400 mt-0.5 whitespace-nowrap">
          {formatTimeAgo(complaint.created_at)}
        </span>
      </div>

      {/* Details row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
        {complaint.location && (
          <span className="flex items-center gap-1">
            <span>📍</span> {complaint.location}
          </span>
        )}
        {complaint.reporter?.phone && !complaint.is_anonymous && (
          <a
            href={`tel:${complaint.reporter.phone}`}
            className="flex items-center gap-1 text-emerald-700 hover:underline"
          >
            <span>📱</span> {complaint.reporter.phone}
          </a>
        )}
        {complaint.is_anonymous && (
          <span className="flex items-center gap-1 text-gray-400 italic">
            <span>👤</span> Anonymous
          </span>
        )}
      </div>

      {/* Action button */}
      {action && (
        <button
          type="button"
          onClick={() => onAction(complaint.id, action.type)}
          disabled={isActioning}
          className={`w-full py-2 rounded-lg text-sm font-semibold disabled:opacity-40 transition-colors ${action.style}`}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
