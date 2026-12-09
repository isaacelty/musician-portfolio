# Environment Variable Reference

Copy `.env.example` to `.env` (local) or set these in Vercel project settings (production).

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string. Local: `postgres://postgres:postgres@127.0.0.1:5433/elty`. Production: Neon connection string. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Full URL of the site, no trailing slash. e.g. `https://eltytherp.com` |
| `PAYLOAD_SECRET` | ✅ | Random 32+ char string. Used to sign Payload auth tokens. **Never reuse across environments.** |
| `PREVIEW_SECRET` | ✅ | Random string for signing draft preview URLs. |
| `RESEND_API_KEY` | ✅ prod | Resend API key for contact-form notification emails. |
| `CONTACT_NOTIFY_EMAIL` | ✅ prod | Email address that receives new inquiry notifications. |
| `EMAIL_FROM` | ✅ prod | Sender address, e.g. `Elty The RP <no-reply@eltytherp.com>`. Must be verified in Resend. |
| `NEWSLETTER_PROVIDER` | — | `buttondown` or `null` (default). |
| `BUTTONDOWN_API_KEY` | prod if Buttondown | Buttondown API key. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | — | Cloudflare Turnstile site key. Leave empty to skip spam protection in dev. |
| `TURNSTILE_SECRET_KEY` | prod | Cloudflare Turnstile secret key. |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | — | Your Plausible domain, e.g. `eltytherp.com`. Leave empty to disable analytics. |
| `SENTRY_DSN` | — | Sentry project DSN for server-side error capture. |
| `NEXT_PUBLIC_SENTRY_DSN` | — | Sentry project DSN for client-side error capture (may be the same). |
| `BLOB_READ_WRITE_TOKEN` | prod | Vercel Blob read-write token. Leave empty to use local disk storage. |
| `OWNER_EMAIL` | seed | Email for the owner user created by the seeder. |
| `OWNER_PASSWORD` | seed | Password for the owner user created by the seeder. Change immediately after first login. |
| `CRON_SECRET` | ✅ | Bearer token for `/api/cron` and `/api/dev/seed`. Set a Vercel Cron job to call `/api/cron` every 5 minutes with `Authorization: Bearer <CRON_SECRET>`. |
| `SEED_SECRET` | — | Optional override for `/api/dev/seed` authorization. Falls back to `CRON_SECRET`. |
| `LOG_LEVEL` | — | Pino log level: `info` (default), `debug`, `warn`, `error`. |
