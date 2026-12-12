'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { useBag } from '@/components/bag/BagProvider'
import { ArrowIcon, CloseIcon } from '@/components/icons'
import { useDialog } from '@/components/useDialog'

type Props = { suggestions: string[]; categories: { slug: string; title: string }[] }

export const searchHref = (query: string): string => `/search?q=${encodeURIComponent(query.trim())}`

/** Opens from the header's search button. Submitting goes to the search page, where visitors keep searching. */
export function SearchDialog({ suggestions, categories }: Props) {
  const { panel, closePanel } = useBag()
  const open = panel === 'search'
  const router = useRouter()
  const pathname = usePathname()
  const frame = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  useDialog(open, closePanel, frame)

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
          <div className="search-dialog__hints">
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
