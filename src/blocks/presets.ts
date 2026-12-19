import type { Catalog } from '@/lib/catalog'
import type { ColourKey } from '@/lib/palette'

import type { PageBlock } from './RenderBlocks'

type BlockType = PageBlock['blockType']

/** Block content without the id the editor assigns when it is added. */
export type BlockPresets = { [K in BlockType]?: Omit<Extract<PageBlock, { blockType: K }>, 'id'> }

type MediaLookup = (filename: string) => number | null

const nextDropDate = (now: number): string => {
  const date = new Date(now + 5 * 24 * 3600 * 1000)
  date.setUTCHours(10, 0, 0, 0)
  return date.toISOString()
}

/**
 * Starting content for each section in build mode's library, drawn from the live catalog so a new
 * section never lands empty. Missing products or images are skipped rather than invented.
 */
export function blockPresets(catalog: Catalog, media: MediaLookup, now: number): BlockPresets {
  const bySlug = (slug: string) => catalog.products.find((product) => product.slug === slug)?.id
  const ids = (...slugs: string[]) => slugs.flatMap((slug) => bySlug(slug) ?? [])
  const firstWithColour = (colour: ColourKey) => catalog.products.find((product) => product.cutout && product.colours.some((item) => item.key === colour))
  const editIds = catalog.edits.map((edit) => edit.id)
  const layering = catalog.edits.find((edit) => edit.slug === 'the-layering-edit') ?? catalog.edits[0]
  const firstEdit = catalog.edits[0]

  const colourStops: { colour: ColourKey; blurb: string; background: string; ink: string }[] = [
    { colour: 'moss', blurb: 'Deep green from plant-based dyes. Our most-loved colour, two seasons running.', background: '#DDE3D2', ink: '#2F3624' },
    { colour: 'clay', blurb: 'A warm, earthy orange that softens a little more with every wash.', background: '#F0D9CC', ink: '#8E4A2B' },
    { colour: 'bark', blurb: 'Our deepest brown. Reads almost black indoors, rich brown in daylight.', background: '#D9D2C7', ink: '#2A241D' },
    { colour: 'sand', blurb: 'Calm and bright. Goes with every other colour we make.', background: '#EFE8DA', ink: '#5E4E36' },
  ]

  const before = media('tile-essential-oversized-hoodie-sand.svg')
  const after = media('tile-essential-oversized-hoodie-moss.svg')

  const reviews: [string, string, string, number, string][] = [
    ['Sam', 'Leeds', 'essential-oversized-hoodie', 5, 'Heaviest hoodie I own and it still looks new after a winter of wearing it.'],
    ['Priya', 'Austin', 'relaxed-cargo-pant', 5, 'The stone colour is perfect. Fits roomy without looking sloppy.'],
    ['Jonas', 'Berlin', 'quilted-puffer-jacket', 4, 'Warm, light and the moss is even nicer in person.'],
    ['Mei', 'Toronto', 'heavyweight-boxy-tee', 5, 'Finally a tee that holds its shape. Bought it in three colours.'],
    ['Luca', 'Milan', 'corduroy-work-jacket', 5, 'The clay corduroy is gorgeous. Pockets are actually useful.'],
    ['Ana', 'Lisbon', 'linen-overshirt', 5, 'Breathable, softens every wash, goes with everything.'],
    ['Theo', 'Dublin', 'rib-knit-beanie', 4, 'Dense knit, not itchy, keeps its fold.'],
    ['Zara', 'London', 'wide-leg-trouser', 5, 'Drapes beautifully. Got stopped twice asking where they were from.'],
  ]

  const picks: [string, string][] = [
    ['quilted-puffer-jacket', 'Maya'],
    ['linen-overshirt', 'Tom'],
    ['essential-oversized-hoodie', 'Ines'],
    ['corduroy-work-jacket', 'Ravi'],
    ['relaxed-cargo-pant', 'Jo'],
  ]

  return {
    heroCampaign: {
      blockType: 'heroCampaign',
      eyebrow: firstEdit ? `${firstEdit.season} · New collection` : 'New collection',
      headline: firstEdit?.title ?? 'New season',
      ctaLabel: 'Shop the collection',
      ctaEdit: firstEdit?.id ?? null,
      background: firstEdit?.background ?? '#2F3624',
      hotspots: ids('quilted-puffer-jacket', 'relaxed-cargo-pant', 'linen-overshirt').map((product, index) => ({ product, x: [30, 47, 63][index] ?? 50, y: [34, 62, 24][index] ?? 50 })),
    },
    heroSlides: { blockType: 'heroSlides', slides: editIds, seconds: '6', autoplay: true },
    ticker: { blockType: 'ticker', items: ['Organic cotton', 'European flax', 'Recycled fill', 'Garment dyed'].map((text) => ({ text })) },
    categoryTiles: { blockType: 'categoryTiles', heading: 'Shop by category' },
    imageBand: { blockType: 'imageBand', eyebrow: 'Made slow', heading: 'Made slow. Worn daily.', body: 'Dense cotton, quiet colours and cuts that get better with every wear.', edit: firstEdit?.id ?? null },
    newIn: { blockType: 'newIn', heading: 'New in', limit: 6 },
    collectionsFeature: { blockType: 'collectionsFeature', heading: 'Collections', edits: editIds },
    lookbook: { blockType: 'lookbook', eyebrow: 'Lookbook', heading: 'Worn in, all week', products: ids('quilted-puffer-jacket', 'linen-overshirt') },
    shopTheLook: {
      blockType: 'shopTheLook',
      eyebrow: 'Shop the look',
      heading: 'Layered for the cold',
      body: 'A puffer over a heavyweight hoodie, cargo pants and a beanie. Tap a dot to see each piece.',
      imageSide: 'left',
      background: '#DCE3D2',
      spots: [
        { slug: 'rib-knit-beanie', x: 30, y: 18 },
        { slug: 'quilted-puffer-jacket', x: 34, y: 48 },
        { slug: 'relaxed-cargo-pant', x: 68, y: 66 },
        { slug: 'canvas-market-tote', x: 72, y: 30 },
      ].flatMap(({ slug, x, y }) => {
        const product = bySlug(slug)
        return product ? [{ product, x, y }] : []
      }),
    },
    materialFacts: {
      blockType: 'materialFacts',
      heading: 'What it is made of',
      facts: [
        { value: '420gsm', label: 'Organic cotton fleece. Heavy enough to hold its shape.' },
        { value: '100%', label: 'European flax linen. Breathes in summer, layers in autumn.' },
        { value: '260gsm', label: 'Organic cotton jersey. A tee with real weight.' },
      ],
    },
    newsletter: {
      blockType: 'newsletter',
      eyebrow: 'Newsletter',
      heading: 'Get the next drop first',
      body: 'One email when a collection goes live. No spam, and you can leave any time.',
      ctaLabel: 'Subscribe',
    },
    contactForm: {
      blockType: 'contactForm',
      eyebrow: 'Contact',
      heading: 'Tell us what you think',
      body: 'Questions, feedback or a problem with an order. A person reads every message.',
      ctaLabel: 'Send message',
      thanks: 'Thanks. We read every message and reply within two working days.',
    },
    textSection: { blockType: 'textSection', heading: 'A few words', body: 'Write a short paragraph here.\n\nBlank lines start a new paragraph.' },
    shopByColour: {
      blockType: 'shopByColour',
      colours: colourStops.flatMap((stop) => {
        const product = firstWithColour(stop.colour)
        return product ? [{ ...stop, product: product.id }] : []
      }),
    },
    expandingCollections: { blockType: 'expandingCollections', heading: 'Collections', edits: editIds.slice(0, 5) },
    categoryIndex: { blockType: 'categoryIndex', heading: 'Shop by category' },
    dropCountdown: {
      blockType: 'dropCountdown',
      eyebrow: 'Next drop',
      title: layering?.title ?? 'The next drop',
      goesLiveAt: nextDropDate(now),
      note: 'Small runs, while they last',
      background: '#2F3624',
      products: layering ? catalog.products.filter((product) => product.cutout && product.editSlugs.includes(layering.slug)).slice(0, 3).map((product) => product.id) : [],
    },
    ...(before !== null && after !== null && {
      beforeAfter: {
            blockType: 'beforeAfter',
            eyebrow: 'Garment dyed',
            heading: "Dyed after it's sewn.",
            body: 'Every piece is sewn in undyed organic cotton, then dyed whole in small batches. Seams, cuffs and stitching all take the colour.',
            before,
            beforeLabel: 'Undyed',
            after,
            afterLabel: 'Moss dye',
            steps: ['Sewn in undyed organic cotton', 'Dyed whole, in small batches', 'Washed soft, ready to wear'].map((text) => ({ text })),
      },
    }),
    reviewTicker: {
      blockType: 'reviewTicker',
      eyebrow: 'Reviews',
      heading: 'Worn in, by you',
      reviews: reviews.flatMap(([name, city, slug, rating, text]) => {
        const product = bySlug(slug)
        return product ? [{ name, city, product, rating, text }] : []
      }),
    },
    cardStack: {
      blockType: 'cardStack',
      eyebrow: 'Staff picks',
      heading: "What we're wearing this week",
      picks: picks.flatMap(([slug, pickedBy]) => {
        const product = bySlug(slug)
        return product ? [{ product, pickedBy }] : []
      }),
    },
    bigType: {
      blockType: 'bigType',
      lineOne: 'Made slow.',
      lineTwo: 'Worn daily.',
      facts: [
        { value: '260gsm', label: 'heavyweight jersey' },
        { value: '420gsm', label: 'brushed-back fleece' },
        { value: '100%', label: 'organic cotton' },
      ],
    },
  }
}
