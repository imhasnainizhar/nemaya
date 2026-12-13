import { describe, expect, it } from 'vitest'

import { adminEmails, roleOnSignIn } from '@/auth/admins'

describe('admin emails', () => {
  const list = adminEmails(' Owner@Nemaya.shop, ops@nemaya.shop ,not-an-email')

  it('reads a comma-separated list, ignoring case and junk', () => {
    expect([...list]).toEqual(['owner@nemaya.shop', 'ops@nemaya.shop'])
  })

  it('promotes listed emails at sign-in', () => {
    expect(roleOnSignIn('OWNER@nemaya.shop', 'customer', list)).toBe('admin')
    expect(roleOnSignIn('owner@nemaya.shop', null, list)).toBe('admin')
    expect(roleOnSignIn('owner@nemaya.shop', 'admin', list)).toBeNull()
  })

  it('demotes admins who are no longer listed', () => {
    expect(roleOnSignIn('old@nemaya.shop', 'admin', list)).toBe('customer')
    expect(roleOnSignIn('shopper@example.com', 'customer', list)).toBeNull()
  })

  it('changes nothing when no list is set', () => {
    expect(roleOnSignIn('anyone@example.com', 'admin', adminEmails(''))).toBeNull()
    expect(roleOnSignIn('anyone@example.com', 'customer', adminEmails(undefined))).toBeNull()
  })
})
