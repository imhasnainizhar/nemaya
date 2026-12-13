import { NextResponse, type NextRequest } from 'next/server'

import { getCatalog } from '@/lib/data'
import { ShopQuery, applyFilters } from '@/lib/shopQuery'

export type SearchPreviewItem = { slug: string; title: string; category: string; price: number; compareAtPrice: number | null; image: string; alt: string }
export type SearchPreview = { query: string; total: number; items: SearchPreviewItem[] }

const LIMIT = 4

/** The search dialog's results preview: the first few matches as the visitor types. */
export async function GET(request: NextRequest) {
  const filters = ShopQuery.parse({ q: request.nextUrl.searchParams.get('q') ?? '' })
  const results = filters.q ? applyFilters((await getCatalog()).products, filters) : []
  const body: SearchPreview = {
    query: filters.q,
    total: results.length,
    items: results.slice(0, LIMIT).map((product) => ({
      slug: product.slug,
      title: product.title,
      category: product.category.title,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      image: product.colours[0]?.image.url ?? '',
      alt: product.colours[0]?.image.alt ?? '',
    })),
  }
  return NextResponse.json(body, { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=300' } })
}
