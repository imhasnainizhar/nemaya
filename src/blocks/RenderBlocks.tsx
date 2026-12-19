import { Fragment, type ReactNode } from 'react'

import { COLOURS } from '@/lib/palette'
import type { Page } from '@/payload-types'

import { cutoutOf, editArt, mediaUrl, productsInEdit, resolveEdits, resolveProducts, type BlockContext } from './context'
import { HeroCampaign, HeroSlides } from './components/Heroes'
import { CategoryTiles, CollectionsFeature, ImageBand, Lookbook, MaterialFacts, NewIn, TextSection, Ticker } from './components/HomeSections'
import { ContactForm } from './components/ContactForm'
import { NewsletterSignup } from './components/NewsletterSignup'
import { ShopTheLook } from './components/ShopTheLook'
import { BeforeAfter, BigType, CardStack, CategoryIndex, DropCountdown, ExpandingCollections, ReviewTicker, ShopByColour } from './components/MotionSections'

export type PageBlock = NonNullable<Page['layout']>[number]

export const HERO_BLOCKS: ReadonlySet<PageBlock['blockType']> = new Set(['heroCampaign', 'heroSlides'])

const categoryRows = (ctx: BlockContext) =>
  ctx.catalog.categories.map((category) => {
    const items = ctx.catalog.products.filter((product) => product.category.slug === category.slug)
    return { ...category, count: items.length, image: items[0]?.colours[0]?.image.url ?? null }
  })

const featureEdits = (ctx: BlockContext, refs: Parameters<typeof resolveEdits>[1]) => {
  const chosen = resolveEdits(ctx, refs)
  return (chosen.length ? chosen : ctx.catalog.edits).map((edit) => ({ edit, count: productsInEdit(ctx, edit).length, art: editArt(ctx, edit, 3) }))
}

export function renderBlock(block: PageBlock, ctx: BlockContext): ReactNode {
  switch (block.blockType) {
    case 'heroSlides':
      return (
        <HeroSlides
          slides={resolveEdits(ctx, block.slides).map((edit) => ({ edit, art: editArt(ctx, edit, 3) }))}
          seconds={Number(block.seconds)}
          autoplay={block.autoplay ?? true}
          calm={ctx.calm}
          fullHeight={block.fullHeight ?? false}
          video={mediaUrl(block.video)}
          loop={block.backdropLoop ?? true}
        />
      )
    case 'heroCampaign': {
      const [edit] = resolveEdits(ctx, [block.ctaEdit])
      return (
        <HeroCampaign
          eyebrow={block.eyebrow ?? ''}
          headline={block.headline}
          ctaLabel={block.ctaLabel}
          ctaHref={edit ? `/collections/${edit.slug}` : '/shop'}
          background={block.background ?? undefined}
          video={mediaUrl(block.video)}
          loop={block.backdropLoop ?? true}
          calm={ctx.calm}
          art={edit ? editArt(ctx, edit, 3) : []}
          hotspots={(block.hotspots ?? []).flatMap((spot, slot) => {
            const [product] = resolveProducts(ctx, [spot.product])
            return product ? [{ product, x: spot.x, y: spot.y, slot }] : []
          })}
          currency={ctx.currency}
          fullHeight={block.fullHeight ?? false}
          editable={ctx.preview}
        />
      )
    }
    case 'ticker':
      return <Ticker items={(block.items ?? []).map((item) => item.text)} />
    case 'categoryTiles':
      return <CategoryTiles heading={block.heading} categories={categoryRows(ctx)} total={ctx.catalog.products.length} />
    case 'imageBand': {
      const [edit] = resolveEdits(ctx, [block.edit])
      return <ImageBand eyebrow={block.eyebrow ?? ''} heading={block.heading} body={block.body ?? ''} edit={edit ?? null} art={edit ? editArt(ctx, edit, 3) : []} video={mediaUrl(block.video)} calm={ctx.calm} />
    }
    case 'newIn':
      return <NewIn heading={block.heading} products={[...ctx.catalog.products].sort((a, b) => b.releasedAt.localeCompare(a.releasedAt)).slice(0, block.limit ?? 8)} currency={ctx.currency} layout={block.layout === 'grid' ? 'grid' : 'swiper'} clip={block.clipOverflow ?? false} />
    case 'collectionsFeature':
      return <CollectionsFeature heading={block.heading} edits={featureEdits(ctx, block.edits)} />
    case 'lookbook':
      return <Lookbook eyebrow={block.eyebrow ?? ''} heading={block.heading} products={resolveProducts(ctx, block.products)} currency={ctx.currency} />
    case 'shopTheLook':
      return (
        <ShopTheLook
          eyebrow={block.eyebrow ?? ''}
          heading={block.heading}
          body={block.body ?? ''}
          image={mediaUrl(block.image)}
          imageSide={block.imageSide === 'right' ? 'right' : 'left'}
          background={block.background ?? undefined}
          spots={(block.spots ?? []).flatMap((spot, slot) => {
            const [product] = resolveProducts(ctx, [spot.product])
            return product ? [{ product, art: cutoutOf(product), x: spot.x, y: spot.y, slot }] : []
          })}
          currency={ctx.currency}
          editable={ctx.preview}
        />
      )
    case 'materialFacts':
      return <MaterialFacts heading={block.heading} facts={block.facts ?? []} />
    case 'newsletter':
      return <NewsletterSignup eyebrow={block.eyebrow ?? ''} heading={block.heading} body={block.body ?? ''} ctaLabel={block.ctaLabel} />
    case 'contactForm':
      return <ContactForm eyebrow={block.eyebrow ?? ''} heading={block.heading} body={block.body ?? ''} ctaLabel={block.ctaLabel} thanks={block.thanks} />
    case 'textSection':
      return <TextSection heading={block.heading} body={block.body} />
    case 'shopByColour':
      return (
        <ShopByColour
          stops={(block.colours ?? []).flatMap((stop) => {
            const [product] = resolveProducts(ctx, [stop.product])
            if (!product) return []
            const background = stop.background ?? 'var(--tile)'
            const ink = stop.ink ?? 'var(--ink)'
            return [
              {
                key: stop.colour,
                label: COLOURS[stop.colour].label,
                hex: COLOURS[stop.colour].hex,
                blurb: stop.blurb,
                background,
                ink,
                disc: `color-mix(in srgb, ${background} 82%, ${ink})`,
                art: cutoutOf(product),
                product,
                count: ctx.catalog.products.filter((item) => item.colours.some((colour) => colour.key === stop.colour)).length,
              },
            ]
          })}
          currency={ctx.currency}
          calm={ctx.calm}
        />
      )
    case 'expandingCollections':
      return <ExpandingCollections heading={block.heading} panels={featureEdits(ctx, block.edits).map((panel) => ({ ...panel, art: panel.art.slice(0, 2) }))} />
    case 'categoryIndex':
      return <CategoryIndex heading={block.heading} rows={categoryRows(ctx)} />
    case 'dropCountdown': {
      const products = resolveProducts(ctx, block.products)
      return (
        <DropCountdown
          eyebrow={block.eyebrow ?? ''}
          title={block.title}
          note={block.note ?? ''}
          goesLiveAt={block.goesLiveAt}
          background={block.background ?? undefined}
          serverNow={ctx.now}
          art={products.map(cutoutOf).filter(Boolean)}
          shopHref={products[0] ? `/products/${products[0].slug}` : '/shop?sort=newest'}
        />
      )
    }
    case 'beforeAfter': {
      const before = mediaUrl(block.before)
      const after = mediaUrl(block.after)
      if (!before || !after) return null
      return (
        <BeforeAfter
          eyebrow={block.eyebrow ?? ''}
          heading={block.heading}
          body={block.body ?? ''}
          before={before}
          beforeLabel={block.beforeLabel ?? 'Before'}
          after={after}
          afterLabel={block.afterLabel ?? 'After'}
          steps={(block.steps ?? []).map((step) => step.text)}
        />
      )
    }
    case 'reviewTicker':
      return (
        <ReviewTicker
          eyebrow={block.eyebrow ?? ''}
          heading={block.heading}
          reviews={(block.reviews ?? []).map((review) => ({
            name: review.name,
            city: review.city ?? '',
            product: resolveProducts(ctx, [review.product])[0]?.title ?? '',
            rating: review.rating,
            text: review.text,
          }))}
        />
      )
    case 'cardStack':
      return (
        <CardStack
          eyebrow={block.eyebrow ?? ''}
          heading={block.heading}
          picks={(block.picks ?? []).flatMap((pick) => {
            const [product] = resolveProducts(ctx, [pick.product])
            return product ? [{ product, pickedBy: pick.pickedBy }] : []
          })}
          currency={ctx.currency}
        />
      )
    case 'bigType':
      return <BigType lineOne={block.lineOne} lineTwo={block.lineTwo} facts={block.facts ?? []} />
  }
}

export function RenderBlocks({ blocks, ctx }: { blocks: PageBlock[]; ctx: BlockContext }) {
  return blocks
    .filter((block) => !block.hidden)
    .map((block, index) =>
      ctx.preview && block.id ? (
        <div key={block.id} data-block={block.id} className="preview-block">
          {renderBlock(block, ctx)}
        </div>
      ) : (
        <Fragment key={block.id ?? index}>{renderBlock(block, ctx)}</Fragment>
      ),
    )
}
