import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ProductCard } from '@/components/shop/ProductCard'
import { ProductView } from '@/components/shop/ProductView'
import { getCatalog, getSettings, getViewer } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'
import { siteUrl } from '@/lib/site'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ colour?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = (await getCatalog()).products.find((item) => item.slug === slug)
  return product ? pageMetadata({ title: product.title, description: product.description, path: `/products/${product.slug}`, image: `/og/product/${product.slug}` }) : {}
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { colour }] = await Promise.all([params, searchParams])
  const [catalog, settings, viewer] = await Promise.all([getCatalog(), getSettings(), getViewer()])
  const product = catalog.products.find((item) => item.slug === slug)
  if (!product) notFound()

  const saved = (viewer?.wishlist ?? []).some((item) => (typeof item === 'object' ? item.id : item) === product.id)
  const pairs = catalog.products
    .filter((item) => item.id !== product.id && item.editSlugs.some((edit) => product.editSlugs.includes(edit)))
    .slice(0, 4)

  const base = siteUrl()
  const inStock = product.sizes.some((size) => !product.soldOutSizes.includes(size))
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    sku: product.slug,
    brand: { '@type': 'Brand', name: settings.storeName },
    material: product.material,
    category: product.category.title,
    color: product.colours.map((entry) => entry.label).join(', '),
    image: product.colours.map((entry) => new URL(entry.image.url, base).toString()),
    url: new URL(`/products/${product.slug}`, base).toString(),
    offers: {
      '@type': 'Offer',
      price: (product.price / 100).toFixed(2),
      priceCurrency: settings.currency,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: new URL(`/products/${product.slug}`, base).toString(),
    },
  }

  return (
    <div className="page-width">
      {/* Escaped so a product description can't close the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />
      <ProductView key={product.id} product={product} currency={settings.currency} initialColour={colour ?? null} saved={saved} signedIn={Boolean(viewer)} />
      {pairs.length ? (
        <section className="related" aria-labelledby="pairs">
          <h2 id="pairs" className="display related__title">
            Pairs well with
          </h2>
          <div className="grid grid--four">
            {pairs.map((item, index) => (
              <ProductCard key={item.id} product={item} currency={settings.currency} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
