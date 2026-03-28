'use client'

import { CATEGORY_CONFIG, COMPLAINT_CATEGORIES } from '@/lib/complaints/categories'
import type { ComplaintCategory } from '@/types'

interface CategoryStepProps {
  selected: ComplaintCategory | null
  onSelect: (category: ComplaintCategory) => void
}

export function CategoryStep({ selected, onSelect }: CategoryStepProps) {
  return (
    <div>
      <h2 className="text-base font-semibold text-gray-900">
        Select Category
        <span className="block text-xs font-normal text-gray-400 mt-0.5">
          شکایت کی قسم منتخب کریں
        </span>
      </h2>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {COMPLAINT_CATEGORIES.map(category => {
          const { icon } = CATEGORY_CONFIG[category]
          const isSelected = selected === category

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelect(category)}
              className={`
                flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2
                text-center transition-all duration-150 active:scale-95
                ${isSelected
                  ? 'border-emerald-500 bg-emerald-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50'
                }
              `}
            >
              <span className="text-2xl leading-none">{icon}</span>
              <span
                className={`text-[10px] font-medium leading-tight
                  ${isSelected ? 'text-emerald-700' : 'text-gray-600'}
                `}
              >
                {category}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-center text-xs text-gray-400">
        Tap a category to continue &nbsp;•&nbsp; آگے بڑھنے کے لیے قسم منتخب کریں
      </p>
    </div>
  )
}
