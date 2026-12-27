import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/auth']

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}

/**
 * Refreshes the session and redirects visitors without a login to /login.
 * Takes effect only once src/proxy.ts calls it (see .claude/rules/backend.md).
 * This does not replace the auth check in each route or the RLS policies.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const authHeaders = new Headers()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
          // Keeps CDNs from caching a response that carries a session.
          Object.entries(headers).forEach(([key, value]) => {
            authHeaders.set(key, value)
            response.headers.set(key, value)
          })
        },
      },
    }
  )

  // Run nothing between createServerClient and getClaims: it refreshes the session.
  const { data } = await supabase.auth.getClaims()

  if (!data?.claims && !isPublicPath(request.nextUrl.pathname)) {
    if (request.nextUrl.pathname.startsWith('/api/')) {
      const denied = NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      return withSession(denied, response, authHeaders)
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    return withSession(NextResponse.redirect(url), response, authHeaders)
  }

  return response
}

function withSession(target: NextResponse, source: NextResponse, headers: Headers) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie))
  headers.forEach((value, key) => target.headers.set(key, value))
  return target
}
