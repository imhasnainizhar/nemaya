import { draftMode } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'

import { blockPresets } from '@/blocks/presets'
import { BLOCK_SPECS } from '@/blocks/spec'
import { BuildEditor, type EditorBlock } from '@/components/build/BuildEditor'
import { adminOr404 } from '@/auth/adminGate'
import { getCatalog, payloadClient, requestTime } from '@/lib/data'

const Search = z.object({ page: z.string().max(80).optional() })

export default async function BuildPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await adminOr404()
  if (!(await draftMode()).isEnabled) redirect('/build/enter')

  const params = Search.safeParse(await searchParams)
  const slug = (params.success && params.data.page) || 'home'
  const payload = await payloadClient()
  const access = { user: viewer, overrideAccess: false } as const

  const [pagesResult, settings, catalog, media] = await Promise.all([
    payload.find({ collection: 'pages', draft: true, depth: 0, limit: 100, sort: 'title', ...access }),
    payload.findGlobal({ slug: 'site-settings', draft: true, depth: 0, ...access }),
    getCatalog(),
    payload.find({ collection: 'media', depth: 0, limit: 500, sort: '-createdAt', ...access }),
  ])

  const page = pagesResult.docs.find((doc) => doc.slug === slug)
  if (!page) notFound()

  const byFilename = new Map(media.docs.flatMap((doc) => (doc.filename ? [[doc.filename, doc.id] as const] : [])))
  const presets = blockPresets(catalog, (filename) => byFilename.get(filename) ?? null, requestTime())
  const pageChoices = pagesResult.docs
    .map((doc) => ({ slug: doc.slug, title: doc.title, href: doc.slug === 'home' ? '/' : `/help/${doc.slug}` }))
    .sort((a, b) => (a.slug === 'home' ? -1 : b.slug === 'home' ? 1 : a.title.localeCompare(b.title)))
  const current = pageChoices.find((choice) => choice.slug === slug)
  if (!current) notFound()

  const layout: EditorBlock[] = (page.layout ?? []).flatMap((block) => (block.id ? [{ ...block, id: block.id }] : []))

  return (
    <BuildEditor
      key={slug}
      page={current}
      pages={pageChoices}
      initialLayout={layout}
      initialSettings={{
        storeName: settings.storeName,
        announcement: settings.announcement ?? '',
        freeShippingFrom: settings.freeShippingFrom,
        shippingFee: settings.shippingFee,
        currency: settings.currency,
        transparentNav: settings.transparentNav ?? false,
        motion: settings.motion,
        style: settings.style,
        minimalGaps: settings.minimalGaps ?? false,
        theme: settings.theme,
        navLayout: settings.navLayout,
      }}
      initiallyUnpublished={page._status === 'draft' || settings._status === 'draft'}
      specs={BLOCK_SPECS}
      presets={presets}
      products={catalog.products.map((product) => ({ id: product.id, title: product.title, image: product.colours[0]?.image.url ?? null }))}
      edits={catalog.edits.map((edit) => ({ id: edit.id, title: edit.title, image: edit.art[0]?.url ?? null, swatch: edit.background }))}
      media={media.docs.flatMap((doc) => (doc.url ? [{ id: doc.id, url: doc.url, alt: doc.alt, video: Boolean(doc.mimeType?.startsWith('video/')) }] : []))}
    />
  )
}
