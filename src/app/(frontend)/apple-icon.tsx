import { ImageResponse } from 'next/og'

import { BRAND } from '@/lib/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.moss }}>
        <div style={{ display: 'flex', marginTop: -16, fontSize: 140, fontWeight: 700, color: BRAND.ground, letterSpacing: -6 }}>n</div>
      </div>
    ),
    size,
  )
}
