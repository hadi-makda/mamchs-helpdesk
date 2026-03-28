'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// redirect() throws internally — this function must NOT be wrapped in try-catch
export async function loginStaff(
  formData: FormData,
): Promise<{ error: string } | void> {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: (formData.get('email') as string).trim().toLowerCase(),
    password: formData.get('password') as string,
  })

  if (error) {
    return { error: 'Invalid email or password. Please try again.' }
  }

  // Verify the user has a staff-level role before granting access
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['staff', 'admin', 'chairman'].includes(profile.role)) {
      await supabase.auth.signOut()
      return { error: 'Your account does not have staff access.' }
    }
  }

  redirect('/staff')
}
