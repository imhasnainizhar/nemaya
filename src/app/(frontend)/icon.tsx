import { ImageResponse } from 'next/og'

import { BRAND } from '@/lib/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

/** The favicon: a moss tile with the wordmark's first letter. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.moss, borderRadius: 16 }}>
        <div style={{ display: 'flex', marginTop: -6, fontSize: 52, fontWeight: 700, color: BRAND.ground, letterSpacing: -2 }}>n</div>
      </div>
    ),
    size,
  )
}
