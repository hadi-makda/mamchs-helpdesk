'use client'

interface ContactData {
  fullName: string
  houseNumber: string
  phone: string
}

interface ContactStepProps {
  data: ContactData
  onChange: (updates: Partial<ContactData>) => void
  onBack: () => void
  onSubmit: () => void
  isSubmitting: boolean
  error: string
}

export function ContactStep({
  data,
  onChange,
  onBack,
  onSubmit,
  isSubmitting,
  error,
}: ContactStepProps) {
  const isValid =
    data.fullName.trim().length >= 2 &&
    data.houseNumber.trim().length >= 1 &&
    data.phone.trim().length >= 10

  const inputClass =
    'mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm ' +
    'focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">
          Your Contact Info
          <span className="block text-xs font-normal text-gray-400 mt-0.5">آپ کی رابطہ معلومات</span>
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Used to send you status updates on your complaint.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Full Name <span className="text-red-500">*</span>
          <span className="block text-xs font-normal text-gray-400">پورا نام</span>
        </label>
        <input
          type="text"
          value={data.fullName}
          onChange={e => onChange({ fullName: e.target.value })}
          placeholder="e.g. Muhammad Ali Khan"
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          House Number <span className="text-red-500">*</span>
          <span className="block text-xs font-normal text-gray-400">مکان نمبر</span>
        </label>
        <input
          type="text"
          value={data.houseNumber}
          onChange={e => onChange({ houseNumber: e.target.value })}
          placeholder="e.g. A-42, Plot 7"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Phone Number <span className="text-red-500">*</span>
          <span className="block text-xs font-normal text-gray-400">فون نمبر (SMS اپڈیٹس کے لیے)</span>
        </label>
        <input
          type="tel"
          value={data.phone}
          onChange={e => onChange({ phone: e.target.value })}
          placeholder="03XX-XXXXXXX"
          autoComplete="tel"
          inputMode="tel"
          className={inputClass}
        />
        <p className="mt-1 text-xs text-gray-400">
          We will send SMS updates when your complaint status changes.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex-1 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!isValid || isSubmitting}
          className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-emerald-700 active:bg-emerald-800 transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Submitting...
            </>
          ) : (
            'Submit Complaint'
          )}
        </button>
      </div>
    </div>
  )
}
