/**
 * The wider demo range: about 32 pieces in each collection, made by crossing each garment's cuts with the
 * collection's cloth. Product art is the hand-drawn garment SVGs recoloured, so nothing here needs photos.
 *
 * Everything this module creates is findable again: product slugs come from `rangeProducts()`, and art is
 * uploaded as `tile-range-*` and `clear-range-*`, which is how `removeRange` takes it all away.
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'

import { COLOURS, type ColourKey, type Size } from '@/lib/palette'

import catalogJson from './catalog.json'

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets')

/** The shade each colour uses for seams and trims in the garment art. */
const SHADES: Record<ColourKey, string> = Object.fromEntries(
  Object.entries(catalogJson.COLORS).map(([key, value]) => [key, value.shade]),
) as Record<ColourKey, string>

type Garment = 'hoodie' | 'zip_hoodie' | 'sweatshirt' | 'tee' | 'shirt' | 'cargo' | 'pants' | 'puffer' | 'jacket' | 'beanie' | 'tote'
type Family = 'fleece' | 'jersey' | 'woven' | 'padded' | 'knit' | 'bag'
type EditSlug = 'essentials' | 'earth-tones' | 'the-layering-edit' | 'linen-and-light'

/** The drawing each garment is recoloured from, and the colour it is drawn in there. Never bark: its shade is the shadow colour. */
const GARMENTS: Record<Garment, { art: string; tile: ColourKey; clear: ColourKey; category: string; family: Family; price: number; cuts: [string, string][] }> = {
  hoodie: {
    art: 'essential-oversized-hoodie', tile: 'clay', clear: 'clay', category: 'hoodies', family: 'fleece', price: 88,
    cuts: [
      ['Oversized Hoodie', 'Dropped shoulders, a double-layer hood and a kangaroo pocket deep enough for both hands.'],
      ['Cropped Hoodie', 'Cut short and wide, with a raw-edge hem that sits just above the waist.'],
      ['Pullover Hoodie', 'A classic pullover with flat drawcords and ribbed cuffs that hold their shape.'],
      ['Half-Zip Hoodie', 'A half-length zip and a funnel neck, for days that start cold and warm up.'],
    ],
  },
  zip_hoodie: {
    art: 'earth-zip-hoodie', tile: 'stone', clear: 'stone', category: 'hoodies', family: 'fleece', price: 92,
    cuts: [
      ['Zip Hoodie', 'A two-way zip, tonal hardware and side-seam pockets.'],
      ['Boxy Zip Hoodie', 'A short, square body with a heavy zip that runs right up to the chin.'],
      ['Track Zip', 'A collarless zip-through with a clean placket and slim cuffs.'],
    ],
  },
  sweatshirt: {
    art: 'classic-crew-sweatshirt', tile: 'sand', clear: 'sand', category: 'hoodies', family: 'fleece', price: 68,
    cuts: [
      ['Crew Sweatshirt', 'A clean crewneck with ribbed trims and a slightly boxy body.'],
      ['Mock Neck Sweat', 'A short stand-up collar on a relaxed body that sits on the hip.'],
      ['Raglan Sweat', 'Raglan sleeves for an easy shoulder and plenty of movement.'],
      ['Henley Sweat', 'A three-button placket on a soft crew with a curved hem.'],
    ],
  },
  tee: {
    art: 'heavyweight-boxy-tee', tile: 'clay', clear: 'linen', category: 'tops', family: 'jersey', price: 34,
    cuts: [
      ['Boxy Tee', 'A square cut with a tight collar that keeps its shape wash after wash.'],
      ['Pocket Tee', 'A relaxed tee with a single chest pocket and a cuffed sleeve.'],
      ['Long Sleeve Tee', 'Long sleeves with a slim rib cuff, made to go under everything.'],
      ['Ringer Tee', 'A contrast-ribbed collar and cuffs on a classic straight body.'],
      ['Muscle Tee', 'Sleeveless, with deep armholes and a dropped back hem.'],
    ],
  },
  shirt: {
    art: 'linen-overshirt', tile: 'linen', clear: 'linen', category: 'tops', family: 'woven', price: 78,
    cuts: [
      ['Overshirt', 'A chest pocket and horn-look buttons. Wear it open as a light jacket.'],
      ['Camp Shirt', 'An open camp collar and a straight hem that sits well untucked.'],
      ['Grandad Shirt', 'A collarless band neck and a long, easy body.'],
      ['Utility Shirt', 'Two flap pockets and a pen slot on a sturdy, boxy shirt.'],
    ],
  },
  cargo: {
    art: 'relaxed-cargo-pant', tile: 'stone', clear: 'stone', category: 'bottoms', family: 'woven', price: 84,
    cuts: [
      ['Cargo Pant', 'Roomy through the leg, with bellow pockets and an adjustable hem.'],
      ['Parachute Pant', 'A light, swishy leg gathered at the ankle with a toggle.'],
      ['Carpenter Pant', 'A hammer loop, tool pockets and a straight, wide leg.'],
      ['Cargo Short', 'Knee length, with deep side pockets and a drawcord waist.'],
    ],
  },
  pants: {
    art: 'wide-leg-trouser', tile: 'sand', clear: 'sand', category: 'bottoms', family: 'woven', price: 76,
    cuts: [
      ['Wide Leg Trouser', 'A soft-draping wide leg with a high rise and a pressed front crease.'],
      ['Pleated Trouser', 'Double front pleats and a tapered leg with a short break.'],
      ['Drawstring Trouser', 'An elastic back waist with a drawcord, cut straight and long.'],
      ['Painter Pant', 'A loose, straight leg with a patch pocket on the thigh.'],
    ],
  },
  puffer: {
    art: 'quilted-puffer-jacket', tile: 'moss', clear: 'moss', category: 'outerwear', family: 'padded', price: 145,
    cuts: [
      ['Puffer Jacket', 'Wide baffles and a stand collar that zips right up.'],
      ['Puffer Vest', 'A sleeveless layer that keeps the core warm and the arms free.'],
      ['Longline Puffer', 'Knee length, with a two-way zip and a deep hood.'],
      ['Liner Jacket', 'Thin, diamond-quilted warmth that packs into its own pocket.'],
    ],
  },
  jacket: {
    art: 'corduroy-work-jacket', tile: 'clay', clear: 'clay', category: 'outerwear', family: 'woven', price: 120,
    cuts: [
      ['Work Jacket', 'A chore jacket with three patch pockets and a boxy cut.'],
      ['Field Jacket', 'Four pockets, a drawcord waist and a storm flap over the zip.'],
      ['Coach Jacket', 'A snap front and a soft collar, light enough for spring.'],
      ['Trucker Jacket', 'Flap chest pockets, a cropped body and adjustable side tabs.'],
    ],
  },
  beanie: {
    art: 'rib-knit-beanie', tile: 'clay', clear: 'clay', category: 'accessories', family: 'knit', price: 26,
    cuts: [
      ['Rib Beanie', 'A chunky rib with a fold-over cuff.'],
      ['Fisherman Beanie', 'Short and snug, sitting just above the ears.'],
      ['Waffle Beanie', 'A waffle knit with a deep turn-up.'],
    ],
  },
  tote: {
    art: 'canvas-market-tote', tile: 'linen', clear: 'linen', category: 'accessories', family: 'bag', price: 30,
    cuts: [
      ['Market Tote', 'Long handles and an inner pocket for keys.'],
      ['Mini Tote', 'A small, sturdy carry for the essentials.'],
      ['Sling Bag', 'A crossbody strap and a zip top that keeps everything in.'],
    ],
  },
}

type Cloth = { word: string; material: string; line: string }

/** What each collection is made of. A collection only carries the garments it has cloth for. */
const COLLECTIONS: Record<EditSlug, { colours: ColourKey[]; markup: number; garments: Garment[]; cloth: Partial<Record<Family, Cloth>> }> = {
  essentials: {
    colours: ['bark', 'sand', 'linen', 'stone', 'sage', 'moss'],
    markup: 1,
    garments: ['hoodie', 'tee', 'pants', 'sweatshirt', 'cargo', 'zip_hoodie', 'shirt', 'beanie', 'tote'],
    cloth: {
      fleece: { word: 'Heavyweight', material: '100% organic cotton, 420gsm', line: 'Dense brushed-back fleece that holds its shape and softens with every wash.' },
      jersey: { word: 'Essential', material: '100% organic cotton, 260gsm', line: 'Thick, dry jersey with real weight to it.' },
      woven: { word: 'Everyday', material: 'Organic cotton twill', line: 'A tight twill that breaks in like a favourite pair of jeans.' },
      knit: { word: 'Everyday', material: 'Organic cotton knit', line: 'Soft enough for all day, with none of the itch.' },
      bag: { word: 'Everyday', material: '12oz organic cotton canvas', line: 'It washes well and only looks better for it.' },
    },
  },
  'earth-tones': {
    colours: ['moss', 'clay', 'stone', 'bark', 'ochre', 'sage'],
    markup: 1.08,
    garments: ['sweatshirt', 'cargo', 'tee', 'jacket', 'hoodie', 'shirt', 'puffer', 'zip_hoodie', 'pants', 'beanie', 'tote'],
    cloth: {
      fleece: { word: 'Garment-Dyed', material: '100% organic cotton, 380gsm, garment dyed', line: 'Dyed after it is sewn, so every seam takes the colour a little differently.' },
      jersey: { word: 'Garment-Dyed', material: '100% organic cotton, 240gsm, garment dyed', line: 'Dyed after it is sewn, for a soft, lived-in colour from the first wear.' },
      woven: { word: 'Ripstop', material: 'Organic cotton ripstop', line: 'A tough grid weave that shrugs off weather and wear.' },
      padded: { word: 'Ripstop', material: 'Recycled ripstop shell, recycled fill', line: 'A tough grid-weave shell over warm recycled fill.' },
      knit: { word: 'Lambswool', material: 'Lambswool blend', line: 'Lofty and warm, in a yarn dyed to match the season.' },
      bag: { word: 'Waxed', material: 'Waxed organic cotton canvas', line: 'Waxed to keep the rain off, it creases and patinas as it is used.' },
    },
  },
  'the-layering-edit': {
    colours: ['bark', 'moss', 'clay', 'ochre', 'stone', 'sand'],
    markup: 1.15,
    garments: ['puffer', 'jacket', 'hoodie', 'tee', 'beanie', 'sweatshirt', 'zip_hoodie', 'shirt', 'cargo', 'pants', 'tote'],
    cloth: {
      fleece: { word: 'Brushed', material: 'Organic cotton, brushed inside, 460gsm', line: 'Brushed on the inside for a soft, warm loft against the skin.' },
      jersey: { word: 'Waffle', material: 'Organic cotton waffle knit', line: 'An open waffle texture that traps warmth under a jacket.' },
      woven: { word: 'Corduroy', material: '100% cotton corduroy, 8 wale', line: 'Wide-wale cord with a soft hand and a deep colour.' },
      padded: { word: 'Quilted', material: 'Recycled nylon shell, recycled fill', line: 'Stitched-through quilting keeps the fill evenly spread.' },
      knit: { word: 'Merino', material: 'Merino wool blend', line: 'Fine merino that warms without the bulk.' },
      bag: { word: 'Felted', material: 'Recycled wool felt', line: 'Dense, structured felt made from recycled wool.' },
    },
  },
  'linen-and-light': {
    colours: ['linen', 'sand', 'sage', 'ochre', 'stone', 'clay'],
    markup: 1.05,
    garments: ['shirt', 'tee', 'pants', 'cargo', 'sweatshirt', 'tote', 'hoodie', 'jacket'],
    cloth: {
      fleece: { word: 'Loopback', material: 'Organic cotton loopback, 300gsm', line: 'A lighter loopback terry that breathes on warm evenings.' },
      jersey: { word: 'Slub', material: 'Organic cotton slub jersey, 180gsm', line: 'A light, slubby jersey with a dry, airy feel.' },
      woven: { word: 'Linen', material: '100% European flax linen', line: 'Washed flax that breathes in the heat and creases in the right places.' },
      bag: { word: 'Linen', material: 'Heavy linen canvas', line: 'Light, strong and easy to wash.' },
    },
  },
}

export const RANGE_PER_COLLECTION = 32

const slugify = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export type RangeProduct = {
  title: string
  slug: string
  garment: Garment
  category: string
  edit: EditSlug
  price: number
  sale?: number
  colours: ColourKey[]
  description: string
  material: string
}

const BASE_SLUGS = new Set(catalogJson.PRODUCTS.map((product) => product.handle))

/**
 * The full candidate list for one collection, mixed so neighbouring products are different garments.
 * Order is fixed, so taking the first n always gives the same products.
 */
function candidates(edit: EditSlug): RangeProduct[] {
  const collection = COLLECTIONS[edit]
  const longest = Math.max(...collection.garments.map((garment) => GARMENTS[garment].cuts.length))
  const out: RangeProduct[] = []
  for (let round = 0; round < longest; round += 1) {
    for (const garment of collection.garments) {
      const { cuts, family, category, price } = GARMENTS[garment]
      const cut = cuts[round]
      const cloth = collection.cloth[family]
      if (!cut || !cloth) continue
      const title = `${cloth.word} ${cut[0]}`
      const n = out.length
      const full = Math.round((price + (round - 1) * 4) * collection.markup)
      const palette = collection.colours
      const count = 2 + (n % 3)
      out.push({
        title,
        slug: slugify(title),
        garment,
        category,
        edit,
        price: full,
        sale: n % 9 === 4 ? Math.round(full * 0.75) : undefined,
        colours: Array.from({ length: count }, (_, i) => palette[(n + i * 2) % palette.length] as ColourKey).filter((c, i, all) => all.indexOf(c) === i),
        description: `${cut[1]} ${cloth.line}`,
        material: cloth.material,
      })
    }
  }
  return out
}

/** The range to add, given how many hand-made products each collection already has. */
export function rangeProducts(existing: Partial<Record<EditSlug, number>> = {}): RangeProduct[] {
  const seen = new Set(BASE_SLUGS)
  return (Object.keys(COLLECTIONS) as EditSlug[]).flatMap((edit) => {
    const wanted = Math.max(0, RANGE_PER_COLLECTION - (existing[edit] ?? 0))
    const picked: RangeProduct[] = []
    for (const product of candidates(edit)) {
      if (picked.length >= wanted) break
      if (seen.has(product.slug)) continue
      seen.add(product.slug)
      picked.push(product)
    }
    return picked
  })
}

/** Every slug the range could ever use, so removal also finds products from an older, larger run. */
export const allRangeSlugs = (): string[] => [...new Set((Object.keys(COLLECTIONS) as EditSlug[]).flatMap((edit) => candidates(edit).map((p) => p.slug)))].filter((slug) => !BASE_SLUGS.has(slug))

/** Swaps one palette colour, and its shade, for another throughout an SVG. */
export function recolour(svg: string, from: ColourKey, to: ColourKey): string {
  const swaps = new Map([
    [COLOURS[from].hex.toUpperCase(), COLOURS[to].hex],
    [SHADES[from].toUpperCase(), SHADES[to]],
  ])
  const pattern = new RegExp([...swaps.keys()].join('|'), 'gi')
  return svg.replace(pattern, (match) => swaps.get(match.toUpperCase()) ?? match)
}

const media = new Map<string, number>()

async function art(payload: Payload, folder: 'tile' | 'clear', garment: Garment, colour: ColourKey): Promise<number> {
  const filename = `${folder}-range-${garment.replace('_', '-')}-${colour}.svg`
  const cached = media.get(filename)
  if (cached) return cached
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0, overrideAccess: true })
  let id = existing.docs[0]?.id
  if (!id) {
    const source = GARMENTS[garment]
    const template = await readFile(path.join(assets, folder, `${source.art}-${source[folder]}.svg`), 'utf8')
    const data = Buffer.from(recolour(template, source[folder], colour))
    const label = garment.replace('_', ' ')
    const created = await payload.create({
      collection: 'media',
      data: { alt: `${label.charAt(0).toUpperCase()}${label.slice(1)} in ${COLOURS[colour].label.toLowerCase()}` },
      file: { data, mimetype: 'image/svg+xml', name: filename, size: data.byteLength },
      overrideAccess: true,
    })
    id = created.id
  }
  media.set(filename, id)
  return id
}

const APPAREL: Size[] = ['S', 'M', 'L', 'XL', 'XXL']

async function idsBySlug(payload: Payload, collection: 'edits' | 'categories'): Promise<Map<string, number>> {
  const { docs } = await payload.find({ collection, limit: 200, depth: 0, overrideAccess: true, pagination: false })
  return new Map(docs.map((doc) => [doc.slug, doc.id]))
}

/** Adds the range, or brings it up to date. Safe to run again: products are matched by slug. */
export async function seedRange(payload: Payload): Promise<number> {
  const edits = await idsBySlug(payload, 'edits')
  const categories = await idsBySlug(payload, 'categories')
  const rangeSlugs = allRangeSlugs()

  const existing: Partial<Record<EditSlug, number>> = {}
  for (const edit of Object.keys(COLLECTIONS) as EditSlug[]) {
    const id = edits.get(edit)
    if (!id) throw new Error(`Collection ${edit} is missing: run the main seed first`)
    const { totalDocs } = await payload.count({ collection: 'products', where: { and: [{ edits: { in: [id] } }, { slug: { not_in: rangeSlugs } }] }, overrideAccess: true })
    existing[edit] = totalDocs
  }

  const products = rangeProducts(existing)
  const releaseBase = Date.UTC(2026, 2, 1)
  for (const [index, item] of products.entries()) {
    const colours = []
    for (const colour of item.colours) colours.push({ colour, image: await art(payload, 'tile', item.garment, colour) })
    const category = categories.get(item.category)
    const edit = edits.get(item.edit)
    if (!category || !edit) throw new Error(`Missing category or collection for ${item.slug}`)
    const accessory = item.category === 'accessories'
    const data = {
      title: item.title,
      slug: item.slug,
      category,
      edits: [edit],
      price: (item.sale ?? item.price) * 100,
      compareAtPrice: item.sale ? item.price * 100 : null,
      description: item.description,
      material: item.material,
      colours,
      cutout: await art(payload, 'clear', item.garment, item.colours[0] ?? 'sand'),
      sizes: accessory ? ['One size'] : APPAREL,
      soldOutSizes: !accessory && index % 5 === 3 ? ['XL'] : [],
      releasedAt: new Date(releaseBase + index * 1.4 * 86_400_000).toISOString(),
    }
    const found = await payload.find({ collection: 'products', where: { slug: { equals: item.slug } }, limit: 1, depth: 0, overrideAccess: true })
    const doc = found.docs[0]
    if (doc) await payload.update({ collection: 'products', id: doc.id, data: data as never, overrideAccess: true, depth: 0 })
    else await payload.create({ collection: 'products', data: data as never, overrideAccess: true, depth: 0 })
  }
  return products.length
}

/** Deletes every range product and its generated art. Hand-made products and uploads are left alone. */
export async function removeRange(payload: Payload): Promise<{ products: number; media: number }> {
  const products = await payload.delete({ collection: 'products', where: { slug: { in: allRangeSlugs() } }, overrideAccess: true, depth: 0 })
  const art = await payload.delete({
    collection: 'media',
    where: { or: [{ filename: { like: 'tile-range-' } }, { filename: { like: 'clear-range-' } }] },
    overrideAccess: true,
    depth: 0,
  })
  return { products: products.docs.length, media: art.docs.length }
}
