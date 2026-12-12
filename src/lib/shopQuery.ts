import { z } from 'zod'

import { isOnSale, newest, type ShopProduct } from './catalog'
import { COLOUR_KEYS, SIZES } from './palette'

const list = <T extends string>(values: readonly [T, ...T[]]) =>
  z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((value) => (value === undefined ? [] : Array.isArray(value) ? value : value.split(',')))
    .transform((items) => items.filter((item): item is T => (values as readonly string[]).includes(item)))

export const SORTS = ['featured', 'price-asc', 'price-desc', 'newest'] as const
export type Sort = (typeof SORTS)[number]

export const ShopQuery = z.object({
  category: z.union([z.string(), z.array(z.string())]).optional().transform((value) => (value === undefined ? [] : Array.isArray(value) ? value : value.split(','))),
  colour: list(COLOUR_KEYS as [string, ...string[]]),
  size: list(SIZES as unknown as [string, ...string[]]),
  sale: z.string().optional().transform((value) => value === '1'),
  sort: z.enum(SORTS).catch('featured').default('featured'),
  q: z.string().trim().max(80).optional().default(''),
  min: z.coerce.number().int().min(0).optional().catch(undefined),
  max: z.coerce.number().int().min(0).optional().catch(undefined),
})

export type ShopFilters = z.infer<typeof ShopQuery>

export const applyFilters = (products: ShopProduct[], filters: ShopFilters): ShopProduct[] => {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean)
  const matched = products.filter(
    (product) =>
      (!filters.category.length || filters.category.includes(product.category.slug)) &&
      (!filters.colour.length || product.colours.some((colour) => filters.colour.includes(colour.key))) &&
      (!filters.size.length || product.sizes.some((size) => filters.size.includes(size) && !product.soldOutSizes.includes(size))) &&
      (!filters.sale || isOnSale(product)) &&
      (filters.min === undefined || product.price >= filters.min * 100) &&
      (filters.max === undefined || product.price <= filters.max * 100) &&
      words.every((word) => `${product.title} ${product.category.title} ${product.material} ${product.colours.map((colour) => colour.label).join(' ')}`.toLowerCase().includes(word)),
  )
  switch (filters.sort) {
    case 'price-asc':
      return [...matched].sort((a, b) => a.price - b.price)
    case 'price-desc':
      return [...matched].sort((a, b) => b.price - a.price)
    case 'newest':
      return newest(matched)
    case 'featured':
      return matched
  }
}

export const activeFilterCount = (filters: ShopFilters): number =>
  filters.category.length + filters.colour.length + filters.size.length + (filters.sale ? 1 : 0) + (filters.min !== undefined || filters.max !== undefined ? 1 : 0)
