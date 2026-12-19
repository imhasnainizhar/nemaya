import 'server-only'

import type { Metadata } from 'next'

import type { SiteSetting } from '@/payload-types'

import { getSettings } from './data'
import { uploaded } from './media'
import { OG_SIZE } from './og'
import { SITE_TAGLINE } from './site'

/** The share image: the one uploaded in settings, else the generated brand one. For pages without their own. */
export const shareImage = ({ storeName, ogImage }: Pick<SiteSetting, 'storeName' | 'ogImage'>) => {
  const upload = uploaded(ogImage)
  if (upload?.url) return { url: upload.url, width: upload.width ?? OG_SIZE.width, height: upload.height ?? OG_SIZE.height, alt: upload.alt }
  return { url: '/og', ...OG_SIZE, alt: `${storeName}, ${SITE_TAGLINE.toLowerCase()}` }
}

type Options = { title?: string; description?: string; path: string; noindex?: boolean; image?: string }

/**
 * One page's metadata. Next replaces (doesn't merge) a parent's openGraph and twitter objects, so every page states
 * them in full; the share image is the brand one unless the page passes its own.
 */
export async function pageMetadata({ title, description, path, noindex = false, image }: Options): Promise<Metadata> {
  const settings = await getSettings()
  const { storeName } = settings
  const picture = image ? { url: image, ...OG_SIZE, alt: title ?? storeName } : shareImage(settings)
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
