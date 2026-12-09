# Deployment & Runbook

## First deployment checklist

1. Create a [Neon](https://neon.tech) project. Copy the connection string to `DATABASE_URL`.
2. Create a [Vercel Blob](https://vercel.com/storage/blob) store. Copy `BLOB_READ_WRITE_TOKEN`.
3. Set all production env vars in Vercel project settings (see [env-reference.md](./env-reference.md)).
4. Add Vercel Cron job: `GET /api/cron` every 5 min, header `Authorization: Bearer <CRON_SECRET>`.
5. Push `main` branch — Vercel builds and deploys automatically.
6. After first deploy, run the seeder once:
   ```bash
   curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://eltytherp.com/api/dev/seed
   ```
7. Sign in at `https://eltytherp.com/admin`, change the owner password.
8. Remove or protect the `/api/dev/seed` route in production (disable by unsetting `SEED_SECRET`).

## CI pipeline (GitHub Actions)

| Job | Trigger | What it does |
|---|---|---|
| lint-typecheck | push/PR | ESLint + tsc --noEmit |
| unit-tests | push/PR | Vitest (no DB needed) |
| build | after tests | `npm run build` with real Postgres |
| lighthouse | PR only | LH CI against 3 pages |
| security | push/PR | npm audit (high severity) |

## Monitoring

- **Sentry**: errors stream to your Sentry project tagged with the deploy SHA.
- **Health endpoint**: `GET /api/health` returns `{"status":"ok"}`. Ping it every 5 min from BetterStack or a GH Actions schedule.
- **Logs**: structured JSON via pino; visible in Vercel Log Explorer.

## Database migrations (production)

Payload uses Drizzle under the hood. Schema is auto-pushed in `development` (`push: true`).

For production, generate and apply migrations:
```bash
# locally (requires DB access)
npx payload migrate:create --name <description>  # generates a migration file
npx payload migrate                              # applies pending migrations
```

The deploy script should run `payload migrate` before `next start`.

## Rollback

If a deployment breaks:
1. In Vercel dashboard, find the previous successful deployment and click **Promote to Production**.
2. If the schema changed, restore from Neon PITR (Point-in-Time Recovery) to the matching restore point.

## Secrets rotation

1. Generate a new `PAYLOAD_SECRET` and `PREVIEW_SECRET`.
2. Update in Vercel environment variables.
3. Redeploy. All existing sessions are invalidated — users must log in again.

## OWASP ASVS L1 checklist (run before each major release)

- [ ] All API routes validate input with Zod
- [ ] Rate limiting active on `/api/contact` and `/api/newsletter`
- [ ] Turnstile active on contact form in production
- [ ] CSP header present and correct (`Content-Security-Policy` in response headers)
- [ ] `X-Content-Type-Options: nosniff` present
- [ ] `Referrer-Policy` present
- [ ] HSTS present in production
- [ ] No secrets in source code or logs (audit with `git grep -i "secret\|password\|token"`)
- [ ] `npm audit --audit-level=high` passes
- [ ] Admin panel requires authentication (test unauthenticated access returns 401/redirect)
