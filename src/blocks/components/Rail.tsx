'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { ArrowIcon, BackIcon } from '@/components/icons'

type Props = { title: string; titleId: string; viewAll?: { href: string; label: string }; children: ReactNode }

/** A swipeable row with arrow buttons. The track scrolls natively, so touch and trackpads just work. */
export function Rail({ title, titleId, viewAll, children }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const element = track.current
    if (!element) return
    const measure = () =>
      setEdges({ start: element.scrollLeft <= 4, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 4 })
    measure()
    element.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      element.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const step = (direction: 1 | -1) => {
    const element = track.current
    const item = element?.firstElementChild
    if (!element || !(item instanceof HTMLElement)) return
    element.scrollBy({ left: direction * (item.offsetWidth + 16), behavior: 'smooth' })
  }

  return (
    <>
      <div className="section-head">
        <h2 id={titleId} className="display section-title reveal">
          {title}
        </h2>
        <div className="rail__controls">
          {viewAll ? (
            <Link href={viewAll.href} className="rail__all">
              {viewAll.label}
            </Link>
          ) : null}
          <button type="button" className="round-btn" onClick={() => step(-1)} disabled={edges.start} aria-label="Previous products">
            <BackIcon />
          </button>
          <button type="button" className="round-btn" onClick={() => step(1)} disabled={edges.end} aria-label="Next products">
            <ArrowIcon size={20} />
          </button>
        </div>
      </div>
      <div ref={track} className="rail" role="list" aria-labelledby={titleId}>
        {children}
      </div>
    </>
  )
}
