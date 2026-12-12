import type { AuthStrategy } from 'payload'

import { SESSION_COOKIE, keyedHash } from './tokens'

const readCookie = (header: string | null, name: string): string | undefined => {
  if (!header) return undefined
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

export const emailCodeStrategy: AuthStrategy = {
  name: 'email-code',
  authenticate: async ({ payload, headers }) => {
    const token = readCookie(headers.get('cookie'), SESSION_COOKIE)
    if (!token) return { user: null }

    const found = await payload.find({
      collection: 'sessions',
      where: {
        and: [{ tokenHash: { equals: keyedHash('session', token) } }, { expiresAt: { greater_than: new Date().toISOString() } }],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })
    const session = found.docs[0]
    if (!session) return { user: null }

    const userId = typeof session.user === 'object' ? session.user.id : session.user
    const user = await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true, disableErrors: true })
    if (!user) return { user: null }

    return { user: { ...user, collection: 'users', _strategy: 'email-code' } }
  },
}
