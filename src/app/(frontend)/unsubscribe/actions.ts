'use server'

import { z } from 'zod'

import { normalizeEmail } from '@/auth/tokens'
import { payloadClient } from '@/lib/data'
import { unsubscribeTokenMatches } from '@/lib/newsletter'

const Request = z.object({ e: z.string().trim().email().max(254), t: z.string().min(10).max(200) })

export type UnsubscribeState = { status: 'idle' } | { status: 'done' } | { status: 'error' }

/** Takes the address off the newsletter list and clears the "drop emails" switch on any account with it. */
export async function unsubscribe(_prev: UnsubscribeState, form: FormData): Promise<UnsubscribeState> {
  const parsed = Request.safeParse({ e: form.get('e'), t: form.get('t') })
  if (!parsed.success || !unsubscribeTokenMatches(parsed.data.e, parsed.data.t)) return { status: 'error' }
  const email = normalizeEmail(parsed.data.e)
  const payload = await payloadClient()
  await payload.update({ collection: 'subscribers', where: { email: { equals: email } }, data: { subscribed: false }, overrideAccess: true })
  await payload.update({ collection: 'users', where: { email: { equals: email } }, data: { newsletter: false }, overrideAccess: true })
  return { status: 'done' }
}
