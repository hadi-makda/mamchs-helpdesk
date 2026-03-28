'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface TrackingFormProps {
  initialId?: string
}

const TICKET_RE = /^MAMCHS-\d{4}-\d{5}$/i

export function TrackingForm({ initialId }: TrackingFormProps) {
  const [value, setValue] = useState(initialId ?? '')
  const [validationError, setValidationError] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalised = value.trim().toUpperCase()

    if (!normalised) {
      setValidationError('Please enter a ticket ID.')
      return
    }
    if (!TICKET_RE.test(normalised)) {
      setValidationError('Ticket IDs look like MAMCHS-2026-00001. Please check and try again.')
      return
    }

    setValidationError('')
    router.push(`/track?id=${encodeURIComponent(normalised)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Ticket ID / ٹکٹ نمبر
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="text"
            value={value}
            onChange={e => { setValue(e.target.value); setValidationError('') }}
            placeholder="MAMCHS-2026-00001"
            spellCheck={false}
            autoCapitalize="characters"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-mono
              focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg
              hover:bg-emerald-700 active:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            Track →
          </button>
        </div>
        {validationError && (
          <p className="mt-1.5 text-xs text-red-600">{validationError}</p>
        )}
      </div>
    </form>
  )
}
