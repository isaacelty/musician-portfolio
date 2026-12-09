import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const PressQuotes: CollectionConfig = {
  slug: 'pressQuotes',
  admin: { useAsTitle: 'sourceName', defaultColumns: ['sourceName', 'quote', '_status'] },
  access: {
    create: isOwnerOrEditor,
    delete: isOwnerOrEditor,
    read: () => true, // drafts are automatically excluded from public queries
    update: isOwnerOrEditor,
  },
  versions: { drafts: true },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'sourceName', type: 'text', required: true },
    { name: 'sourceUrl', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media', filterOptions: { kind: { equals: 'image' } } },
    { name: 'sortOrder', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
}
