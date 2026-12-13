import type { Metadata } from 'next'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { ArrowIcon } from '@/components/icons'
import { getCatalog } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> =>
  pageMetadata({ title: 'Collections', path: '/collections', description: 'Seasonal edits from nemaya, each dyed and cut in a small run.' })

export default async function CollectionsPage() {
  const catalog = await getCatalog()
  return (
    <div className="page-width collections">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / <span aria-current="page">Collections</span>
      </nav>
      <header className="shop__head rise">
        <h1 className="display shop__title">Collections</h1>
        <p>Each one is made in a small run. When a collection sells out, it is gone.</p>
      </header>
      <ul className="edit-list">
        {catalog.edits.map((edit, index) => {
          const count = catalog.products.filter((product) => product.editSlugs.includes(edit.slug)).length
          return (
            <li key={edit.id} className="reveal">
              <Link href={`/collections/${edit.slug}`} className="edit-card" style={{ background: edit.background, color: edit.ink, '--i': index } as CSSProperties}>
                <span className="edit-card__text">
                  <span className="eyebrow" style={{ color: edit.muted }}>
                    {edit.season} · {count} pieces
                  </span>
                  <span className="display edit-card__title">{edit.title}</span>
                  <span className="edit-card__desc">{edit.description}</span>
                  <span className="edit-card__cta">
                    Shop the collection <ArrowIcon size={18} />
                  </span>
                </span>
                <span className="edit-card__art" aria-hidden>
                  {edit.art.map((art) => (
                    /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                    <img key={art.url} src={art.url} alt="" />
                  ))}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
