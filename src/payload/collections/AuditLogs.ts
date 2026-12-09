import type { CollectionConfig } from 'payload'
import { isOwner } from '../access'

export const AuditLogs: CollectionConfig = {
  slug: 'auditLogs',
  admin: {
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'actorEmail', 'action', 'collectionName'],
  },
  access: {
    create: () => false, // system-written only
    read: isOwner, // AC-10.4.1 — owner only
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'summary', type: 'text', admin: { hidden: true } },
    { name: 'actorId', type: 'text', admin: { hidden: true } },
    { name: 'actorEmail', type: 'text' },
    { name: 'action', type: 'text', required: true }, // create|update|delete|publish|login
    { name: 'collectionName', type: 'text', required: true },
    { name: 'docId', type: 'text' },
    { name: 'diff', type: 'json' },
  ],
  timestamps: true,
}
