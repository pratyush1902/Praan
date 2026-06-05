import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  if (pathname.startsWith('/api/')) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
      global: {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        }
      }
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()



  // Public routes
  const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/api/auth/callback']
  if (publicRoutes.some((r) => pathname === r || pathname.startsWith('/api/auth'))) {
    return supabaseResponse
  }

  // Not authenticated → redirect to login
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Fetch role & onboarding status
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarding_completed')
    .eq('id', user.id)
    .single()

  const role = profile?.role ?? 'user'
  const onboardingCompleted = profile?.onboarding_completed ?? false

  // Onboarding route guards
  if (role === 'user' && !onboardingCompleted) {
    if (pathname !== '/onboarding') {
      const url = request.nextUrl.clone()
      url.pathname = '/onboarding'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // Prevent accessing onboarding once completed or for non-user roles
  if (pathname === '/onboarding') {
    const url = request.nextUrl.clone()
    url.pathname = `/${role}/dashboard`
    return NextResponse.redirect(url)
  }

  // Role-based routing guards
  if (pathname.startsWith('/doctor') && role !== 'doctor' && role !== 'admin') {
    const url = request.nextUrl.clone()
    url.pathname = `/${role}/dashboard`
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/admin') && role !== 'admin') {
    const url = request.nextUrl.clone()
    url.pathname = `/${role}/dashboard`
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/user') && role !== 'user') {
    const url = request.nextUrl.clone()
    url.pathname = `/${role}/dashboard`
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
