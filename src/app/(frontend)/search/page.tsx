import type { Metadata } from 'next'
import Form from 'next/form'
import Link from 'next/link'

import { ArrowIcon } from '@/components/icons'
import { ProductCard } from '@/components/shop/ProductCard'
import { getCatalog, getSettings } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'
import { ShopQuery, applyFilters } from '@/lib/shopQuery'

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { q } = ShopQuery.parse(await searchParams)
  return pageMetadata({ title: q ? `Search: ${q}` : 'Search', path: '/search', noindex: true })
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = ShopQuery.parse(await searchParams)
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()])
  const results = filters.q ? applyFilters(catalog.products, filters) : []

  return (
    <div className="page-width search-page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / <span aria-current="page">Search</span>
      </nav>
      <Form action="/search" role="search" className="search-line search-line--page">
        <label className="visually-hidden" htmlFor="search-page-input">
          Search products
        </label>
        <input id="search-page-input" key={filters.q} type="search" name="q" defaultValue={filters.q} placeholder="Search again" autoComplete="off" autoFocus={!filters.q} />
        <button type="submit" className="btn btn--dark">
          Search <ArrowIcon size={18} />
        </button>
      </Form>

      {filters.q ? (
        <p className="search-page__summary" aria-live="polite">
          {results.length} {results.length === 1 ? 'result' : 'results'} for <strong>“{filters.q}”</strong>
        </p>
      ) : (
        <p className="search-page__summary">Search by name, category, colour or material.</p>
      )}

      {results.length ? (
        <div className="grid" key={filters.q}>
          {results.map((product, index) => (
            <ProductCard key={product.id} product={product} currency={settings.currency} index={index} />
          ))}
        </div>
      ) : filters.q ? (
        <div className="empty-results">
          <p className="display">Nothing matches that yet.</p>
          <p>Try a broader word, like a category or a colour.</p>
          <div className="search-dialog__chips">
            {catalog.categories.map((category) => (
              <Link key={category.id} href={`/shop?category=${category.slug}`} className="chip">
                {category.title}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
