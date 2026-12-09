import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

import { Users } from './payload/collections/Users'
import { Media } from './payload/collections/Media'
import { Releases } from './payload/collections/Releases'
import { PressQuotes } from './payload/collections/PressQuotes'
import { BioContent } from './payload/collections/BioContent'
import { EpkAssets } from './payload/collections/EpkAssets'
import { Pages } from './payload/collections/Pages'
import { SiteSettings } from './payload/collections/SiteSettings'
import { Inquiries } from './payload/collections/Inquiries'
import { Subscribers } from './payload/collections/Subscribers'
import { AuditLogs } from './payload/collections/AuditLogs'
import { auditPlugin } from './payload/audit'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Releases,
    PressQuotes,
    BioContent,
    EpkAssets,
    Pages,
    SiteSettings,
    Inquiries,
    Subscribers,
    AuditLogs,
  ],  plugins: [
    auditPlugin(),
    ...(hasBlob && process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            token: process.env.BLOB_READ_WRITE_TOKEN,
            collections: { media: true },
          }),
        ]
      : []),
  ],
  secret: process.env.PAYLOAD_SECRET || 'dev-secret-not-for-production',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@127.0.0.1:5433/elty',
      // Supabase and most hosted Postgres providers require SSL
      ssl: process.env.DATABASE_URL?.includes('supabase.co') || process.env.DATABASE_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false,
    },
    // Dev: schema auto-push. Prod: also auto-push on first deploy (Supabase/Neon have empty DBs).
    push: true,
  }),
  telemetry: false,
  upload: {
    limits: { fileSize: 50_000_000 },
  },
})
