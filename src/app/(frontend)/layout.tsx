import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { BagPanel } from '@/components/bag/BagPanel'
import { BagProvider } from '@/components/bag/BagProvider'
import { Footer } from '@/components/chrome/Footer'
import { FooterGate } from '@/components/chrome/FooterGate'
import { Header } from '@/components/chrome/Header'
import { Menu } from '@/components/chrome/Menu'
import { PageTransition } from '@/components/chrome/PageTransition'
import { Preloader } from '@/components/chrome/Preloader'
import { RootAttributes } from '@/components/chrome/RootAttributes'
import { SearchDialog } from '@/components/chrome/SearchDialog'
import { SmoothScroll } from '@/components/chrome/SmoothScroll'
import { isOnSale, newest } from '@/lib/catalog'
import { BuildPill } from '@/components/build/BuildPill'
import { PreviewBridge } from '@/components/build/PreviewBridge'
import { getCatalog, getSettings, getViewer, isPreview, payloadClient } from '@/lib/data'
import { uploaded } from '@/lib/media'
import { shareImage } from '@/lib/pageMetadata'
import { SITE_DESCRIPTION, SITE_TAGLINE, siteUrl } from '@/lib/site'
import { inter, interTight } from '@/lib/fonts'
import type { SiteSetting } from '@/payload-types'

import 'lenis/dist/lenis.css'
import './styles/base.css'
import './styles/chrome.css'
import './styles/shop.css'
import './styles/sections.css'
import './styles/interactions.css'
import './styles/themes.css'
import './styles/nav.css'
import './styles/avatar.css'


// Every page reads the session cookie (admin tools, draft preview), so nothing here can be prerendered.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const name = settings.storeName
  const title = settings.metaTitle?.trim() || `${name} · ${SITE_TAGLINE.toLowerCase()}`
  const description = settings.metaDescription?.trim() || SITE_DESCRIPTION
  const image = shareImage(settings)
  const favicon = uploaded(settings.favicon)
  return {
    metadataBase: siteUrl(),
    applicationName: name,
    title: { default: title, template: `%s · ${name}` },
    description,
    keywords: ['organic streetwear', 'organic cotton', 'European flax', 'hoodies', 'workwear', 'slow fashion', name],
    icons: favicon?.url ? { icon: favicon.url, apple: favicon.url } : { icon: '/icon', apple: '/apple-icon' },
    openGraph: { type: 'website', siteName: name, locale: 'en_US', images: [image], title, description },
    twitter: { card: 'summary_large_image', images: [image.url], title, description },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false, address: false, email: false },
  }
}

const THEME_COLOUR = { organic: '#f7f6f3', white: '#ffffff', black: '#0b0b0a', forest: '#0f2118', mars: '#1d0e0a' } as const

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getSettings()
  return { themeColor: THEME_COLOUR[theme], colorScheme: theme === 'organic' || theme === 'white' ? 'light' : 'dark' }
}

const logoOf = (value: SiteSetting['logo']) => {
  const logo = uploaded(value)
  return logo?.url ? { url: logo.url, alt: logo.alt, width: logo.width ?? null, height: logo.height ?? null } : null
}

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const preview = await isPreview()
  const [settings, catalog, viewer, payload] = await Promise.all([getSettings(preview), getCatalog(), getViewer(), payloadClient()])
  const help = await payload.find({ collection: 'pages', where: { kind: { equals: 'help' } }, depth: 0, limit: 20, select: { slug: true, title: true } })

  const categories = catalog.categories.map((category) => {
    const inCategory = catalog.products.filter((product) => product.category.slug === category.slug)
    return { ...category, count: inCategory.length, image: inCategory[0]?.colours[0]?.image.url ?? null }
  })
  const edits = catalog.edits.map((edit) => ({
    ...edit,
    thumbs: catalog.products
      .filter((product) => product.editSlugs.includes(edit.slug))
      .slice(0, 3)
      .flatMap((product) => product.colours[0]?.image.url ?? []),
  }))
  const latest = newest(catalog.products)
  const colourCounts = new Map<string, number>()
  for (const product of catalog.products) for (const colour of product.colours) colourCounts.set(colour.label, (colourCounts.get(colour.label) ?? 0) + 1)
  const popularColours = [...colourCounts].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([label]) => label)

  const gaps = settings.style === 'minimal' && !settings.minimalGaps ? 'none' : 'keep'

  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`} data-motion={settings.motion} data-style={settings.style} data-gaps={gaps} data-theme={settings.theme} data-nav={settings.navLayout}>
      <body>
        <RootAttributes motion={settings.motion} style={settings.style} gaps={gaps} theme={settings.theme} nav={settings.navLayout} />
        <SmoothScroll />
        <Preloader />
        <PageTransition />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <BagProvider>
          <Header storeName={settings.storeName} logo={logoOf(settings.logo)} announcement={settings.announcement ?? ''} transparentOnHome={Boolean(settings.transparentNav)} signedIn={Boolean(viewer)} />
          <main id="main">{children}</main>
          <FooterGate>
            <Footer storeName={settings.storeName} categories={catalog.categories} help={help.docs.map((doc) => ({ slug: doc.slug, title: doc.title }))} />
          </FooterGate>
          <Menu
            storeName={settings.storeName}
            currency={settings.currency}
            signedIn={Boolean(viewer)}
            categories={categories}
            edits={edits}
            promos={{ sale: catalog.products.find(isOnSale) ?? null, newest: latest[0] ?? null }}
          />
          <SearchDialog suggestions={popularColours} categories={catalog.categories.map(({ slug, title }) => ({ slug, title }))} currency={settings.currency} />
          <BagPanel
            currency={settings.currency}
            freeShippingFrom={settings.freeShippingFrom}
            emptyLinks={[
              ...(catalog.edits[0] ? [{ href: `/collections/${catalog.edits[0].slug}`, label: `Shop ${catalog.edits[0].title}` }] : []),
              { href: '/shop', label: 'Shop all' },
            ]}
          />
        </BagProvider>
        {preview ? <PreviewBridge /> : null}
        {viewer?.role === 'admin' ? <BuildPill /> : null}
      </body>
    </html>
  )
}
