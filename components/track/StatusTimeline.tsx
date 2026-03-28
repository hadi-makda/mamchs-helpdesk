import type { ComplaintStatus } from '@/types'
import type { TrackedUpdate } from '@/lib/supabase/tracking'

const STATUS_LABEL: Record<ComplaintStatus, string> = {
  new:          'Complaint Received',
  acknowledged: 'Acknowledged by Staff',
  in_progress:  'Work In Progress',
  resolved:     'Resolved',
  closed:       'Closed',
  breached:     'SLA Breached — Escalated',
}

const STATUS_DOT: Record<ComplaintStatus, string> = {
  new:          'bg-gray-400',
  acknowledged: 'bg-blue-500',
  in_progress:  'bg-amber-500',
  resolved:     'bg-emerald-500',
  closed:       'bg-teal-500',
  breached:     'bg-red-500',
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateStr))
}

interface StatusTimelineProps {
  submittedAt: string
  updates: TrackedUpdate[]
}

export function StatusTimeline({ submittedAt, updates }: StatusTimelineProps) {
  // Synthetic first entry for submission
  const entries = [
    { id: '__submitted__', status_to: 'new' as ComplaintStatus, note: null, created_at: submittedAt },
    ...updates,
  ]

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {entries.map((entry, index) => {
          const isLast = index === entries.length - 1
          const dotColor = STATUS_DOT[entry.status_to] ?? 'bg-gray-400'

          return (
            <li key={entry.id}>
              <div className="relative pb-8">
                {/* Connector line */}
                {!isLast && (
                  <span
                    className="absolute left-3.5 top-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden
                  />
                )}

                <div className="relative flex items-start gap-3">
                  {/* Dot */}
                  <div className={`mt-1 h-7 w-7 rounded-full flex items-center justify-center ring-4 ring-white shrink-0 ${dotColor}`}>
                    <span className="w-2.5 h-2.5 rounded-full bg-white/70" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-sm font-semibold text-gray-900">
                      {STATUS_LABEL[entry.status_to]}
                    </p>
                    {entry.note && (
                      <p className="mt-1 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                        {entry.note}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(entry.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
