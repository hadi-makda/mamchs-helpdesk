'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ComplaintCard, type ActionType } from '@/components/staff/ComplaintCard'
import { ResolveModal } from '@/components/staff/ResolveModal'
import { updateComplaintStatus } from '@/app/staff/actions'
import type { StaffComplaint } from '@/lib/supabase/complaints'

interface ComplaintsListProps {
  complaints: StaffComplaint[]
}

interface PendingResolve {
  complaintId: string
  ticketId: string
}

export function ComplaintsList({ complaints }: ComplaintsListProps) {
  const router = useRouter()
  const [actioningId, setActioningId]       = useState<string | null>(null)
  const [pendingResolve, setPendingResolve] = useState<PendingResolve | null>(null)
  const [actionError, setActionError]       = useState('')

  const handleAction = (complaintId: string, type: ActionType) => {
    if (type === 'resolve') {
      // Find the ticket ID to show in the modal title
      const complaint = complaints.find(c => c.id === complaintId)
      if (complaint) {
        setPendingResolve({ complaintId, ticketId: complaint.ticket_id })
      }
      return
    }

    const statusMap: Record<ActionType, Parameters<typeof updateComplaintStatus>[1]> = {
      acknowledge: 'acknowledged',
      in_progress: 'in_progress',
      resolve:     'resolved',
    }

    void runAction(complaintId, statusMap[type])
  }

  const handleResolveConfirm = async (note: string) => {
    if (!pendingResolve) return
    await runAction(pendingResolve.complaintId, 'resolved', note)
    setPendingResolve(null)
  }

  const runAction = async (
    complaintId: string,
    status: Parameters<typeof updateComplaintStatus>[1],
    note?: string,
  ) => {
    setActioningId(complaintId)
    setActionError('')

    const result = await updateComplaintStatus(complaintId, status, note)

    setActioningId(null)
    if (!result.success) {
      setActionError(result.error)
    } else {
      router.refresh()
    }
  }

  if (complaints.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-4xl mb-3">✅</p>
        <p className="font-medium text-gray-600">All caught up!</p>
        <p className="text-sm mt-1">No open complaints at the moment.</p>
      </div>
    )
  }

  return (
    <>
      {actionError && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="space-y-3">
        {complaints.map(complaint => (
          <ComplaintCard
            key={complaint.id}
            complaint={complaint}
            onAction={handleAction}
            isActioning={actioningId === complaint.id}
          />
        ))}
      </div>

      {pendingResolve && (
        <ResolveModal
          ticketId={pendingResolve.ticketId}
          onConfirm={handleResolveConfirm}
          onCancel={() => setPendingResolve(null)}
          isSubmitting={actioningId === pendingResolve.complaintId}
        />
      )}
    </>
  )
}
