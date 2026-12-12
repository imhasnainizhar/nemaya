import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'

export const SESSION_COOKIE = 'nemaya_session'
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30
export const CODE_TTL_MS = 1000 * 60 * 10
export const CODE_RESEND_MS = 1000 * 30
export const CODE_MAX_ATTEMPTS = 5

const secret = (): string => {
  const value = process.env.PAYLOAD_SECRET
  if (!value || value.length < 32) throw new Error('PAYLOAD_SECRET must be set to at least 32 characters')
  return value
}

export const keyedHash = (purpose: 'code' | 'session', value: string): string =>
  createHmac('sha256', secret()).update(`${purpose}:${value}`).digest('hex')

export const hashesMatch = (a: string, b: string): boolean => {
  const left = Buffer.from(a, 'hex')
  const right = Buffer.from(b, 'hex')
  return left.length === right.length && timingSafeEqual(left, right)
}

export const newCode = (): string => randomInt(0, 1_000_000).toString().padStart(6, '0')

export const newSessionToken = (): string => randomBytes(32).toString('base64url')

export const normalizeEmail = (email: string): string => email.trim().toLowerCase()
