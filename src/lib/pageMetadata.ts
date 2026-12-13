import 'server-only'

import type { Metadata } from 'next'

import { getSettings } from './data'
import { OG_SIZE } from './og'
import { SITE_TAGLINE } from './site'

/** The brand share image, for pages without their own opengraph-image file. */
export const shareImage = (storeName: string) => ({ url: '/og', ...OG_SIZE, alt: `${storeName}, ${SITE_TAGLINE.toLowerCase()}` })

type Options = { title?: string; description?: string; path: string; noindex?: boolean; image?: string }

/**
 * One page's metadata. Next replaces (doesn't merge) a parent's openGraph and twitter objects, so every page states
 * them in full; the share image is the brand one unless the page passes its own.
 */
export async function pageMetadata({ title, description, path, noindex = false, image }: Options): Promise<Metadata> {
  const { storeName } = await getSettings()
  const picture = image ? { url: image, ...OG_SIZE, alt: title ?? storeName } : shareImage(storeName)
  const fullTitle = title ? `${title} · ${storeName}` : undefined
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: storeName, locale: 'en_US', url: path, images: [picture], ...(fullTitle ? { title: fullTitle } : {}), ...(description ? { description } : {}) },
    twitter: { card: 'summary_large_image', images: [picture.url], ...(fullTitle ? { title: fullTitle } : {}), ...(description ? { description } : {}) },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  }
}
