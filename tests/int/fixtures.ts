import type { Catalog, ShopProduct } from '@/lib/catalog'

export const product = (overrides: Partial<ShopProduct> & Pick<ShopProduct, 'id' | 'slug'>): ShopProduct => ({
  title: overrides.slug.replace(/-/g, ' '),
  category: { slug: 'hoodies', title: 'Hoodies' },
  editSlugs: [],
  price: 9800,
  compareAtPrice: null,
  description: '',
  material: 'Organic cotton',
  colours: [{ key: 'moss', label: 'Moss', hex: '#4A5536', image: { url: `/${overrides.slug}-moss.svg`, alt: '' } }],
  cutout: { url: `/${overrides.slug}-cutout.svg`, alt: '' },
  sizes: ['S', 'M', 'L'],
  soldOutSizes: [],
  releasedAt: '2026-09-01T00:00:00.000Z',
  ...overrides,
})

export const catalog: Catalog = {
  products: [
    product({ id: 1, slug: 'essential-oversized-hoodie', price: 9800, releasedAt: '2026-09-01T00:00:00.000Z', editSlugs: ['the-layering-edit'] }),
    product({
      id: 2,
      slug: 'relaxed-cargo-pant',
      category: { slug: 'bottoms', title: 'Bottoms' },
      price: 8800,
      compareAtPrice: 11000,
      releasedAt: '2026-10-01T00:00:00.000Z',
      colours: [{ key: 'stone', label: 'Stone', hex: '#B9AE9C', image: { url: '/cargo-stone.svg', alt: '' } }],
      soldOutSizes: ['M'],
    }),
    product({ id: 3, slug: 'quilted-puffer-jacket', category: { slug: 'outerwear', title: 'Outerwear' }, price: 19800, material: 'Recycled fill', editSlugs: ['the-layering-edit'] }),
  ],
  edits: [
    { id: 10, slug: 'earth-tones', title: 'Earth Tones', season: 'Autumn 2026', description: '', background: '#2F3624', ink: '#F2F0E9', muted: '#C9D1B8', art: [] },
    { id: 11, slug: 'the-layering-edit', title: 'The Layering Edit', season: 'Winter 2026', description: '', background: '#8E4A2B', ink: '#FBF3EC', muted: '#F0D9CC', art: [] },
  ],
  categories: [],
}
