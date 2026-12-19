import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'
import { z } from 'zod'

import type { Page, User } from '@/payload-types'
import { isColourKey, type ColourKey, type Size } from '@/lib/palette'

import catalogJson from './catalog.json'
import { seedRange } from './range'

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')

const Catalog = z.object({
  CATEGORIES: z.array(z.object({ name: z.string(), handle: z.string(), blurb: z.string() })),
  PRODUCTS: z.array(
    z.object({
      title: z.string(),
      handle: z.string(),
      category: z.string(),
      price: z.number(),
      sale: z.number().optional(),
      colors: z.array(z.string()),
      description: z.string(),
      material: z.string(),
    }),
  ),
})

const catalog = Catalog.parse(catalogJson)

const toCents = (dollars: number): number => Math.round(dollars * 100)

const EDITS = [
  { slug: 'earth-tones', title: 'Earth Tones', season: 'Autumn 2026', background: '#2F3624', ink: '#F2F0E9', muted: '#C9D1B8', art: ['earth-zip-hoodie-stone', 'relaxed-cargo-pant-stone'], description: 'Our autumn drop, dyed in shades of moss, clay and stone. Made slow, in small runs.' },
  { slug: 'essentials', title: 'Essentials', season: 'All year', background: '#B9AE9C', ink: '#151412', muted: '#3A352E', art: ['essential-oversized-hoodie-bark', 'classic-crew-sweatshirt-sand'], description: 'The pieces we reach for every day: dense cotton, quiet colours and cuts that only get better with wear.' },
  { slug: 'the-layering-edit', title: 'The Layering Edit', season: 'Winter 2026', background: '#8E4A2B', ink: '#FBF3EC', muted: '#F0D9CC', art: ['quilted-puffer-jacket-moss', 'rib-knit-beanie-clay'], description: 'Weather-ready outer layers and the knits that go under them.' },
  { slug: 'linen-and-light', title: 'Linen & Light', season: 'Summer 2026', background: '#DCE3D3', ink: '#151412', muted: '#3D4433', art: ['linen-overshirt-linen', 'wide-leg-trouser-sand'], description: 'Flax, boxy tees and wide trousers for the warm months.' },
] as const

const PRODUCT_EDITS: Record<string, string[]> = {
  'essential-oversized-hoodie': ['essentials'],
  'earth-zip-hoodie': ['earth-tones', 'the-layering-edit'],
  'classic-crew-sweatshirt': ['essentials'],
  'heavyweight-boxy-tee': ['essentials', 'linen-and-light'],
  'linen-overshirt': ['earth-tones', 'linen-and-light'],
  'relaxed-cargo-pant': ['earth-tones'],
  'wide-leg-trouser': ['linen-and-light'],
  'quilted-puffer-jacket': ['earth-tones', 'the-layering-edit'],
  'corduroy-work-jacket': ['the-layering-edit'],
  'rib-knit-beanie': ['the-layering-edit'],
  'canvas-market-tote': ['linen-and-light'],
}

const APPAREL_SIZES: Size[] = ['S', 'M', 'L', 'XL', 'XXL']

async function upsertBySlug<T extends 'categories' | 'edits' | 'products' | 'pages'>(
  payload: Payload,
  collection: T,
  slug: string,
  data: Record<string, unknown>,
): Promise<number> {
  const existing = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true, draft: true })
  const doc = existing.docs[0]
  if (doc) {
    await payload.update({ collection, id: doc.id, data: data as never, overrideAccess: true, depth: 0 })
    return doc.id
  }
  const created = await payload.create({ collection, data: data as never, overrideAccess: true, depth: 0 })
  return created.id
}

const altFromName = (name: string): string => {
  const words = name.split('-')
  return `${words.slice(0, -1).join(' ')} in ${words.at(-1)}`.replace(/^./, (c) => c.toUpperCase())
}

async function mediaFor(payload: Payload, folder: 'tile' | 'clear', name: string, alt = altFromName(name)): Promise<number> {
  const filename = `${folder}-${name}.svg`
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0, overrideAccess: true })
  const doc = existing.docs[0]
  if (doc) return doc.id
  const { readFile } = await import('node:fs/promises')
  const data = await readFile(path.join(assets, folder, `${name}.svg`))
  const created = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/svg+xml', name: filename, size: data.byteLength },
    overrideAccess: true,
  })
  return created.id
}

async function upsertUser(payload: Payload, email: string, data: Partial<User>): Promise<number> {
  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  const doc = existing.docs[0]
  if (doc) {
    await payload.update({ collection: 'users', id: doc.id, data, overrideAccess: true })
    return doc.id
  }
  const created = await payload.create({ collection: 'users', data: { email, role: 'customer', ...data }, overrideAccess: true })
  return created.id
}

const HELP_PAGES: { slug: string; title: string; sections: [string, string][] }[] = [
  {
    slug: 'shipping',
    title: 'Shipping',
    sections: [
      ['How long it takes', 'Orders leave our studio within two working days. Delivery takes 2 to 4 working days in the UK and 4 to 8 days to the rest of Europe and North America.\n\nYou get an email with tracking as soon as your parcel is on its way.'],
      ['What it costs', 'Shipping is free on orders over $100. Below that, it is a flat $8 wherever we deliver.'],
    ],
  },
  {
    slug: 'returns',
    title: 'Returns',
    sections: [
      ['30 days to decide', 'If something is not right, send it back unworn with its tags within 30 days of delivery and we will refund you in full.'],
      ['How to send it back', 'Contact us with your order number and we will email you a prepaid return label. Refunds go back to your original payment method within 5 working days of the parcel reaching us.'],
    ],
  },
  {
    slug: 'size-guide',
    title: 'Size guide',
    sections: [
      ['How our pieces fit', 'Hoodies and tees are cut boxy and slightly cropped. Take your usual size for the intended fit, or one size down for something closer to the body.\n\nBottoms are relaxed through the leg and true to size at the waist.'],
      ['Chest measurements', 'XS 96cm · S 104cm · M 112cm · L 120cm · XL 128cm · XXL 136cm. Measured flat across the chest and doubled, on the garment.'],
    ],
  },
  {
    slug: 'contact',
    title: 'Contact',
    sections: [
      ['Talk to a person', 'Email hello@nemaya.shop and someone from the studio will reply within one working day, Monday to Friday.\n\nFor anything about an order, include your order number so we can find it straight away.'],
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy',
    sections: [
      ['What we keep', 'Your email address, your name if you add one, your orders and your wishlist. We use them to run your account and send the emails you ask for.'],
      ['What we never do', 'We never sell your data, and we do not use advertising trackers. Sign-in codes expire after 10 minutes and are stored only as a one-way hash.'],
    ],
  },
  {
    slug: 'terms',
    title: 'Terms',
    sections: [
      ['Using this site', 'By placing an order you agree to pay the price shown at checkout, including shipping. Prices include VAT where it applies.'],
      ['Our promise', 'If a piece has a fault from how it was made, we will repair, replace or refund it, whenever you notice it.'],
    ],
  },
]

export async function seed(payload: Payload): Promise<void> {
  const log = (message: string) => payload.logger.info(`seed: ${message}`)

  const categoryIds = new Map<string, number>()
  for (const [order, category] of catalog.CATEGORIES.entries()) {
    categoryIds.set(category.name, await upsertBySlug(payload, 'categories', category.handle, { title: category.name, slug: category.handle, blurb: category.blurb, order }))
  }
  log(`${categoryIds.size} categories`)

  const editIds = new Map<string, number>()
  for (const [order, edit] of EDITS.entries()) {
    const art = []
    for (const name of edit.art) art.push(await mediaFor(payload, 'clear', name))
    editIds.set(edit.slug, await upsertBySlug(payload, 'edits', edit.slug, { ...edit, art, order }))
  }
  log(`${editIds.size} collections`)

  const productIds = new Map<string, number>()
  const releaseBase = Date.UTC(2026, 8, 1)
  for (const [index, item] of catalog.PRODUCTS.entries()) {
    const colours: { colour: ColourKey; image: number }[] = []
    for (const colour of item.colors) {
      if (!isColourKey(colour)) throw new Error(`Unknown colour ${colour} on ${item.handle}`)
      colours.push({ colour, image: await mediaFor(payload, 'tile', `${item.handle}-${colour}`, `${item.title} in ${colour}`) })
    }
    const cutoutName = `${item.handle}-${item.colors[0]}`
    const { access } = await import('node:fs/promises')
    const hasCutout = await access(path.join(assets, 'clear', `${cutoutName}.svg`)).then(() => true, () => false)
    const category = categoryIds.get(item.category)
    if (!category) throw new Error(`Unknown category ${item.category}`)
    const onSale = item.sale !== undefined
    productIds.set(
      item.handle,
      await upsertBySlug(payload, 'products', item.handle, {
        title: item.title,
        slug: item.handle,
        category,
        edits: (PRODUCT_EDITS[item.handle] ?? []).map((slug) => editIds.get(slug)),
        price: toCents(onSale && item.sale !== undefined ? item.sale : item.price),
        compareAtPrice: onSale ? toCents(item.price) : null,
        description: item.description,
        material: item.material,
        colours,
        cutout: hasCutout ? await mediaFor(payload, 'clear', cutoutName) : null,
        sizes: item.category === 'Accessories' ? ['One size'] : APPAREL_SIZES,
        soldOutSizes: index % 4 === 1 ? ['XXL'] : [],
        releasedAt: new Date(releaseBase + index * 6 * 86_400_000).toISOString(),
      }),
    )
  }
  log(`${productIds.size} products`)
  log(`${await seedRange(payload)} range products`)

  const id = (map: Map<string, number>, key: string): number => {
    const value = map.get(key)
    if (value === undefined) throw new Error(`Seed reference missing: ${key}`)
    return value
  }
  const p = (handle: string) => id(productIds, handle)
  const e = (slug: string) => id(editIds, slug)

  const nextDrop = new Date(Date.now() + 14 * 86_400_000)
  nextDrop.setUTCHours(10, 0, 0, 0)

  // Section colours are left unset on purpose, so the home page follows whichever colour scheme is chosen.
  const layout: NonNullable<Page['layout']> = [
    { blockType: 'heroSlides', slides: EDITS.map((edit) => e(edit.slug)), seconds: '6', autoplay: true },
    { blockType: 'ticker', items: ['Organic cotton', 'European flax', 'Recycled fill', 'Garment dyed', 'Made in small runs'].map((text) => ({ text })) },
    { blockType: 'categoryTiles', heading: 'Shop by category' },
    { blockType: 'newIn', heading: 'New in', limit: 8, layout: 'swiper', clipOverflow: false },
    { blockType: 'imageBand', eyebrow: 'Essentials', heading: 'Made slow. Worn daily.', body: 'Dense cotton, quiet colours and cuts that get better with every wear.', edit: e('essentials') },
    {
      blockType: 'shopByColour',
      colours: [
        { colour: 'moss', product: p('quilted-puffer-jacket'), blurb: 'Deep green from plant-based dyes. Our most-loved colour, two seasons running.' },
        { colour: 'clay', product: p('corduroy-work-jacket'), blurb: 'A warm, earthy orange that softens a little more with every wash.' },
        { colour: 'bark', product: p('essential-oversized-hoodie'), blurb: 'Our deepest brown. Reads almost black indoors, rich brown in daylight.' },
        { colour: 'sand', product: p('classic-crew-sweatshirt'), blurb: 'Calm and bright. Goes with every other colour we make.' },
      ],
    },
    { blockType: 'collectionsFeature', heading: 'Collections', edits: EDITS.map((edit) => e(edit.slug)) },
    { blockType: 'lookbook', eyebrow: 'Lookbook', heading: 'The Layering Edit', products: [p('quilted-puffer-jacket'), p('corduroy-work-jacket'), p('rib-knit-beanie'), p('earth-zip-hoodie')] },
    {
      blockType: 'materialFacts',
      heading: 'What it is made of',
      facts: [
        { value: '420gsm', label: 'Organic cotton fleece. Heavy enough to hold its shape, soft enough to live in.' },
        { value: '100%', label: 'European flax linen. Overshirts that breathe in summer and layer in autumn.' },
        { value: '260gsm', label: 'Organic cotton jersey. A boxy tee with real weight, made to outlast the season.' },
      ],
    },
    {
      blockType: 'cardStack',
      eyebrow: 'Staff picks',
      heading: "What we're wearing this week",
      picks: [
        { product: p('linen-overshirt'), pickedBy: 'Maya' },
        { product: p('relaxed-cargo-pant'), pickedBy: 'Jo' },
        { product: p('heavyweight-boxy-tee'), pickedBy: 'Ines' },
      ],
    },
    {
      blockType: 'reviewTicker',
      eyebrow: 'Reviews',
      heading: 'Worn in, by you',
      reviews: [
        { name: 'Sam', city: 'Leeds', product: p('essential-oversized-hoodie'), rating: 5, text: 'Heaviest hoodie I own and it still looks new after a winter of wearing it.' },
        { name: 'Priya', city: 'Austin', product: p('relaxed-cargo-pant'), rating: 5, text: 'The stone colour is perfect. Fits roomy without looking sloppy.' },
        { name: 'Jonas', city: 'Berlin', product: p('quilted-puffer-jacket'), rating: 4, text: 'Warm, light and the moss is even nicer in person.' },
        { name: 'Luca', city: 'Milan', product: p('corduroy-work-jacket'), rating: 5, text: 'The clay corduroy is gorgeous. Pockets are actually useful.' },
      ],
    },
    {
      blockType: 'dropCountdown',
      eyebrow: 'Next drop',
      title: 'The next small run',
      goesLiveAt: nextDrop.toISOString(),
      note: 'Small runs, while they last',
      products: [p('quilted-puffer-jacket'), p('earth-zip-hoodie')],
    },
    { blockType: 'newsletter', eyebrow: 'Newsletter', heading: 'Get the next drop first', body: 'One email when a collection goes live. No spam, and you can leave any time.', ctaLabel: 'Subscribe' },
  ]
  await upsertBySlug(payload, 'pages', 'home', { title: 'Home', slug: 'home', kind: 'landing', layout, _status: 'published' })
  log('home page')

  for (const page of HELP_PAGES) {
    await upsertBySlug(payload, 'pages', page.slug, {
      title: page.title,
      slug: page.slug,
      kind: 'help',
      layout: page.sections.map(([heading, body]) => ({ blockType: 'textSection' as const, heading, body })),
      _status: 'published',
    })
  }
  log('help pages')

  await payload.updateGlobal({ slug: 'site-settings', data: { _status: 'published' }, overrideAccess: true })

  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  if (adminEmail) {
    await upsertUser(payload, adminEmail, { role: 'admin', name: 'Store admin' })
    log('admin user')
  }

  const demo = await upsertUser(payload, 'demo@nemaya.shop', {
    name: 'Alex Rivera',
    newsletter: true,
    wishlist: [p('quilted-puffer-jacket'), p('linen-overshirt'), p('rib-knit-beanie')],
  })
  const orders = [
    { number: 'NM-10428', status: 'shipped', days: 3, items: [['quilted-puffer-jacket', 'moss', 'M', 1], ['rib-knit-beanie', 'clay', 'One size', 1]] },
    { number: 'NM-10391', status: 'delivered', days: 19, items: [['essential-oversized-hoodie', 'sand', 'L', 1]] },
    { number: 'NM-10302', status: 'delivered', days: 47, items: [['heavyweight-boxy-tee', 'linen', 'M', 2], ['wide-leg-trouser', 'sand', 'M', 1]] },
  ] as const
  for (const order of orders) {
    const items = []
    for (const [handle, colour, size, quantity] of order.items) {
      const product = await payload.findByID({ collection: 'products', id: p(handle), depth: 0, overrideAccess: true })
      items.push({ product: product.id, title: product.title, colour, size, quantity, unitPrice: product.price })
    }
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const shipping = subtotal >= 10000 ? 0 : 800
    const placedAt = new Date(Date.now() - order.days * 86_400_000)
    const data = {
      number: order.number,
      customer: demo,
      email: 'demo@nemaya.shop',
      status: order.status,
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      shipTo: 'Alex Rivera\n24 Mill Lane\nLeeds LS1 4AB\nUnited Kingdom',
      placedAt: placedAt.toISOString(),
      shippedAt: new Date(placedAt.getTime() + 86_400_000).toISOString(),
      deliveredAt: order.status === 'delivered' ? new Date(placedAt.getTime() + 4 * 86_400_000).toISOString() : null,
      currency: 'USD',
    }
    const existing = await payload.find({ collection: 'orders', where: { number: { equals: order.number } }, limit: 1, depth: 0, overrideAccess: true })
    const doc = existing.docs[0]
    if (doc) await payload.update({ collection: 'orders', id: doc.id, data, overrideAccess: true })
    else await payload.create({ collection: 'orders', data, overrideAccess: true })
  }
  log(`demo customer with ${orders.length} orders`)
}
