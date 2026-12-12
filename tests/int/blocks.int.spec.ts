import { describe, expect, it } from 'vitest'

import { blockPresets } from '@/blocks/presets'
import { PAGE_BLOCKS } from '@/blocks/schema'
import { BLOCK_SPECS } from '@/blocks/spec'

import { catalog } from './fixtures'

const NOW = Date.parse('2026-12-13T12:00:00.000Z')

describe('build mode blocks', () => {
  it('describes every page block, without the hidden flag', () => {
    expect(BLOCK_SPECS.map((spec) => spec.slug)).toEqual(PAGE_BLOCKS.map((block) => block.slug))
    for (const spec of BLOCK_SPECS) expect(spec.fields.map((field) => field.name)).not.toContain('hidden')
  })

  it('offers all eight motion sections', () => {
    expect(BLOCK_SPECS.filter((spec) => spec.group === 'motion').map((spec) => spec.slug)).toEqual([
      'shopByColour',
      'expandingCollections',
      'categoryIndex',
      'dropCountdown',
      'beforeAfter',
      'reviewTicker',
      'cardStack',
      'bigType',
    ])
  })

  it('marks colour fields so the inspector shows a picker', () => {
    const drop = BLOCK_SPECS.find((spec) => spec.slug === 'dropCountdown')
    expect(drop?.fields.find((field) => field.name === 'background')?.kind).toBe('colour')
  })

  it('prefills sections from the catalog and never invents products', () => {
    const presets = blockPresets(catalog, () => null, NOW)
    const known = new Set(catalog.products.map((item) => item.id))
    expect(presets.heroSlides?.slides).toEqual([10, 11])
    expect(presets.cardStack?.picks?.every((pick) => known.has(Number(pick.product)))).toBe(true)
    expect(presets.dropCountdown?.products).toEqual([1, 3])
    expect(Date.parse(presets.dropCountdown?.goesLiveAt ?? '')).toBeGreaterThan(NOW)
  })

  it('leaves out sections whose images are missing', () => {
    expect(blockPresets(catalog, () => null, NOW).beforeAfter).toBeUndefined()
    expect(blockPresets(catalog, () => 7, NOW).beforeAfter?.before).toBe(7)
  })
})
