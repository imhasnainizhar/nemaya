'use client'

import Link from 'next/link'

import { formatMoney } from '@/lib/money'

import { lineKey, useBag } from './BagProvider'

type Props = { currency: string; freeShippingFrom: number; shippingFee: number }

export function CheckoutReview({ currency, freeShippingFrom, shippingFee }: Props) {
  const { lines, subtotal, count } = useBag()
  const shipping = subtotal >= freeShippingFrom || subtotal === 0 ? 0 : shippingFee

  return (
    <div className="page-width checkout">
      <h1 className="display checkout__title rise">Checkout</h1>
      {lines.length === 0 ? (
        <div className="account__empty">
          <p>Your bag is empty.</p>
          <Link href="/shop">Browse the shop</Link>
        </div>
      ) : (
        <div className="checkout__grid">
          <ul className="order-lines checkout__lines">
            {lines.map((line) => (
              <li key={lineKey(line)}>
                <span className="order-lines__image">
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
                  <img src={line.image} alt="" />
                </span>
                <span className="order-lines__text">
                  <Link href={`/products/${line.slug}?colour=${line.colour}`}>{line.title}</Link>
                  <span>
                    {line.colourLabel} · {line.size} · ×{line.quantity}
                  </span>
                </span>
                <span>{formatMoney(line.unitPrice * line.quantity, currency)}</span>
              </li>
            ))}
          </ul>
          <aside className="card-box checkout__summary" aria-labelledby="summary-title">
            <h2 id="summary-title" className="display">
              {count} {count === 1 ? 'item' : 'items'}
            </h2>
            <dl className="order-sums">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatMoney(subtotal, currency)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>{shipping === 0 ? 'Free' : formatMoney(shipping, currency)}</dd>
              </div>
              <div className="order-sums__total">
                <dt>Total</dt>
                <dd>{formatMoney(subtotal + shipping, currency)}</dd>
              </div>
            </dl>
            <p className="checkout__notice" role="note">
              Online payment is not switched on for this store yet, so orders can&apos;t be placed here. Your bag is saved on this device.
            </p>
            <Link href="/shop" className="btn btn--outline">
              Keep shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
