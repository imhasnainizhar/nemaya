import type { MetadataRoute } from 'next'

import { getCatalog, payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/site'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const at = (path: string) => new URL(path, base).toString()
  const [catalog, payload] = await Promise.all([getCatalog(), payloadClient()])
  const help = await payload.find({ collection: 'pages', where: { kind: { equals: 'help' } }, depth: 0, limit: 100, select: { slug: true, updatedAt: true } })
  return [
    { url: at('/'), changeFrequency: 'weekly', priority: 1 },
    { url: at('/shop'), changeFrequency: 'daily', priority: 0.9 },
    { url: at('/collections'), changeFrequency: 'weekly', priority: 0.8 },
    ...catalog.edits.map((edit) => ({ url: at(`/collections/${edit.slug}`), changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...catalog.products.map((product) => ({ url: at(`/products/${product.slug}`), lastModified: product.releasedAt, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...help.docs.map((doc) => ({ url: at(`/help/${doc.slug}`), lastModified: doc.updatedAt, changeFrequency: 'monthly' as const, priority: 0.3 })),
  ]
}
