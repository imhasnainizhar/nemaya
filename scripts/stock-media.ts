/**
 * Puts free-licence stock photos and clips on the home page, or takes them off again.
 *
 *   pnpm stock:apply <folder>   uploads the files in <folder> and places them on the home page
 *   pnpm stock:rollback         puts the home page back as it was and deletes the uploaded files
 *
 * Every apply saves the home page as it was into `stock-media.rollback.json` next to this script, and
 * Payload keeps a version of the page too, so it can also be restored from the admin (Pages → Home →
 * Versions → Restore). Uploaded files are marked with a "Stock:" credit, which is how rollback finds them.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import type { Page } from '@/payload-types'

type Layout = NonNullable<Page['layout']>

const here = path.dirname(fileURLToPath(import.meta.url))
const snapshotFile = path.join(here, 'stock-media.rollback.json')

const ASSETS = {
  hero: {
    file: 'hero-linen.mp4',
    mimetype: 'video/mp4',
    alt: 'Moss green linen moving softly in close-up',
    credit: 'Stock: Monstera Production on Pexels (pexels.com/video/7793207), Pexels License',
  },
  band: {
    file: 'band-canvas.mp4',
    mimetype: 'video/mp4',
    alt: 'Close-up of plain cotton canvas',
    credit: 'Stock: Mixkit (mixkit.co/free-stock-video/white-cloth-covered-surface-34491), Mixkit Stock Video Free License',
  },
  look: {
    file: 'look-shirts.jpg',
    mimetype: 'image/jpeg',
    alt: 'Moss and sand overshirts on a rail',
    credit: 'Stock: Pexels (pexels.com/photo/10558182), Pexels License',
  },
} as const

async function upload(payload: Payload, folder: string, asset: (typeof ASSETS)[keyof typeof ASSETS]): Promise<number> {
  const name = `stock-${asset.file}`
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0, overrideAccess: true })
  if (existing.docs[0]) return existing.docs[0].id
  const data = await readFile(path.join(folder, asset.file))
  const created = await payload.create({
    collection: 'media',
    data: { alt: asset.alt, credit: asset.credit },
    file: { data, mimetype: asset.mimetype, name, size: data.byteLength },
    overrideAccess: true,
  })
  return created.id
}

async function home(payload: Payload): Promise<Page> {
  const found = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0, overrideAccess: true, draft: true })
  const page = found.docs[0]
  if (!page) throw new Error('There is no home page to change.')
  return page
}

const productId = async (payload: Payload, slug: string): Promise<number | null> => {
  const found = await payload.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
  return found.docs[0]?.id ?? null
}

async function apply(payload: Payload, folder: string): Promise<void> {
  const page = await home(payload)
  const before = page.layout ?? []
  await writeFile(snapshotFile, JSON.stringify({ pageId: page.id, savedAt: new Date().toISOString(), layout: before }, null, 2))

  const hero = await upload(payload, folder, ASSETS.hero)
  const band = await upload(payload, folder, ASSETS.band)
  const look = await upload(payload, folder, ASSETS.look)

  const spots = await Promise.all(
    ([
      ['corduroy-work-jacket', 28, 88],
      ['linen-overshirt', 55, 92],
    ] as const).map(async ([slug, x, y]) => ({ product: await productId(payload, slug), x, y })),
  )
  const lookSpots = spots.flatMap((spot) => (spot.product === null ? [] : [{ product: spot.product, x: spot.x, y: spot.y }]))

  let bandSeen = false
  const layout: Layout = []
  for (const block of before) {
    if (block.blockType === 'heroSlides' || block.blockType === 'heroCampaign') {
      layout.push({ ...block, video: hero })
      continue
    }
    if (block.blockType === 'imageBand' && !bandSeen) {
      bandSeen = true
      layout.push({ ...block, video: band })
      if (lookSpots.length && !before.some((item) => item.blockType === 'shopTheLook')) {
        layout.push({
          blockType: 'shopTheLook',
          eyebrow: 'Shop the look',
          heading: 'Sand and moss, on the rail',
          body: 'A sand work jacket and a moss linen overshirt. Tap a dot to see each piece.',
          image: look,
          imageSide: 'left',
          spots: lookSpots,
        })
      }
      continue
    }
    layout.push(block)
  }

  await payload.update({ collection: 'pages', id: page.id, data: { layout, _status: 'published' }, overrideAccess: true, depth: 0 })
  payload.logger.info(`stock: home page updated (hero clip ${hero}, band clip ${band}, look photo ${look}). Undo with pnpm stock:rollback`)
}

async function rollback(payload: Payload): Promise<void> {
  const saved = JSON.parse(await readFile(snapshotFile, 'utf8')) as { pageId: number; layout: Layout }
  const strip = ({ id: _id, ...block }: Layout[number]) => block
  await payload.update({ collection: 'pages', id: saved.pageId, data: { layout: saved.layout.map(strip) as Layout, _status: 'published' }, overrideAccess: true, depth: 0 })
  const stock = await payload.find({ collection: 'media', where: { credit: { like: 'Stock:' } }, limit: 100, depth: 0, overrideAccess: true })
  for (const doc of stock.docs) await payload.delete({ collection: 'media', id: doc.id, overrideAccess: true })
  payload.logger.info(`stock: home page restored, ${stock.docs.length} stock files deleted`)
}

const [mode, folder] = process.argv.slice(2).filter((arg) => !arg.endsWith('.ts'))
const payload = await getPayload({ config })
if (mode === 'apply' && folder) await apply(payload, path.resolve(folder))
else if (mode === 'rollback') await rollback(payload)
else throw new Error('Use: stock-media apply <folder> | stock-media rollback')
process.exit(0)
