import 'server-only'

import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const OG_SIZE = { width: 1200, height: 630 }

export const BRAND = {
  ground: '#f7f6f3',
  ink: '#151412',
  muted: '#6b675f',
  tile: '#eceae6',
  wash: '#efede8',
  moss: '#4a5536',
  clay: '#b5643c',
}

type Font = { name: string; data: ArrayBuffer; weight: 400 | 500 | 600; style: 'normal' }

/**
 * Google Fonts serves TrueType to clients that don't ask for woff2, which is what the image renderer reads.
 * Without the network the images fall back to the renderer's built-in font rather than failing.
 */
async function googleFont(family: string, weight: 400 | 600): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}`)).text()
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

export async function ogFonts(): Promise<Font[]> {
  const [display, body] = await Promise.all([googleFont('Inter Tight', 600), googleFont('Inter', 400)])
  return [
    ...(display ? [{ name: 'Inter Tight', data: display, weight: 600 as const, style: 'normal' as const }] : []),
    ...(body ? [{ name: 'Inter', data: body, weight: 400 as const, style: 'normal' as const }] : []),
  ]
}

const blobBase = (): string | null => {
  const store = process.env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z\d]+)_[a-z\d]+$/i)?.[1]?.toLowerCase()
  return process.env.STORAGE_VERCEL_BLOB_BASE_URL || (store ? `https://${store}.public.blob.vercel-storage.com` : null)
}

/**
 * A product image as a data URI. Read from Blob storage directly (the site may not be serving yet while it builds),
 * or from the local media folder in development without Blob.
 */
export async function mediaDataUri(url: string | null | undefined): Promise<string | null> {
  const filename = url?.split('/').pop()
  if (!filename) return null
  const type = filename.endsWith('.svg') ? 'image/svg+xml' : filename.endsWith('.png') ? 'image/png' : 'image/jpeg'
  try {
    const base = blobBase()
    const bytes = base
      ? Buffer.from(await (await fetch(`${base}/${encodeURIComponent(decodeURIComponent(filename))}`)).arrayBuffer())
      : await readFile(path.join(process.cwd(), 'media', decodeURIComponent(filename)))
    return `data:${type};base64,${bytes.toString('base64')}`
  } catch {
    return null
  }
}

const rgba = (hex: string, alpha: number): string => {
  const value = parseInt(hex.replace('#', ''), 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

/** Soft cloud shapes in the brand palette, used behind the share images. */
export function Clouds({ tint = BRAND.moss }: { tint?: string }) {
  const puffs = [
    { left: -180, top: -260, size: 720 },
    { left: 760, top: -320, size: 760 },
    { left: -260, top: 300, size: 700 },
    { left: 820, top: 330, size: 640 },
  ]
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex' }}>
      {puffs.map((puff, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: puff.left,
            top: puff.top,
            width: puff.size,
            height: puff.size,
            borderRadius: puff.size,
            backgroundImage: `radial-gradient(circle at 36% 32%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 46%), radial-gradient(circle, ${rgba(tint, 0.14)} 0%, ${rgba(tint, 0.14)} 40%, ${rgba(tint, 0.07)} 55%, ${rgba(tint, 0)} 71%)`,
          }}
        />
      ))}
    </div>
  )
}
