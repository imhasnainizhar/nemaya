import { ImageResponse } from 'next/og'

import { getSettings } from '@/lib/data'
import { BRAND, Clouds, OG_SIZE, ogFonts } from '@/lib/og'
import { SITE_TAGLINE } from '@/lib/site'

export const revalidate = 3600

/**
 * The shop's share image at a fixed address (/og), so every page can point to it. Product and collection pages
 * have their own, under /og/product and /og/collection.
 */
export async function GET() {
  const [settings, fonts] = await Promise.all([getSettings(), ogFonts()])
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: BRAND.ground, fontFamily: 'Inter' }}>
        <Clouds />
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: BRAND.muted, textTransform: 'uppercase' }}>{SITE_TAGLINE}</div>
          <div style={{ marginTop: 18, fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 196, letterSpacing: -10, lineHeight: 1, color: BRAND.ink }}>
            {settings.storeName}
          </div>
          <div style={{ marginTop: 34, width: 220, height: 2, background: BRAND.moss }} />
          <div style={{ marginTop: 30, fontSize: 24, color: BRAND.muted }}>Organic cotton · European flax · Recycled fill</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' } },
  )
}
