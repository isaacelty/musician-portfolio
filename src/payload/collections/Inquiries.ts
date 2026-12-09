import type { CollectionConfig } from 'payload'
import { isOwnerOrEditor, isOwner } from '../access'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: { useAsTitle: 'subject', defaultColumns: ['name', 'email', 'type', 'status', 'createdAt'] },
  access: {
    create: () => true, // set by /api/contact only, but keep for flexibility
    read: isOwnerOrEditor, // private inbox
    update: isOwnerOrEditor,
    delete: isOwner,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: ['booking', 'collab', 'press', 'licensing', 'other'],
    },
    { name: 'subject', type: 'text' },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      options: ['new', 'replied', 'archived'],
    },
    { name: 'ipHash', type: 'text', admin: { hidden: true } },
    { name: 'userAgent', type: 'text', admin: { hidden: true } },
  ],
  timestamps: true,
}
