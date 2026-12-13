import type { Payload } from 'payload'

import { roleOnSignIn } from './admins'

import {
  CODE_MAX_ATTEMPTS,
  CODE_RESEND_MS,
  CODE_TTL_MS,
  SESSION_TTL_MS,
  hashesMatch,
  keyedHash,
  newCode,
  newSessionToken,
} from './tokens'

export type RequestCodeResult = { ok: true; resendAt: number } | { ok: false; reason: 'too-soon'; resendAt: number }

export type VerifyCodeResult =
  | { ok: true; sessionToken: string; expiresAt: Date; isNewAccount: boolean }
  | { ok: false; reason: 'wrong'; attemptsLeft: number }
  | { ok: false; reason: 'expired' | 'locked' }

const codeEmail = (code: string) => ({
  subject: `${code} is your nemaya sign-in code`,
  text: `Your nemaya sign-in code is ${code}.\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.`,
  html: `<div style="font-family:Inter,Arial,sans-serif;color:#151412;padding:24px"><p style="margin:0 0 16px">Your nemaya sign-in code</p><p style="margin:0 0 16px;font-size:32px;letter-spacing:8px;font-weight:600">${code}</p><p style="margin:0;color:#6B675F">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p></div>`,
})

export async function requestCode(payload: Payload, email: string, now = new Date()): Promise<RequestCodeResult> {
  const latest = await payload.find({
    collection: 'login-codes',
    where: { email: { equals: email } },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const previous = latest.docs[0]
  if (previous) {
    const resendAt = new Date(previous.createdAt).getTime() + CODE_RESEND_MS
    if (resendAt > now.getTime()) return { ok: false, reason: 'too-soon', resendAt }
  }

  await payload.update({
    collection: 'login-codes',
    where: { and: [{ email: { equals: email } }, { usedAt: { exists: false } }] },
    data: { usedAt: now.toISOString() },
    overrideAccess: true,
  })

  const code = newCode()
  await payload.create({
    collection: 'login-codes',
    data: { email, codeHash: keyedHash('code', `${email}:${code}`), expiresAt: new Date(now.getTime() + CODE_TTL_MS).toISOString(), attempts: 0 },
    overrideAccess: true,
  })

  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === 'production') throw new Error('RESEND_API_KEY is not set, so sign-in codes cannot be emailed')
    payload.logger.warn(`Sign-in code for ${email}: ${code} (RESEND_API_KEY is not set, so it was not emailed)`)
  } else {
    await payload.sendEmail({ to: email, ...codeEmail(code) })
  }

  return { ok: true, resendAt: now.getTime() + CODE_RESEND_MS }
}

export async function verifyCode(payload: Payload, email: string, code: string, now = new Date()): Promise<VerifyCodeResult> {
  const found = await payload.find({
    collection: 'login-codes',
    where: { and: [{ email: { equals: email } }, { usedAt: { exists: false } }, { expiresAt: { greater_than: now.toISOString() } }] },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const pending = found.docs[0]
  if (!pending) return { ok: false, reason: 'expired' }
  if (pending.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, reason: 'locked' }

  if (!hashesMatch(pending.codeHash, keyedHash('code', `${email}:${code}`))) {
    const attempts = pending.attempts + 1
    await payload.update({ collection: 'login-codes', id: pending.id, data: { attempts }, overrideAccess: true })
    return attempts >= CODE_MAX_ATTEMPTS ? { ok: false, reason: 'locked' } : { ok: false, reason: 'wrong', attemptsLeft: CODE_MAX_ATTEMPTS - attempts }
  }

  const claimed = await payload.update({
    collection: 'login-codes',
    where: { and: [{ id: { equals: pending.id } }, { usedAt: { exists: false } }] },
    data: { usedAt: now.toISOString() },
    overrideAccess: true,
  })
  if (claimed.docs.length === 0) return { ok: false, reason: 'expired' }

  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  let user = existing.docs[0] ?? (await payload.create({ collection: 'users', data: { email, role: roleOnSignIn(email, null) ?? 'customer' }, overrideAccess: true }))
  const role = roleOnSignIn(email, user.role)
  if (role) user = await payload.update({ collection: 'users', id: user.id, data: { role }, overrideAccess: true })

  const sessionToken = newSessionToken()
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS)
  await payload.create({
    collection: 'sessions',
    data: { user: user.id, tokenHash: keyedHash('session', sessionToken), expiresAt: expiresAt.toISOString() },
    overrideAccess: true,
  })

  return { ok: true, sessionToken, expiresAt, isNewAccount: !existing.docs[0] }
}

export async function endSession(payload: Payload, sessionToken: string): Promise<void> {
  await payload.delete({ collection: 'sessions', where: { tokenHash: { equals: keyedHash('session', sessionToken) } }, overrideAccess: true })
}
