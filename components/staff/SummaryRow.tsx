import type { StaffSummary } from '@/lib/supabase/complaints'

interface SummaryRowProps {
  summary: StaffSummary
}

interface StatTileProps {
  label: string
  value: number
  accent: 'gray' | 'red' | 'emerald'
}

function StatTile({ label, value, accent }: StatTileProps) {
  const colors = {
    gray:    'bg-white border-gray-200 text-gray-900',
    red:     'bg-red-50 border-red-200 text-red-700',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  }

  return (
    <div className={`flex-1 rounded-xl border px-4 py-4 text-center ${colors[accent]}`}>
      <p className={`text-3xl font-bold ${accent === 'gray' ? 'text-gray-900' : ''}`}>
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-gray-500">{label}</p>
    </div>
  )
}

export function SummaryRow({ summary }: SummaryRowProps) {
  return (
    <div className="flex gap-3">
      <StatTile
        label="Open Complaints"
        value={summary.open}
        accent="gray"
      />
      <StatTile
        label="Overdue"
        value={summary.overdue}
        accent={summary.overdue > 0 ? 'red' : 'gray'}
      />
      <StatTile
        label="Resolved Today"
        value={summary.resolvedToday}
        accent={summary.resolvedToday > 0 ? 'emerald' : 'gray'}
      />
    </div>
  )
}
