import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

// Server-side ONLY — never import this in Client Components.
// Used for operations that must bypass RLS, such as uploading to private storage buckets.
// Requires SUPABASE_SERVICE_ROLE_KEY in .env.local (never NEXT_PUBLIC_).
export function createServiceClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured. Add it to .env.local.')
  }
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )
}
