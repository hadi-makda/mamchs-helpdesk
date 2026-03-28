import type { ComplaintStatus } from '@/types'
import type { TrackedComplaint } from '@/lib/supabase/tracking'
import { StatusTimeline } from '@/components/track/StatusTimeline'

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_STYLE: Record<ComplaintStatus, { badge: string; label: string }> = {
  new:          { badge: 'bg-gray-100  text-gray-700  border-gray-200',   label: 'New' },
  acknowledged: { badge: 'bg-blue-100  text-blue-700  border-blue-200',   label: 'Acknowledged' },
  in_progress:  { badge: 'bg-amber-100 text-amber-700 border-amber-200',  label: 'In Progress' },
  resolved:     { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'Resolved' },
  closed:       { badge: 'bg-teal-100  text-teal-700  border-teal-200',   label: 'Closed' },
  breached:     { badge: 'bg-red-100   text-red-700   border-red-200',    label: 'SLA Breached' },
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(dateStr))
}

// ── Component ────────────────────────────────────────────────────────────────

interface ComplaintDetailsProps {
  complaint: TrackedComplaint
}

export function ComplaintDetails({ complaint }: ComplaintDetailsProps) {
  const statusInfo = STATUS_STYLE[complaint.status] ?? STATUS_STYLE.new
  // Title format is "Category — Subcategory"; extract subcategory if present
  const subcategory = complaint.title.includes(' — ')
    ? complaint.title.split(' — ')[1]
    : null

  return (
    <div className="space-y-5">
      {/* Ticket header */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Ticket ID</p>
            <p className="mt-0.5 text-2xl font-mono font-black text-gray-900">
              {complaint.ticket_id}
            </p>
          </div>
          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${statusInfo.badge}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-gray-400 font-medium">Category</p>
            <p className="mt-0.5 text-gray-800 font-medium">{complaint.category}</p>
          </div>

          {subcategory && (
            <div>
              <p className="text-xs text-gray-400 font-medium">Type</p>
              <p className="mt-0.5 text-gray-800">{subcategory}</p>
            </div>
          )}

          {complaint.location && (
            <div>
              <p className="text-xs text-gray-400 font-medium">Location</p>
              <p className="mt-0.5 text-gray-800">{complaint.location}</p>
            </div>
          )}

          <div>
            <p className="text-xs text-gray-400 font-medium">Submitted On</p>
            <p className="mt-0.5 text-gray-800">{formatDate(complaint.created_at)}</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-5">
          Status Timeline
          <span className="block text-xs font-normal text-gray-400 mt-0.5">
            شکایت کی موجودہ صورتحال
          </span>
        </h2>
        <StatusTimeline
          submittedAt={complaint.created_at}
          updates={complaint.updates}
        />
      </div>
    </div>
  )
}
