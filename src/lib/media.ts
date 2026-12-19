import type { Media } from '@/payload-types'

/** An upload field holds just an id when it isn't populated; this returns the file only when it is, and has an address. */
export const uploaded = (value: number | Media | null | undefined): Media | null => (value && typeof value === 'object' && value.url ? value : null)
