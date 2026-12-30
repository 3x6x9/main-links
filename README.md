# mainLinks

mainLinks is a personal profile and link-in-bio platform built with Next.js. Users can create an account, publish a profile, build a generated avatar, and manage up to 10 links on a shareable public page.

## Features

- Email/password sign-up and sign-in with Better Auth
- Username-based public profiles at `/u/<username>`
- Public profile display name, username, biography, avatar, and ordered links
- DiceBear-style generated avatars with configurable style and seed
- Dashboard for creating, editing, and deleting profile links
- Profile and account settings
- Automatic profile and site metadata, Open Graph/Twitter metadata, sitemap, robots.txt, and web manifest
- Light and dark themes
- Responsive UI built with reusable shadcn-style components

## Tech Stack

- **Framework:** Next.js 16 App Router, React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** PostgreSQL through Neon Serverless
- **ORM:** Drizzle ORM and Drizzle Kit
- **Authentication:** Better Auth with the Drizzle adapter and username plugin
- **Forms:** React Hook Form and Zod
- **UI:** Base UI, shadcn, Lucide icons, and Simple Icons
- **Package manager:** pnpm 11
- **Analytics:** Vercel Analytics

## Project Structure

```text
app/                  Route entry points, layouts, metadata, and API routes
features/             Feature-owned pages, components, actions, schemas, and database access
  auth/               Sign-up and sign-in
  dashboard/          Protected dashboard
  links/              Link management
  marketing/          Landing page
  pricing/            Pricing page
  profiles/           Profile settings, public profiles, and avatars
lib/                  Infrastructure: auth, database, environment, SEO, and security
shared/               Shared constants, types, route definitions, layout components, and IDs
components/           Shared UI primitives
public/               Static assets
drizzle/              Drizzle metadata
```

Server Components are the default. Feature mutations live in server actions and database access is kept server-side.

## Routes

| Route | Description | Access |
| --- | --- | --- |
| `/` | Marketing landing page | Public |
| `/get-started` | Account onboarding entry point | Public |
| `/signup` | Create an account | Public |
| `/signin` | Sign in | Public |
| `/pricing` | Pricing page | Public |
| `/dashboard` | Manage links | Authenticated |
| `/settings` | Edit profile and account settings | Authenticated |
| `/u/<username>` | Public link-in-bio profile | Public |
| `/api/auth/*` | Better Auth handlers | Public API |

The dashboard and settings routes require a session and are excluded from search indexing.

## Local Setup

### Prerequisites

- pnpm 11
- A PostgreSQL database, preferably a Neon database

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Set all required values:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL/Neon connection string |
| `BETTER_AUTH_SECRET` | Secret used to sign/authenticate Better Auth sessions |
| `BETTER_AUTH_URL` | Better Auth base URL, such as `http://localhost:3000` locally |
| `SITE_URL` | Public site URL used for canonical metadata and sitemap links |

Environment variables are validated with Zod when they are loaded. `NODE_ENV` is recognized by Next.js and defaults to `development` for local tooling.

### 3. Prepare the database

For a new database or local development, push the Drizzle schema:

```bash
pnpm db:push
```

To generate a migration after changing the schema:

```bash
pnpm db:generate
pnpm db:migrate
```

Database configuration is in `drizzle.config.ts`; schema files are under `lib/db/schema/`.

### 4. Start development

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Available Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm lint -- <path>` | Lint a specific file or path |
| `pnpm exec tsc --noEmit` | Run the TypeScript type checker |
| `pnpm db:generate` | Generate a Drizzle migration |
| `pnpm db:migrate` | Apply generated migrations |
| `pnpm db:push` | Push the current schema directly to PostgreSQL |
| `pnpm auth:generate --config lib/auth/server/auth.ts` | Regenerate Better Auth schema files after auth configuration changes |
| `pnpm outdated` | Check for outdated dependencies |
| `pnpm update` | Interactively update dependencies |
| `pnpm update:latest` | Interactively update to latest dependency versions |

This repository does not currently include a test script or test suite.

## Data and Validation

- Each user has one profile.
- Each profile may contain at most 10 links.
- Link positions are unique and ordered per profile.
- Deleting a user or profile cascades to associated sessions, profile data, and links.
- Profile biographies are limited to 200 characters.
- Link titles are limited to 1–100 characters.
- Link descriptions are limited to 100 characters.
- Link URLs are limited to 2048 characters and must be valid URLs.
- Passwords require at least 12 characters.
- Reserved usernames include `admin`.

## Security and SEO

- Protected layouts and server actions require authenticated sessions.
- Mutations validate input with Zod before database changes.
- Public profile links are protected against cross-site usage and open in a new tab.
- Every request receives a CSP nonce and security headers through `proxy.ts`.
- Public profile pages use dynamic metadata and canonical URLs.
- The sitemap includes the home page, pricing page, and public profiles.
- Dashboard and settings routes are excluded from indexing.

## Production

Build and start the application:

```bash
pnpm build
pnpm start
```

Configure `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `SITE_URL` for the production environment. Set `BETTER_AUTH_URL` and `SITE_URL` to the deployed origin, including the protocol and without a trailing path unless the application is intentionally hosted under one.