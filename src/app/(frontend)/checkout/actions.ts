'use server'

import { headers } from 'next/headers'

import { loadPricingProducts } from '@/lib/checkout'
import { getSettings, getViewer, payloadClient } from '@/lib/data'
import { Cart, parseShipsTo, priceCart, type PricedLine } from '@/lib/orders'
import { getStripe } from '@/lib/stripe'

export type StartCheckoutResult =
  | { ok: true; url: string }
  | { ok: false; reason: 'payments-off' | 'invalid' | 'problems' | 'stripe'; message: string; problems?: string[]; lines?: PricedLine[] }

const origin = async (): Promise<string> => {
  const list = await headers()
  const host = list.get('x-forwarded-host') ?? list.get('host') ?? 'localhost:3000'
  const proto = list.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

/**
 * Prices the bag again from the catalogue, then opens a Stripe Checkout page for it. Stripe collects the card,
 * email and delivery address; the order itself is written once Stripe says the payment went through.
 */
export async function startCheckout(input: unknown): Promise<StartCheckoutResult> {
  const parsed = Cart.safeParse(input)
  if (!parsed.success) return { ok: false, reason: 'invalid', message: 'Your bag could not be read. Try removing a piece and adding it again.' }

  const payload = await payloadClient()
  const [settings, viewer, products] = await Promise.all([getSettings(), getViewer(), loadPricingProducts(payload, parsed.data.map((line) => line.productId))])
  const priced = priceCart(parsed.data, products, settings)
  if (priced.problems.length > 0) {
    return { ok: false, reason: 'problems', message: 'Some pieces in your bag changed. Check them and try again.', problems: priced.problems, lines: priced.lines }
  }

  const stripe = getStripe()
  if (!stripe) return { ok: false, reason: 'payments-off', message: 'Online payment is not switched on for this store yet.' }

  const base = await origin()
  const currency = settings.currency.toLowerCase()
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: viewer?.email,
      metadata: viewer ? { userId: String(viewer.id) } : {},
      line_items: priced.lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency,
          unit_amount: line.unitPrice,
          product_data: {
            name: line.title,
            description: `${line.colourLabel} · ${line.size}`,
            metadata: { productId: String(line.productId), colour: line.colour, size: line.size },
          },
        },
      })),
      shipping_address_collection: { allowed_countries: parseShipsTo(settings.shipsTo) as never },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: priced.shipping === 0 ? 'Free standard shipping' : 'Standard shipping',
            fixed_amount: { amount: priced.shipping, currency },
          },
        },
      ],
      success_url: `${base}/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/checkout`,
    })
    if (!session.url) throw new Error('Stripe returned no checkout URL')
    return { ok: true, url: session.url }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Stripe checkout session failed' })
    return { ok: false, reason: 'stripe', message: 'Payment could not be started. Please try again in a moment.' }
  }
}
