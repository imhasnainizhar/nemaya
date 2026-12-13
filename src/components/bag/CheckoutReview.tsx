'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'

import { startCheckout } from '@/app/(frontend)/checkout/actions'
import { ArrowIcon } from '@/components/icons'
import { formatMoney } from '@/lib/money'
import { shippingFor } from '@/lib/orders'

import { lineKey, useBag } from './BagProvider'

type Props = { currency: string; freeShippingFrom: number; shippingFee: number; paymentsEnabled: boolean }

export function CheckoutReview({ currency, freeShippingFrom, shippingFee, paymentsEnabled }: Props) {
  const { lines, subtotal, count } = useBag()
  const shipping = shippingFor(subtotal, { freeShippingFrom, shippingFee })
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<{ message: string; problems: string[] } | null>(null)

  const pay = () =>
    startTransition(async () => {
      setError(null)
      const result = await startCheckout(lines.map(({ productId, colour, size, quantity }) => ({ productId, colour, size, quantity })))
      if (result.ok) {
        window.location.assign(result.url)
        return
      }
      setError({ message: result.message, problems: result.problems ?? [] })
    })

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
            {error ? (
              <div className="checkout__error" role="alert">
                <p>{error.message}</p>
                {error.problems.length > 0 ? (
                  <ul>
                    {error.problems.map((problem) => (
                      <li key={problem}>{problem}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            {paymentsEnabled ? (
              <>
                <button type="button" className="btn btn--dark checkout__pay" onClick={pay} disabled={pending} aria-busy={pending}>
                  {pending ? 'Opening secure payment…' : 'Pay securely'} {pending ? null : <ArrowIcon size={18} />}
                </button>
                <p className="checkout__fine">You&apos;ll enter your card and delivery address on Stripe&apos;s secure page.</p>
              </>
            ) : (
              <p className="checkout__notice" role="note">
                Online payment is not switched on for this store yet, so orders can&apos;t be placed here. Your bag is saved on this device.
              </p>
            )}
            <Link href="/shop" className="btn btn--outline">
              Keep shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
