# StudentHub Apps

Next.js App Router + TypeScript (`strict: true`) application for StudentHub TEKOM 63.

## Getting Started

```bash
npm run dev       # Start local dev server
npm run lint      # Run ESLint (including server/client import boundaries)
npm run typecheck # Run TypeScript strict typecheck
npm run test      # Run Vitest unit tests
npm run build     # Build production bundle
```

## Folder Structure (Design §2)

```text
studenthub_apps/
├─ src/
│  ├─ app/                # Next.js App Router pages, layouts, Route Handlers
│  ├─ components/
│  │  ├─ ui/              # Base UI kit components
│  │  └─ features/        # Feature components (client-safe; Server Actions via props)
│  ├─ lib/
│  │  ├─ env.ts           # Runtime env validation (public vs private guard)
│  │  └─ supabase/
│  │     ├─ client.ts     # createBrowserClient (anon key only)
│  │     ├─ server.ts     # createServerClient + middleware cookie refresh adapter
│  │     └─ admin.ts      # server-only createAdminClient (service_role)
│  └─ types/
│     └─ database.ts      # Generated Supabase database types
├─ supabase/              # Database migrations & seed
├─ tests/                 # Unit, RLS, and E2E tests
└─ scripts/               # Standalone CLI scripts (e.g. bootstrap-admin.ts)
```

## Server / Client Boundary & `service_role` Allowlist

- Every module under `src/lib/**` that imports or uses `createAdminClient()` **must** start with `import "server-only";`.
- `SUPABASE_SERVICE_ROLE_KEY` and other private secrets **must never** use the `NEXT_PUBLIC_` prefix. `src/lib/env.ts` fails fast on invalid or exposed private env variables.
- ESLint (`eslint.config.mjs`) enforces `no-restricted-imports` and `no-restricted-syntax` so `src/components/**` cannot statically or dynamically import `lib/supabase/admin`, `lib/auth/**`, `lib/notifications/**`, or `src/app/**`.

### Explicit `service_role` Caller Allowlist

Per `docs/Design/Design.md §2`, `createAdminClient()` (`src/lib/supabase/admin.ts`) may **only** be called from:

1. `scripts/bootstrap-admin.ts` (standalone Node CLI, never imported by app code)
2. `src/lib/auth/activation.ts`
3. `src/lib/auth/login.ts`
4. `src/lib/auth/rate-limit.ts`
5. `src/lib/auth/password.ts`
6. `src/lib/auth/admin.ts`
7. `src/lib/notifications/dispatcher.ts`
8. `src/lib/notifications/email.ts`
9. `src/lib/notifications/telegram.ts`
10. Route Handlers `/api/cron/reminders` and `/api/telegram/webhook` — **only** through the allowlisted `src/lib/notifications/**` modules above.

It is **forbidden** in UI components, `middleware.ts`, general Server Components, user pages (`src/app/(user)/**`), public pages (`src/app/(public)/**`), and `src/lib/metrics/activity.ts`.

## Generating Database Types

Do not hand-author table types in `src/types/database.ts`. Once migrations are available in `supabase/migrations/`, regenerate types with the Supabase CLI:

```bash
npx supabase gen types typescript --local > src/types/database.ts
```
