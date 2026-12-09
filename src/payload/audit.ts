import type { Config, Plugin } from 'payload'

// Plugin: write an immutable audit record for every authenticated content change (AC-10.4.1)
export const auditPlugin =
  (): Plugin =>
  (incoming: Config): Config => ({
    ...incoming,
    collections: (incoming.collections ?? []).map((collection) => {
      if (collection.slug === 'auditLogs' || collection.slug === 'subscribers' || collection.auth) {
        return collection
      }
      const afterChange = collection.hooks?.afterChange ?? []
      return {
        ...collection,
        hooks: {
          ...collection.hooks,
          afterChange: [
            ...afterChange,
            async ({ doc, operation, req, collection: col }) => {
              const user = req.user as { id?: string; email?: string } | null
              if (!user) return doc
              try {
                await req.payload.create({
                  collection: 'auditLogs',
                  data: {
                    summary: `${operation} ${col.slug} ${String(doc?.id ?? '')} by ${user.email}`,
                    actorId: String(user.id ?? ''),
                    actorEmail: user.email ?? 'unknown',
                    action: operation ?? 'update',
                    collectionName: col.slug,
                    docId: String(doc?.id ?? ''),
                    diff: {
                      _status: doc?._status,
                      title: doc?.title ?? doc?.label ?? doc?.siteName ?? doc?.sourceName ?? null,
                      slug: doc?.slug ?? null,
                    },
                  },
                })
              } catch (err) {
                req.payload.logger.error({ msg: 'audit write failed', err })
              }
              return doc
            },
          ],
        },
      }
    }),
  })
