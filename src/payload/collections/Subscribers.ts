import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor } from '../access'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'syncStatus', 'createdAt'] },
  access: {
    create: () => true, // /api/newsletter only (rate limited)
    read: isOwnerOrEditor,
    update: isOwnerOrEditor,
    delete: isOwnerOrEditor,
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'providerId', type: 'text', admin: { hidden: true } },
    {
      name: 'syncStatus',
      type: 'select',
      defaultValue: 'pending',
      admin: { position: 'sidebar' },
      options: ['pending', 'synced', 'failed'],
    },
    { name: 'source', type: 'text', defaultValue: 'site' },
  ],
  timestamps: true,
}
