import { describe, expect, it } from 'vitest'

import { cents, formatMoney } from '@/lib/money'

describe('money', () => {
  it('shows whole amounts without decimals', () => {
    expect(formatMoney(9800)).toBe('$98')
    expect(formatMoney(9850)).toBe('$98.50')
    expect(formatMoney(1500, 'EUR')).toBe('€15')
  })

  it('rejects fractional or negative cents', () => {
    expect(() => cents(1.5)).toThrow(RangeError)
    expect(() => cents(-1)).toThrow(RangeError)
    expect(cents(0)).toBe(0)
  })
})
