'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { CloseIcon, FilterIcon, SearchIcon } from '@/components/icons'
import { Sheet } from '@/components/Sheet'
import type { ShopCategory, ShopProduct } from '@/lib/catalog'
import { COLOURS, COLOUR_KEYS, SIZES } from '@/lib/palette'
import { activeFilterCount, applyFilters, SORTS, type ShopFilters, type Sort } from '@/lib/shopQuery'

import { ProductCard } from './ProductCard'

const SORT_LABELS: Record<Sort, string> = { featured: 'Featured', 'price-asc': 'Price, low to high', 'price-desc': 'Price, high to low', newest: 'Newest' }

type Props = { products: ShopProduct[]; categories: ShopCategory[]; initial: ShopFilters; currency: string; showSearch: boolean }

const toQuery = (filters: ShopFilters): string => {
  const params = new URLSearchParams()
  if (filters.category.length) params.set('category', filters.category.join(','))
  if (filters.colour.length) params.set('colour', filters.colour.join(','))
  if (filters.size.length) params.set('size', filters.size.join(','))
  if (filters.sale) params.set('sale', '1')
  if (filters.sort !== 'featured') params.set('sort', filters.sort)
  if (filters.q) params.set('q', filters.q)
  if (filters.min !== undefined) params.set('min', String(filters.min))
  if (filters.max !== undefined) params.set('max', String(filters.max))
  const query = params.toString()
  return query ? `?${query}` : ''
}

const toggle = <T,>(items: T[], value: T): T[] => (items.includes(value) ? items.filter((item) => item !== value) : [...items, value])

export function ShopBrowser({ products, categories, initial, currency, showSearch }: Props) {
  const [filters, setFilters] = useState<ShopFilters>(initial)
  const [paneOpen, setPaneOpen] = useState(false)
  const [generation, setGeneration] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)

  const shown = useMemo(() => applyFilters(products, filters), [products, filters])
  const active = activeFilterCount(filters)
  const sizes = SIZES.filter((size) => products.some((product) => product.sizes.includes(size)))
  const colours = COLOUR_KEYS.filter((key) => products.some((product) => product.colours.some((colour) => colour.key === key)))

  const update = (next: Partial<ShopFilters>) => {
    setFilters((prev) => {
      const merged = { ...prev, ...next }
      window.history.replaceState(null, '', `${window.location.pathname}${toQuery(merged)}`)
      return merged
    })
    setGeneration((value) => value + 1)
  }

  useEffect(() => {
    if (showSearch) searchRef.current?.focus()
  }, [showSearch])

  const clear = () => update({ category: [], colour: [], size: [], sale: false, min: undefined, max: undefined, q: '' })

  return (
    <>
      <div className="toolbar">
        <span className="toolbar__count" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'product' : 'products'}
        </span>
        <label className="search-field">
          <SearchIcon size={18} />
          <span className="visually-hidden">Search products</span>
          <input ref={searchRef} type="search" placeholder="Search" value={filters.q} onChange={(event) => update({ q: event.target.value })} />
        </label>
        <div className="toolbar__actions">
          <button type="button" className="chip" onClick={() => setPaneOpen(true)} aria-expanded={paneOpen} aria-controls="filters">
            <FilterIcon /> {active ? `Filter · ${active}` : 'Filter'}
          </button>
          <label className="sort">
            <span className="visually-hidden">Sort by</span>
            <select value={filters.sort} onChange={(event) => update({ sort: event.target.value as Sort })}>
              {SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  Sort: {SORT_LABELS[sort]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {active ? (
        <div className="active-filters">
          {filters.category.map((slug) => (
            <button key={slug} type="button" className="chip chip--small" onClick={() => update({ category: toggle(filters.category, slug) })}>
              {categories.find((category) => category.slug === slug)?.title ?? slug} <CloseIcon size={14} />
            </button>
          ))}
          {filters.colour.map((key) => (
            <button key={key} type="button" className="chip chip--small" onClick={() => update({ colour: toggle(filters.colour, key) })}>
              <span className="swatch" style={{ width: 12, height: 12, background: COLOURS[key as keyof typeof COLOURS]?.hex }} />
              {COLOURS[key as keyof typeof COLOURS]?.label} <CloseIcon size={14} />
            </button>
          ))}
          {filters.size.map((size) => (
            <button key={size} type="button" className="chip chip--small" onClick={() => update({ size: toggle(filters.size, size) })}>
              {size} <CloseIcon size={14} />
            </button>
          ))}
          {filters.sale ? (
            <button type="button" className="chip chip--small" onClick={() => update({ sale: false })}>
              On sale <CloseIcon size={14} />
            </button>
          ) : null}
          <button type="button" className="link-button" onClick={clear}>
            Clear all
          </button>
        </div>
      ) : null}

      {shown.length ? (
        <div className="grid" key={generation}>
          {shown.map((product, index) => (
            <ProductCard key={product.id} product={product} currency={currency} index={index} />
          ))}
        </div>
      ) : (
        <div className="empty-results">
          <p className="display">Nothing matches those filters.</p>
          <button type="button" className="btn btn--outline" onClick={clear}>
            Clear filters
          </button>
        </div>
      )}

      <Sheet id="filters" open={paneOpen} onClose={() => setPaneOpen(false)} side="right" labelledBy="filters-title" className="filters">
        <div className="sheet__head filters__head">
          <h2 id="filters-title" className="display sheet__title">
            Filter
          </h2>
          <button type="button" className="icon-btn icon-btn--soft" onClick={() => setPaneOpen(false)} aria-label="Close filters">
            <CloseIcon />
          </button>
        </div>
        <div className="filters__body">
          <fieldset>
            <legend>Category</legend>
            {categories.map((category) => (
              <label key={category.id} className="check-row">
                <span>
                  <input type="checkbox" checked={filters.category.includes(category.slug)} onChange={() => update({ category: toggle(filters.category, category.slug) })} />
                  {category.title}
                </span>
                <span className="check-row__count">{products.filter((product) => product.category.slug === category.slug).length}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Colour</legend>
            <div className="swatch-grid">
              {colours.map((key) => (
                <button key={key} type="button" className="swatch-chip" aria-pressed={filters.colour.includes(key)} onClick={() => update({ colour: toggle(filters.colour, key) })}>
                  <span className="swatch" style={{ width: 16, height: 16, background: COLOURS[key].hex }} />
                  {COLOURS[key].label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Size</legend>
            <div className="size-grid">
              {sizes.map((size) => (
                <button key={size} type="button" className="size-chip" aria-pressed={filters.size.includes(size)} onClick={() => update({ size: toggle(filters.size, size) })}>
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Price</legend>
            <div className="price-range">
              <label className="field">
                Min
                <input className="input" type="number" inputMode="numeric" min={0} value={filters.min ?? ''} onChange={(event) => update({ min: event.target.value === '' ? undefined : Math.max(0, Number(event.target.value)) })} />
              </label>
              <span>to</span>
              <label className="field">
                Max
                <input className="input" type="number" inputMode="numeric" min={0} value={filters.max ?? ''} onChange={(event) => update({ max: event.target.value === '' ? undefined : Math.max(0, Number(event.target.value)) })} />
              </label>
            </div>
          </fieldset>
          <label className="check-row check-row--switch">
            <span>On sale only</span>
            <input type="checkbox" role="switch" checked={filters.sale} onChange={() => update({ sale: !filters.sale })} />
          </label>
        </div>
        <div className="filters__foot">
          <button type="button" className="btn btn--outline" onClick={clear}>
            Clear all
          </button>
          <button type="button" className="btn btn--dark" onClick={() => setPaneOpen(false)}>
            Show {shown.length} {shown.length === 1 ? 'result' : 'results'}
          </button>
        </div>
      </Sheet>
    </>
  )
}
