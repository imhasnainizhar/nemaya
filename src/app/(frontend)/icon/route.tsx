import { ImageResponse } from 'next/og'

import { getSettings } from '@/lib/data'
import { BRAND } from '@/lib/og'

export const revalidate = 3600

/** The favicon when none is uploaded: a moss tile with the store name's first letter. */
export async function GET() {
  const { storeName } = await getSettings()
  const letter = storeName.trim().charAt(0).toLowerCase() || 'n'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BRAND.moss, borderRadius: 16 }}>
        <div style={{ display: 'flex', marginTop: -6, fontSize: 52, fontWeight: 700, color: BRAND.ground, letterSpacing: -2 }}>{letter}</div>
      </div>
    ),
    { width: 64, height: 64 },
  )
}
