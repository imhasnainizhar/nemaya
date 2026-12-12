'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

import type { PreviewMessage } from '@/components/build/messages'
import { ArrowIcon } from '@/components/icons'
import type { ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

type Spot = { product: ShopProduct; art: string; x: number; y: number }

type Props = {
  eyebrow: string
  heading: string
  body: string
  image: string | null
  imageSide: 'left' | 'right'
  background: string
  spots: Spot[]
  currency: string
  /** Build mode's preview: dots can be dragged, and each drop is reported to the editor. */
  editable: boolean
}

type Drag = { index: number; pointer: number; startX: number; startY: number; moved: boolean }

const clamp = (value: number) => Math.round(Math.min(97, Math.max(3, value)) * 10) / 10

export function ShopTheLook({ eyebrow, heading, body, image, imageSide, background, spots, currency, editable }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  const [positions, setPositions] = useState(() => spots.map(({ x, y }) => ({ x, y })))
  const media = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const justDragged = useRef(false)

  // Saved positions come back from the server after a drop; take them over the local copy.
  const serverPositions = spots.map(({ x, y }) => `${x},${y}`).join(';')
  const [synced, setSynced] = useState(serverPositions)
  if (synced !== serverPositions) {
    setSynced(serverPositions)
    setPositions(spots.map(({ x, y }) => ({ x, y })))
  }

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

  const toPercent = (event: PointerEvent) => {
    const box = media.current?.getBoundingClientRect()
    if (!box) return null
    return { x: clamp(((event.clientX - box.left) / box.width) * 100), y: clamp(((event.clientY - box.top) / box.height) * 100) }
  }

  const onPointerDown = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    // An admin browsing the storefront in draft mode gets the same render; only build mode's frame drags.
    if (!editable || document.documentElement.dataset.embedded !== 'true') return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { index, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false }
  }

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    if (!current.moved && Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 4) return
    current.moved = true
    setOpen(null)
    const next = toPercent(event)
    if (next) setPositions((prev) => prev.map((position, index) => (index === current.index ? next : position)))
  }

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current
    drag.current = null
    if (!current?.moved) return
    justDragged.current = true
    const next = toPercent(event)
    const blockId = media.current?.closest('[data-block]')?.getAttribute('data-block')
    if (!next || !blockId) return
    const message: PreviewMessage = { type: 'nemaya:move-spot', id: blockId, index: current.index, ...next }
    window.parent.postMessage(message, window.location.origin)
  }

  const onClick = (index: number) => {
    // A finished drag also produces a click; the pointer handlers already dealt with it.
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    setOpen((value) => (value === index ? null : index))
  }

  return (
    <section className="page-width look-split" data-side={imageSide} aria-labelledby="look-split-title">
      <div ref={media} className="look-split__media" data-editable={editable} style={{ background }}>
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
                onPointerDown={(event) => onPointerDown(index, event)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                  drag.current = null
                }}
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
