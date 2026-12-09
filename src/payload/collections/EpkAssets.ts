import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor } from '../access'
import { revalidateAfterChange } from '../afterChange'

export const EpkAssets: CollectionConfig = {
  slug: 'epkAssets',
  labels: { singular: 'EPK Asset', plural: 'EPK Assets' },
  admin: { useAsTitle: 'label', defaultColumns: ['label', 'kind', '_status'] },
  access: {
    create: isOwnerOrEditor,
    delete: isOwnerOrEditor,
    read: () => true, // EPK assets are public downloads (AC-4.1.2)
    update: isOwnerOrEditor,
  },
  versions: { drafts: true },
  fields: [
    { name: 'label', type: 'text', required: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['onesheet', 'photos_zip', 'logo', 'tech_rider', 'bio_pdf'],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    { name: 'notes', type: 'textarea' },
  ],
  hooks: {
    afterChange: [({ doc, previousDoc, collection }) => revalidateAfterChange({ doc, previousDoc, collection })],
  },
}
