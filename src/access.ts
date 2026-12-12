import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const isAdminUser = (user: PayloadRequest['user']): boolean =>
  Boolean(user && user.collection === 'users' && user.role === 'admin')

export const adminOnly: Access = ({ req }) => isAdminUser(req.user)

export const adminFieldOnly: FieldAccess = ({ req }) => isAdminUser(req.user)

export const anyone: Access = () => true

export const nobody: Access = () => false

export const adminOrSelf: Access = ({ req }) => {
  if (isAdminUser(req.user)) return true
  if (!req.user) return false
  return { id: { equals: req.user.id } }
}

export const adminOrOwner: Access = ({ req }) => {
  if (isAdminUser(req.user)) return true
  if (!req.user) return false
  return { customer: { equals: req.user.id } }
}

export const publishedOrAdmin: Access = ({ req }) => {
  if (isAdminUser(req.user)) return true
  return { _status: { equals: 'published' } }
}
