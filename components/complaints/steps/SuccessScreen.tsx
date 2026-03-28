'use client'

import Link from 'next/link'
import { useState } from 'react'

interface SuccessScreenProps {
  ticketId: string
}

export function SuccessScreen({ ticketId }: SuccessScreenProps) {
  const [copied, setCopied] = useState(false)

  const copyTicketId = async () => {
    try {
      await navigator.clipboard.writeText(ticketId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // clipboard not available — silently skip
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm text-center">

        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900">Complaint Submitted!</h1>
        <p className="text-sm text-gray-500 mt-1">شکایت کامیابی سے درج ہو گئی</p>

        {/* Ticket ID — prominent card */}
        <div className="mt-6 bg-white rounded-2xl border-2 border-emerald-500 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Your Ticket ID
          </p>
          <p className="text-xs text-gray-400 mb-3">آپ کا ٹکٹ نمبر</p>
          <p className="text-4xl font-mono font-black text-emerald-600 tracking-widest leading-none">
            {ticketId}
          </p>
          <p className="mt-4 text-xs text-gray-500">
            Write this down. You will need it to track your complaint status.
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            یہ نمبر لکھ لیں — شکایت ٹریک کرنے کے لیے درکار ہوگا۔
          </p>
        </div>

        {/* Reminder banner */}
        <div className="mt-3 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-left">
          <span className="text-lg mt-0.5">📋</span>
          <div>
            <p className="text-xs font-semibold text-amber-800">Note your ticket ID</p>
            <p className="text-xs text-amber-700 mt-0.5">اپنا ٹکٹ نمبر محفوظ کریں</p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={copyTicketId}
            className="w-full py-3 border border-emerald-500 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-50 active:bg-emerald-100 transition-colors"
          >
            {copied ? '✓ Copied!' : '📋 Copy Ticket ID'}
          </button>

          <Link
            href="/complaints/new"
            className="block w-full py-3 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 active:bg-emerald-800 transition-colors text-center"
          >
            Submit Another Complaint
          </Link>
        </div>
      </div>
    </div>
  )
}
