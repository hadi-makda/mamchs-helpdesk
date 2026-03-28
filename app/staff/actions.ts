'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ComplaintStatus } from '@/types'

type ActionResult = { success: true } | { success: false; error: string }

// Verify the caller is staff/admin/chairman — called at the top of every action
async function requireStaffRole() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || !['staff', 'admin', 'chairman'].includes(profile.role)) {
    throw new Error('Insufficient permissions')
  }

  return { supabase, userId: user.id }
}

export async function updateComplaintStatus(
  complaintId: string,
  newStatus: ComplaintStatus,
  resolutionNote?: string,
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await requireStaffRole()

    const { error } = await supabase
      .from('complaints')
      .update({ status: newStatus })
      .eq('id', complaintId)

    if (error) {
      console.error('[updateComplaintStatus]', error)
      return { success: false, error: 'Failed to update status. Please try again.' }
    }

    // The DB trigger auto-logs the status change. If a resolution note was provided,
    // add a second audit entry so the note is permanently on record.
    if (resolutionNote?.trim()) {
      await supabase.from('complaint_updates').insert({
        complaint_id: complaintId,
        updated_by:   userId,
        status_from:  newStatus,
        status_to:    newStatus,
        note:         resolutionNote.trim(),
      })
    }

    revalidatePath('/staff')
    return { success: true }
  } catch {
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}
