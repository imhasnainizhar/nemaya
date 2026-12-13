import { z } from 'zod'

import { COLOURS, isColourKey } from './palette'

/** What the browser's bag may send to checkout. Prices are never taken from the browser. */
export const CartLine = z.object({
  productId: z.number().int().positive(),
  colour: z.string().min(1).max(40),
  size: z.string().min(1).max(20),
  quantity: z.number().int().min(1).max(10),
})
export const Cart = z.array(CartLine).min(1).max(30)
export type CartLine = z.infer<typeof CartLine>

/** The fields of a product that pricing needs, as stored. */
export type PricingProduct = {
  id: number
  slug: string
  title: string
  price: number
  colours: { colour: string }[]
  sizes: string[]
  soldOutSizes: string[]
  stock: { colour: string; size: string; quantity: number }[]
}

export type PricedLine = {
  productId: number
  slug: string
  title: string
  colour: string
  colourLabel: string
  size: string
  quantity: number
  unitPrice: number
}

export type PricedCart = { lines: PricedLine[]; problems: string[]; subtotal: number; shipping: number; total: number }

export type ShippingRules = { freeShippingFrom: number; shippingFee: number }

export const shippingFor = (subtotal: number, rules: ShippingRules): number => (subtotal === 0 || subtotal >= rules.freeShippingFrom ? 0 : rules.shippingFee)

/** Stock left for one colour and size, or null when the product does not count stock. */
export const stockLeft = (product: Pick<PricingProduct, 'stock'>, colour: string, size: string): number | null => {
  if (product.stock.length === 0) return null
  return product.stock.find((row) => row.colour === colour && row.size === size)?.quantity ?? 0
}

/**
 * Prices a bag from the catalogue as it is now. Lines that can't be sold are left out and explained in `problems`,
 * so the shopper sees why before paying. Repeated lines for the same piece are merged before stock is checked.
 */
export function priceCart(cart: CartLine[], products: PricingProduct[], rules: ShippingRules): PricedCart {
  const byId = new Map(products.map((product) => [product.id, product]))
  const merged = new Map<string, CartLine>()
  for (const line of cart) {
    const key = `${line.productId}:${line.colour}:${line.size}`
    const existing = merged.get(key)
    merged.set(key, existing ? { ...existing, quantity: existing.quantity + line.quantity } : line)
  }

  const lines: PricedLine[] = []
  const problems: string[] = []
  for (const line of merged.values()) {
    const product = byId.get(line.productId)
    if (!product) {
      problems.push('A piece in your bag is no longer sold.')
      continue
    }
    const colourLabel = isColourKey(line.colour) ? COLOURS[line.colour].label : line.colour
    if (!product.colours.some((entry) => entry.colour === line.colour)) {
      problems.push(`${product.title} no longer comes in ${colourLabel}.`)
      continue
    }
    if (!product.sizes.includes(line.size) || product.soldOutSizes.includes(line.size)) {
      problems.push(`${product.title} in ${line.size} is sold out.`)
      continue
    }
    const left = stockLeft(product, line.colour, line.size)
    if (left !== null && left < line.quantity) {
      problems.push(left === 0 ? `${product.title} in ${colourLabel}, ${line.size} is sold out.` : `Only ${left} left of ${product.title} in ${colourLabel}, ${line.size}.`)
      continue
    }
    lines.push({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      colour: line.colour,
      colourLabel,
      size: line.size,
      quantity: line.quantity,
      unitPrice: product.price,
    })
  }

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
  const shipping = shippingFor(subtotal, rules)
  return { lines, problems, subtotal, shipping, total: subtotal + shipping }
}

/** A readable, hard-to-guess order number such as NM-7K3Q9X. */
export const newOrderNumber = (random: () => number = Math.random): string => {
  const alphabet = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
  let code = ''
  for (let index = 0; index < 6; index += 1) code += alphabet[Math.floor(random() * alphabet.length)]
  return `NM-${code}`
}

export const parseShipsTo = (value: string): string[] =>
  value
    .split(',')
    .map((code) => code.trim().toUpperCase())
    .filter((code) => /^[A-Z]{2}$/.test(code))
