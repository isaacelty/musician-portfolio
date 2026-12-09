import { getPayload } from 'payload'
import config from './payload.config'
export async function seedContent() {
  const payload = await getPayload({ config })
  const log = (...args: unknown[]) => console.log(...args)

  // Owner
  const ownerEmail = process.env.OWNER_EMAIL || 'owner@eltytherp.com'
  const ownerPassword = process.env.OWNER_PASSWORD || 'Elty-Dev-2026!strong'
  const { docs: existingUsers } = await payload.find({ collection: 'users', limit: 1 })
  if (!existingUsers.length) {
    await payload.create({
      collection: 'users',
      data: { email: ownerEmail, password: ownerPassword, role: 'owner', name: 'Elty The RP' },
    })
    console.log('owner created:', ownerEmail)
  }

  // Editor
  const { docs: editors } = await payload.find({ collection: 'users', where: { email: { equals: 'editor@eltytherp.com' } }, limit: 1 })
  if (!editors.length) {
    await payload.create({
      collection: 'users',
      data: { email: 'editor@eltytherp.com', password: 'Editor-Dev-2026!strong', role: 'editor', name: 'Editor' },
    })
  }

  // Settings
  const { docs: existingSettings } = await payload.find({ collection: 'siteSettings', limit: 1 })
  if (!existingSettings.length) {
    await payload.create({
      collection: 'siteSettings',
      data: {
        siteName: 'Elty The RP',
        tagline: 'Producer & CMO at Natgas',
        ownerName: 'Elty The RP',
        socials: [
          { platform: 'instagram', url: 'https://instagram.com/eltytherp' },
          { platform: 'spotify', url: 'https://open.spotify.com/artist/elty-the-rp' },
          { platform: 'youtube', url: 'https://youtube.com/@eltytherp' },
          { platform: 'soundcloud', url: 'https://soundcloud.com/eltytherp' },
        ],
        seoDefaults: {
          title: 'Elty The RP — Producer & CMO at Natgas',
          description: 'Official portfolio: releases, productions, press and booking for Elty The RP.',
        },
        themeTokens: { accent: '#7c3aed' },
        nav: [
          { label: 'Work', href: '/work' },
          { label: 'About', href: '/about' },
          { label: 'EPK', href: '/epk' },
          { label: 'Contact', href: '/contact' },
        ],
        footer: {
          blurb: 'Producer & CMO at Natgas. Records that move culture.',
          copyright: '© 2026 Elty The RP',
          contactEmail: 'booking@eltytherp.com',
        },
      },
    })
  }

  // Releases
  const seedReleases = [
    { title: 'Gasoline Dreams', releaseType: 'album', role: 'Producer', year: 2025, label: 'Natgas Records', genre: 'Hip-Hop', tags: [{ tag: 'album' }, { tag: 'natgas' }], featured: true, description: { root: { type: 'root', children: [{ type: 'paragraph', children: [{ text: 'Debut studio album — 14 tracks of pressure-cooked street anthems.' }] }] } } },
    { title: 'Midnight In The City', releaseType: 'single', role: 'Producer, Mixing', year: 2025, label: 'Natgas Records', genre: 'Afrobeat', tags: [{ tag: 'single' }, { tag: 'afrobeat' }], featured: true },
    { title: 'Natgas Sessions Vol. 1', releaseType: 'ep', role: 'Executive Producer', year: 2024, label: 'Natgas Records', genre: 'Trap', tags: [{ tag: 'ep' }, { tag: 'sessions' }], featured: true },
    { title: 'Concrete Roses', releaseType: 'production_credit', role: 'Producer', year: 2024, label: 'Independent', genre: 'R&B', tags: [{ tag: 'rnb' }, { tag: 'placement' }] },
    { title: 'High Octane', releaseType: 'beat_pack', role: 'Producer', year: 2023, genre: 'Drill', tags: [{ tag: 'beats' }, { tag: 'drill' }] },
    { title: 'Late Nights, Early Wins', releaseType: 'album', role: 'Producer, Songwriter', year: 2023, label: 'Natgas Records', genre: 'Hip-Hop', tags: [{ tag: 'album' }] },
    { title: 'Palm Wine & Pressure', releaseType: 'ep', role: 'Producer', year: 2022, genre: 'Afro-Fusion', tags: [{ tag: 'ep' }, { tag: 'afrofusion' }] },
    { title: 'First Spark', releaseType: 'single', role: 'Producer', year: 2021, genre: 'Hip-Hop', tags: [{ tag: 'single' }, { tag: 'debut' }] },
  ]
  const { docs: existingReleases } = await payload.find({ collection: 'releases', limit: 1 })
  if (!existingReleases.length) {
    for (const r of seedReleases) {
      await payload.create({ collection: 'releases', data: { ...r, _status: 'published' }, draft: false })
    }
    console.log('releases seeded:', seedReleases.length)
  }

  // Press quotes
  const { docs: existingQuotes } = await payload.find({ collection: 'pressQuotes', limit: 1 })
  if (!existingQuotes.length) {
    for (const [i, q] of [
      { quote: 'Elty The RP doesn\u2019t make beats, he makes weather systems.', sourceName: 'The Culture Ledger' },
      { quote: 'The most quietly influential producer of the Natgas era.', sourceName: 'Rolling Drums Magazine' },
      { quote: 'Every record he touches comes out the other side twice as alive.', sourceName: 'Beats & Boardrooms' },
    ].entries()) {
      await payload.create({ collection: 'pressQuotes', data: { ...q, sortOrder: i, _status: 'published' } })
    }
  }

  // Bio
  const { docs: existingBio } = await payload.find({ collection: 'bioContent', limit: 1 })
  if (!existingBio.length) {
    await payload.create({
      collection: 'bioContent',
      data: {
        _status: 'published',
        shortBio: 'Elty The RP is a producer and the CMO of Natgas, shaping the sound and the strategy behind some of the decade\u2019s most talked-about records.',
        longBio: {
          root: {
            type: 'root',
            children: [
              { type: 'paragraph', children: [{ text: 'Elty The RP started making beats on a borrowed laptop in a crowded apartment, trading productions for studio time. A decade later he is the producer and chief marketing officer behind Natgas \u2014 the label and creative house known as much for its sharp campaigns as its sound.' }] },
              { type: 'paragraph', children: [{ text: 'His production signature \u2014 warm low end, restless percussion, hooks that feel like slogans \u2014 has carried albums, singles and collaborations across hip-hop, afrobeat and R&B, amassing millions of streams and a reputation as a studio closer.' }] },
              { type: 'paragraph', children: [{ text: 'As CMO at Natgas he has built release campaigns from the ground up, pairing records with culture-first storytelling. Off the clock he mentors young producers through the Natgas Open Studio program.' }] },
            ],
          },
        },
        timeline: [
          { year: '2026', highlight: 'Natgas Sessions goes international with a 3-city listening tour.' },
          { year: '2025', highlight: 'Gasoline Dreams debuts; executive-produced the full album cycle.' },
          { year: '2024', highlight: 'Promoted to CMO of Natgas; led the label\u2019s biggest year yet.' },
          { year: '2023', highlight: 'Late Nights, Early Wins crosses 20M streams.' },
          { year: '2021', highlight: 'First Spark \u2014 first official release under the Natgas banner.' },
          { year: '2019', highlight: 'First placements with major-label artists.' },
        ],
        awards: [
          { year: '2025', title: 'Producer of the Year', organization: 'Urban Audio Awards' },
          { year: '2024', title: 'Best Afrobeats Crossover (Midnight In The City)', organization: 'National Music Critics Circle' },
          { year: '2023', title: 'Label Campaign of the Year (Natgas)', organization: 'Marketing In Music Summit' },
        ],
      },
    })
  }

  // Legal pages
  const legalPages = [
    { slug: 'privacy', title: 'Privacy Policy', seoDescription: 'How this site handles your data.', content: { root: { type: 'root', children: [
      { type: 'heading', tag: 'h2', children: [{ text: 'What we collect' }] },
      { type: 'paragraph', children: [{ text: 'We store only what you give us: contact form submissions (name, email, message) and newsletter signups. We run privacy-friendly analytics (Plausible) that do not use cookies and do not store IP addresses. Third-party players (Spotify, YouTube, etc.) load only when you click them, at which point their own privacy policies apply.' }] },
      { type: 'heading', tag: 'h2', children: [{ text: 'Your rights' }] },
      { type: 'paragraph', children: [{ text: 'You can request access, correction or deletion of your data any time via the contact form. We honour GDPR-style requests within 30 days.' }] },
    ] } } },
    { slug: 'terms', title: 'Terms of Use', seoDescription: 'Terms of use for this site.', content: { root: { type: 'root', children: [
      { type: 'paragraph', children: [{ text: 'All music, text and images on this site are the property of Elty The RP and Natgas unless otherwise credited. You may not reuse them commercially without written permission. Use of the contact form is subject to good-faith use; abuse is rate limited and blocked.' }] },
    ] } } },
  ]
  for (const p of legalPages) {
    const { docs } = await payload.find({ collection: 'pages', where: { slug: { equals: p.slug } }, limit: 1 })
    if (!docs.length) {
      await payload.create({ collection: 'pages', data: { ...p, _status: 'published', lastUpdated: new Date().toISOString() } })
    }
  }

  log('Seed complete.')
  return { ok: true }
}
