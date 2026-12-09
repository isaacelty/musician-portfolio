import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 1800, // 30 minutes idle window (AC-10.1.3)
    maxLoginAttempts: 10,
    lockTime: 15 * 60 * 1000, // 15 min (AC-10.1.1)
    useAPIKey: false,
  },
  admin: {
    defaultColumns: ['email', 'role', 'name'],
    useAsTitle: 'email',
  },
  access: {
    // collection-level access (boolean form for auth collections)
    admin: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user && (req.user as { role?: string }).role === 'owner'),
    delete: ({ req }) => Boolean(req.user && (req.user as { role?: string }).role === 'owner'),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user && (req.user as { role?: string }).role === 'owner'),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      access: { update: ({ req }) => Boolean(req.user && (req.user as { role?: string }).role === 'owner') }, // editors cannot self-promote
      options: [
        { label: 'Owner', value: 'owner' },
        { label: 'Editor', value: 'editor' },
      ],
    },
    {
      name: 'totpEnabled',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
  ],
  timestamps: true,
}
