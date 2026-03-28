'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { CATEGORY_PRIORITY } from '@/lib/complaints/categories'
import type { ComplaintCategory } from '@/types'

type SubmitResult =
  | { success: true; ticketId: string }
  | { success: false; error: string }

export async function submitComplaint(formData: FormData): Promise<SubmitResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Session expired. Please refresh the page and try again.' }
    }

    // Extract and sanitise form fields
    const fullName          = (formData.get('fullName') as string).trim()
    const phone             = (formData.get('phone') as string).trim()
    const houseNumber       = (formData.get('houseNumber') as string).trim()
    const block             = (formData.get('block') as string).trim()
    const streetHouseNumber = (formData.get('streetHouseNumber') as string).trim()
    const category          = formData.get('category') as ComplaintCategory
    const subcategory       = (formData.get('subcategory') as string).trim()
    const description       = (formData.get('description') as string).trim()
    const photos            = formData.getAll('photos') as File[]

    if (!fullName || !phone || !houseNumber || !category || !description) {
      return { success: false, error: 'Please fill in all required fields.' }
    }

    // Update the resident's profile with their contact info.
    // Must use the service client here: PostgreSQL's INSERT ... ON CONFLICT DO UPDATE
    // (what Supabase upsert sends) checks RLS for *both* INSERT and UPDATE even when
    // only the UPDATE fires. Our profiles table has no INSERT policy for users — rows
    // are created exclusively via the handle_new_user SECURITY DEFINER trigger — so
    // the upsert's INSERT phase is denied. The service client bypasses RLS; we
    // explicitly filter by user.id so we can only ever update the caller's own row.
    const serviceClient = createServiceClient()
    const { error: profileError } = await serviceClient
      .from('profiles')
      .update({ full_name: fullName, phone, block, house_number: houseNumber })
      .eq('id', user.id)

    if (profileError) {
      console.error('[submitComplaint] profile update error:', profileError)
      return { success: false, error: 'Failed to save your contact information. Please try again.' }
    }

    const priority = CATEGORY_PRIORITY[category] ?? 'normal'
    const title = subcategory ? `${category} — ${subcategory}` : category
    const location = [block && `Block ${block}`, streetHouseNumber].filter(Boolean).join(', ')

    const { data: complaint, error: complaintError } = await supabase
      .from('complaints')
      .insert({ reporter_id: user.id, category, priority, title, description, location })
      .select('id, ticket_id')
      .single()

    if (complaintError || !complaint) {
      return { success: false, error: 'Failed to submit your complaint. Please try again.' }
    }

    // Upload photos via service client — private bucket requires elevated access
    const validPhotos = photos.filter(p => p.size > 0).slice(0, 3)
    if (validPhotos.length > 0) {

      await Promise.all(
        validPhotos.map(async (photo) => {
          const ext = photo.name.split('.').pop()?.toLowerCase() ?? 'jpg'
          const uniquePart = `${Date.now()}-${Math.random().toString(36).slice(2)}`
          const path = `${user.id}/${complaint.ticket_id}/${uniquePart}.${ext}`

          const { error: uploadError } = await serviceClient.storage
            .from('complaint-photos')
            .upload(path, photo, { contentType: photo.type })

          // Photo failure is non-fatal — complaint is already saved
          if (!uploadError) {
            await supabase.from('complaint_photos').insert({
              complaint_id: complaint.id,
              storage_path: path,
              uploaded_by: user.id,
            })
          }
        }),
      )
    }

    return { success: true, ticketId: complaint.ticket_id }
  } catch (err) {
    console.error('[submitComplaint]', err)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}
