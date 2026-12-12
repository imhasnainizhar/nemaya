'use client'

import Link from 'next/link'

import { CloseIcon, MinusIcon, PlusIcon } from '@/components/icons'
import { Sheet } from '@/components/Sheet'
import { formatMoney } from '@/lib/money'

import { lineKey, useBag } from './BagProvider'

type Props = { currency: string; freeShippingFrom: number; emptyLinks: { href: string; label: string }[] }

export function BagPanel({ currency, freeShippingFrom, emptyLinks }: Props) {
  const { lines, count, subtotal, panel, closePanel, setQuantity, remove, lastAdded } = useBag()
  const open = panel === 'bag'
  const toFree = Math.max(0, freeShippingFrom - subtotal)
  const progress = freeShippingFrom === 0 ? 100 : Math.min(100, (subtotal / freeShippingFrom) * 100)

  return (
    <Sheet id="bag" open={open} onClose={closePanel} side="right" labelledBy="bag-title" className="bag">
      <div className="sheet__head">
        <h2 id="bag-title" className="display sheet__title">
          Bag <span className="sheet__count">{count}</span>
        </h2>
        <button type="button" className="icon-btn icon-btn--soft" onClick={closePanel} aria-label="Close bag">
          <CloseIcon />
        </button>
      </div>

      {lines.length === 0 ? (
        <div className="bag__empty">
          <p className="display bag__empty-title">Your bag is empty</p>
          <p>Start with the newest drop, or the pieces we wear every day.</p>
          <div className="bag__empty-links">
            {emptyLinks.map((link) => (
              <Link key={link.href} href={link.href} className="chip" onClick={closePanel}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="bag__shipping" role="status">
            <span>{toFree === 0 ? 'Shipping is free on this order.' : `${formatMoney(toFree, currency)} away from free shipping.`}</span>
            <span className="bag__meter" aria-hidden>
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </span>
          </div>
          <ul className="bag__lines">
            {lines.map((line, index) => (
              <li key={lineKey(line)} className="bag-line" data-new={lastAdded === lineKey(line)} style={{ animationDelay: `${index * 50}ms` }}>
                <Link href={`/products/${line.slug}?colour=${line.colour}`} className="bag-line__image" onClick={closePanel}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- product art is SVG served by Payload */}
                  <img src={line.image} alt="" />
                </Link>
                <div className="bag-line__body">
                  <div className="bag-line__top">
                    <Link href={`/products/${line.slug}?colour=${line.colour}`} onClick={closePanel}>
                      {line.title}
                    </Link>
                    <span>{formatMoney(line.unitPrice * line.quantity, currency)}</span>
                  </div>
                  <span className="bag-line__variant">
                    {line.colourLabel} · {line.size}
                  </span>
                  <div className="bag-line__actions">
                    <div className="stepper" role="group" aria-label={`Quantity of ${line.title}`}>
                      <button type="button" onClick={() => setQuantity(line, line.quantity - 1)} disabled={line.quantity <= 1} aria-label="One fewer">
                        <MinusIcon size={16} />
                      </button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" onClick={() => setQuantity(line, line.quantity + 1)} disabled={line.quantity >= 10} aria-label="One more">
                        <PlusIcon size={16} />
                      </button>
                    </div>
                    <button type="button" className="link-button" onClick={() => remove(line)}>
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="bag__foot">
            <div className="bag__total">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal, currency)}</span>
            </div>
            <p>Shipping and taxes are worked out at checkout.</p>
            <Link href="/checkout" className="btn btn--dark bag__checkout" onClick={closePanel}>
              Checkout
            </Link>
          </div>
        </>
      )}
    </Sheet>
  )
}
