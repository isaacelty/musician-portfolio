# Elty The RP — Portfolio Platform: Requirements

**Persona**: Elty The RP — Producer & CMO at Natgas
**Document status**: Draft v1, pending approval
**Scope basis**: MVP first (Home, About, Music/Work, Contact, EPK, admin CRUD, SEO basics). All else Phase 2.

---

## 1. Assumptions & Decisions

| # | Assumption |
|---|------------|
| A1 | Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Payload CMS 3 (self-hosted) + PostgreSQL (Neon) + Auth.js. Deployment on Vercel. |
| A2 | Style: dark, cinematic, bold typography (fits producer persona); dark mode default, light mode available. |
| A3 | Email: Resend for contact-form notifications; newsletter via provider-agnostic adapter, Buttondown default. |
| A4 | Spam: Cloudflare Turnstile on public forms; rate limiting at edge. |
| A5 | Analytics: Plausible (privacy-friendly), loaded only after cookie consent. |
| A6 | Error monitoring: Sentry. Uptime: BetterStack/GH Actions scheduled check. |
| A7 | Language: English only at launch; routing i18n-ready (`/` with locale middleware prepared). |
| A8 | Admin auth: email + passkey (WebAuthn) primary, TOTP optional second factor; roles: owner, editor. |
| A9 | GitHub repo: private, created under the authenticated `gh` account. |
| A10 | Contact inbox lives in the CMS (Payload) with CSV export; notifications via Resend. |

Rejected-stack trade-offs are documented in design.md.

---

## 2. Epics, User Stories & EARS Acceptance Criteria

Priority key: **MVP** = must ship in first release. **P2** = Phase 2.

### EPIC 1 — Public Home & Navigation

**US-1.1** (MVP) As a visitor, I land on a hero with Elty's name, tagline ("Producer & CMO at Natgas") and a primary CTA so I immediately understand who he is.
- **AC-1.1.1** While the home page loads, the system shall render hero name, tagline and one primary CTA above the fold at 375px width.
- **AC-1.1.2** When the hero renders, the system shall use system-safe fallback fonts with zero layout shift (CLS < 0.05).

**US-1.2** (MVP) As a visitor, I see featured work, latest release, press quotes and a contact CTA on the home page.
- **AC-1.2.1** When the home page loads, the system shall display up to 3 featured releases, the 1 latest news item, up to 3 press quotes, and a contact CTA, all CMS-managed.
- **AC-1.2.2** When an admin toggles a release as "featured", the system shall include it in the home page within the revalidation window (on-demand revalidation at publish).

**US-1.3** (MVP) As a visitor, I can navigate via header/footer configured from the admin.
- **AC-1.3.1** When nav items are edited in admin, the system shall reflect changes on next revalidation (≤60s via on-demand ISR).
- **AC-1.3.2** When keyboard focus moves through the nav, the system shall expose visible focus states and a skip-to-content link.

### EPIC 2 — About / Bio

**US-2.1** (MVP) As a visitor, I read a short and long bio, see a photo, career highlights and awards.
- **AC-2.1.1** When the About page loads, the system shall render short bio, long bio (rich text), photo with alt text, timeline of highlights, and awards, all from CMS.
- **AC-2.1.2** When any bio field is empty in the CMS, the system shall omit the section rather than render an empty heading.

**US-2.2** (P2) As a visitor, I can download the press-kit version of the bio (see EPK).

### EPIC 3 — Music / Work

**US-3.1** (MVP) As a visitor, I browse a catalog of releases/credits with cover art, role, year, label, genre, tags.
- **AC-3.1.1** When the work index loads, the system shall render a grid of cards with cover art (WebP/AVIF, lazy-loaded, dimensions fixed to avoid CLS), title, role, year.
- **AC-3.1.2** When a visitor applies a filter (genre, tag, year, role) or searches, the system shall return matching items with URL-persisted state (shareable, back-button safe).
- **AC-3.1.3** When a card is clicked, the system shall navigate to a detail page with full metadata, embeds, credits and related items.

**US-3.2** (MVP) As a visitor, I listen to tracks via embedded players.
- **AC-3.2.1** When an embed (Spotify/SoundCloud/Apple Music/Bandcamp/YouTube) is on a page, the system shall lazy-load it behind a click-to-play facade with a content warning notice for third-party cookies.
- **AC-3.2.2** When a self-hosted preview exists, the system shall render a waveform player with keyboard controls and a transcript/caption where applicable.

**US-3.3** (P2) As a visitor, I use an optional sticky mini-player that persists across navigation.

### EPIC 4 — Press Kit / EPK

**US-4.1** (MVP) As a press/industry visitor, I download a one-sheet PDF, hi-res photos, logos and tech rider.
- **AC-4.1.1** When the EPK page loads, the system shall list downloadable assets (PDF, ZIPs) with file size and license note.
- **AC-4.1.2** When a download is requested, the system shall serve the file without authentication and set correct `Content-Disposition`.
- **AC-4.1.3** When the admin generates the one-sheet, the system shall produce a PDF from current CMS data (template-based).

### EPIC 5 — Events (P2)

**US-5.1** (P2) As a visitor, I see upcoming and past events with venue, tickets and map.
- **AC-5.1.1** When an event's date passes, the system shall auto-archive it to "past" on next revalidation.
- **AC-5.1.2** When an event has venue coordinates, the system shall embed a privacy-friendly map (no third-party cookies pre-consent).

### EPIC 6 — Gallery (P2)

**US-6.1** (P2) As a visitor, I browse a photo/video gallery with lightbox.
- **AC-6.1.1** When the lightbox opens, the system shall trap focus, support Esc to close and arrow navigation, and honour reduced-motion for transitions.

### EPIC 7 — News / Blog (P2)

**US-7.1** (P2) As a visitor, I read news posts with categories and subscribe to RSS.
- **AC-7.1.1** When posts are published, the system shall expose `/rss.xml` with full items.
- **AC-7.1.2** When a post is scheduled, the system shall publish it automatically at its scheduled time (±5 min).

### EPIC 8 — Contact / Booking

**US-8.1** (MVP) As a visitor, I submit an inquiry (booking, collab, press, licensing) via a validated, spam-protected form.
- **AC-8.1.1** When a form is submitted with invalid fields, the system shall show inline, per-field errors and preserve entered values.
- **AC-8.1.2** When Turnstile verification fails or is missing, the system shall reject the submission with a clear error.
- **AC-8.1.3** When more than 5 submissions arrive from one IP in 10 minutes, the system shall rate-limit with HTTP 429.
- **AC-8.1.4** When a valid submission is accepted, the system shall store it in the admin inbox, send a Resend notification to the owner, and show a confirmation.

**US-8.2** (MVP) As the owner, I export the inquiry inbox.
- **AC-8.2.1** When the owner clicks export, the system shall download a CSV of inquiries filtered by current status/date range.

**US-8.3** (MVP) As a visitor, I subscribe to the newsletter.
- **AC-8.3.1** When a signup succeeds, the system shall add the subscriber via the newsletter adapter (provider-agnostic interface).
- **AC-8.3.2** When the provider fails, the system shall queue the signup locally and retry; the visitor sees a generic success.

### EPIC 9 — Legal, Privacy, Consent

**US-9.1** (MVP) As a visitor, I see a cookie consent banner; nothing non-essential loads before consent.
- **AC-9.1.1** Before consent, the system shall not load any analytics or third-party embed scripts.
- **AC-9.1.2** When consent is granted, the system shall load Plausible and remember the choice for 6 months; withdrawing reloads without them.
- **AC-9.1.3** The system shall publish privacy policy and terms pages with last-updated dates.

### EPIC 10 — Admin & Content Management

**US-10.1** (MVP) As the owner/editor, I log in securely with passkey (or email magic link) and optional TOTP.
- **AC-10.1.1** When credentials are invalid, the system shall return a generic failure and rate-limit after 10 attempts in 15 minutes.
- **AC-10.1.2** When an editor (non-owner) logs in, the system shall hide settings, users, and audit log per role.
- **AC-10.1.3** When a session is idle > 30 minutes, the system shall require re-authentication.

**US-10.2** (MVP) As an editor, I CRUD every public content type with drafts, preview and scheduled publishing.
- **AC-10.2.1** When content is saved as draft, the system shall keep it invisible publicly but previewable via a signed preview URL.
- **AC-10.2.2** When content is published, the system shall on-demand revalidate the affected public routes and update the sitemap.
- **AC-10.2.3** When media is uploaded, the system shall auto-generate WebP and AVIF variants with defined sizes; alt text is required at publish.
- **AC-10.2.4** When a delete is confirmed, the system shall soft-delete with restore window of 30 days.

**US-10.3** (MVP) As the owner, I edit site settings (name, tagline, socials, SEO defaults, theme colours, nav, footer) without code.
- **AC-10.3.1** When theme tokens change, the system shall regenerate CSS custom properties on next build/revalidation.
- **AC-10.3.2** When SEO defaults change, the system shall apply them to pages lacking per-page overrides.

**US-10.4** (MVP) As the owner, I see an audit log and can back up content.
- **AC-10.4.1** When any content changes, the system shall record actor, action, collection, timestamp.
- **AC-10.4.2** When backup is triggered, the system shall export a JSON snapshot of all collections and settings.

### EPIC 11 — SEO, Accessibility, Performance, Observability

**US-11.1** (MVP) As a search engine, I crawl well-formed metadata.
- **AC-11.1.1** Per page: unique title, description, canonical; OG/Twitter cards with auto-generated OG images (satori).
- **AC-11.1.2** JSON-LD: `Person`/`MusicGroup` on home/about; `MusicRecording`/`MusicAlbum` on work details; `Event` (P2).
- **AC-11.1.3** `sitemap.xml` and `robots.txt` generated from content; sitemap updates on publish.

**US-11.2** (MVP) The site meets performance/a11y budgets.
- **AC-11.2.1** Lighthouse ≥ 95 all categories on Home/About/Work; LCP < 2.0s mobile, CLS < 0.05 (enforced via Lighthouse CI).
- **AC-11.2.2** WCAG 2.2 AA: keyboard navigable, contrast-checked tokens, reduced-motion honoured, alt text required.

**US-11.3** (MVP) Operations have visibility.
- **AC-11.3.1** Errors captured by Sentry with release tagging; structured logs on API routes.
- **AC-11.3.2** Security headers: CSP (nonce-based, embed facades allowlisted), HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.

---

## 3. MVP / Phase 2 Split

**MVP**: Epics 1 (home/nav), 2 (about), 3 (music/work + embeds), 4 (EPK), 8 (contact + newsletter), 9 (legal/consent), 10 (admin full), 11 (SEO/perf/a11y/observability core).

**Phase 2**: Events, Gallery, News/Blog + RSS, sticky mini-player, scheduled posts UI polish, i18n content, backup scheduling.

---

## 4. Out of Scope (v1)
- E-commerce / music sales.
- Multi-language content (structure only).
- Public user accounts / fan club.
- Native apps.

---

**Next step**: On approval of this document, design.md will be produced (architecture, ERD, route map, caching, media pipeline, security model, deployment, trade-offs).
