# Elty The RP — Portfolio Platform: Design

**Document status**: Draft v1, pending approval (follows requirements.md v1)
**Stack (locked per approval)**: Next.js 15 App Router · TypeScript · Tailwind CSS v4 · Payload CMS 3 (self-hosted) · PostgreSQL (Neon) · Auth.js · Resend · Buttondown · Cloudflare Turnstile · Plausible · Sentry · Vercel

---

## 1. Architecture Overview

```mermaid
flowchart TB
  subgraph Client
    V[Visitor browser]
    A[Owner/Editor browser]
  end
  subgraph Edge["Vercel Edge"]
    MW[Next.js middleware<br/>rate limiting, CSP nonce, locale stub]
    ISR[ISR / on-demand revalidation]
  end
  subgraph App["Next.js App (Vercel serverless)"]
    PUB[Public routes<br/>RSC, static/ISR]
    ADMIN[Admin routes<br/>Payload admin panel]
    API[API routes<br/>contact, newsletter, preview]
    OG[OG image generation<br/>satori]
  end
  subgraph CMS["Payload CMS (in-process)"]
    COLL[Collections:<br/>releases, works, press, inquiries,<br/>subscribers, settings, media, users, audit]
    HOOK[Hooks:<br/>revalidate, sitemap, audit, media variants]
  end
  DB[(PostgreSQL / Neon)]
  S3[Media storage: Vercel Blob]
  subgraph External
    R[Resend<br/>contact notifications]
    BD[Buttondown<br/>newsletter]
    TS[Cloudflare Turnstile]
    P[Plausible]
    S[Sentry]
  end

  V --> MW --> ISR --> PUB
  A --> MW --> ADMIN --> DB
  V --> API --> TS
  API --> R
  API --> BD
  API --> DB
  PUB --> CMS
  CMS --> DB
  CMS --> S3
  HOOK --> ISR
  PUB --> OG
  V -- consent-gated --> P
  App -- errors --> S
```

Key decision: **Payload runs in-process with Next.js** (single deployment). This is Payload 3's native mode. Rejected alternatives:

- **Sanity/Contentful (hosted headless)**: less infra, but drafts/preview, media variants and audit log all need custom building; monthly cost; another auth system to secure. Payload gives admin CRUD + RBAC + versions + audit out of the box. Trade-off accepted: we own the DB and admin security.
- **Strapi**: weaker Next.js integration (no in-process mode), heavier.
- **Custom admin on Prisma**: months of work for drafts, versions, media pipeline, RBAC. Rejected.

---

## 2. Data Model (ERD)

```mermaid
erDiagram
  releases {
    id uuid PK
    title text
    slug text unique
    releaseType enum(album_single_ep_beat_pack)
    role text
    year int
    label text
    genre text
    tags jsonb
    coverMediaId fk
    description richText
    spotifyUrl text
    soundcloudUrl text
    appleMusicUrl text
  bandcampUrl text
    youtubeUrl text
    audioPreviewMediaId fk
    featured bool
    seoTitle text
    seoDescription text
    ogImageMediaId fk
    status enum(draft_published_scheduled)
    publishedAt timestamp
    createdAt updatedAt
  }
  pressQuotes {
    id uuid PK
    quote text
    sourceName text
    sourceUrl text
    logoMediaId fk
    sortOrder int
    status enum
  }
  bioContent {
    id uuid PK
    shortBio text
    longBio richText
    photoMediaId fk
    timeline jsonb
    awards jsonb
    status enum
  }
  inquiries {
    id uuid PK
    name email
    type enum(booking_collab_press_licensing_other)
    subject message
    status enum(new_replied_archived)
    ipHash text
    userAgent text
    createdAt
  }
  subscribers {
    id uuid PK
    email text unique
    providerId text
    syncStatus enum(pending_synced_failed)
    createdAt
  }
  epkAssets {
    id uuid PK
    label text
    fileMediaId fk
    kind enum(onesheet_photos_zip_logo_tech_rider_bio_pdf)
    updatedAt
  }
  siteSettings {
    id int PK
    siteName tagline
    socials jsonb
    seoDefaults jsonb
    themeTokens jsonb
    nav jsonb
    footer jsonb
    updatedAt
  }
  media ||--o{ releases : "cover, og, audio"
  media ||--o{ pressQuotes : logo
  media ||--o{ bioContent : photo
  media ||--o{ epkAssets : file
  users {
    id uuid PK
    email text
    role enum(owner_editor)
    passkey jsonb
    totpSecret text
  }
  auditLogs {
    id uuid PK
    userId fk
    action text
    collection text
    docId text
    diff jsonb
    createdAt
  }
  pages {
    id uuid PK
    slug text
    title text
    seo jsonb
    blocks jsonb
    status enum
  }
```

- `media` is Payload's media collection: file in Vercel Blob, auto variants (webp/avif at 640/1080/1920 width), alt required (validated on publish).
- Payload's native **versions** (drafts + restore) and **auth** cover AC-10.2.1 and AC-10.2.4; audit log collection covers AC-10.4.1.

---

## 3. Route Map

| Route | Rendering | Notes |
|---|---|---|
| `/` | ISR (on-demand revalidate) | Home |
| `/about` | ISR | Bio, timeline, awards |
| `/work` | ISR + client filter/search (URL state) | Catalog |
| `/work/[slug]` | ISR | Release detail |
| `/epk` | ISR | Downloads + press quotes |
| `/contact` | Static shell + API POST | Form |
| `/privacy`, `/terms` | ISR from `pages` collection | Legal |
| `/rss.xml` | Route handler (P2) | News |
| `/sitemap.xml`, `/robots.txt` | Generated from content | SEO |
| `/api/contact` | Route handler | Turnstile verify → store → Resend |
| `/api/newsletter` | Route handler | adapter → Buttondown |
| `/api/preview?collection&id&token` | Route handler | signed draft preview |
| `/admin/*` | Payload admin (Node runtime) | RBAC, auth |
| `/.well-known/*` | Static | security/uptime |

---

## 4. Caching & Revalidation Strategy

- Public pages: `export const revalidate = 3600` fallback; correctness guaranteed by **on-demand revalidation** from Payload `afterChange` hooks (targeted `revalidatePath`/`revalidateTag` per collection → route map in `revalidationMap.ts`).
- sitemap route uses the same `revalidateTag('sitemap')` on any publish/unpublish.
- Media served via Vercel Blob CDN, `Cache-Control: public, max-age=31536000, immutable` (fingerprinted filenames).
- Turnstile/rate limiting at middleware; contact/newsletter APIs `dynamic = 'force-dynamic'`.

## 5. Media Pipeline

1. Upload via Payload admin → stored in Vercel Blob.
2. Sharp generates AVIF + WebP variants at widths 640/1080/1920, `next/image` handles responsive `srcset`.
3. Audio previews stored as original + generated 64 kbps preview cut (60–120s), waveform peaks precomputed to JSON at upload, rendered with a small canvas component (no heavy waveform lib).
4. Alt text required: block publish when empty (Payload field validation on `published` status).
5. EPK assets (PDF/ZIP) stored unprocessed, listed with size.

## 6. Security Model

- Auth: Auth.js + WebAuthn passkeys (owner), email magic-link for editor, optional TOTP. Sessions 30 min idle expiry. Login rate-limit 10/15 min per IP+email.
- RBAC: Payload access functions — editor cannot touch `siteSettings`, `users`, `auditLogs`.
- Headers (middleware + next.config): strict CSP with per-request nonces; third-party embed facades load only post-consent (consent-gated dynamic import of provider scripts on click); HSTS; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy` without camera/mic.
- Input validation: Zod on all API routes; rich text sanitized server-side on render (Payload default + `sanitize-html` for embeds).
- Secrets: env only (`DATABASE_URL`, `RESEND_API_KEY`, `BUTTOWNDOWN_KEY`, `TURNSTREET_SECRET`, `SENTRY_DSN`, `BLOB RW tokens`, `PREVIEW_SECRET`); `.env.example` documented; no secrets in repo or logs.
- Dependencies: `npm audit` + Dependabot in CI; pinned versions.
- OWASP ASVS L1 checklist run before deploy (documented in runbook).

## 7. Consent & Privacy

- Consent banner (own component, no third-party script). Choice in first-party cookie, 6-month TTL. Plausible script only injected post-consent. Embed facades: static preview image + "Load player" button (click = consent for that provider).
- Analytics: Plausible self-counted, no cookies, IP not stored.

## 8. Design System

- Tailwind v4 with CSS-first config; tokens (color, spacing, typography, radius, motion) in `@theme`. Dark default; `.light` class variant; tokens swap via `data-theme` and are overridable from `siteSettings.themeTokens` (CSS custom properties emitted at render).
- Fonts: variable display font (e.g. "Space Grotesk") + body (e.g. "Inter"), `next/font`, zero CLS.
- Component library (`src/components/ui/`): Button, Card, Badge, Input, Field, Select, Modal, Lightbox (P2), WaveformPlayer, EmbedFacade, ConsentBanner, Nav, Footer, ThemeToggle. All keyboard-navigable, `prefers-reduced-motion` respected via `motion-safe:` utilities.
- Motion: subtle fade/translate on scroll, disabled under reduced-motion.

## 9. Deployment / Infra

```mermaid
flowchart LR
  DEV[Developer] -->|push| GH[GitHub repo elty-portfolio]
  GH --> CI[GitHub Actions:<br/>lint, typecheck, vitest, build, LH CI]
  CI -->|main, checks green| V[Vercel deploy]
  V --> NEON[Neon Postgres]
  V --> BLOB[Vercel Blob]
  V --> SENTRY[Sentry release + sourcemaps]
  UPT[Uptime check 5 min] --> GH
```

- Environments: `production` (main), `preview` (PRs, isolated Neon branch).
- Migrations: Drizzle-less — Payload manages schema; `payload migrate` run in deploy step.
- Backups: Neon PITR + one-click JSON export from admin.

## 10. Observability

- Sentry (server + client, release-tagged, sourcemaps via `@sentry/nextjs`).
- Structured JSON logs (`pino`) on API routes with request IDs.
- Uptime: scheduled Action pinging `/` + `/api/health` every 5 min.

## 11. Testing Strategy

- **Vitest**: unit — validation schemas, revalidation map, newsletter adapter (mock provider), rate limiter, consent logic, rate/contact handlers.
- **Playwright (e2e critical flows)**: contact form happy + spam path (Turnstile mocked in test), publish draft → live page reflects change, admin login + RBAC (editor blocked from settings), consent gate (no Plausible before consent).
- **Lighthouse CI** on Home/About/Work with budgets (≥95, LCP < 2.0s, CLS < 0.05).

## 12. Key Trade-offs (summary)

| Decision | Chosen | Rejected | Why |
|---|---|---|---|
| CMS | Payload 3 in-process | Sanity, Strapi, custom | drafts/RBAC/media/audit built-in, one deploy, Postgres |
| Embeds | Click-to-load facades | direct iframes | performance + GDPR (no 3P scripts pre-consent) |
| Waveform | Precomputed peaks + canvas | wavesurfer.js | smaller bundle |
| Auth | Passkey-first | password-first | phishing resistance, no password storage |
| Hosting | Vercel + Neon | VPS/containers | zero-ops, ISR support, free tier sufficient |

---

**Next step**: on approval, tasks.md with ordered, independently testable tasks (scaffolding + CI → schemas + auth → design system → public pages → admin → hardening → deploy/docs), each linked to requirement IDs with test expectations.
