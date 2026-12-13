/* eslint-disable @next/next/no-img-element -- the image renderer only takes plain img elements */
import { ImageResponse } from 'next/og'

import { getCatalog, getSettings } from '@/lib/data'
import { BRAND, OG_SIZE, mediaDataUri, ogFonts } from '@/lib/og'

export const revalidate = 3600

/** A collection's share image, in the collection's own colours. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [catalog, settings, fonts] = await Promise.all([getCatalog(), getSettings(), ogFonts()])
  const edit = catalog.edits.find((item) => item.slug === slug)
  const art = (await Promise.all((edit?.art ?? []).slice(0, 2).map((image) => mediaDataUri(image.url)))).filter((uri): uri is string => Boolean(uri))
  const background = edit?.background ?? BRAND.moss
  const ink = edit?.ink ?? BRAND.ground
  const muted = edit?.muted ?? BRAND.wash

  return (
    new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', background, color: ink, fontFamily: 'Inter', padding: 64 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 34, letterSpacing: -1.5 }}>{settings.storeName}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 22, letterSpacing: 5, color: muted, textTransform: 'uppercase' }}>{edit?.season ?? 'Collection'}</div>
              <div style={{ marginTop: 16, fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 104, lineHeight: 0.98, letterSpacing: -5 }}>{edit?.title ?? 'Collections'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {art.map((uri, index) => (
              <img key={index} src={uri} width={240} height={420} alt="" style={{ objectFit: 'contain' }} />
            ))}
          </div>
        </div>
      ),
      { ...OG_SIZE, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' } },
    )
  )
}
