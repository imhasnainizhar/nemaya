import type { Metadata } from 'next'

import { CheckoutReview } from '@/components/bag/CheckoutReview'
import { getSettings } from '@/lib/data'
import { paymentsEnabled } from '@/lib/stripe'

export const metadata: Metadata = { title: 'Checkout' }

export default async function CheckoutPage() {
  const settings = await getSettings()
  return <CheckoutReview currency={settings.currency} freeShippingFrom={settings.freeShippingFrom} shippingFee={settings.shippingFee} paymentsEnabled={paymentsEnabled()} />
}
