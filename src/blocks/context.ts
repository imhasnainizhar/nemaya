import type { Media } from '@/payload-types'

import { editById, productById, type Catalog, type ShopEdit, type ShopProduct } from '@/lib/catalog'

export type BlockContext = { catalog: Catalog; currency: string; now: number; calm: boolean; preview: boolean }

type Ref = number | { id: number } | null | undefined

export const resolveProducts = (ctx: BlockContext, refs: Ref[] | null | undefined): ShopProduct[] =>
  (refs ?? []).flatMap((ref) => productById(ctx.catalog, ref) ?? [])

export const resolveEdits = (ctx: BlockContext, refs: Ref[] | null | undefined): ShopEdit[] =>
  (refs ?? []).flatMap((ref) => editById(ctx.catalog, ref) ?? [])

export const productsInEdit = (ctx: BlockContext, edit: ShopEdit): ShopProduct[] =>
  ctx.catalog.products.filter((product) => product.editSlugs.includes(edit.slug))

export const cutoutOf = (product: ShopProduct): string => product.cutout?.url ?? product.colours[0]?.image.url ?? ''

export const editArt = (ctx: BlockContext, edit: ShopEdit, count: number): string[] =>
  productsInEdit(ctx, edit)
    .flatMap((product) => (product.cutout ? [product.cutout.url] : []))
    .slice(0, count)

export const mediaUrl = (media: number | Media | null | undefined): string | null =>
  media && typeof media === 'object' && media.url ? media.url : null
