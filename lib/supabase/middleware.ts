import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'

// Called by middleware.ts to refresh the user's session on every request.
// This is required so the session cookie doesn't expire while the user is active.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Refresh the session — do not remove this line
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect unauthenticated users away from protected routes.
  // Each portal has its own login page; the login routes themselves are public.
  const { pathname } = request.nextUrl

  const routeLoginMap: Array<{ prefix: string; loginPath: string; exclude?: string }> = [
    { prefix: '/staff',     loginPath: '/staff/login',  exclude: '/staff/login' },
    { prefix: '/admin',     loginPath: '/admin/login',  exclude: '/admin/login' },
    { prefix: '/dashboard', loginPath: '/login' },
  ]

  for (const { prefix, loginPath, exclude } of routeLoginMap) {
    if (pathname.startsWith(prefix) && pathname !== exclude && !user) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = loginPath
      return NextResponse.redirect(loginUrl)
    }
  }

  return supabaseResponse
}
