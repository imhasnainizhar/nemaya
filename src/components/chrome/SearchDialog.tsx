'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import type { SearchPreview } from '@/app/(frontend)/search/preview/route'
import { useBag } from '@/components/bag/BagProvider'
import { ArrowIcon, CloseIcon } from '@/components/icons'
import { useDialog } from '@/components/useDialog'
import { formatMoney } from '@/lib/money'

type Props = { suggestions: string[]; categories: { slug: string; title: string }[]; currency: string }

const DEBOUNCE_MS = 180

export const searchHref = (query: string): string => `/search?q=${encodeURIComponent(query.trim())}`

/** Opens from the header's search button. Submitting goes to the search page, where visitors keep searching. */
export function SearchDialog({ suggestions, categories, currency }: Props) {
  const { panel, closePanel } = useBag()
  const open = panel === 'search'
  const router = useRouter()
  const pathname = usePathname()
  const frame = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState<SearchPreview | null>(null)
  const [loading, setLoading] = useState(false)
  useDialog(open, closePanel, frame)

  const trimmed = query.trim()
  useEffect(() => {
    if (!trimmed) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const response = await fetch(`/search/preview?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        if (response.ok) setPreview((await response.json()) as SearchPreview)
      } catch {
        // Aborted by the next keystroke, or offline: the previous preview stays.
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, DEBOUNCE_MS)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [trimmed])

  const shown = trimmed && preview ? preview : null
  // Results for an older query stay on screen, dimmed, until the new ones arrive.
  const stale = !shown || shown.query !== trimmed

  useEffect(() => {
    closePanel()
    // closing on navigation only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    router.push(searchHref(query))
    closePanel()
  }

  return (
    <div className="search-root" data-open={open}>
      <div className="search-scrim" aria-hidden onClick={closePanel} />
      <div ref={frame} className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title" inert={!open}>
        <div className="page-width search-dialog__inner">
          <div className="search-dialog__head">
            <h2 id="search-dialog-title" className="eyebrow">
              Search the shop
            </h2>
            <button type="button" className="icon-btn icon-btn--soft" onClick={closePanel} aria-label="Close search">
              <CloseIcon />
            </button>
          </div>
          <form role="search" className="search-line" onSubmit={submit}>
            <label className="visually-hidden" htmlFor="search-dialog-input">
              Search products
            </label>
            <input
              id="search-dialog-input"
              data-autofocus
              type="search"
              name="q"
              placeholder="What are you looking for?"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" className="btn btn--dark" disabled={!query.trim()}>
              Search <ArrowIcon size={18} />
            </button>
          </form>
          {trimmed ? (
            <div className="search-preview" data-loading={loading || stale} aria-busy={loading || stale}>
              <p className="search-dialog__label" aria-live="polite">
                {shown && !stale ? (shown.total === 0 ? `Nothing matches “${shown.query}” yet` : `${shown.total} ${shown.total === 1 ? 'piece' : 'pieces'} for “${shown.query}”`) : 'Looking…'}
              </p>
              {shown && shown.items.length > 0 ? (
                <ul className="search-preview__list">
                  {shown.items.map((item, index) => (
                    <li key={item.slug} style={{ '--i': index } as React.CSSProperties}>
                      <Link href={`/products/${item.slug}`} className="search-preview__item">
                        <span className="search-preview__image">
                          {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
                          <img src={item.image} alt={item.alt} />
                        </span>
                        <span className="search-preview__text">
                          <span>{item.title}</span>
                          <span className="search-preview__meta">{item.category}</span>
                        </span>
                        <span className="search-preview__price">
                          {formatMoney(item.price, currency)}
                          {item.compareAtPrice ? <s>{formatMoney(item.compareAtPrice, currency)}</s> : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {shown && shown.total > shown.items.length ? (
                <Link href={searchHref(trimmed)} className="link-button search-preview__all">
                  See all {shown.total} results <ArrowIcon size={16} />
                </Link>
              ) : null}
            </div>
          ) : null}
          <div className="search-dialog__hints" hidden={Boolean(shown && shown.total > 0)}>
            <div>
              <p className="search-dialog__label">Popular searches</p>
              <div className="search-dialog__chips">
                {suggestions.map((suggestion, index) => (
                  <Link key={suggestion} href={searchHref(suggestion)} className="chip" style={{ '--i': index } as React.CSSProperties}>
                    {suggestion}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="search-dialog__label">Browse</p>
              <div className="search-dialog__chips">
                {categories.map((category, index) => (
                  <Link key={category.slug} href={`/shop?category=${category.slug}`} className="chip" style={{ '--i': index + suggestions.length } as React.CSSProperties}>
                    {category.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
