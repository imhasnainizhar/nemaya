import type { Metadata } from 'next'

import { CheckoutReview } from '@/components/bag/CheckoutReview'
import { getSettings } from '@/lib/data'
import { paymentsEnabled } from '@/lib/stripe'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ title: 'Checkout', path: '/checkout', noindex: true })

export default async function CheckoutPage() {
  const settings = await getSettings()
  return <CheckoutReview currency={settings.currency} freeShippingFrom={settings.freeShippingFrom} shippingFee={settings.shippingFee} paymentsEnabled={paymentsEnabled()} />
}
