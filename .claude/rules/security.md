---
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/lib/**"
  - "src/proxy.ts"
  - ".env*"
  - "supabase/**"
  - "next.config.*"
---

# Security Rules

## Secrets Management
- NEVER commit secrets, API keys, or credentials to git
- Use `.env.local` for local development (already in .gitignore)
- Use `NEXT_PUBLIC_` prefix ONLY for values safe to expose in browser
- Document all required env vars in `.env.local.example` with dummy values

## Input Validation
- Validate ALL user input on the server side with Zod
- Never trust client-side validation alone
- This covers POST, PUT, PATCH, DELETE and Server Actions, including route params and query strings
- Sanitize data before database insertion
- Check type and size of file uploads on the server

## Authentication
- Always verify authentication before processing API requests
- Use Supabase RLS as a second line of defense
- Implement rate limiting on authentication endpoints
- Offer multi-factor login; require it for administrators

## Authorization
- Define roles in the feature spec; deny by default
- Enforce roles on the server and in RLS, never only in the UI
- Never read roles from `user_metadata`: users can change it themselves
- In a multi-tenant app, every tenant table has a tenant ID that RLS checks
- Never expose the Supabase secret or service role key to the browser; it bypasses RLS

## Traceability
- Log who changed what and when for business-critical records; users must not be able to edit the log
- Never write passwords, tokens or unnecessary personal data to logs

## Dependencies
- Run `npm audit` before every deployment; fix high and critical findings
- Ask the user before adding a new package

## Security Headers
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: origin-when-cross-origin
- Strict-Transport-Security with includeSubDomains
- Content-Security-Policy: start with Report-Only, enforce after testing

## Code Review Triggers
- Any changes to RLS policies require explicit user approval
- Any changes to authentication flow require explicit user approval
- Any new environment variables must be documented in .env.local.example
