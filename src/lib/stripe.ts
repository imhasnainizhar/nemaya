import 'server-only'

import Stripe from 'stripe'

let client: Stripe | null | undefined

/** Stripe is optional: with no secret key the shop runs, and checkout says payment isn't switched on yet. */
export const getStripe = (): Stripe | null => {
  if (client !== undefined) return client
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  client = key ? new Stripe(key, { appInfo: { name: 'nemaya' } }) : null
  return client
}

export const paymentsEnabled = (): boolean => Boolean(process.env.STRIPE_SECRET_KEY?.trim())
