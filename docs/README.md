# Elty The RP — Portfolio Platform

Production-grade portfolio website + headless CMS for Elty The RP (Producer & CMO at Natgas).

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 App Router + TypeScript |
| CMS | Payload CMS 3 (in-process) |
| Database | PostgreSQL (Neon in production, embedded-postgres in dev) |
| Styling | Tailwind CSS v4 |
| Email | Resend |
| Newsletter | Buttondown (provider-agnostic adapter) |
| Spam protection | Cloudflare Turnstile |
| Analytics | Plausible (consent-gated) |
| Error monitoring | Sentry |
| Hosting | Vercel + Neon |

## Quick start (local)

```bash
# 1. Clone
git clone https://github.com/YOUR_HANDLE/elty-portfolio.git
cd elty-portfolio

# 2. Install Node 22 if you don't have it
# macOS: the project ships a scripts/db.mjs helper that also uses the embedded-postgres
# package — no system Postgres required locally.

# 3. Install dependencies
npm install

# 4. Copy env template
cp .env.example .env
# Edit .env — the defaults work for local dev without changes.

# 5. Start the embedded Postgres
node scripts/db.mjs start

# 6. Start dev server (auto-pushes schema on first boot)
npm run dev

# 7. Seed content
curl -s -X POST -H "Authorization: Bearer dev-cron-secret" http://localhost:3000/api/dev/seed

# 8. Open the site
open http://localhost:3000

# Admin panel
open http://localhost:3000/admin
# Login: owner@eltytherp.com / Elty-Dev-2026!strong
```

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start dev server + DB |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test:run` | Vitest unit tests |
| `npm run e2e` | Playwright e2e tests |
| `node scripts/db.mjs start` | Start embedded Postgres |
| `node scripts/db.mjs stop` | Stop embedded Postgres |

## Project structure

```
src/
  app/
    (frontend)/          ← public site (Next.js route group)
      page.tsx           ← Home
      about/             ← Bio
      work/              ← Music catalog
      epk/               ← Press kit
      contact/           ← Contact + newsletter
      [slug]/            ← Legal pages (from CMS)
    (payload)/           ← Payload admin panel
      admin/[[...segments]]/ ← Admin UI
    api/
      contact/           ← Inquiry submission + Turnstile verify
      newsletter/        ← Newsletter signup
      preview/           ← Signed draft preview
      cron/              ← Scheduled publishing + subscriber sync
      health/            ← Uptime check
      dev/seed/          ← One-off seeding (dev only)
  payload/
    collections/         ← Payload collection schemas
    access.ts            ← RBAC access functions
    audit.ts             ← Audit log plugin
    afterChange.ts       ← ISR revalidation hook
    revalidation.ts      ← Route → collection map
  lib/
    csv.ts               ← Inquiry CSV export
    email.ts             ← Resend wrapper
    embeds.ts            ← Embed URL detection (testable, UI-free)
    newsletter.ts        ← Provider-agnostic adapter
    payload.ts           ← Payload client singleton
    preview.ts           ← HMAC preview token sign/verify
    rateLimit.ts         ← Sliding-window rate limiter
    site.ts              ← Site settings helper
    turnstile.ts         ← Turnstile server-side verify
  components/
    site/                ← Shared site components
    forms/               ← Contact + newsletter forms
  fonts.ts               ← Next/font declarations
  middleware.ts          ← CSP nonce + security headers
  payload.config.ts      ← Payload configuration
  seedContent.ts         ← Seeder function
tests/
  unit/                  ← Vitest unit tests
docs/                    ← This directory
```

## See also

- [Environment variable reference](./env-reference.md)
- [Owner guide — managing content](./owner-guide.md)
- [Deployment & runbook](./runbook.md)
