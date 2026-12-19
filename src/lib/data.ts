import 'server-only'

import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Payload } from 'payload'
import { cache } from 'react'

import type { Page, SiteSetting, User } from '@/payload-types'

import { toShopCategory, toShopEdit, toShopProduct, type Catalog } from './catalog'

/** One clock reading per request, so every block on a page agrees on the time. */
export const requestTime = cache((): number => Date.now())

export const payloadClient = cache((): Promise<Payload> => getPayload({ config }))

export const getViewer = cache(async (): Promise<User | null> => {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return user && user.collection === 'users' ? user : null
})

/** Build mode's live preview: an admin with draft mode on sees unpublished pages and settings. */
export const isPreview = cache(async (): Promise<boolean> => {
  if (!(await draftMode()).isEnabled) return false
  return (await getViewer())?.role === 'admin'
})

export const getSettings = cache(async (draft = false): Promise<SiteSetting> => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'site-settings', draft, depth: 1, overrideAccess: draft })
})

export const getCatalog = cache(async (): Promise<Catalog> => {
  const payload = await payloadClient()
  const [products, edits, categories] = await Promise.all([
    payload.find({ collection: 'products', limit: 500, depth: 1, sort: '-releasedAt' }),
    payload.find({ collection: 'edits', limit: 100, depth: 1, sort: 'order' }),
    payload.find({ collection: 'categories', limit: 100, depth: 0, sort: 'order' }),
  ])
  return {
    products: products.docs.map(toShopProduct),
    edits: edits.docs.map(toShopEdit),
    categories: categories.docs.map(toShopCategory),
  }
})

export const getPage = cache(async (slug: string, draft = false): Promise<Page | null> => {
  const payload = await payloadClient()
  const result = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, draft, depth: 1, limit: 1, overrideAccess: draft })
  return result.docs[0] ?? null
})
