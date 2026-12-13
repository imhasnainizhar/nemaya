import type { MetadataRoute } from 'next'

import { siteUrl } from '@/lib/site'

/** Private pages are kept out of search; admin pages aren't listed at all, since naming them would point at them. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl()
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/account', '/checkout', '/sign-in', '/sign-out', '/search'] },
    sitemap: new URL('/sitemap.xml', base).toString(),
    host: base.origin,
  }
}
