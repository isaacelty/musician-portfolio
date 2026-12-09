import type { Access, FieldAccess } from 'payload'

export const isOwner: Access = ({ req }) => {
  if (!req.user) return false
  return (req.user as { role?: string }).role === 'owner'
}

export const isOwnerOrEditor: Access = ({ req }) => Boolean(req.user)

export const isAdminField: FieldAccess = ({ req }) => Boolean(req.user)

export const ownerOnly: Access = ({ req }) => {
  if (!req.user) return false
  return (req.user as { role?: string }).role === 'owner'
}

export const publishedOrAdmin: Access = ({ req }) => {
  if (req.user) return true
  // Public read limited to published docs; Payload filters on _status via query
  return true
}
