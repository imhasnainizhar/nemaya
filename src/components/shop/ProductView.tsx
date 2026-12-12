'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import { toggleWishlist } from '@/app/(frontend)/actions'
import { useBag } from '@/components/bag/BagProvider'
import { BackIcon, ChevronIcon, HeartIcon } from '@/components/icons'
import { isOnSale, type ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

type Props = { product: ShopProduct; currency: string; initialColour: string | null; saved: boolean; signedIn: boolean }

export function ProductView({ product, currency, initialColour, saved: initiallySaved, signedIn }: Props) {
  const router = useRouter()
  const { add } = useBag()
  const startIndex = Math.max(0, product.colours.findIndex((colour) => colour.key === initialColour))
  const [index, setIndex] = useState(startIndex)
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? (product.sizes[0] ?? null) : null)
  const [needSize, setNeedSize] = useState(false)
  const [saved, setSaved] = useState(initiallySaved)
  const [added, setAdded] = useState(false)
  const [pending, startTransition] = useTransition()
  const track = useRef<HTMLDivElement>(null)
  const colour = product.colours[index] ?? product.colours[0]
  const sale = isOnSale(product)

  const show = (next: number) => {
    const clamped = (next + product.colours.length) % product.colours.length
    setIndex(clamped)
    const slide = track.current?.children[clamped]
    if (slide instanceof HTMLElement) track.current?.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' })
    const key = product.colours[clamped]?.key
    if (key) window.history.replaceState(null, '', `?colour=${key}`)
  }

  useEffect(() => {
    const element = track.current
    if (!element) return
    const slide = element.children[startIndex]
    if (slide instanceof HTMLElement) element.scrollTo({ left: slide.offsetLeft })
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const next = Math.round(element.scrollLeft / element.clientWidth)
        setIndex((current) => (current === next ? current : next))
      })
    }
    element.addEventListener('scroll', onScroll, { passive: true })
    return () => element.removeEventListener('scroll', onScroll)
  }, [startIndex])

  useEffect(() => {
    if (!added) return
    const reset = window.setTimeout(() => setAdded(false), 1800)
    return () => window.clearTimeout(reset)
  }, [added])

  const addToBag = () => {
    if (!size || !colour) {
      setNeedSize(true)
      return
    }
    add({ productId: product.id, slug: product.slug, title: product.title, colour: colour.key, colourLabel: colour.label, size, unitPrice: product.price, image: colour.image.url })
    setAdded(true)
  }

  const onWishlist = () => {
    if (!signedIn) {
      router.push(`/sign-in?next=/products/${product.slug}`)
      return
    }
    setSaved((value) => !value)
    startTransition(async () => {
      const result = await toggleWishlist(product.id)
      if ('saved' in result) setSaved(result.saved)
    })
  }

  return (
    <div className="pdp">
      <div className="pdp__gallery">
        <div className="pdp__stage">
          <div ref={track} className="pdp__track" aria-roledescription="carousel" aria-label={`${product.title} images`}>
            {product.colours.map((item, slideIndex) => (
              <div key={item.key} className="pdp__slide" role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} of ${product.colours.length}, ${item.label}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- product art is SVG served by Payload */}
                <img src={item.image.url} alt={`${product.title} in ${item.label}`} loading={slideIndex === startIndex ? 'eager' : 'lazy'} />
              </div>
            ))}
          </div>
          {product.colours.length > 1 ? (
            <>
              <button type="button" className="pdp__nav pdp__nav--prev" onClick={() => show(index - 1)} aria-label="Previous image">
                <BackIcon />
              </button>
              <button type="button" className="pdp__nav pdp__nav--next" onClick={() => show(index + 1)} aria-label="Next image">
                <ChevronIcon size={20} />
              </button>
              <span className="pdp__counter" aria-hidden>
                {index + 1} / {product.colours.length}
              </span>
            </>
          ) : null}
          {sale ? <span className="card__badge pdp__badge">Sale</span> : null}
        </div>
        {product.colours.length > 1 ? (
          <div className="pdp__thumbs" role="tablist" aria-label="Choose image">
            {product.colours.map((item, thumbIndex) => (
              <button key={item.key} type="button" role="tab" aria-selected={thumbIndex === index} aria-label={item.label} onClick={() => show(thumbIndex)} className="pdp__thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- product art is SVG served by Payload */}
                <img src={item.image.url} alt="" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pdp__info">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/">Home</Link> / <Link href={`/shop?category=${product.category.slug}`}>{product.category.title}</Link> / <span aria-current="page">{product.title}</span>
        </nav>
        <h1 className="display pdp__title rise">{product.title}</h1>
        <p className="pdp__price rise" style={{ animationDelay: '60ms' }}>
          <span>{formatMoney(product.price, currency)}</span>
          {sale && product.compareAtPrice ? (
            <>
              <s>{formatMoney(product.compareAtPrice, currency)}</s>
              <span className="pdp__save">Save {Math.round((1 - product.price / product.compareAtPrice) * 100)}%</span>
            </>
          ) : null}
        </p>
        <p className="pdp__description rise" style={{ animationDelay: '120ms' }}>
          {product.description}
        </p>

        <fieldset className="pdp__group">
          <legend>
            Colour <span>{colour?.label}</span>
          </legend>
          <div className="pdp__swatches">
            {product.colours.map((item, swatchIndex) => (
              <button key={item.key} type="button" className="pdp__swatch" aria-pressed={swatchIndex === index} aria-label={item.label} onClick={() => show(swatchIndex)}>
                <span className="swatch" style={{ width: 30, height: 30, background: item.hex }} />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="pdp__group">
          <legend>Size</legend>
          <div className="size-grid" role="radiogroup" aria-describedby={needSize ? 'size-hint' : undefined}>
            {product.sizes.map((option) => {
              const soldOut = product.soldOutSizes.includes(option)
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={size === option}
                  className="size-chip"
                  disabled={soldOut}
                  onClick={() => {
                    setSize(option)
                    setNeedSize(false)
                  }}
                >
                  {option}
                  {soldOut ? <span className="visually-hidden"> sold out</span> : null}
                </button>
              )
            })}
          </div>
          <p id="size-hint" className="pdp__hint" data-show={needSize} role={needSize ? 'alert' : undefined}>
            Choose a size to add this to your bag.
          </p>
        </fieldset>

        <div className="pdp__actions">
          <button type="button" className="btn btn--dark pdp__add" onClick={addToBag} data-added={added}>
            <span className="pdp__add-label">{added ? 'Added to bag' : `Add to bag · ${formatMoney(product.price, currency)}`}</span>
          </button>
          <button type="button" className="icon-btn pdp__wish" aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} onClick={onWishlist} disabled={pending}>
            <HeartIcon filled={saved} />
          </button>
        </div>

        <dl className="pdp__details">
          <div>
            <dt>Material</dt>
            <dd>{product.material}</dd>
          </div>
          <div>
            <dt>Sizes</dt>
            <dd>{product.sizes.join(', ')}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
