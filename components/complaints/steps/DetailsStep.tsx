'use client'

import { useEffect, useState } from 'react'
import { CATEGORY_CONFIG } from '@/lib/complaints/categories'
import type { ComplaintCategory } from '@/types'

interface DetailsData {
  subcategory: string
  block: string
  streetHouseNumber: string
  description: string
  photos: File[]
}

interface DetailsStepProps {
  category: ComplaintCategory
  data: DetailsData
  onChange: (updates: Partial<DetailsData>) => void
  onNext: () => void
  onBack: () => void
}

export function DetailsStep({ category, data, onChange, onNext, onBack }: DetailsStepProps) {
  const [previews, setPreviews] = useState<string[]>([])
  const { subcategories } = CATEGORY_CONFIG[category]

  // Create object URLs for photo previews and clean them up on unmount
  useEffect(() => {
    const urls = data.photos.map(f => URL.createObjectURL(f))
    setPreviews(urls)
    return () => urls.forEach(url => URL.revokeObjectURL(url))
  }, [data.photos])

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? [])
    onChange({ photos: [...data.photos, ...incoming].slice(0, 3) })
    // Reset input so the same file can be re-selected if removed
    e.target.value = ''
  }

  const removePhoto = (index: number) =>
    onChange({ photos: data.photos.filter((_, i) => i !== index) })

  const isValid =
    data.subcategory &&
    data.block.trim() &&
    data.streetHouseNumber.trim() &&
    data.description.trim().length >= 10

  const inputClass =
    'mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm ' +
    'focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'

  return (
    <div className="space-y-5">
      <h2 className="text-base font-semibold text-gray-900">
        Complaint Details
        <span className="block text-xs font-normal text-gray-400 mt-0.5">شکایت کی تفصیل</span>
      </h2>

      {/* Subcategory */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Type of Issue <span className="text-red-500">*</span>
          <span className="block text-xs font-normal text-gray-400">مسئلے کی قسم</span>
        </label>
        <select
          value={data.subcategory}
          onChange={e => onChange({ subcategory: e.target.value })}
          className={inputClass}
        >
          <option value="">Select type...</option>
          {subcategories.map(sub => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
      </div>

      {/* Location — two columns on mobile */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Block <span className="text-red-500">*</span>
            <span className="block text-xs font-normal text-gray-400">بلاک</span>
          </label>
          <input
            type="text"
            value={data.block}
            onChange={e => onChange({ block: e.target.value })}
            placeholder="e.g. A, B-2"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Street / House No. <span className="text-red-500">*</span>
            <span className="block text-xs font-normal text-gray-400">گلی / مکان نمبر</span>
          </label>
          <input
            type="text"
            value={data.streetHouseNumber}
            onChange={e => onChange({ streetHouseNumber: e.target.value })}
            placeholder="St 5, House 12"
            className={inputClass}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Description <span className="text-red-500">*</span>
          <span className="block text-xs font-normal text-gray-400">تفصیل</span>
        </label>
        <textarea
          value={data.description}
          onChange={e => onChange({ description: e.target.value })}
          rows={4}
          maxLength={500}
          placeholder="Describe the issue clearly so it can be resolved quickly..."
          className={`${inputClass} resize-none`}
        />
        <p className="mt-1 text-xs text-gray-400">
          {data.description.length}/500 characters (minimum 10)
        </p>
      </div>

      {/* Photo upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Photos
          <span className="block text-xs font-normal text-gray-400">
            تصاویر (اختیاری، زیادہ سے زیادہ 3)
          </span>
        </label>

        {previews.length > 0 && (
          <div className="mt-2 flex gap-2 flex-wrap">
            {previews.map((url, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover border border-gray-200" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow"
                  aria-label="Remove photo"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {data.photos.length < 3 && (
          <label className="mt-2 flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
            <span className="text-2xl">📷</span>
            <span className="text-xs text-gray-500 mt-1">Tap to add photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={handlePhotoAdd}
            />
          </label>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
          className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-sm font-semibold disabled:opacity-40 hover:bg-emerald-700 active:bg-emerald-800 transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
