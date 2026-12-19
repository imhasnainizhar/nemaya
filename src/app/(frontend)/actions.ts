'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { normalizeEmail } from '@/auth/tokens'
import { AVATAR_KEYS } from '@/lib/avatars'
import { getViewer, payloadClient } from '@/lib/data'

export type FormState = { status: 'idle' } | { status: 'ok'; message: string } | { status: 'error'; message: string }

const Email = z.string().trim().email('Enter an email like you@email.com').max(254)

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = Email.safeParse(form.get('email'))
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Enter a valid email' }
  const payload = await payloadClient()
  const email = normalizeEmail(parsed.data)
  const existing = await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  if (!existing.docs[0]) await payload.create({ collection: 'subscribers', data: { email }, overrideAccess: true })
  return { status: 'ok', message: "You're on the list for the next drop." }
}

export async function toggleWishlist(productId: number): Promise<{ saved: boolean } | { error: 'signed-out' }> {
  const id = z.number().int().positive().parse(productId)
  const viewer = await getViewer()
  if (!viewer) return { error: 'signed-out' }
  const payload = await payloadClient()
  const current = (viewer.wishlist ?? []).map((item) => (typeof item === 'object' ? item.id : item))
  const saved = !current.includes(id)
  await payload.update({
    collection: 'users',
    id: viewer.id,
    data: { wishlist: saved ? [...current, id] : current.filter((item) => item !== id) },
    overrideAccess: true,
  })
  revalidatePath('/account')
  return { saved }
}

const Profile = z.object({ name: z.string().trim().max(80), newsletter: z.boolean(), avatar: z.enum(AVATAR_KEYS).nullable() })

export async function updateProfile(input: { name: string; newsletter: boolean; avatar: string | null }): Promise<FormState> {
  const parsed = Profile.safeParse(input)
  if (!parsed.success) return { status: 'error', message: 'Check your name (up to 80 characters) and picture.' }
  const viewer = await getViewer()
  if (!viewer) return { status: 'error', message: 'Sign in again to save changes.' }
  const payload = await payloadClient()
  await payload.update({ collection: 'users', id: viewer.id, data: parsed.data, overrideAccess: true })
  revalidatePath('/account')
  return { status: 'ok', message: 'Saved' }
}
