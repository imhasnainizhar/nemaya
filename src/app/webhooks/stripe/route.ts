import config from '@payload-config'
import { getPayload } from 'payload'
import type Stripe from 'stripe'

import { fulfilCheckoutSession } from '@/lib/checkout'
import { getStripe } from '@/lib/stripe'

/** Stripe calls this when a Checkout payment completes. Point a Stripe webhook at /webhooks/stripe. */
export async function POST(request: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!stripe || !secret) return new Response('Payments are not switched on', { status: 503 })

  const signature = request.headers.get('stripe-signature')
  if (!signature) return new Response('Missing signature', { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret)
  } catch {
    return new Response('Bad signature', { status: 400 })
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const payload = await getPayload({ config })
    try {
      const result = await fulfilCheckoutSession(payload, stripe, event.data.object.id)
      if (result.status === 'invalid') payload.logger.error(`Stripe session ${event.data.object.id}: ${result.reason}`)
    } catch (error) {
      payload.logger.error({ err: error, msg: `Stripe session ${event.data.object.id}: order not written` })
      // Stripe retries failed deliveries, and fulfilment is safe to repeat.
      return new Response('Order not written yet', { status: 500 })
    }
  }
  return new Response('ok')
}
