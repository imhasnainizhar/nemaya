'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

type Phase = 'idle' | 'covering' | 'loading' | 'revealing'

const COVER_MS = 760
const REVEAL_MS = 1400
const GIVE_UP_MS = 8000
const PUFFS = 8

const DIRECTIONS: [number, number][] = [
  [-1, 0.2],
  [1, -0.2],
  [0.3, -1],
  [-0.3, 1],
  [-0.8, -0.7],
  [0.8, 0.7],
]

const pick = (): [number, number] => DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]

/** Same-site page links only: not new tabs, downloads, hashes on this page, query-only changes, or the API. */
const transitionTarget = (event: MouseEvent): URL | null => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const anchor = (event.target as Element | null)?.closest?.('a[href]')
  if (!(anchor instanceof HTMLAnchorElement)) return null
  if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download') || anchor.dataset.noTransition !== undefined) return null
  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return null
  if (url.pathname === window.location.pathname) return null
  if (/^\/(api|admin|build|sign-out|webhooks)(\/|$)/.test(url.pathname)) return null
  return url
}

const motionAllowed = (): boolean =>
  window.self === window.top && document.documentElement.dataset.motion !== 'calm' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Clouds drift in over the page when a link is followed, hold while the next page loads, then drift out another way.
 * Navigation still goes through the App Router, so prefetching and scroll restoration work as before.
 */
export function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const [phase, setPhase] = useState<Phase>('idle')
  const [from, setFrom] = useState<[number, number]>([-1, 0.2])
  const [to, setTo] = useState<[number, number]>([0.3, -1])
  const phaseRef = useRef<Phase>('idle')
  const pathAtStart = useRef<string | null>(null)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const go = (next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }

  const reveal = () => {
    go('revealing')
    later(() => go('idle'), REVEAL_MS)
  }

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (phaseRef.current !== 'idle' || !motionAllowed()) return
      const url = transitionTarget(event)
      if (!url) return
      event.preventDefault()
      const href = `${url.pathname}${url.search}${url.hash}`
      router.prefetch(href)
      setFrom(pick())
      setTo(pick())
      pathAtStart.current = window.location.pathname
      go('covering')
      later(() => {
        go('loading')
        router.push(href)
      }, COVER_MS)
      // If the page never arrives (offline, server error), don't leave the clouds up.
      later(() => {
        if (phaseRef.current === 'loading') reveal()
      }, COVER_MS + GIVE_UP_MS)
    }
    document.addEventListener('click', onClick, true)
    const pending = timers.current
    return () => {
      document.removeEventListener('click', onClick, true)
      pending.forEach((timer) => window.clearTimeout(timer))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- router is stable; handlers read refs
  }, [router])

  // The new page has rendered once the pathname changes.
  useEffect(() => {
    if (phaseRef.current === 'loading' && pathAtStart.current !== pathname) {
      const frame = requestAnimationFrame(() => reveal())
      return () => cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reveal only reads refs and setters
  }, [pathname])

  const style = { '--fx': from[0], '--fy': from[1], '--tx': to[0], '--ty': to[1] } as CSSProperties

  return (
    <div className="cloud-cover" data-phase={phase} aria-hidden="true" style={style}>
      <div className="cloud-cover__sheet" />
      {Array.from({ length: PUFFS }, (_, index) => (
        <span key={index} className="cloud-cover__puff" />
      ))}
    </div>
  )
}
