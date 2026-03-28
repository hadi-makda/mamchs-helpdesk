'use client'

import { useState } from 'react'

interface ResolveModalProps {
  ticketId: string
  onConfirm: (note: string) => void
  onCancel: () => void
  isSubmitting: boolean
}

export function ResolveModal({ ticketId, onConfirm, onCancel, isSubmitting }: ResolveModalProps) {
  const [note, setNote] = useState('')
  const canSubmit = note.trim().length >= 5 && !isSubmitting

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center px-4 pb-4 sm:pb-0">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-10">
        <h2 className="text-base font-semibold text-gray-900">Mark as Resolved</h2>
        <p className="text-xs text-gray-500 mt-0.5">Ticket {ticketId}</p>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">
            Resolution Note <span className="text-red-500">*</span>
            <span className="block text-xs font-normal text-gray-400 mt-0.5">
              Describe what was done to resolve this complaint
            </span>
          </label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={4}
            autoFocus
            placeholder="e.g. Drain was cleared by the maintenance team. Water flow restored."
            className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
          />
          <p className="mt-1 text-xs text-gray-400">Minimum 5 characters</p>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(note)}
            disabled={!canSubmit}
            className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </>
            ) : 'Confirm Resolved'}
          </button>
        </div>
      </div>
    </div>
  )
}
