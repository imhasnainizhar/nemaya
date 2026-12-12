import { describe, expect, it } from 'vitest'

import { activeFilterCount, applyFilters, ShopQuery } from '@/lib/shopQuery'

import { catalog } from './fixtures'

const slugs = (query: Record<string, string>) => applyFilters(catalog.products, ShopQuery.parse(query)).map((item) => item.slug)

describe('shop filters', () => {
  it('returns everything for an empty query', () => {
    expect(slugs({})).toEqual(['essential-oversized-hoodie', 'relaxed-cargo-pant', 'quilted-puffer-jacket'])
  })

  it('drops unknown colours and sizes instead of failing', () => {
    const filters = ShopQuery.parse({ colour: 'moss,neon', size: 'XXXL', sort: 'sideways' })
    expect(filters.colour).toEqual(['moss'])
    expect(filters.size).toEqual([])
    expect(filters.sort).toBe('featured')
  })

  it('treats a sold-out size as unavailable', () => {
    expect(slugs({ size: 'M' })).not.toContain('relaxed-cargo-pant')
    expect(slugs({ size: 'L' })).toContain('relaxed-cargo-pant')
  })

  it('filters sale items and price range in whole currency units', () => {
    expect(slugs({ sale: '1' })).toEqual(['relaxed-cargo-pant'])
    expect(slugs({ min: '90', max: '100' })).toEqual(['essential-oversized-hoodie'])
  })

  it('matches every search word across title, category and material', () => {
    expect(slugs({ q: 'recycled outerwear' })).toEqual(['quilted-puffer-jacket'])
    expect(slugs({ q: 'recycled hoodie' })).toEqual([])
  })

  it('sorts by price and by release date', () => {
    expect(slugs({ sort: 'price-asc' })).toEqual(['relaxed-cargo-pant', 'essential-oversized-hoodie', 'quilted-puffer-jacket'])
    expect(slugs({ sort: 'price-desc' })[0]).toBe('quilted-puffer-jacket')
    expect(slugs({ sort: 'newest' })[0]).toBe('relaxed-cargo-pant')
  })

  it('counts a price range as one active filter', () => {
    expect(activeFilterCount(ShopQuery.parse({ colour: 'moss', min: '10', max: '50', sale: '1' }))).toBe(3)
  })
})
