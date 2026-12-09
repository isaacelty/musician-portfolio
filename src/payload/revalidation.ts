// Map from collection slug to public routes that must be revalidated on publish.
// AC-10.2.2, AC-11.1.3

export const REVALIDATION_MAP: Record<string, string[]> = {
  releases: ['/work', '/sitemap.xml'],
  pressQuotes: ['/', '/epk', '/sitemap.xml'],
  bioContent: ['/about', '/sitemap.xml'],
  epkAssets: ['/epk', '/sitemap.xml'],
  pages: ['/sitemap.xml'],
  siteSettings: ['/'],
  inquiries: [],
  subscribers: [],
  media: [],
  users: [],
}

export function routesForCollection(slug: string, doc?: { slug?: string; _status?: string }): string[] {
  const base = REVALIDATION_MAP[slug] ?? []
  if (slug === 'releases' && doc?.slug) {
    base.unshift(`/work/${doc.slug}`)
  }
  if (slug === 'pages' && doc?.slug) {
    base.unshift(`/${doc.slug}`)
  }
  return base
}
