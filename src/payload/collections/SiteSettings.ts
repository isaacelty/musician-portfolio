import type { CollectionConfig } from 'payload'
import { ownerOnly, isOwnerOrEditor } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const SiteSettings: CollectionConfig = {
  slug: 'siteSettings',
  labels: { singular: 'Site Settings', plural: 'Site Settings' },
  admin: { useAsTitle: 'siteName' },
  access: {
    create: ownerOnly,
    delete: () => false,
    read: () => true, // public read: nav, footer, theme need to render everywhere
    update: isOwnerOrEditor, // editors can update content-ish settings but see role gating note
  },
  versions: { drafts: false },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Elty The RP' },
    { name: 'tagline', type: 'text', defaultValue: 'Producer & CMO at Natgas' },
    { name: 'ownerName', type: 'text', defaultValue: 'Elty The RP' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        { name: 'platform', type: 'select', options: ['instagram', 'x', 'youtube', 'spotify', 'soundcloud', 'tiktok', 'linkedin'], required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'seoDefaults',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
        { name: 'ogImage', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'themeTokens',
      type: 'group',
      fields: [
        { name: 'accent', type: 'text', admin: { description: 'Hex, e.g. #7c3aed' } },
        { name: 'bgDark', type: 'text' },
        { name: 'bgLight', type: 'text' },
      ],
    },
    {
      name: 'nav',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
      ],
    },
    {
      name: 'footer',
      type: 'group',
      fields: [
        { name: 'blurb', type: 'textarea' },
        { name: 'copyright', type: 'text' },
        { name: 'contactEmail', type: 'email' },
      ],
    },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
}
