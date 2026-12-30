# Repository guidance

## Stack and setup

- Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS 4.
- PostgreSQL through Neon serverless; schema and queries use Drizzle ORM.
- Authentication uses Better Auth with the Drizzle adapter and the username plugin.
- pnpm is the package manager (`packageManager: pnpm@11.20.0`).
- Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `SITE_URL`.
- This repository tracks a generated Next.js-specific `AGENTS.md`; preserve its `nextjs-agent-rules` and `nextjs-agent-upgrade` sections unless the framework upgrade intentionally replaces them.
- Before changing Next.js APIs or conventions, read the matching installed guide in `node_modules/next/dist/docs/`. This checkout has Next 16 breaking changes and is not interchangeable with older Next.js patterns.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm lint -- app/(public)/u/[username]/page.tsx
pnpm exec tsc --noEmit
```

- ESLint accepts file arguments; use `pnpm lint -- <path>` to lint one file.
- There is currently no test script or test suite. Do not report a test command as available; use `pnpm build` and `pnpm lint` for the main repository checks.
- Database commands:
  - `pnpm db:generate` - generate a migration in `drizzle/`
  - `pnpm db:migrate` - apply migrations
  - `pnpm db:push` - push the schema directly
- `pnpm auth:generate --config lib/auth/server/auth.ts` may regenerate Better Auth schema files after auth configuration changes.

## Architecture

- `app/` contains route entry points and route metadata. Route groups separate `(public)`, `(protected)`, and `(auth)` layouts without changing URLs.
- `(protected)/layout.tsx` calls `requireSession()`; public profile pages in `app/(public)/u/[username]/page.tsx` fetch profile data and call `notFound()` when missing.
- `features/` owns vertical slices: `auth`, `dashboard`, `profiles`, `links`, and `marketing`. Each slice generally contains `pages`, `components`, `actions`, `db`, `schemas`, and feature-specific helpers.
- Route files should remain thin: import a feature page or perform route-level profile lookup/metadata, then delegate behavior to feature modules.
- `lib/db/db.ts` creates the Neon pool and shared Drizzle instance. Tables and relations live in `lib/db/schema/`; `lib/db/schema/index.ts` is the barrel export.
- `lib/auth/server/auth.ts` configures Better Auth, the username plugin, reserved usernames, and email/password auth. `app/api/auth/[...all]/route.ts` exposes its handlers.
- `lib/auth/server/session.ts` provides React-cached `getCurrentSession()` and `requireSession()` helpers. Protected layouts and server actions should use these instead of duplicating auth checks.
- `shared/` contains route constants, limits, usernames, icon names, UUID generation, common types, and shared layout components.
- `proxy.ts` adds a per-request CSP nonce and security headers. The nonce is propagated through `x-nonce` and consumed by `app/layout.tsx`.

## Server, action, and data conventions

- Server Components are the default. Mark a file `"use client"` only when it needs browser APIs, state, effects, or event handlers.
- Database modules are server-only and are under feature `db/` directories or `lib/db/`. Use the shared `db` export and Drizzle relations/query APIs.
- Mutations belong in `features/<feature>/actions/*.ts` with `"use server"`. Validate input with the feature Zod schema before using it.
- Server actions must verify the current session themselves, even for UI that is only rendered behind `requireSession()`. Existing actions return `ActionResult` (`shared/types/action-result.ts`) with a discriminated `success` or `success/error` shape.
- After mutations, call `revalidatePath()` for every public dashboard/settings/profile path whose rendered state can change.
- Database mutations that enforce cross-row invariants should use `db.transaction()` and a guarded update/insert rather than relying only on application checks. The link limit implementation is the reference pattern.
- Keep profile link positions ordered and unique per profile. Public profile queries use `asc(link.position)`.
- Use `createUuid()` from `shared/id.ts` for application-created text primary keys.
- Environment variables are validated with Zod in `lib/env/server.ts`; add new required variables there and to `.env.example`.

## UI conventions

- Feature components are composed into feature `pages/*-page.tsx`; app route files should not contain substantial page implementation.
- Reusable primitives belong in `components/ui/` and shared app chrome in `shared/components/`.
- Styling uses Tailwind utilities and `cn()` from `lib/utils.ts`. Preserve existing shadcn-style variants and the Lucide icon library.
- Forms use React Hook Form, Zod resolvers, and feature schemas. Start with the existing auth, profile, or link form implementations when extending UI.
- Routes are centralized in `shared/constants/routes.ts`; avoid hard-coded internal URLs in components and actions.
