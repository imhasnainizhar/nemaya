import type { Metadata } from 'next'
import Link from 'next/link'

import { ClearBag } from '@/components/bag/ClearBag'
import { fulfilCheckoutSession } from '@/lib/checkout'
import { payloadClient } from '@/lib/data'
import { getStripe } from '@/lib/stripe'

export const metadata: Metadata = { title: 'Thank you', robots: { index: false, follow: false } }

/**
 * Where Stripe sends the shopper after paying. It writes the order too, in case the webhook hasn't arrived yet;
 * whichever runs first creates it and the other finds it.
 */
export default async function CheckoutCompletePage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: sessionId } = await searchParams
  const stripe = getStripe()
  const payload = await payloadClient()

  let result: Awaited<ReturnType<typeof fulfilCheckoutSession>> | null = null
  if (stripe && sessionId && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    try {
      result = await fulfilCheckoutSession(payload, stripe, sessionId)
    } catch (error) {
      payload.logger.error({ err: error, msg: `Checkout return ${sessionId}: order not written` })
    }
  }

  const orderNumber = result && (result.status === 'created' || result.status === 'existing') ? result.orderNumber : null
  const placed = orderNumber !== null
  return (
    <div className="page-width checkout checkout--done">
      {placed ? <ClearBag /> : null}
      <p className="eyebrow rise">{placed ? 'Order placed' : 'Payment'}</p>
      <h1 className="display checkout__title rise">{placed ? 'Thank you' : result?.status === 'unpaid' ? 'Payment still processing' : 'Something went sideways'}</h1>
      <div className="checkout__done-body rise">
        {placed ? (
          <>
            <p>
              Your order <strong>{orderNumber}</strong> is in. A confirmation is on its way to your inbox, and you can follow it from your
              account.
            </p>
            <div className="checkout__done-actions">
              <Link href="/account" className="btn btn--dark">
                See your orders
              </Link>
              <Link href="/shop" className="btn btn--outline">
                Keep shopping
              </Link>
            </div>
          </>
        ) : result?.status === 'unpaid' ? (
          <p>Your bank hasn&apos;t confirmed the payment yet. We&apos;ll email you as soon as it does, and your bag is still saved.</p>
        ) : (
          <>
            <p>We couldn&apos;t find this payment. If you were charged, your order will still arrive by email; otherwise your bag is still saved.</p>
            <div className="checkout__done-actions">
              <Link href="/checkout" className="btn btn--dark">
                Back to checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
