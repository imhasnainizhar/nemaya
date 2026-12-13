'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

const MIN_MS = 1100
const PART_MS = 1500
const SEEN_MIN_MS = 350
const FINISH_MS = 450
const PUFFS = 10
const WORDMARK = 'nemaya'
const MATERIALS = ['Organic cotton', 'European flax', 'Recycled fill', 'Made slow, in small runs']

const SEEN_KEY = 'nemaya:intro-seen'

/**
 * Runs before hydration. The full intro plays once per visit; later full page loads show only the clouds, no text.
 * It is skipped entirely inside build mode's preview frame and for visitors who ask for less motion.
 * Marking the element (not removing it) keeps hydration intact.
 */
const SKIP_SCRIPT = `try{var e=document.getElementById('preloader');if(window.self!==window.top||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='calm'){e.setAttribute('data-skip','')}else if(sessionStorage.getItem('${SEEN_KEY}')){e.setAttribute('data-seen','')}else{sessionStorage.setItem('${SEEN_KEY}','1')}}catch(_){}`

type Phase = 'run' | 'part' | 'gone'

/** Full page loads: a sky of drifting clouds that part once the page is ready. The first load of a visit also shows the wordmark. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('run')
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (!root.current || root.current.hasAttribute('data-skip')) {
      setPhase('gone')
      return
    }
    if (root.current.hasAttribute('data-seen')) {
      let timer = 0
      const part = () => {
        setPhase('part')
        timer = window.setTimeout(() => setPhase('gone'), PART_MS)
      }
      const onReady = () => {
        timer = window.setTimeout(part, SEEN_MIN_MS)
      }
      if (document.readyState === 'complete') onReady()
      else window.addEventListener('load', onReady, { once: true })
      return () => {
        window.clearTimeout(timer)
        window.removeEventListener('load', onReady)
      }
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

  // The materials line steps along with loading rather than on its own timer.
  const material = Math.min(MATERIALS.length - 1, Math.floor((percent / 100) * MATERIALS.length))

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
          <p className="preloader__eyebrow">Organic streetwear</p>
          <p className="preloader__mark">
            {WORDMARK.split('').map((letter, index) => (
              <span key={index} style={{ '--i': index } as CSSProperties}>
                {letter}
              </span>
            ))}
          </p>
          <div className="preloader__thread">
            <i style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
          <p className="preloader__material">
            <span key={material}>{MATERIALS[material]}</span>
          </p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
    </>
  )
}
