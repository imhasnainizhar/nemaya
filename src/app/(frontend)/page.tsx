import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { HERO_BLOCKS, RenderBlocks } from '@/blocks/RenderBlocks'
import { getCatalog, getPage, getSettings, isPreview, requestTime } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ path: '/' })

export default async function HomePage() {
  const preview = await isPreview()
  const [page, catalog, settings] = await Promise.all([getPage('home', preview), getCatalog(), getSettings(preview)])
  if (!page) notFound()
  const blocks = page.layout ?? []
  const first = blocks.find((block) => !block.hidden)
  const overlaysHero = Boolean(settings.transparentNav) && first !== undefined && HERO_BLOCKS.has(first.blockType)

  return (
    <>
      {settings.transparentNav && !overlaysHero ? <div className="masthead-spacer" aria-hidden /> : null}
      <RenderBlocks blocks={blocks} ctx={{ catalog, currency: settings.currency, now: requestTime(), calm: settings.motion === 'calm', preview }} />
    </>
  )
}
