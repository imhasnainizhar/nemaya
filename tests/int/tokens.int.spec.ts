import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { hashesMatch, keyedHash, newCode, newSessionToken, normalizeEmail } from '@/auth/tokens'

describe('sign-in tokens', () => {
  const original = process.env.PAYLOAD_SECRET
  beforeEach(() => {
    process.env.PAYLOAD_SECRET = 'a'.repeat(48)
  })
  afterEach(() => {
    process.env.PAYLOAD_SECRET = original
  })

  it('makes six-digit codes, keeping leading zeros', () => {
    for (let index = 0; index < 200; index += 1) expect(newCode()).toMatch(/^\d{6}$/)
  })

  it('binds a code hash to its purpose and value', () => {
    const hash = keyedHash('code', 'sam@example.com:123456')
    expect(hashesMatch(hash, keyedHash('code', 'sam@example.com:123456'))).toBe(true)
    expect(hashesMatch(hash, keyedHash('code', 'sam@example.com:123457'))).toBe(false)
    expect(hashesMatch(hash, keyedHash('session', 'sam@example.com:123456'))).toBe(false)
  })

  it('refuses to hash with a short secret', () => {
    process.env.PAYLOAD_SECRET = 'short'
    expect(() => keyedHash('code', 'x')).toThrow(/PAYLOAD_SECRET/)
  })

  it('treats hashes of different lengths as different', () => {
    expect(hashesMatch('abcd', 'abcdef')).toBe(false)
  })

  it('makes unguessable session tokens', () => {
    const token = newSessionToken()
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(newSessionToken()).not.toBe(token)
  })

  it('normalizes email case and spaces', () => {
    expect(normalizeEmail('  Sam@Example.COM ')).toBe('sam@example.com')
  })
})
