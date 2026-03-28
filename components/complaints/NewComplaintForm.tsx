'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { submitComplaint } from '@/app/complaints/new/actions'
import { StepIndicator } from '@/components/complaints/StepIndicator'
import { CategoryStep } from '@/components/complaints/steps/CategoryStep'
import { DetailsStep } from '@/components/complaints/steps/DetailsStep'
import { ContactStep } from '@/components/complaints/steps/ContactStep'
import { SuccessScreen } from '@/components/complaints/steps/SuccessScreen'
import type { ComplaintCategory } from '@/types'

type Step = 1 | 2 | 3 | 'success'

interface FormState {
  category: ComplaintCategory | null
  subcategory: string
  block: string
  streetHouseNumber: string
  description: string
  photos: File[]
  fullName: string
  houseNumber: string
  phone: string
}

const INITIAL_STATE: FormState = {
  category: null,
  subcategory: '',
  block: '',
  streetHouseNumber: '',
  description: '',
  photos: [],
  fullName: '',
  houseNumber: '',
  phone: '',
}

export function NewComplaintForm() {
  const [step, setStep] = useState<Step>(1)
  const [form, setForm] = useState<FormState>(INITIAL_STATE)
  const [ticketId, setTicketId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const update = (updates: Partial<FormState>) =>
    setForm(prev => ({ ...prev, ...updates }))

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const supabase = createClient()

      // Anonymous sign-in if no session — creates a real user record for the reporter FK
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        const { error: signInError } = await supabase.auth.signInAnonymously()
        if (signInError) {
          setSubmitError('Could not connect. Please check your internet and try again.')
          return
        }
      }

      const fd = new FormData()
      fd.append('category', form.category!)
      fd.append('subcategory', form.subcategory)
      fd.append('block', form.block)
      fd.append('streetHouseNumber', form.streetHouseNumber)
      fd.append('description', form.description)
      fd.append('fullName', form.fullName)
      fd.append('houseNumber', form.houseNumber)
      fd.append('phone', form.phone)
      form.photos.forEach(photo => fd.append('photos', photo))

      const result = await submitComplaint(fd)

      if (result.success) {
        setTicketId(result.ticketId)
        setStep('success')
      } else {
        setSubmitError(result.error)
      }
    } catch {
      setSubmitError('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === 'success') {
    return <SuccessScreen ticketId={ticketId} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-6 pb-16">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🏘️</span>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">MAMCHS</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Submit a Complaint</h1>
          <p className="text-xs text-gray-500 mt-0.5">شکایت درج کریں</p>
        </div>

        <StepIndicator currentStep={step} />

        <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          {step === 1 && (
            <CategoryStep
              selected={form.category}
              onSelect={category => {
                update({ category, subcategory: '' })
                setStep(2)
              }}
            />
          )}

          {step === 2 && form.category && (
            <DetailsStep
              category={form.category}
              data={{
                subcategory: form.subcategory,
                block: form.block,
                streetHouseNumber: form.streetHouseNumber,
                description: form.description,
                photos: form.photos,
              }}
              onChange={update}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}

          {step === 3 && (
            <ContactStep
              data={{
                fullName: form.fullName,
                houseNumber: form.houseNumber,
                phone: form.phone,
              }}
              onChange={update}
              onBack={() => setStep(2)}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              error={submitError}
            />
          )}
        </div>

      </div>
    </div>
  )
}
