import Link from 'next/link'
import type { CSSProperties } from 'react'

import { ArrowIcon } from '@/components/icons'
import { ProductCard } from '@/components/shop/ProductCard'
import type { ShopCategory, ShopEdit, ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

import { CountUp } from './CountUp'
import { BackgroundVideo } from './BackgroundVideo'
import { Rail } from './Rail'

export function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null
  const run = (
    <span>
      {items.map((item) => (
        <span key={item}>
          {item} <span className="ticker__dot">·</span>{' '}
        </span>
      ))}
    </span>
  )
  return (
    <div className="ticker" aria-label={items.join(', ')} role="marquee">
      <div className="marquee ticker__track" aria-hidden>
        {run}
        {run}
      </div>
    </div>
  )
}

type CategoryRow = ShopCategory & { count: number; image: string | null }

export function CategoryTiles({ heading, categories, total }: { heading: string; categories: CategoryRow[]; total: number }) {
  return (
    <section className="page-width cat-tiles" aria-labelledby="cat-tiles-title">
      <div className="cat-tiles__intro">
        <h2 id="cat-tiles-title" className="display section-title reveal">
          {heading}
        </h2>
        <p className="reveal">
          {total} pieces across {categories.length} categories. Everything layers with everything.
        </p>
      </div>
      <ul className="cat-tiles__list">
        {categories.map((category, index) => (
          <li key={category.id} className="reveal">
            <Link href={`/shop?category=${category.slug}`} className="cat-row">
              <span className="cat-row__no">{String(index + 1).padStart(2, '0')}</span>
              <span className="cat-row__thumb">
                {category.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                  <img src={category.image} alt="" />
                ) : null}
              </span>
              <span className="cat-row__name">
                <span className="display">{category.title}</span>
                <span>{category.blurb}</span>
              </span>
              <span className="cat-row__count">{category.count} pieces</span>
              <span className="cat-row__arrow">
                <ArrowIcon size={20} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ImageBand({ eyebrow, heading, body, edit, art, video, calm }: { eyebrow: string; heading: string; body: string; edit: ShopEdit | null; art: string[]; video?: string | null; calm?: boolean }) {
  const [first, ...rest] = heading.split('. ')
  return (
    <section
      className="band"
      aria-labelledby="band-title"
      data-video={Boolean(video)}
      style={video ? { background: '#151412', color: '#F7F6F3' } : { background: edit?.background ?? 'var(--ink)', color: edit?.ink ?? 'var(--ground)' }}
    >
      {video ? <BackgroundVideo src={video} calm={calm} /> : null}
      <div className="band__art drift" aria-hidden>
        {art.map((src, index) => (
          /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
          <img key={src} src={src} alt="" className="float" style={{ '--j': index, animationDelay: `${index * -2.4}s` } as CSSProperties} />
        ))}
      </div>
      <div className="page-width band__inner">
        <div className="band__copy">
          {eyebrow ? (
            <p className="eyebrow reveal" style={{ color: video ? undefined : edit?.muted }}>
              {eyebrow}
            </p>
          ) : null}
          <h2 id="band-title" className="display band__title reveal">
            {rest.length ? (
              <>
                {first}.<br />
                {rest.join('. ')}
              </>
            ) : (
              heading
            )}
          </h2>
          {body ? (
            <p className="band__body reveal" style={{ color: video ? undefined : edit?.muted }}>
              {body}
            </p>
          ) : null}
        </div>
        {edit ? (
          <Link href={`/collections/${edit.slug}`} className="btn reveal" style={video ? { background: '#F7F6F3', color: '#151412' } : { background: edit.ink, color: edit.background }}>
            Shop {edit.title} <ArrowIcon size={18} />
          </Link>
        ) : null}
      </div>
    </section>
  )
}

export function NewIn({ heading, products, currency, layout = 'swiper', clip = false }: { heading: string; products: ShopProduct[]; currency: string; layout?: 'swiper' | 'grid'; clip?: boolean }) {
  if (layout === 'grid') {
    return (
      <section className="page-width new-in" aria-labelledby="new-in-title">
        <div className="section-head">
          <h2 id="new-in-title" className="display section-title reveal">
            {heading}
          </h2>
          <Link href="/shop?sort=newest" className="rail__all">
            Shop new in
          </Link>
        </div>
        <div className="grid grid--four new-in__grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} currency={currency} index={index} />
          ))}
        </div>
      </section>
    )
  }
  return (
    <section className="page-width new-in" aria-labelledby="new-in-title" data-clip={clip}>
      <Rail title={heading} titleId="new-in-title" viewAll={{ href: '/shop?sort=newest', label: 'Shop new in' }}>
        {products.map((product, index) => (
          <div key={product.id} className="rail__item" role="listitem">
            <ProductCard product={product} currency={currency} index={index} />
          </div>
        ))}
      </Rail>
    </section>
  )
}

type FeatureEdit = { edit: ShopEdit; count: number; art: string[] }

export function CollectionsFeature({ heading, edits }: { heading: string; edits: FeatureEdit[] }) {
  return (
    <section className="page-width stack-cards" aria-labelledby="stack-cards-title">
      <div className="section-head">
        <h2 id="stack-cards-title" className="display section-title reveal">
          {heading}
        </h2>
        <Link href="/collections">All collections</Link>
      </div>
      <div className="stack-cards__list">
        {edits.map(({ edit, count, art }, index) => (
          <Link key={edit.id} href={`/collections/${edit.slug}`} className="stack-card" style={{ background: edit.background, color: edit.ink, '--i': index } as CSSProperties}>
            <div className="stack-card__text">
              <p className="eyebrow" style={{ color: edit.muted }}>
                {String(index + 1).padStart(2, '0')} · {count} pieces
              </p>
              <div className="stack-card__body">
                <span className="display stack-card__title">{edit.title}</span>
                <span className="stack-card__desc" style={{ color: edit.muted }}>
                  {edit.description}
                </span>
                <span className="btn stack-card__cta" style={{ background: edit.ink, color: edit.background }}>
                  Shop {edit.title} <ArrowIcon size={18} />
                </span>
              </div>
            </div>
            <div className="stack-card__art" aria-hidden>
              {art.map((src, artIndex) => (
                /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                <img key={src} src={src} alt="" className="float" style={{ '--j': artIndex, animationDelay: `${artIndex * -2.2}s` } as CSSProperties} />
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function Lookbook({ eyebrow, heading, products, currency }: { eyebrow: string; heading: string; products: ShopProduct[]; currency: string }) {
  return (
    <section className="lookbook" aria-labelledby="lookbook-title">
      <div className="page-width section-head">
        <div>
          {eyebrow ? <p className="eyebrow lookbook__eyebrow">{eyebrow}</p> : null}
          <h2 id="lookbook-title" className="display section-title reveal">
            {heading}
          </h2>
        </div>
      </div>
      <div className="page-width lookbook__grid">
        {products.map((product, index) => (
          <Link key={product.id} href={`/products/${product.slug}`} className="look reveal" style={{ '--i': index } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
            <img src={product.colours[0]?.image.url} alt="" className="drift" />
            <span className="look__caption">
              <span className="display">{product.title}</span>
              <span>
                {formatMoney(product.price, currency)} · Shop the look
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

const splitFact = (value: string): [string, string] => {
  const match = /^([\d.,]+)(.*)$/.exec(value)
  return match ? [match[1] ?? value, match[2] ?? ''] : [value, '']
}

export function MaterialFacts({ heading, facts }: { heading: string; facts: { value: string; label: string }[] }) {
  return (
    <section className="page-width facts" aria-label={heading}>
      {facts.map((fact, index) => {
        const [number, unit] = splitFact(fact.value)
        const [label, ...detail] = fact.label.split('. ')
        return (
          <div key={`${fact.value}-${index}`} className="fact reveal">
            <span className="display fact__value">
              <span className="visually-hidden">{fact.value}</span>
              <span aria-hidden>
                <CountUp text={number} />
                <span>{unit}</span>
              </span>
            </span>
            <span className="fact__label">{label}</span>
            {detail.length ? <span className="fact__detail">{detail.join('. ')}</span> : null}
          </div>
        )
      })}
    </section>
  )
}

export function TextSection({ heading, body }: { heading: string; body: string }) {
  return (
    <section className="page-width prose-section" aria-label={heading}>
      <h2 className="display">{heading}</h2>
      {body
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
    </section>
  )
}
