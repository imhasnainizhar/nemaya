/* eslint-disable @next/next/no-img-element -- the image renderer only takes plain img elements */
import { ImageResponse } from 'next/og'

import { getCatalog, getSettings } from '@/lib/data'
import { formatMoney } from '@/lib/money'
import { BRAND, OG_SIZE, mediaDataUri, ogFonts } from '@/lib/og'

export const revalidate = 3600

/** A product's share image: the piece on its tile, with name, price and colours. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [catalog, settings, fonts] = await Promise.all([getCatalog(), getSettings(), ogFonts()])
  const product = catalog.products.find((item) => item.slug === slug)
  const art = product ? await mediaDataUri(product.colours[0]?.image.url) : null

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: BRAND.ground, fontFamily: 'Inter' }}>
        <div style={{ width: 472, height: 630, display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.tile }}>
          {art ? <img src={art} width={472} height={630} alt="" style={{ objectFit: 'cover' }} /> : null}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '56px 64px 52px' }}>
          <div style={{ display: 'flex', fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 34, letterSpacing: -1.5, color: BRAND.ink }}>{settings.storeName}</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 20, letterSpacing: 4, color: BRAND.muted, textTransform: 'uppercase' }}>{product?.category.title ?? 'Organic streetwear'}</div>
            <div style={{ marginTop: 14, fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 62, lineHeight: 1.02, letterSpacing: -2.5, color: BRAND.ink }}>
              {product?.title ?? 'Organic streetwear'}
            </div>
            {product ? (
              <div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 14, fontSize: 34, color: BRAND.ink }}>
                {formatMoney(product.price, settings.currency)}
                {product.compareAtPrice ? (
                  <span style={{ fontSize: 26, color: BRAND.muted, textDecoration: 'line-through' }}>{formatMoney(product.compareAtPrice, settings.currency)}</span>
                ) : null}
              </div>
            ) : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {(product?.colours ?? []).slice(0, 6).map((colour) => (
              <div key={colour.key} style={{ width: 26, height: 26, borderRadius: 26, background: colour.hex, border: '2px solid rgba(0,0,0,0.08)' }} />
            ))}
            <div style={{ marginLeft: 8, fontSize: 22, color: BRAND.muted }}>{product?.material ?? ''}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' } },
  )
}
