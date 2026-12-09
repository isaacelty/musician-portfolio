import { revalidatePath, revalidateTag } from 'next/cache'
import { routesForCollection } from './revalidation'

// Shared afterChange hook for publish-aware collections (AC-10.2.2)
export const revalidateAfterChange = async ({
  doc,
  previousDoc,
  collection,
}: {
  doc: Record<string, unknown>
  previousDoc?: Record<string, unknown>
  collection?: { slug: string }
}) => {
  const slug = collection?.slug
  if (!slug) return
  const nowPublished = doc._status === 'published'
  const wasPublished = previousDoc?._status === 'published'
  if (!nowPublished && !wasPublished) return

  const routes = routesForCollection(slug, doc as { slug?: string })
  for (const route of routes) {
    try {
      revalidatePath(route)
    } catch {
      // revalidatePath unavailable outside request scope (e.g. during seed) — safe to skip
    }
  }
  revalidateTag('sitemap')
  revalidateTag('payload')
  return doc
}
