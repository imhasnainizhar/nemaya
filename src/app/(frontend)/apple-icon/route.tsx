import { ImageResponse } from 'next/og'

import { getSettings } from '@/lib/data'
import { BRAND } from '@/lib/og'

export const revalidate = 3600

export async function GET() {
  const { storeName } = await getSettings()
  const letter = storeName.trim().charAt(0).toLowerCase() || 'n'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.moss }}>
        <div style={{ display: 'flex', marginTop: -16, fontSize: 140, fontWeight: 700, color: BRAND.ground, letterSpacing: -6 }}>{letter}</div>
      </div>
    ),
    { width: 180, height: 180 },
  )
}
