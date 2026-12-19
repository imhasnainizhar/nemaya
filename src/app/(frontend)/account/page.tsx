import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AccountView, type AccountOrder, type AccountTab } from '@/components/account/AccountView'
import { productById } from '@/lib/catalog'
import { getCatalog, getSettings, getViewer, payloadClient } from '@/lib/data'
import { COLOURS } from '@/lib/palette'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ title: 'Account', path: '/account', noindex: true })

const TABS: AccountTab[] = ['orders', 'wishlist', 'settings']

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  const viewer = await getViewer()
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent(tab ? `/account?tab=${tab}` : '/account')}`)

  const [catalog, settings, payload] = await Promise.all([getCatalog(), getSettings(), payloadClient()])
  const orders = await payload.find({ collection: 'orders', where: { customer: { equals: viewer.id } }, sort: '-placedAt', depth: 0, limit: 50, overrideAccess: false, user: viewer })

  const accountOrders: AccountOrder[] = orders.docs.map((order) => ({
    id: order.id,
    number: order.number,
    status: order.status,
    placedAt: order.placedAt,
    shippedAt: order.shippedAt ?? null,
    deliveredAt: order.deliveredAt ?? null,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    shipTo: order.shipTo,
    lines: (order.items ?? []).map((item) => {
      const product = productById(catalog, item.product)
      return {
        key: item.id ?? `${item.title}-${item.colour}-${item.size}`,
        title: item.title,
        slug: product?.slug ?? null,
        variant: `${COLOURS[item.colour].label} · ${item.size}${item.quantity > 1 ? ` · ×${item.quantity}` : ''}`,
        image: product?.colours.find((colour) => colour.key === item.colour)?.image.url ?? product?.colours[0]?.image.url ?? null,
        amount: item.unitPrice * item.quantity,
      }
    }),
  }))

  const wishlist = (viewer.wishlist ?? []).flatMap((ref) => productById(catalog, ref) ?? [])
  const initialTab = TABS.find((value) => value === tab) ?? 'orders'

  return (
    <AccountView
      key={initialTab}
      initialTab={initialTab}
      profile={{ name: viewer.name ?? '', avatar: viewer.avatar ?? null, email: viewer.email, newsletter: Boolean(viewer.newsletter), isAdmin: viewer.role === 'admin' }}
      orders={accountOrders}
      wishlist={wishlist}
      currency={settings.currency}
    />
  )
}
