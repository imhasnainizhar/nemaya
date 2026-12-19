'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { ArrowIcon } from '@/components/icons'
import { usePrefersReducedMotion } from '@/components/useMotion'

import { BackgroundVideo } from './BackgroundVideo'
import { HeroLoop } from './HeroLoop'
import type { ShopEdit, ShopProduct } from '@/lib/catalog'
import { formatMoney } from '@/lib/money'

import { useSpotDrag, type SpotPosition } from './useSpotDrag'

/** The masthead sits over the hero on the home page; it takes the hero's colours so it stays legible. */
const useMastheadColours = (ink: string, ground: string) => {
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--hero-ink', ink)
    root.setProperty('--hero-ground', ground)
    return () => {
      root.removeProperty('--hero-ink')
      root.removeProperty('--hero-ground')
    }
  }, [ink, ground])
}

type Slide = { edit: ShopEdit; art: string[] }

export function HeroSlides({ slides, seconds, autoplay, calm, fullHeight, video, loop = true }: { slides: Slide[]; seconds: number; autoplay: boolean; calm: boolean; fullHeight: boolean; video?: string | null; loop?: boolean }) {
  const reduced = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [userPaused, setUserPaused] = useState<boolean | null>(null)
  const paused = userPaused ?? (!autoplay || calm || reduced)
  const current = slides[index] ?? slides[0]
  useMastheadColours(video ? '#F7F6F3' : (current?.edit.ink ?? '#F7F6F3'), video ? '#151412' : (current?.edit.background ?? '#151412'))
  if (!current) return null
  const count = String(slides.length).padStart(2, '0')

  return (
    <section
      className={`hero hero--slides${fullHeight ? ' hero--full' : ''}`}
      aria-roledescription="carousel"
      aria-label="Collections"
      data-video={Boolean(video)}
      style={video ? { background: '#151412', color: '#F7F6F3' } : { background: current.edit.background, color: current.edit.ink }}
    >
      {video ? <BackgroundVideo src={video} calm={calm} /> : loop ? <HeroLoop calm={calm} /> : null}
      {slides.map(({ edit, art }, slideIndex) => {
        const active = slideIndex === index
        return (
          <div key={edit.id} className="hero-slide" data-active={active} role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} of ${slides.length}`} aria-hidden={!active} inert={!active}>
            <div className="hero-slide__art" aria-hidden>
              {art.map((src, artIndex) => (
                /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
                <img key={src} src={src} alt="" style={{ '--j': artIndex } as CSSProperties} />
              ))}
            </div>
            <div className="page-width hero-slide__text">
              <p className="eyebrow" style={{ color: video ? undefined : edit.muted }}>
                {String(slideIndex + 1).padStart(2, '0')} / {count} · {edit.season}
              </p>
              <div className="hero-slide__clip">
                {slideIndex === 0 ? <h1 className="display hero-slide__title">{edit.title}</h1> : <h2 className="display hero-slide__title">{edit.title}</h2>}
              </div>
              <p className="hero-slide__desc" style={{ color: video ? undefined : edit.muted }}>
                {edit.description}
              </p>
              <Link href={`/collections/${edit.slug}`} className="btn hero-slide__cta" style={video ? { background: '#F7F6F3', color: '#151412' } : { background: edit.ink, color: edit.background }}>
                Shop {edit.title} <ArrowIcon size={18} />
              </Link>
            </div>
          </div>
        )
      })}
      <div className="page-width hero-controls">
        <div className="hero-bars" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}>
          {slides.map(({ edit }, barIndex) => (
            <button key={edit.id} type="button" className="hero-bar" aria-label={`Show ${edit.title}`} aria-current={barIndex === index} onClick={() => setIndex(barIndex)}>
              <span className="hero-bar__label">{edit.title}</span>
              <span className="hero-bar__track">
                {barIndex === index ? (
                  <span
                    key={index}
                    className="hero-bar__fill"
                    data-state={paused ? 'paused' : 'running'}
                    style={{ animationDuration: `${seconds}s` }}
                    onAnimationEnd={() => setIndex((value) => (value + 1) % slides.length)}
                  />
                ) : (
                  <span className="hero-bar__fill" data-state={barIndex < index ? 'done' : 'todo'} />
                )}
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="hero-pause" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setUserPaused(!paused)}>
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 5v14l12-7z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 5h3v14H7zM14 5h3v14h-3z" />
            </svg>
          )}
        </button>
      </div>
    </section>
  )
}

type Hotspot = SpotPosition & { product: ShopProduct }

type CampaignProps = { eyebrow: string; headline: string; ctaLabel: string; ctaHref: string; background?: string; video?: string | null; loop?: boolean; calm?: boolean; art: string[]; hotspots: Hotspot[]; currency: string; fullHeight: boolean; editable: boolean }

export function HeroCampaign({ eyebrow, headline, ctaLabel, ctaHref, background, video, loop = true, calm, art, hotspots, currency, fullHeight, editable }: CampaignProps) {
  const [open, setOpen] = useState<number | null>(0)
  const root = useRef<HTMLElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const { positions, handlers, swallowClick } = useSpotDrag(hotspots, editable, layer, () => setOpen(null))
  useMastheadColours('#F7F6F3', '#151412')

  useEffect(() => {
    if (open === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.querySelector('.hotspots')?.contains(event.target)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const words = headline.split(' ')

  return (
    <section ref={root} className={`hero hero--campaign${fullHeight ? ' hero--full' : ''}`} aria-labelledby="hero-campaign-title" data-video={Boolean(video)} style={{ background: background ?? 'var(--moss-dark)' }}>
      {video ? <BackgroundVideo src={video} calm={calm} /> : loop ? <HeroLoop calm={calm} /> : null}
      <div className="hero-campaign__art" aria-hidden>
        {art.map((src, artIndex) => (
          /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
          <img key={src} src={src} alt="" className="float" style={{ '--j': artIndex, animationDelay: `${artIndex * -2.3}s` } as CSSProperties} />
        ))}
      </div>
      <div className="hero-campaign__shade" aria-hidden />
      <div ref={layer} className="hotspots" data-editable={editable}>
        {hotspots.map(({ product }, spotIndex) => {
          const expanded = open === spotIndex
          const { x, y } = positions[spotIndex] ?? { x: 50, y: 50 }
          return (
            <div key={product.id} className="hotspot" data-open={expanded} style={{ left: `${x}%`, top: `${y}%` }}>
              <button
                type="button"
                className="hotspot__dot"
                aria-label={`Show ${product.title}`}
                aria-expanded={expanded}
                onClick={() => {
                  if (!swallowClick()) setOpen(expanded ? null : spotIndex)
                }}
                {...handlers(spotIndex)}
              >
                <span />
              </button>
              <Link href={`/products/${product.slug}`} className="hotspot__card" tabIndex={expanded ? 0 : -1} aria-hidden={!expanded}>
                <span className="hotspot__thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG product art */}
                  <img src={product.colours[0]?.image.url} alt="" />
                </span>
                <span className="hotspot__text">
                  <span className="hotspot__title">{product.title}</span>
                  <span className="hotspot__price">{formatMoney(product.price, currency)}</span>
                  <span className="hotspot__link">View piece</span>
                </span>
              </Link>
            </div>
          )
        })}
      </div>
      <div className="page-width hero-campaign__text">
        <div className="hero-campaign__copy">
          {eyebrow ? <p className="eyebrow rise hero-campaign__eyebrow">{eyebrow}</p> : null}
          <h1 id="hero-campaign-title" className="display hero-campaign__title rise" style={{ animationDelay: '80ms' }}>
            {words.map((word, wordIndex) => (
              <span key={`${word}-${wordIndex}`}>
                {word}
                {wordIndex < words.length - 1 ? <br /> : null}
              </span>
            ))}
          </h1>
          <div className="rise" style={{ animationDelay: '200ms' }}>
            <Link href={ctaHref} className="btn btn--light">
              {ctaLabel} <ArrowIcon size={18} />
            </Link>
          </div>
        </div>
        <div className="scroll-cue" aria-hidden>
          <span>
            <span />
          </span>
          Scroll
        </div>
      </div>
    </section>
  )
}
