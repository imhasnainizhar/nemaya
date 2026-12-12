import Link from 'next/link'
import type { CSSProperties } from 'react'

import { isOnSale, type ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

export function ProductCard({ product, currency, index = 0 }: { product: ShopProduct; currency: string; index?: number }) {
  const [first, second] = product.colours
  const sale = isOnSale(product)
  return (
    <Link href={`/products/${product.slug}`} className="card" style={{ '--i': index } as CSSProperties}>
      <span className="card__media">
        {/* eslint-disable-next-line @next/next/no-img-element -- product art is SVG served by Payload */}
        {first ? <img src={first.image.url} alt={first.image.alt || product.title} loading={index < 4 ? 'eager' : 'lazy'} /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- product art is SVG served by Payload */}
        {second ? <img className="card__alt" src={second.image.url} alt="" loading="lazy" /> : null}
        {sale ? <span className="card__badge">Sale</span> : null}
      </span>
      <span className="card__row">
        <span>{product.title}</span>
        <span className="card__price">
          {formatMoney(product.price, currency)}
          {sale && product.compareAtPrice ? <s>{formatMoney(product.compareAtPrice, currency)}</s> : null}
        </span>
      </span>
      <span className="card__colours">
        {product.colours.map((colour) => (
          <span key={colour.key} className="swatch" style={{ width: 12, height: 12, background: colour.hex }} title={colour.label} />
        ))}
        <span className="card__meta">
          {product.colours.length} {product.colours.length === 1 ? 'colour' : 'colours'}
        </span>
      </span>
    </Link>
  )
}
