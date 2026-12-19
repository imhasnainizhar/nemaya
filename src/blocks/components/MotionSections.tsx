'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

import { subscribe, type FormState } from '@/app/(frontend)/actions'
import { ArrowIcon, BackIcon, CheckIcon, StarIcon } from '@/components/icons'
import { usePrefersReducedMotion } from '@/components/useMotion'
import type { ShopEdit, ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

/* ---------- 1. Shop by colour ---------- */

type ColourStop = { key: string; label: string; hex: string; blurb: string; background: string; ink: string; disc: string; art: string; product: ShopProduct; count: number }

export function ShopByColour({ stops, currency, calm }: { stops: ColourStop[]; currency: string; calm: boolean }) {
  const reduced = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [manual, setManual] = useState(false)
  const autoplay = !manual && !calm && !reduced && stops.length > 1

  useEffect(() => {
    if (!autoplay) return
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % stops.length), 5000)
    return () => window.clearInterval(timer)
  }, [autoplay, stops.length])

  const stop = stops[index]
  if (!stop) return null

  return (
    <section className="by-colour" aria-labelledby="by-colour-title" style={{ background: stop.background, color: stop.ink }}>
      <div className="page-width by-colour__inner">
        <div className="by-colour__copy">
          <p className="eyebrow by-colour__eyebrow">Shop by colour</p>
          <h2 id="by-colour-title" className="display by-colour__name">
            <span className="visually-hidden">{stop.label}</span>
            {stops.map((item, itemIndex) => (
              <span key={item.key} aria-hidden style={{ '--d': itemIndex - index } as CSSProperties} data-active={itemIndex === index}>
                {item.label}
              </span>
            ))}
          </h2>
          <p className="by-colour__blurb" aria-live="polite">
            {stop.blurb}
          </p>
          <div className="by-colour__swatches" role="radiogroup" aria-label="Colour">
            {stops.map((item, itemIndex) => (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={itemIndex === index}
                aria-label={item.label}
                className="by-colour__swatch"
                onClick={() => {
                  setIndex(itemIndex)
                  setManual(true)
                }}
              >
                <span style={{ background: item.hex }} />
              </button>
            ))}
          </div>
          <Link href={`/shop?colour=${stop.key}`} className="btn by-colour__cta" style={{ background: stop.ink, color: stop.background }}>
            Shop {stop.count} {stop.count === 1 ? 'piece' : 'pieces'} in {stop.label}
          </Link>
        </div>
        <div className="by-colour__stage">
          <span className="by-colour__disc" aria-hidden style={{ background: stop.disc, transform: `scale(${1 + (index % 2) * 0.04})` }} />
          {stops.map((item, itemIndex) => (
            /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
            <img key={item.key} src={item.art} alt="" aria-hidden className="by-colour__art" data-active={itemIndex === index} />
          ))}
          <Link href={`/products/${stop.product.slug}?colour=${stop.key}`} className="by-colour__piece">
            <span>{stop.product.title}</span>
            <span>{formatMoney(stop.product.price, currency)}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. Expanding collection panels ---------- */

export function ExpandingCollections({ heading, panels }: { heading: string; panels: { edit: ShopEdit; count: number; art: string[] }[] }) {
  const [active, setActive] = useState(0)
  return (
    <section className="page-width panels" aria-labelledby="panels-title">
      <div className="section-head">
        <h2 id="panels-title" className="display section-title">
          {heading}
        </h2>
        <Link href="/collections">All collections</Link>
      </div>
      <ul className="panels__list">
        {panels.map(({ edit, count, art }, index) => (
          <li key={edit.id} className="panel" data-active={index === active}>
            <Link
              href={`/collections/${edit.slug}`}
              className="panel__box"
              style={{ background: edit.background, color: edit.ink }}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              aria-label={`${edit.title}, ${count} pieces`}
            >
              <span className="panel__vertical display" aria-hidden>
                {edit.title}
              </span>
              <span className="panel__body">
                <span className="panel__meta">
                  {count} pieces · {edit.season}
                </span>
                <span className="display panel__title">{edit.title}</span>
                <span className="panel__desc">{edit.description}</span>
                <span className="panel__cta">
                  Shop the collection <ArrowIcon size={18} />
                </span>
              </span>
              {art.map((src, artIndex) => (
                /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                <img key={src} src={src} alt="" className="panel__art" style={{ '--j': artIndex } as CSSProperties} />
              ))}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- 3. Category index with floating image ---------- */

type IndexRow = { slug: string; title: string; count: number; image: string | null }

export function CategoryIndex({ heading, rows }: { heading: string; rows: IndexRow[] }) {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(false)
  const floater = useRef<HTMLDivElement>(null)
  const lastX = useRef<number | null>(null)

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || !floater.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left
    const tilt = Math.max(-10, Math.min(10, (x - (lastX.current ?? x)) / 3))
    lastX.current = x
    floater.current.style.setProperty('--x', `${x}px`)
    floater.current.style.setProperty('--y', `${event.clientY - box.top}px`)
    floater.current.style.setProperty('--tilt', `${tilt}deg`)
  }

  return (
    <section className="cat-index" aria-labelledby="cat-index-title" onPointerMove={onMove} onPointerLeave={() => setShown(false)}>
      <div className="page-width">
        <h2 id="cat-index-title" className="eyebrow cat-index__title">
          {heading}
        </h2>
        <ul className="cat-index__list" data-hovering={shown}>
          {rows.map((row, index) => (
            <li key={row.slug} data-active={shown && index === active}>
              <Link
                href={`/shop?category=${row.slug}`}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return
                  setActive(index)
                  setShown(true)
                }}
                onFocus={() => setActive(index)}
              >
                <span className="cat-index__no">{String(index + 1).padStart(2, '0')}</span>
                <span className="display cat-index__name">{row.title}</span>
                <span className="cat-index__count">{row.count} pieces</span>
                <span className="cat-index__arrow">
                  <ArrowIcon size={20} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div ref={floater} className="cat-index__floater" aria-hidden data-shown={shown}>
        {rows.map((row, index) =>
          row.image ? (
            /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
            <img key={row.slug} src={row.image} alt="" data-active={index === active} />
          ) : null,
        )}
      </div>
    </section>
  )
}

/* ---------- 4. Drop countdown ---------- */

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit)

const remaining = (target: number, now: number) => {
  const left = Math.max(0, Math.floor((target - now) / 1000))
  return [
    { label: 'Days', value: Math.floor(left / 86400) },
    { label: 'Hours', value: Math.floor(left / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(left / 60) % 60 },
    { label: 'Seconds', value: left % 60 },
  ]
}

type CountdownProps = { eyebrow: string; title: string; note: string; goesLiveAt: string; background?: string; serverNow: number; art: string[]; shopHref: string }

export function DropCountdown({ eyebrow, title, note, goesLiveAt, background, serverNow, art, shopHref }: CountdownProps) {
  const target = new Date(goesLiveAt).getTime()
  const [now, setNow] = useState(serverNow)
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { status: 'idle' })
  const live = now >= target

  useEffect(() => {
    if (live) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [live])

  const units = remaining(target, now)
  const [days, hours, minutes] = units

  return (
    <section className="countdown" aria-labelledby="countdown-title" style={{ background: background ?? 'var(--moss-dark)' }}>
      <div className="page-width countdown__inner">
        <div className="countdown__copy">
          {eyebrow ? <p className="eyebrow countdown__muted">{live ? 'Live now' : eyebrow}</p> : null}
          <h2 id="countdown-title" className="display countdown__title">
            {title}
          </h2>
          {note ? <p className="countdown__muted">{note}</p> : null}
          {live ? (
            <Link href={shopHref} className="btn btn--light">
              Shop the drop <ArrowIcon size={18} />
            </Link>
          ) : (
            <>
              <div className="countdown__units" role="timer" aria-label={`Goes live in ${days?.value} days, ${hours?.value} hours, ${minutes?.value} minutes`}>
                {units.map((unit) => (
                  <div key={unit.label} className="countdown__unit">
                    <span className="countdown__digits" aria-hidden>
                      {String(unit.value)
                        .padStart(2, '0')
                        .split('')
                        .map((digit, position) => (
                          <span key={position} className="countdown__digit">
                            <span className="countdown__window">
                              <span className="countdown__strip" style={{ transform: `translateY(-${digit}em)` }}>
                                {DIGITS.map((value) => (
                                  <span key={value}>{value}</span>
                                ))}
                              </span>
                            </span>
                          </span>
                        ))}
                    </span>
                    <span className="countdown__label">{unit.label}</span>
                  </div>
                ))}
              </div>
              {state.status === 'ok' ? (
                <p role="status" className="countdown__done">
                  <CheckIcon /> You&apos;re on the list. We&apos;ll email you when it goes live.
                </p>
              ) : (
                <form action={action} className="countdown__form">
                  <label htmlFor="countdown-email">Get an email the moment it goes live</label>
                  <div className="countdown__row">
                    <input id="countdown-email" name="email" type="email" autoComplete="email" placeholder="you@email.com" required aria-describedby="countdown-error" aria-invalid={state.status === 'error'} />
                    <button type="submit" disabled={pending}>
                      {pending ? 'Adding…' : 'Notify me'}
                    </button>
                  </div>
                  <span id="countdown-error" role="alert" className="countdown__error">
                    {state.status === 'error' ? state.message : ''}
                  </span>
                </form>
              )}
            </>
          )}
        </div>
        <div className="countdown__art" aria-hidden>
          <span className="countdown__ring" />
          {art.map((src, index) => (
            /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
            <img key={src} src={src} alt="" className="float" style={{ '--j': index, animationDelay: `${index * -2.3}s` } as CSSProperties} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 5. Before / after dye slider ---------- */

type BeforeAfterProps = { eyebrow: string; heading: string; body: string; before: string; beforeLabel: string; after: string; afterLabel: string; steps: string[] }

export function BeforeAfter({ eyebrow, heading, body, before, beforeLabel, after, afterLabel, steps }: BeforeAfterProps) {
  const [position, setPosition] = useState(50)
  const [touched, setTouched] = useState(false)
  return (
    <section className="page-width dye" aria-labelledby="dye-title">
      <div className="dye__copy">
        {eyebrow ? <p className="eyebrow dye__eyebrow">{eyebrow}</p> : null}
        <h2 id="dye-title" className="display dye__title">
          {heading}
        </h2>
        {body ? <p className="dye__body">{body}</p> : null}
        {steps.length ? (
          <ol className="dye__steps">
            {steps.map((step, index) => (
              <li key={step} data-on={position >= index * 40}>
                <span>{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      <div className="dye__frame" style={{ '--pos': `${position}%` } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
        <img src={after} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
        <img src={before} alt="" className="dye__before" />
        <span className="dye__tag">{beforeLabel}</span>
        <span className="dye__tag dye__tag--after">{afterLabel}</span>
        <span className="dye__line" aria-hidden />
        <span className="dye__knob" aria-hidden data-touched={touched}>
          <BackIcon size={18} />
          <ArrowIcon size={18} />
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => {
            setPosition(Number(event.target.value))
            setTouched(true)
          }}
          aria-label={`Compare ${beforeLabel.toLowerCase()} and ${afterLabel.toLowerCase()}`}
          aria-valuetext={`${position}% ${beforeLabel.toLowerCase()} shown`}
        />
      </div>
    </section>
  )
}

/* ---------- 6. Review ticker ---------- */

type Review = { name: string; city: string; product: string; rating: number; text: string }

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="review">
      <span className="review__stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, star) => (
          <StarIcon key={star} filled={star < review.rating} />
        ))}
      </span>
      <blockquote>{review.text}</blockquote>
      <figcaption>
        <span className="review__avatar" aria-hidden>
          {review.name.slice(0, 1)}
        </span>
        <span>
          <span className="review__name">
            {review.name}
            {review.city ? `, ${review.city}` : ''}
          </span>
          {review.product}
        </span>
      </figcaption>
    </figure>
  )
}

export function ReviewTicker({ eyebrow, heading, reviews }: { eyebrow: string; heading: string; reviews: Review[] }) {
  const [paused, setPaused] = useState(false)
  const half = Math.ceil(reviews.length / 2)
  const rows = [reviews.slice(0, half), reviews.slice(half)].filter((row) => row.length)
  return (
    <section className="reviews" aria-labelledby="reviews-title" data-paused={paused}>
      <div className="page-width section-head">
        <div>
          {eyebrow ? <p className="eyebrow reviews__eyebrow">{eyebrow}</p> : null}
          <h2 id="reviews-title" className="display section-title">
            {heading}
          </h2>
        </div>
        <button type="button" className="chip" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="reviews__row">
          <div className="marquee reviews__track" data-reverse={rowIndex % 2 === 1}>
            <div className="reviews__set">
              {[...row, ...row].map((review, index) => (
                <ReviewCard key={`${review.name}-${index}`} review={review} />
              ))}
            </div>
            <div className="reviews__set" aria-hidden>
              {[...row, ...row].map((review, index) => (
                <ReviewCard key={`${review.name}-copy-${index}`} review={review} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}

/* ---------- 7. Staff picks card stack ---------- */

export function CardStack({ eyebrow, heading, picks, currency }: { eyebrow: string; heading: string; picks: { product: ShopProduct; pickedBy: string }[]; currency: string }) {
  const [raw, setRaw] = useState(0)
  const count = picks.length
  const active = ((raw % count) + count) % count
  const current = picks[active]
  if (!current) return null
  const go = (direction: number) => setRaw((value) => value + direction)
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') go(1)
    if (event.key === 'ArrowLeft') go(-1)
  }

  return (
    <section className="page-width stack" aria-labelledby="stack-title" aria-roledescription="carousel" onKeyDown={onKey}>
      <div className="stack__copy">
        {eyebrow ? <p className="eyebrow stack__eyebrow">{eyebrow}</p> : null}
        <h2 id="stack-title" className="display stack__title">
          {heading}
        </h2>
        <div className="stack__now" aria-live="polite">
          <span className="stack__meta">
            {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · picked by {current.pickedBy}
          </span>
          <span className="display stack__name">{current.product.title}</span>
          <span>{formatMoney(current.product.price, currency)}</span>
        </div>
        <div className="stack__nav">
          <button type="button" className="round-btn" aria-label="Previous pick" onClick={() => go(-1)}>
            <BackIcon />
          </button>
          <button type="button" className="round-btn round-btn--dark" aria-label="Next pick" onClick={() => go(1)}>
            <ArrowIcon size={20} />
          </button>
          <Link href={`/products/${current.product.slug}`} className="stack__view">
            View piece
          </Link>
        </div>
      </div>
      <div className="stack__cards">
        {picks.map(({ product }, index) => {
          const depth = (index - active + count) % count
          return (
            <Link
              key={`${product.id}-${index}`}
              href={`/products/${product.slug}`}
              className="stack__card"
              tabIndex={depth === 0 ? 0 : -1}
              aria-hidden={depth !== 0}
              data-buried={depth > 3}
              style={{ '--d': depth, zIndex: count - depth } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
              <img src={product.colours[0]?.image.url} alt={product.title} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

/* ---------- 8. Big type with moving colour ---------- */

export function BigType({ lineOne, lineTwo, facts }: { lineOne: string; lineTwo: string; facts: { value: string; label: string }[] }) {
  return (
    <section className="big-type" aria-labelledby="big-type-title">
      <h2 id="big-type-title" className="display big-type__lines">
        <span className="big-type__mask">{lineOne}</span> <span className="big-type__mask big-type__mask--two">{lineTwo}</span>
      </h2>
      {facts.length ? (
        <div className="page-width big-type__facts">
          {facts.map((fact, index) => (
            <p key={`${fact.value}-${index}`} className="reveal">
              <span className="display">{fact.value}</span>
              {fact.label}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  )
}
