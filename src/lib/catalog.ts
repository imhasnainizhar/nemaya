import type { Category, Edit, Media, Product } from '@/payload-types'

import { COLOURS, isColourKey, type ColourKey } from './palette'

export type ImageRef = { url: string; alt: string }

export type ShopColour = { key: ColourKey; label: string; hex: string; image: ImageRef }

export type ShopProduct = {
  id: number
  slug: string
  title: string
  category: { slug: string; title: string }
  editSlugs: string[]
  price: number
  compareAtPrice: number | null
  description: string
  material: string
  colours: ShopColour[]
  cutout: ImageRef | null
  sizes: string[]
  soldOutSizes: string[]
  releasedAt: string
}

export type ShopEdit = {
  id: number
  slug: string
  title: string
  season: string
  description: string
  background: string
  ink: string
  muted: string
  art: ImageRef[]
}

export type ShopCategory = { id: number; slug: string; title: string; blurb: string }

export type Catalog = { products: ShopProduct[]; edits: ShopEdit[]; categories: ShopCategory[] }

const image = (media: number | Media | null | undefined): ImageRef | null =>
  media && typeof media === 'object' && media.url ? { url: media.url, alt: media.alt } : null

export const toShopCategory = (doc: Category): ShopCategory => ({ id: doc.id, slug: doc.slug, title: doc.title, blurb: doc.blurb ?? '' })

export const toShopEdit = (doc: Edit): ShopEdit => ({
  id: doc.id,
  slug: doc.slug,
  title: doc.title,
  season: doc.season,
  description: doc.description,
  background: doc.background,
  ink: doc.ink,
  muted: doc.muted,
  art: (doc.art ?? []).flatMap((media) => image(media) ?? []),
})

export const toShopProduct = (doc: Product): ShopProduct => {
  const category = typeof doc.category === 'object' ? doc.category : null
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    category: { slug: category?.slug ?? '', title: category?.title ?? '' },
    editSlugs: (doc.edits ?? []).flatMap((edit) => (typeof edit === 'object' ? [edit.slug] : [])),
    price: doc.price,
    compareAtPrice: doc.compareAtPrice ?? null,
    description: doc.description,
    material: doc.material,
    colours: (doc.colours ?? []).flatMap((entry) => {
      const picture = image(entry.image)
      if (!picture || !isColourKey(entry.colour)) return []
      return [{ key: entry.colour, label: COLOURS[entry.colour].label, hex: COLOURS[entry.colour].hex, image: picture }]
    }),
    cutout: image(doc.cutout),
    sizes: doc.sizes ?? [],
    soldOutSizes: doc.soldOutSizes ?? [],
    releasedAt: doc.releasedAt,
  }
}

export const isOnSale = (product: ShopProduct): boolean => product.compareAtPrice !== null && product.compareAtPrice > product.price

export const productById = (catalog: Catalog, id: number | { id: number } | null | undefined): ShopProduct | undefined => {
  const key = typeof id === 'object' && id ? id.id : id
  return catalog.products.find((product) => product.id === key)
}

export const editById = (catalog: Catalog, id: number | { id: number } | null | undefined): ShopEdit | undefined => {
  const key = typeof id === 'object' && id ? id.id : id
  return catalog.edits.find((edit) => edit.id === key)
}

export const newest = (products: ShopProduct[]): ShopProduct[] => [...products].sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))
