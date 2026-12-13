import { describe, expect, it } from 'vitest'

import { newOrderNumber, parseShipsTo, priceCart, shippingFor, stockLeft, type PricingProduct } from '@/lib/orders'

const rules = { freeShippingFrom: 10000, shippingFee: 800 }

const jacket: PricingProduct = {
  id: 1,
  slug: 'quilted-puffer-jacket',
  title: 'Quilted Puffer Jacket',
  price: 13900,
  colours: [{ colour: 'moss' }, { colour: 'bark' }],
  sizes: ['S', 'M', 'L'],
  soldOutSizes: ['L'],
  stock: [],
}

const beanie: PricingProduct = {
  id: 2,
  slug: 'rib-knit-beanie',
  title: 'Rib Knit Beanie',
  price: 2400,
  colours: [{ colour: 'clay' }],
  sizes: ['One size'],
  soldOutSizes: [],
  stock: [{ colour: 'clay', size: 'One size', quantity: 2 }],
}

describe('priceCart', () => {
  it('prices from the catalogue, never from the bag', () => {
    const priced = priceCart([{ productId: 1, colour: 'moss', size: 'M', quantity: 1 }], [jacket], rules)
    expect(priced.problems).toEqual([])
    expect(priced.lines[0]).toMatchObject({ unitPrice: 13900, colourLabel: 'Moss', quantity: 1 })
    expect(priced).toMatchObject({ subtotal: 13900, shipping: 0, total: 13900 })
  })

  it('charges shipping under the free-shipping threshold', () => {
    const priced = priceCart([{ productId: 2, colour: 'clay', size: 'One size', quantity: 1 }], [beanie], rules)
    expect(priced).toMatchObject({ subtotal: 2400, shipping: 800, total: 3200 })
  })

  it('explains lines that cannot be sold and leaves them out', () => {
    const priced = priceCart(
      [
        { productId: 1, colour: 'moss', size: 'L', quantity: 1 },
        { productId: 1, colour: 'sand', size: 'M', quantity: 1 },
        { productId: 99, colour: 'moss', size: 'M', quantity: 1 },
      ],
      [jacket],
      rules,
    )
    expect(priced.lines).toEqual([])
    expect(priced.problems).toEqual([
      'Quilted Puffer Jacket in L is sold out.',
      'Quilted Puffer Jacket no longer comes in Sand.',
      'A piece in your bag is no longer sold.',
    ])
    expect(priced.total).toBe(0)
  })

  it('merges repeated lines before checking stock', () => {
    const line = { productId: 2, colour: 'clay', size: 'One size', quantity: 2 }
    const priced = priceCart([line, { ...line, quantity: 1 }], [beanie], rules)
    expect(priced.lines).toEqual([])
    expect(priced.problems).toEqual(['Only 2 left of Rib Knit Beanie in Clay, One size.'])
  })
})

describe('stock and settings helpers', () => {
  it('treats a product without stock rows as not counted', () => {
    expect(stockLeft(jacket, 'moss', 'M')).toBeNull()
    expect(stockLeft(beanie, 'clay', 'One size')).toBe(2)
    expect(stockLeft(beanie, 'moss', 'One size')).toBe(0)
  })

  it('gives free shipping on an empty bag', () => {
    expect(shippingFor(0, rules)).toBe(0)
  })

  it('reads ship-to countries leniently', () => {
    expect(parseShipsTo('us, GB ,xx1, AU')).toEqual(['US', 'GB', 'AU'])
  })

  it('makes order numbers without look-alike characters', () => {
    expect(newOrderNumber(() => 0)).toBe('NM-222222')
    expect(newOrderNumber()).toMatch(/^NM-[2-9A-HJKMNP-Z]{6}$/)
  })
})
