import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const Releases: CollectionConfig = {
  slug: 'releases',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'releaseType', 'year', '_status'],
    preview: (doc: Record<string, unknown>) => `/api/preview?collection=releases&id=${doc?.id ?? ''}`,
  },
  access: {
    create: isOwnerOrEditor,
    delete: isOwnerOrEditor,
    read: () => true, // drafts are automatically excluded from public queries
    update: isOwnerOrEditor,
  },
  versions: {
    drafts: { validate: false },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      admin: { position: 'sidebar' },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            value ||
            String(data?.title ?? '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, ''),
        ],
      },
    },
    {
      name: 'releaseType',
      type: 'select',
      required: true,
      options: ['album', 'single', 'ep', 'beat_pack', 'production_credit'],
    },
    { name: 'role', type: 'text', required: true, defaultValue: 'Producer' },
    { name: 'year', type: 'number', required: true },
    { name: 'label', type: 'text' },
    { name: 'genre', type: 'text' },
    { name: 'tags', type: 'array', fields: [{ name: 'tag', type: 'text' }] },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { kind: { equals: 'image' } },
    },
    {
      name: 'description',
      type: 'richText',
      editor: lexicalEditor(),
    },
    { name: 'spotifyUrl', type: 'text' },
    { name: 'soundcloudUrl', type: 'text' },
    { name: 'appleMusicUrl', type: 'text' },
    { name: 'bandcampUrl', type: 'text' },
    { name: 'youtubeUrl', type: 'text' },
    {
      name: 'audioPreview',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { kind: { equals: 'audio' } },
    },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    // SEO overrides
    { name: 'seoTitle', type: 'text' },
    { name: 'seoDescription', type: 'textarea' },
    {
      name: 'publishAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: 'Scheduled publish time; leave empty for immediate publish.',
      },
    },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
  timestamps: true,
}
