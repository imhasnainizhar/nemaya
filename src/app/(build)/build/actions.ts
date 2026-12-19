'use server'

import { revalidatePath } from 'next/cache'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { adminOr404 } from '@/auth/adminGate'
import { ValidationError } from 'payload'
import { z } from 'zod'

import { PAGE_BLOCKS } from '@/blocks/schema'
import { payloadClient } from '@/lib/data'
import type { User } from '@/payload-types'

const BLOCK_TYPES = PAGE_BLOCKS.map((block) => block.slug) as [string, ...string[]]

const Layout = z.array(z.object({ id: z.string().min(1).max(64), blockType: z.enum(BLOCK_TYPES), hidden: z.boolean().optional() }).passthrough()).max(40)

const Settings = z.object({
  storeName: z.string().trim().min(1).max(40),
  announcement: z.string().trim().max(160),
  freeShippingFrom: z.number().int().min(0).max(10_000_00),
  shippingFee: z.number().int().min(0).max(1_000_00),
  currency: z.enum(['USD', 'EUR', 'GBP']),
  transparentNav: z.boolean(),
  motion: z.enum(['full', 'calm']),
  style: z.enum(['modern', 'minimal']),
  minimalGaps: z.boolean(),
  theme: z.enum(['organic', 'black', 'white', 'forest', 'mars']),
  navLayout: z.enum(['classic', 'floating', 'dock']),
})

export type BuildSettings = z.infer<typeof Settings>

export type SaveResult = { ok: true; savedAt: string } | { ok: false; message: string }

const requireAdmin = (): Promise<User> => adminOr404()

const describe = (error: unknown): string => {
  if (error instanceof ValidationError) {
    const fields = error.data.errors.map((item) => item.label ?? item.path).filter(Boolean)
    return fields.length ? `Check these fields: ${fields.slice(0, 4).join(', ')}` : error.message
  }
  throw error
}

export async function enterBuildMode(): Promise<void> {
  await requireAdmin()
  ;(await draftMode()).enable()
  redirect('/build')
}

export async function exitBuildMode(): Promise<void> {
  ;(await draftMode()).disable()
  redirect('/')
}

const pageIdFor = async (slug: string, user: User): Promise<number> => {
  const payload = await payloadClient()
  const found = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, draft: true, depth: 0, limit: 1, user, overrideAccess: false })
  const page = found.docs[0]
  if (!page) throw new Error(`No page with slug ${slug}`)
  return page.id
}

export async function saveLayoutDraft(slug: string, rawLayout: unknown): Promise<SaveResult> {
  const user = await requireAdmin()
  const layout = Layout.safeParse(rawLayout)
  if (!layout.success) return { ok: false, message: 'That change could not be saved. Reload build mode and try again.' }
  const payload = await payloadClient()
  try {
    const doc = await payload.update({
      collection: 'pages',
      id: await pageIdFor(z.string().max(80).parse(slug), user),
      // Each block's own fields are checked by Payload against the block schema on save.
      data: { layout: layout.data as never },
      draft: true,
      depth: 0,
      user,
      overrideAccess: false,
    })
    return { ok: true, savedAt: doc.updatedAt }
  } catch (error) {
    return { ok: false, message: describe(error) }
  }
}

export async function saveSettingsDraft(raw: unknown): Promise<SaveResult> {
  const user = await requireAdmin()
  const settings = Settings.safeParse(raw)
  if (!settings.success) return { ok: false, message: settings.error.issues[0]?.message ?? 'Check the site settings.' }
  const payload = await payloadClient()
  try {
    const doc = await payload.updateGlobal({ slug: 'site-settings', data: settings.data, draft: true, depth: 0, user, overrideAccess: false })
    return { ok: true, savedAt: doc.updatedAt ?? new Date().toISOString() }
  } catch (error) {
    return { ok: false, message: describe(error) }
  }
}

export async function publishDrafts(slug: string): Promise<SaveResult> {
  const user = await requireAdmin()
  const payload = await payloadClient()
  try {
    const id = await pageIdFor(z.string().max(80).parse(slug), user)
    const draft = await payload.findByID({ collection: 'pages', id, draft: true, depth: 0, user, overrideAccess: false })
    const settings = await payload.findGlobal({ slug: 'site-settings', draft: true, depth: 0, user, overrideAccess: false })
    await payload.update({ collection: 'pages', id, data: { layout: draft.layout, _status: 'published' }, depth: 0, user, overrideAccess: false })
    const published = await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        storeName: settings.storeName,
        announcement: settings.announcement,
        freeShippingFrom: settings.freeShippingFrom,
        shippingFee: settings.shippingFee,
        currency: settings.currency,
        transparentNav: settings.transparentNav,
        motion: settings.motion,
        style: settings.style,
        minimalGaps: settings.minimalGaps,
        theme: settings.theme,
        navLayout: settings.navLayout,
        _status: 'published',
      },
      depth: 0,
      user,
      overrideAccess: false,
    })
    revalidatePath('/', 'layout')
    return { ok: true, savedAt: published.updatedAt ?? new Date().toISOString() }
  } catch (error) {
    return { ok: false, message: describe(error) }
  }
}
