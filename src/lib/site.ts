/** The public address of the shop, for canonical links, share images and the sitemap. */
export const siteUrl = (): URL => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return new URL(explicit)
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) return new URL(`https://${production}`)
  const deployment = process.env.VERCEL_URL?.trim()
  if (deployment) return new URL(`https://${deployment}`)
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`)
}

export const SITE_DESCRIPTION = 'Organic streetwear, made slow in small runs. Heavyweight hoodies, workwear and layers in organic cotton, European flax and recycled fill.'
export const SITE_TAGLINE = 'Organic streetwear'
