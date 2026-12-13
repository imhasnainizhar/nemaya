import 'server-only'

import { notFound } from 'next/navigation'

import { getViewer } from '@/lib/data'
import type { User } from '@/payload-types'

/**
 * Admin-only pages answer 404 to everyone else, signed in or not, so their addresses give nothing away.
 * Admins reach them from the site after signing in with an admin email.
 */
export async function adminOr404(): Promise<User> {
  const viewer = await getViewer()
  if (!viewer || viewer.role !== 'admin') notFound()
  return viewer
}
