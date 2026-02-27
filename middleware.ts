import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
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
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  if (!user && pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (!user && (pathname === '/onboarding/persist-data' || pathname === '/onboarding/complete')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (user) {
    const { data: project } = await supabase
      .from('projects')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!project && pathname.startsWith('/dashboard')) {
      return NextResponse.redirect(new URL('/onboarding/persist-data', request.url))
    }

    if (project && pathname.startsWith('/onboarding') && 
        pathname !== '/onboarding/complete' && 
        pathname !== '/onboarding/persist-data') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/onboarding/persist-data', '/onboarding/complete'],
}
