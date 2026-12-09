import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor, isOwner } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const BioContent: CollectionConfig = {
  slug: 'bioContent',
  labels: { singular: 'Bio', plural: 'Bio Content' },
  admin: { useAsTitle: 'id' },
  access: {
    create: isOwnerOrEditor,
    delete: isOwner,
    read: () => true, // drafts are automatically excluded from public queries
    update: isOwnerOrEditor,
  },
  versions: { drafts: true },
  fields: [
    { name: 'shortBio', type: 'textarea', required: true },
    { name: 'longBio', type: 'richText', editor: lexicalEditor() },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { kind: { equals: 'image' } },
    },
    {
      name: 'timeline',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'highlight', type: 'text', required: true },
      ],
    },
    {
      name: 'awards',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'organization', type: 'text' },
      ],
    },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
}
