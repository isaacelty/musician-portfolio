# Elty The RP — Portfolio Platform: Tasks

Each task is ordered, independently verifiable, and linked to requirements (E# = Epic, AC = acceptance criterion). Phases follow: scaffolding + CI → CMS schemas + auth → design system → public pages → admin workflows → SEO/a11y/perf hardening → deploy + docs.

## Phase 0 — Scaffolding + CI
- [ ] T01 Project scaffold: create-next-app (TS, Tailwind, App Router, src/), repo init, folder structure, env files + `.env.example`. *(A1)* Verify: `npm run build` green.
- [ ] T02 CI pipeline: GitHub Actions lint (eslint), typecheck, vitest, build. *(US-11.3)* Verify: CI green on push.

## Phase 1 — CMS + Auth
- [ ] T03 Postgres (Neon) + Payload 3 in-process install, `payload.config.ts`, Blob storage adapter. Verify: `payload migrate` + admin boots at `/admin`.
- [ ] T04 Collections: releases, pressQuotes, bioContent, epkAssets, pages (legal), siteSettings (singleton), inquiries, subscribers, media (variants + alt required on publish), users (owner/editor roles), auditLogs. *(EPIC 10)* Verify: schema migrates; admin CRUD works.
- [ ] T05 Auth: passkeys + magic link + optional TOTP, session 30 min idle, login rate limit, RBAC access functions. *(AC-10.1.1–10.1.3)* Verify: e2e test — editor denied settings.
- [ ] T06 Revalidation map + afterChange hooks (targeted revalidatePath, sitemap tag). *(AC-10.2.2, AC-11.1.3)* Verify: unit test on map; publish → live within revalidation.

## Phase 2 — Design System
- [ ] T07 Tailwind v4 tokens, dark default + light, theme token override from settings. *(AC-10.3.1, US-11.2)* Verify: visual + `data-theme` swap; contrast-checked.
- [ ] T08 Component library: Button, Card, Badge, Input, Field, Select, Nav, Footer, ThemeToggle, ConsentBanner, EmbedFacade, WaveformPlayer. *(EPIC 3, 9)* Verify: storybook-less smoke render tests (vitest) + keyboard nav manual checklist.

## Phase 3 — Public Pages
- [ ] T09 Home (hero, featured, latest, quotes, CTA). *(AC-1.1.x, AC-1.2.x)* Verify: Lighthouse ≥ 95.
- [ ] T10 About. *(AC-2.1.x)* Verify: empty-field omission logic unit tested.
- [ ] T11 Work index (filter/search, URL state) + detail (embeds via facade, JSON-LD MusicRecording/MusicAlbum). *(AC-3.1.x, AC-3.2.1, AC-11.1.2)* Verify: e2e filter + shareable URL.
- [ ] T12 EPK page + one-sheet PDF generation from template. *(AC-4.1.x)* Verify: download 200 + correct disposition.
- [ ] T13 Contact form + `/api/contact` (Zod, Turnstile, rate limit 5/10min/IP, Resend notify, inbox store) + newsletter `/api/newsletter` adapter (Buttondown, retry queue). *(AC-8.1.x–8.3.2)* Verify: e2e happy + spam path (Turnstile mocked).
- [ ] T14 Legal pages from `pages` collection, ConsentBanner gating Plausible + embeds. *(AC-9.1.x)* Verify: e2e — no 3P requests pre-consent.
- [ ] T15 Seed script: realistic Elty The RP content (releases, quotes, bio, EPK assets, settings). Verify: site looks complete after seed.

## Phase 4 — Admin Workflows
- [ ] T16 Drafts/preview (signed preview URLs) + scheduled publishing. *(AC-10.2.1)* Verify: preview link 200; scheduled flips at time.
- [ ] T17 Inquiry inbox UI (status, filters) + CSV export; media library checks (alt enforcement, variants). *(AC-8.2.1, AC-10.2.3)* Verify: manual + unit test on CSV.
- [ ] T18 Audit log view + one-click JSON backup/export. *(AC-10.4.1–10.4.2)* Verify: export contains all collections.

## Phase 5 — SEO / A11y / Perf / Ops
- [ ] T19 Metadata per page, OG image generation (satori), sitemap, robots, canonical. *(AC-11.1.1–11.1.3)* Verify: meta snapshot tests.
- [ ] T20 Security headers, CSP nonces, permissions policy. *(AC-11.3.2)* Verify: header assertions test.
- [ ] T21 Sentry init (server+client, sourcemaps), pino structured logs, `/api/health`. *(AC-11.3.1)* Verify: health 200; error captured in dev.
- [ ] T22 Lighthouse CI config with budgets. *(AC-11.2.1)* Verify: LH CI passes on preview build.

## Phase 6 — Deploy + Docs
- [ ] T23 Vercel project + Neon production DB + env vars, migrations on deploy. Verify: production URL healthy.
- [ ] T24 Playwright e2e suite (contact, publish→live, admin RBAC, consent gate). Verify: green in CI.
- [ ] T25 `/docs`: README, setup, owner guide, env reference, runbook. Verify: a new dev can run locally following README.

Phase 2 features (events, gallery, blog/RSS, mini-player, i18n content) tracked as follow-up epics, not in this build.
