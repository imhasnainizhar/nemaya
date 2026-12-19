'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { ArrowIcon } from '@/components/icons'
import type { ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

import { useSpotDrag, type SpotPosition } from './useSpotDrag'

type Spot = SpotPosition & { product: ShopProduct; art: string }

type Props = {
  eyebrow: string
  heading: string
  body: string
  image: string | null
  imageSide: 'left' | 'right'
  background?: string
  spots: Spot[]
  currency: string
  /** Build mode's preview: dots can be dragged, and each drop is reported to the editor. */
  editable: boolean
}

export function ShopTheLook({ eyebrow, heading, body, image, imageSide, background, spots, currency, editable }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  const media = useRef<HTMLDivElement>(null)
  const { positions, handlers, swallowClick } = useSpotDrag(spots, editable, media, () => setOpen(null))

  useEffect(() => {
    if (open === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    const onPointer = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !media.current?.contains(event.target)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const onClick = (index: number) => {
    if (swallowClick()) return
    setOpen((value) => (value === index ? null : index))
  }

  return (
    <section className="page-width look-split" data-side={imageSide} aria-labelledby="look-split-title">
      <div ref={media} className="look-split__media" data-editable={editable} style={{ background: background ?? 'var(--tile)' }}>
        {image ? (
          /* eslint-disable-next-line @next/next/no-img-element -- merchant image from the media library */
          <img src={image} alt="" className="look-split__image" />
        ) : (
          spots.map(({ art, product }, index) =>
            art ? (
              /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
              <img key={product.id} src={art} alt="" className="look-split__piece" style={{ left: `${positions[index]?.x ?? 50}%`, top: `${positions[index]?.y ?? 50}%`, '--i': index } as CSSProperties} />
            ) : null,
          )
        )}
        {spots.map(({ product }, index) => {
          const position = positions[index] ?? { x: 50, y: 50 }
          const expanded = open === index
          return (
            <div
              key={product.id}
              className="look-spot"
              data-open={expanded}
              data-flip={position.x > 58}
              data-low={position.y > 68}
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
            >
              <button
                type="button"
                className="look-spot__dot"
                aria-label={`${product.title}, ${formatMoney(product.price, currency)}`}
                aria-expanded={expanded}
                onClick={() => onClick(index)}
                {...handlers(index)}
              >
                <span />
              </button>
              <div className="look-spot__card" role="group" aria-label={product.title} aria-hidden={!expanded} inert={!expanded}>
                <span className="look-spot__thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
                  <img src={product.colours[0]?.image.url} alt="" />
                </span>
                <span className="look-spot__text">
                  <span className="look-spot__title">{product.title}</span>
                  <span className="look-spot__price">{formatMoney(product.price, currency)}</span>
                  <Link href={`/products/${product.slug}`} className="look-spot__link">
                    View piece <ArrowIcon size={14} />
                  </Link>
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="look-split__copy">
        {eyebrow ? <p className="eyebrow look-split__eyebrow reveal">{eyebrow}</p> : null}
        <h2 id="look-split-title" className="display section-title reveal">
          {heading}
        </h2>
        {body ? <p className="look-split__body reveal">{body}</p> : null}
        <ul className="look-split__list">
          {spots.map(({ product }, index) => (
            <li key={product.id} className="reveal">
              <button type="button" className="look-split__row" aria-pressed={open === index} onClick={() => setOpen(index)}>
                <span className="look-split__no">{String(index + 1).padStart(2, '0')}</span>
                <span className="look-split__name">{product.title}</span>
                <span className="look-split__price">{formatMoney(product.price, currency)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
