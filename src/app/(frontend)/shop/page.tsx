import type { Metadata } from 'next'
import Link from 'next/link'

import { ShopBrowser } from '@/components/shop/ShopBrowser'
import { getCatalog, getSettings } from '@/lib/data'
import { ShopQuery } from '@/lib/shopQuery'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata({ title: 'Shop all', path: '/shop', description: 'Every piece we make, in organic cotton, flax and recycled fill: hoodies, tees, workwear, outerwear and accessories.' })

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()])
  const filters = ShopQuery.parse(params)
  const heading = filters.sale ? 'Sale' : filters.sort === 'newest' ? 'New in' : 'Shop all'

  return (
    <div className="page-width shop">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / <span aria-current="page">Shop</span>
      </nav>
      <header className="shop__head rise">
        <h1 className="display shop__title">{heading}</h1>
        <p>Every piece we make, in organic cotton, flax and recycled fill.</p>
      </header>
      <ShopBrowser products={catalog.products} categories={catalog.categories} initial={filters} currency={settings.currency} showSearch={params.search === '1'} />
    </div>
  )
}
