---
paths:
  - "src/app/api/**"
  - "src/lib/supabase/**"
  - "supabase/**"
---

# Backend Development Rules

## Database (Supabase)
- ALWAYS enable Row Level Security on every table
- Create RLS policies for SELECT, INSERT, UPDATE, DELETE
- Add indexes on columns used in WHERE, ORDER BY, and JOIN clauses
- UPDATE policies need both USING and WITH CHECK
- Write every schema change as a versioned migration in `supabase/migrations/`
- Use ON DELETE RESTRICT for records that must be kept as evidence; CASCADE only for pure child data
- Never skip RLS - security first

## API Routes
- Validate all inputs using Zod schemas before processing
- Always check authentication with `supabase.auth.getClaims()`; never trust `getSession()` on the server
- Check authorization too: role, ownership and tenant
- Return meaningful error messages with appropriate HTTP status codes
- Use `.limit()` on all list queries

## Query Patterns
- Use Supabase joins instead of N+1 query loops
- Cache rarely-changing data with `'use cache'` (needs `cacheComponents: true` in `next.config.ts`)
- Never cache user- or tenant-specific data in a shared cache
- Always handle errors from Supabase responses

## Supabase Clients
- Browser: `@/lib/supabase/client`. Server: `@/lib/supabase/server` (new client per request)
- When building the login feature, create `src/proxy.ts` that calls `updateSession` from `@/lib/supabase/proxy`. It is not active before that

## Security
- Never hardcode secrets in source code
- Use environment variables for all credentials
- Validate and sanitize all user input
- Use parameterized queries (Supabase handles this)
