'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { normalizeEmail } from '@/auth/tokens'
import { AVATAR_KEYS } from '@/lib/avatars'
import { FeedbackInput, fieldErrors, type FieldErrors } from '@/lib/forms'
import { getViewer, payloadClient } from '@/lib/data'

export type FormState = { status: 'idle' } | { status: 'ok'; message: string } | { status: 'error'; message: string }

const Email = z.string().trim().email('Enter an email like you@email.com').max(254)
const Source = z.enum(['footer', 'section']).catch('footer')

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  // A field real visitors never see. Bots fill it in and get the same answer.
  if (String(form.get('website') ?? '').trim()) return { status: 'ok', message: "You're on the list for the next drop." }
  const parsed = Email.safeParse(form.get('email'))
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Enter a valid email' }
  const payload = await payloadClient()
  const email = normalizeEmail(parsed.data)
  const existing = await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  const found = existing.docs[0]
  if (!found) await payload.create({ collection: 'subscribers', data: { email, subscribed: true, source: Source.parse(form.get('source')) }, overrideAccess: true })
  // Signing up again after leaving puts them back on the list.
  else if (found.subscribed === false) await payload.update({ collection: 'subscribers', id: found.id, data: { subscribed: true }, overrideAccess: true })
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

export type ContactState =
  | { status: 'idle' }
  | { status: 'ok' }
  | { status: 'error'; message: string; errors: FieldErrors; values: Record<string, string> }

const MESSAGES_PER_HOUR = 5

/** The contact form. Anything the schema rejects comes back beside its field, with what the visitor typed, so nothing is lost. */
export async function sendFeedback(_prev: ContactState, form: FormData): Promise<ContactState> {
  // A field real visitors never see. Bots fill it in; they get the same "sent" answer and nothing is stored.
  if (String(form.get('website') ?? '').trim()) return { status: 'ok' }

  const values = Object.fromEntries(['name', 'email', 'topic', 'message'].map((key) => [key, String(form.get(key) ?? '')]))
  const parsed = FeedbackInput.safeParse(values)
  if (!parsed.success) return { status: 'error', message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error), values }

  const payload = await payloadClient()
  const email = normalizeEmail(parsed.data.email)
  const recent = await payload.count({
    collection: 'feedback',
    where: { and: [{ email: { equals: email } }, { createdAt: { greater_than: new Date(Date.now() - 3600_000).toISOString() } }] },
    overrideAccess: true,
  })
  if (recent.totalDocs >= MESSAGES_PER_HOUR) return { status: 'error', message: 'You have sent a few messages already. Please try again in an hour.', errors: {}, values }

  await payload.create({ collection: 'feedback', data: { ...parsed.data, email, status: 'new' }, overrideAccess: true })
  return { status: 'ok' }
}
