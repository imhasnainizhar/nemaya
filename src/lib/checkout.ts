import 'server-only'

import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type Stripe from 'stripe'

import type { Product, User } from '@/payload-types'

import { COLOURS, isColourKey } from './palette'
import { newOrderNumber, type PricingProduct } from './orders'

export const toPricingProduct = (doc: Product): PricingProduct => ({
  id: doc.id,
  slug: doc.slug,
  title: doc.title,
  price: doc.price,
  colours: (doc.colours ?? []).map((entry) => ({ colour: entry.colour })),
  sizes: doc.sizes ?? [],
  soldOutSizes: doc.soldOutSizes ?? [],
  stock: (doc.stock ?? []).map((row) => ({ colour: row.colour, size: row.size, quantity: row.quantity })),
})

export async function loadPricingProducts(payload: Payload, ids: number[]): Promise<PricingProduct[]> {
  if (ids.length === 0) return []
  const { docs } = await payload.find({ collection: 'products', where: { id: { in: [...new Set(ids)] } }, depth: 0, limit: ids.length, pagination: false })
  return docs.map(toPricingProduct)
}

type LineMeta = { productId: number; colour: string; size: string }

const readLineMeta = (item: Stripe.LineItem): LineMeta | null => {
  const product = item.price?.product
  const metadata = product && typeof product === 'object' && !('deleted' in product && product.deleted) ? (product as Stripe.Product).metadata : null
  const productId = Number(metadata?.productId)
  if (!metadata || !Number.isInteger(productId) || !metadata.colour || !metadata.size) return null
  return { productId, colour: metadata.colour, size: metadata.size }
}

const formatAddress = (details: { name?: string | null; address?: Stripe.Address | null } | null | undefined): string => {
  const address = details?.address
  if (!address) return details?.name ?? ''
  return [details?.name, address.line1, address.line2, [address.postal_code, address.city].filter(Boolean).join(' '), address.state, address.country]
    .filter(Boolean)
    .join('\n')
}

type FulfilResult = { status: 'created' | 'existing'; orderNumber: string } | { status: 'unpaid' } | { status: 'invalid'; reason: string }

async function findOrderNumber(payload: Payload, sessionId: string): Promise<string | null> {
  const { docs } = await payload.find({ collection: 'orders', where: { stripeSessionId: { equals: sessionId } }, depth: 0, limit: 1, overrideAccess: true })
  return docs[0]?.number ?? null
}

async function findOrCreateCustomer(payload: Payload, email: string, name: string | null, userId: number | null, req: { transactionID: string | number }): Promise<User> {
  if (userId) {
    const user = await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true, disableErrors: true, req })
    if (user) return user
  }
  const { docs } = await payload.find({ collection: 'users', where: { email: { equals: email } }, depth: 0, limit: 1, overrideAccess: true, req })
  if (docs[0]) return docs[0]
  // Accounts are passwordless, so a guest's first order makes their account; they sign in later with the same email.
  return payload.create({ collection: 'users', data: { email, name: name ?? undefined, role: 'customer' }, overrideAccess: true, req })
}

/**
 * Counts stock down for one line, in the open transaction. The row is locked so two orders can't both take the last piece.
 * Returns true when the order wanted more than was left.
 */
async function takeStock(payload: Payload, transactionID: string | number, line: LineMeta & { quantity: number }): Promise<boolean> {
  const adapter = payload.db as unknown as PostgresAdapter
  const db = adapter.sessions[String(transactionID)]?.db ?? adapter.drizzle
  const result = await db.execute(sql`
    WITH current AS (
      SELECT id, quantity FROM products_stock
      WHERE _parent_id = ${line.productId} AND colour = ${line.colour} AND size = ${line.size}
      FOR UPDATE
    )
    UPDATE products_stock AS row SET quantity = GREATEST(current.quantity - ${line.quantity}, 0)
    FROM current WHERE row.id = current.id
    RETURNING current.quantity AS before, row.quantity AS after
  `)
  const rows = result.rows as { before: number; after: number }[]
  const tracked = await db.execute(sql`SELECT 1 FROM products_stock WHERE _parent_id = ${line.productId} LIMIT 1`)
  if (tracked.rows.length === 0) return false
  if (rows.length === 0) return true
  return Number(rows[0].before) < line.quantity
}

/** Marks a size sold out once no colour of it is left, so the product page stops offering it. */
async function syncSoldOut(payload: Payload, productId: number, size: string, req: { transactionID: string | number }) {
  const product = await payload.findByID({ collection: 'products', id: productId, depth: 0, overrideAccess: true, req })
  const rows = (product.stock ?? []).filter((row) => row.size === size)
  if (rows.length === 0 || rows.some((row) => row.quantity > 0) || product.soldOutSizes?.includes(size as never)) return
  await payload.update({ collection: 'products', id: productId, data: { soldOutSizes: [...(product.soldOutSizes ?? []), size] as Product['soldOutSizes'] }, overrideAccess: true, req })
}

/**
 * Turns a paid Checkout Session into an order, once. Safe to call from the webhook and the return page at the same
 * time: the session id is unique on orders, so a second call finds the first order instead of making another.
 */
export async function fulfilCheckoutSession(payload: Payload, stripe: Stripe, sessionId: string): Promise<FulfilResult> {
  const existing = await findOrderNumber(payload, sessionId)
  if (existing) return { status: 'existing', orderNumber: existing }

  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items.data.price.product'] })
  if (session.payment_status !== 'paid') return { status: 'unpaid' }
  const email = session.customer_details?.email ?? session.customer_email
  if (!email) return { status: 'invalid', reason: 'Stripe returned no email for this payment' }

  const items = (session.line_items?.data ?? []).flatMap((item) => {
    const meta = readLineMeta(item)
    return meta ? [{ ...meta, title: item.description ?? 'Item', quantity: item.quantity ?? 1, unitPrice: item.price?.unit_amount ?? 0 }] : []
  })
  if (items.length === 0) return { status: 'invalid', reason: 'This payment has no shop items on it' }

  const transactionID = await payload.db.beginTransaction()
  if (transactionID === null) throw new Error('The database did not open a transaction')
  const req = { transactionID }
  try {
    const userId = Number(session.metadata?.userId) || null
    const customer = await findOrCreateCustomer(payload, email.toLowerCase(), session.customer_details?.name ?? null, userId, req)

    let stockShort = false
    for (const item of items) {
      if (await takeStock(payload, transactionID, item)) stockShort = true
      await syncSoldOut(payload, item.productId, item.size, req)
    }

    let number = newOrderNumber()
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const clash = await payload.find({ collection: 'orders', where: { number: { equals: number } }, depth: 0, limit: 1, overrideAccess: true, req })
      if (clash.docs.length === 0) break
      number = newOrderNumber()
    }

    const shippingDetails = session.collected_information?.shipping_details ?? null
    await payload.create({
      collection: 'orders',
      overrideAccess: true,
      req,
      data: {
        number,
        customer: customer.id,
        email: email.toLowerCase(),
        status: 'placed',
        items: items.map((item) => ({
          product: item.productId,
          title: item.title,
          colour: (isColourKey(item.colour) ? item.colour : 'sand') as keyof typeof COLOURS,
          size: item.size as never,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        subtotal: session.amount_subtotal ?? 0,
        shipping: session.total_details?.amount_shipping ?? 0,
        total: session.amount_total ?? 0,
        currency: (session.currency ?? 'usd').toUpperCase(),
        shipTo: formatAddress(shippingDetails ?? session.customer_details) || email,
        placedAt: new Date().toISOString(),
        stripeSessionId: session.id,
        paymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent?.id ?? null),
        stockShort,
      },
    })
    await payload.db.commitTransaction(transactionID)

    await sendConfirmation(payload, email, number, items, session).catch((error) => payload.logger.error({ err: error, msg: `Order ${number}: confirmation email failed` }))
    return { status: 'created', orderNumber: number }
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    // A webhook and the return page raced: the other one created the order.
    const raced = await findOrderNumber(payload, sessionId)
    if (raced) return { status: 'existing', orderNumber: raced }
    throw error
  }
}

async function sendConfirmation(payload: Payload, email: string, number: string, items: { title: string; size: string; quantity: number }[], session: Stripe.Checkout.Session) {
  if (!process.env.RESEND_API_KEY) return
  const currency = (session.currency ?? 'usd').toUpperCase()
  const total = new Intl.NumberFormat('en-US', { style: 'currency', currency }).format((session.amount_total ?? 0) / 100)
  const list = items.map((item) => `${item.quantity} × ${item.title} (${item.size})`).join('\n')
  await payload.sendEmail({
    to: email,
    subject: `Your nemaya order ${number}`,
    text: `Thank you for your order.\n\nOrder ${number}\n${list}\n\nTotal paid: ${total}\n\nWe'll email you again when it ships.`,
  })
}
