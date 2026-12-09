import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor, isOwner } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'] },
  access: {
    create: isOwnerOrEditor,
    delete: isOwner,
    read: () => true, // drafts are automatically excluded from public queries
    update: isOwnerOrEditor,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, admin: { position: 'sidebar' } },
    { name: 'seoTitle', type: 'text' },
    { name: 'seoDescription', type: 'textarea' },
    { name: 'content', type: 'richText', editor: lexicalEditor() },
    { name: 'lastUpdated', type: 'date', admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
}
