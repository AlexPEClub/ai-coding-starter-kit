// @vitest-environment node
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { updateSession } from './proxy'

const { getClaims, createServerClient } = vi.hoisted(() => ({
  getClaims: vi.fn(),
  createServerClient: vi.fn(),
}))
vi.mock('@supabase/ssr', () => ({ createServerClient }))

const request = (path: string) => new NextRequest(`http://localhost${path}`)

describe('updateSession', () => {
  beforeEach(() => {
    getClaims.mockReset().mockResolvedValue({ data: null })
    createServerClient.mockReset().mockReturnValue({ auth: { getClaims } })
  })

  it('redirects visitors without a session to /login', async () => {
    const response = await updateSession(request('/audits?id=1'))
    expect(response.headers.get('location')).toBe('http://localhost/login')
  })

  it('answers API requests without a session with 401', async () => {
    expect((await updateSession(request('/api/audits'))).status).toBe(401)
  })

  it.each(['/login', '/auth/callback'])('leaves %s public', async (path) => {
    expect((await updateSession(request(path))).status).toBe(200)
  })

  it('does not treat similar paths as public', async () => {
    expect((await updateSession(request('/login-data'))).status).toBe(307)
  })

  it('lets signed-in users through', async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: 'user-1' } } })
    expect((await updateSession(request('/audits'))).status).toBe(200)
  })

  it('keeps refreshed cookies and cache headers on a redirect', async () => {
    createServerClient.mockImplementation((_url, _key, { cookies }) => ({
      auth: {
        getClaims: async () => {
          cookies.setAll([{ name: 'sb', value: '', options: { maxAge: 0 } }], {
            'Cache-Control': 'private, no-store',
          })
          return { data: null }
        },
      },
    }))
    const response = await updateSession(request('/audits'))
    expect(response.status).toBe(307)
    expect(response.headers.get('set-cookie')).toContain('sb=')
    expect(response.headers.get('cache-control')).toBe('private, no-store')
  })
})
