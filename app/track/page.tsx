import { getComplaintByTicketId } from '@/lib/supabase/tracking'
import { TrackingForm } from '@/components/track/TrackingForm'
import { ComplaintDetails } from '@/components/track/ComplaintDetails'

export const metadata = {
  title: 'Track Your Complaint — MAMCHS Helpdesk',
  description: 'Enter your ticket ID to check the status of your complaint.',
}

interface TrackPageProps {
  searchParams: Promise<{ id?: string }>
}

export default async function TrackPage({ searchParams }: TrackPageProps) {
  const { id } = await searchParams
  const ticketId = id?.trim().toUpperCase() ?? ''

  // Only query when a ticket ID is present in the URL
  const complaint = ticketId ? await getComplaintByTicketId(ticketId) : null
  const notFound  = ticketId && !complaint

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8 pb-16 space-y-6">

        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🏘️</span>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">MAMCHS Helpdesk</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Track Complaint</h1>
          <p className="text-xs text-gray-500 mt-0.5">اپنی شکایت کی حیثیت جانیں</p>
        </div>

        {/* Search form — pre-filled when a ticket ID is in the URL */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <TrackingForm initialId={ticketId} />
        </div>

        {/* Not found message */}
        {notFound && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-800">Ticket Not Found</p>
                <p className="mt-1 text-sm text-red-700">
                  No complaint found for <span className="font-mono font-bold">{ticketId}</span>.
                  Please check the ticket ID and try again.
                </p>
                <p className="mt-1 text-xs text-red-500">
                  ٹکٹ نمبر نہیں ملا۔ براہ کرم دوبارہ چیک کریں۔
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Complaint details + timeline */}
        {complaint && <ComplaintDetails complaint={complaint} />}

      </div>
    </div>
  )
}
