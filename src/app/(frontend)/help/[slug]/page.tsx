import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getCatalog, getPage, getSettings, isPreview, requestTime } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug)
  return page?.kind === 'help' ? pageMetadata({ title: page.title, path: `/help/${page.slug}` }) : {}
}

export default async function HelpPage({ params }: Props) {
  const { slug } = await params
  const preview = await isPreview()
  const [page, catalog, settings] = await Promise.all([getPage(slug, preview), getCatalog(), getSettings(preview)])
  if (!page || page.kind !== 'help') notFound()

  return (
    <div className="help">
      <div className="page-width">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/">Home</Link> / <span>Help</span> / <span aria-current="page">{page.title}</span>
        </nav>
        <h1 className="display help__title rise">{page.title}</h1>
      </div>
      <RenderBlocks blocks={page.layout ?? []} ctx={{ catalog, currency: settings.currency, now: requestTime(), calm: settings.motion === 'calm', preview }} />
    </div>
  )
}
