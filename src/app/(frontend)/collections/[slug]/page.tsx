import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { ShopBrowser } from '@/components/shop/ShopBrowser'
import { getCatalog, getSettings } from '@/lib/data'
import { ShopQuery } from '@/lib/shopQuery'
import { pageMetadata } from '@/lib/pageMetadata'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const edit = (await getCatalog()).edits.find((item) => item.slug === slug)
  return edit ? pageMetadata({ title: edit.title, description: edit.description, path: `/collections/${edit.slug}`, image: `/og/collection/${edit.slug}` }) : {}
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()])
  const edit = catalog.edits.find((item) => item.slug === slug)
  if (!edit) notFound()

  const products = catalog.products.filter((product) => product.editSlugs.includes(edit.slug))
  const categories = catalog.categories.filter((category) => products.some((product) => product.category.slug === category.slug))
  const others = catalog.edits.filter((item) => item.id !== edit.id)
  const [first, ...rest] = edit.title.split(' ')

  return (
    <>
      <section className="edit-hero" style={{ background: edit.background, color: edit.ink }}>
        <div className="page-width edit-hero__inner">
          <nav aria-label="Breadcrumb" className="crumbs" style={{ color: edit.muted }}>
            <Link href="/">Home</Link> / <Link href="/collections">Collections</Link> / <span aria-current="page">{edit.title}</span>
          </nav>
          <div className="edit-hero__text">
            <p className="eyebrow rise" style={{ color: edit.muted }}>
              {edit.season} · {products.length} pieces
            </p>
            <h1 className="display edit-hero__title">
              <span className="rise" style={{ animationDelay: '60ms' }}>
                {first}
              </span>{' '}
              {rest.length ? (
                <span className="rise" style={{ animationDelay: '140ms' }}>
                  {rest.join(' ')}
                </span>
              ) : null}
            </h1>
            <p className="edit-hero__desc rise" style={{ animationDelay: '220ms' }}>
              {edit.description}
            </p>
          </div>
          <div className="edit-hero__art" aria-hidden>
            {edit.art.map((art, index) => (
              /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
              <img key={art.url} src={art.url} alt="" className="float" style={{ animationDelay: `${index * -2.5}s` }} />
            ))}
          </div>
        </div>
      </section>
      <div className="page-width shop">
        <header className="shop__head shop__head--small">
          <h2 className="display">The pieces</h2>
        </header>
        <ShopBrowser products={products} categories={categories} initial={ShopQuery.parse(query)} currency={settings.currency} showSearch={false} />
        {others.length ? (
          <section className="more-edits" aria-labelledby="more">
            <div className="section-head">
              <h2 id="more" className="display">
                More collections
              </h2>
              <Link href="/collections">All collections</Link>
            </div>
            <div className="more-edits__row">
              {others.map((item, index) => (
                <Link key={item.id} href={`/collections/${item.slug}`} className="mini-edit reveal" style={{ background: item.background, color: item.ink, '--i': index } as CSSProperties}>
                  <span className="eyebrow" style={{ color: item.muted }}>
                    {item.season}
                  </span>
                  <span className="display">{item.title}</span>
                  {item.art[0] ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                    <img src={item.art[0].url} alt="" />
                  ) : null}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  )
}
