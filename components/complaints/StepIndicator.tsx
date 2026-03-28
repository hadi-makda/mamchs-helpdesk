const STEPS = [
  { number: 1, label: 'Category',    urdu: 'قسم' },
  { number: 2, label: 'Details',     urdu: 'تفصیل' },
  { number: 3, label: 'Contact',     urdu: 'رابطہ' },
] as const

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-start justify-between">
      {STEPS.map((step, index) => {
        const isComplete = currentStep > step.number
        const isActive   = currentStep === step.number

        return (
          <div key={step.number} className="flex items-start flex-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                  ${isComplete ? 'bg-emerald-100 text-emerald-700' : ''}
                  ${isActive   ? 'bg-emerald-600 text-white shadow-md' : ''}
                  ${!isComplete && !isActive ? 'bg-gray-100 text-gray-400' : ''}
                `}
              >
                {isComplete ? '✓' : step.number}
              </div>
              <p className={`mt-1.5 text-xs font-medium ${isActive || isComplete ? 'text-emerald-700' : 'text-gray-400'}`}>
                {step.label}
              </p>
              <p className="text-[10px] text-gray-400">{step.urdu}</p>
            </div>

            {index < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mt-4 mx-2 transition-colors
                  ${isComplete ? 'bg-emerald-400' : 'bg-gray-200'}
                `}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
