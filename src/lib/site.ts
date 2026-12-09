import { getPayloadSafe } from './payload'

export type SiteSettings = {
  id: number
  siteName: string
  tagline?: string
  ownerName?: string
  socials?: { platform: string; url: string }[]
  nav?: { label: string; href: string }[]
  footer?: { blurb?: string; copyright?: string; contactEmail?: string }
  themeTokens?: { accent?: string; bgDark?: string; bgLight?: string }
  seoDefaults?: {
    title?: string
    description?: string
    ogImage?: { url: string } | null
  }
}

const DEFAULTS: SiteSettings = {
  id: 0,
  siteName: 'Elty The RP',
  tagline: 'Producer & CMO at Natgas',
  ownerName: 'Elty The RP',
  nav: [
    { label: 'Work', href: '/work' },
    { label: 'About', href: '/about' },
    { label: 'EPK', href: '/epk' },
    { label: 'Contact', href: '/contact' },
  ],
  socials: [],
  footer: {
    blurb: 'Producer & CMO at Natgas. Records that move culture.',
    copyright: `© ${new Date().getFullYear()} Elty The RP`,
    contactEmail: 'booking@eltytherp.com',
  },
}

export const getSiteSettings = async (): Promise<SiteSettings> => {
  const payload = await getPayloadSafe()
  if (!payload) return DEFAULTS
  try {
    const { docs } = await payload.find({ collection: 'siteSettings', limit: 1 })
    if (docs[0]) return docs[0] as unknown as SiteSettings
  } catch {
    // DB reachable but query failed — fall back gracefully
  }
  return DEFAULTS
}
