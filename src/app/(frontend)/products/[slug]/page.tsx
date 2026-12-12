import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ProductCard } from '@/components/shop/ProductCard'
import { ProductView } from '@/components/shop/ProductView'
import { getCatalog, getSettings, getViewer } from '@/lib/data'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ colour?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = (await getCatalog()).products.find((item) => item.slug === slug)
  return product ? { title: product.title, description: product.description } : {}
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

  return (
    <div className="page-width">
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
