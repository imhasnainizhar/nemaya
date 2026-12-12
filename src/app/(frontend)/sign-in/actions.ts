'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'

import { endSession, requestCode, verifyCode } from '@/auth/codes'
import { SESSION_COOKIE, normalizeEmail } from '@/auth/tokens'
import { payloadClient } from '@/lib/data'

const Email = z.string().trim().email().max(254).transform(normalizeEmail)
const Code = z.string().regex(/^\d{6}$/)

export type SendResult = { ok: true; email: string; resendAt: number } | { ok: false; message: string; resendAt?: number }

export async function sendCode(rawEmail: string): Promise<SendResult> {
  const email = Email.safeParse(rawEmail)
  if (!email.success) return { ok: false, message: 'Enter a full email address, like name@example.com.' }
  const result = await requestCode(await payloadClient(), email.data)
  if (!result.ok) return { ok: false, message: 'A code was just sent. You can ask for a new one in a few seconds.', resendAt: result.resendAt }
  return { ok: true, email: email.data, resendAt: result.resendAt }
}

export type CheckResult = { ok: true; next: string } | { ok: false; message: string; locked?: boolean }

const safeNext = (next: string): string => (next.startsWith('/') && !next.startsWith('//') ? next : '/account')

export async function checkCode(rawEmail: string, rawCode: string, next: string): Promise<CheckResult> {
  const email = Email.safeParse(rawEmail)
  const code = Code.safeParse(rawCode)
  if (!email.success || !code.success) return { ok: false, message: 'Enter all 6 digits.' }

  const result = await verifyCode(await payloadClient(), email.data, code.data)
  if (!result.ok) {
    switch (result.reason) {
      case 'wrong':
        return { ok: false, message: `That code doesn't match. ${result.attemptsLeft} ${result.attemptsLeft === 1 ? 'try' : 'tries'} left.` }
      case 'locked':
        return { ok: false, message: 'Too many tries. Ask for a new code.', locked: true }
      case 'expired':
        return { ok: false, message: 'That code has expired. Ask for a new one.', locked: true }
    }
  }

  const jar = await cookies()
  jar.set(SESSION_COOKIE, result.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: result.expiresAt,
  })
  return { ok: true, next: safeNext(next) }
}

export async function signOut(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await endSession(await payloadClient(), token)
  jar.delete(SESSION_COOKIE)
}
