import { z } from 'zod'

/** Messages between the build editor and the storefront preview in its iframe. Both sides are same-origin. */
export const PreviewMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('nemaya:refresh') }),
  z.object({ type: z.literal('nemaya:highlight'), id: z.string().nullable() }),
  z.object({ type: z.literal('nemaya:select'), id: z.string() }),
  z.object({ type: z.literal('nemaya:ready') }),
  z.object({ type: z.literal('nemaya:move-spot'), id: z.string(), index: z.number().int().min(0).max(20), x: z.number().min(0).max(100), y: z.number().min(0).max(100) }),
])

export type PreviewMessage = z.infer<typeof PreviewMessage>
