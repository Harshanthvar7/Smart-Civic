import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isAuthRoute = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register')

  if (!user && !isAuthRoute && request.nextUrl.pathname !== '/') {
    // Redirect unauthenticated users to login if they try to access protected routes
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // If user is logged in, restrict auth routes and redirect to their dashboard
  if (user && isAuthRoute) {
    // Fetch role to know where to redirect
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const url = request.nextUrl.clone()
    
    // Safety fallback if their profile is missing
    if (!userData) {
      await supabase.auth.signOut()
      url.pathname = '/login'
      url.searchParams.set('error', 'Profile missing. Please recreate your account.')
      return NextResponse.redirect(url)
    }

    if (userData.role === 'authority') {
      url.pathname = '/authority'
    } else {
      url.pathname = '/citizen'
    }
    return NextResponse.redirect(url)
  }

  // Protect citizen and authority specific routes
  if (user) {
    const isCitizenRoute = request.nextUrl.pathname.startsWith('/citizen')
    const isAuthorityRoute = request.nextUrl.pathname.startsWith('/authority')
    
    // Always fetch role if navigating to restricted areas
    if (isCitizenRoute || isAuthorityRoute) {
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()
        
      // Safety fallback if their profile is missing  
      if (!userData) {
        await supabase.auth.signOut()
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        url.searchParams.set('error', 'Account profile not found. Please register again.')
        return NextResponse.redirect(url)
      }
        
      if (isCitizenRoute && userData.role !== 'citizen') {
        const url = request.nextUrl.clone()
        url.pathname = '/authority'
        return NextResponse.redirect(url)
      }
      
      if (isAuthorityRoute && userData.role !== 'authority') {
        const url = request.nextUrl.clone()
        url.pathname = '/citizen'
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}
