'use client'

import { useEffect, useRef, useState } from 'react'

const SEEN_KEY = 'nemaya.intro'
const MIN_MS = 1100
const PART_MS = 1500
const FINISH_MS = 450
const PUFFS = 10

/**
 * Runs before hydration: skips the intro after the first page of a visit, inside build mode's preview frame,
 * and for visitors who ask for less motion. Marking the element (not removing it) keeps hydration intact.
 */
const SKIP_SCRIPT = `try{var e=document.getElementById('preloader'),s=window.sessionStorage;if(s.getItem('${SEEN_KEY}')||window.self!==window.top||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='calm'){e.setAttribute('data-skip','')}else{s.setItem('${SEEN_KEY}','1')}}catch(_){}`

type Phase = 'run' | 'part' | 'gone'

/** The first-visit loading screen: a sky of drifting clouds that part once the page is ready. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('run')
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (!root.current || root.current.hasAttribute('data-skip')) {
      setPhase('gone')
      return
    }
    const start = performance.now()
    let loaded = document.readyState === 'complete'
    const onLoad = () => {
      loaded = true
    }
    window.addEventListener('load', onLoad)
    let readyAt = 0
    let readyFrom = 0
    let frame = 0
    let timer = 0
    // Time-based, not per-frame easing, so a throttled or background tab still finishes on schedule.
    const tick = (now: number) => {
      const elapsed = now - start
      let value: number
      if (!readyAt && loaded && elapsed > MIN_MS) {
        readyAt = now
        readyFrom = 86 * (1 - Math.exp(-elapsed / 420))
      }
      if (readyAt) {
        const t = Math.min(1, (now - readyAt) / FINISH_MS)
        value = readyFrom + (100 - readyFrom) * (1 - (1 - t) ** 3)
      } else {
        value = 86 * (1 - Math.exp(-elapsed / 420))
      }
      setPercent(Math.floor(value))
      if (readyAt && now - readyAt >= FINISH_MS) {
        setPercent(100)
        setPhase('part')
        timer = window.setTimeout(() => setPhase('gone'), PART_MS)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  if (phase === 'gone') return null

  return (
    <>
      <div ref={root} id="preloader" className="preloader" data-phase={phase} aria-hidden="true" suppressHydrationWarning>
        <div className="preloader__sky" />
        <div className="preloader__clouds">
          {Array.from({ length: PUFFS }, (_, index) => (
            <span key={index} className="preloader__puff" />
          ))}
        </div>
        <div className="preloader__inner">
          <div className="preloader__row">
            <span>nemaya</span>
            <span>organic streetwear</span>
          </div>
          <div className="preloader__count">
            <span>{percent}</span>
            <sup>%</sup>
          </div>
          <div className="preloader__bar">
            <i style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
          <div className="preloader__row">
            <span>Weaving the first thread</span>
            <span>Made slow, in small runs</span>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
    </>
  )
}
