'use client'

import { useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '@/components/useMotion'

const W = 1600
const H = 900

/**
 * One soft fold of cloth across the frame: a wavy top edge and a wavy bottom edge, closed into a band.
 * Every call returns the same commands, so SMIL can morph between calls with different phases.
 */
function fold(y: number, amp: number, thickness: number, phase: number): string {
  const steps = 4
  const span = W / steps
  const wave = (x: number, offset: number) => y + offset + Math.sin((x / W) * Math.PI * 2 + phase) * amp + Math.sin((x / W) * Math.PI * 5 + phase * 1.7) * amp * 0.25
  const edge = (offset: number, reverse: boolean) => {
    const xs = Array.from({ length: steps + 1 }, (_, i) => (reverse ? W - i * span : i * span))
    return xs
      .slice(1)
      .map((x, i) => {
        const from = xs[i] ?? 0
        const c1 = from + (x - from) / 3
        const c2 = from + ((x - from) * 2) / 3
        return `C${c1.toFixed(1)} ${wave(c1, offset).toFixed(1)} ${c2.toFixed(1)} ${wave(c2, offset).toFixed(1)} ${x.toFixed(1)} ${wave(x, offset).toFixed(1)}`
      })
      .join(' ')
  }
  return `M0 ${wave(0, 0).toFixed(1)} ${edge(0, false)} L${W} ${wave(W, thickness).toFixed(1)} ${edge(thickness, true)} Z`
}

type Fold = { y: number; amp: number; thickness: number; opacity: number; seconds: number; phase: number }

const FOLDS: Fold[] = [
  { y: 150, amp: 60, thickness: 170, opacity: 0.05, seconds: 26, phase: 0 },
  { y: 300, amp: 80, thickness: 140, opacity: 0.07, seconds: 21, phase: 1.3 },
  { y: 470, amp: 70, thickness: 190, opacity: 0.06, seconds: 24, phase: 2.4 },
  { y: 640, amp: 90, thickness: 160, opacity: 0.08, seconds: 19, phase: 3.6 },
  { y: 790, amp: 50, thickness: 200, opacity: 0.05, seconds: 28, phase: 4.7 },
]

/** Three phases and back to the first, so each loop closes without a jump. */
const morph = ({ y, amp, thickness, phase }: Fold) => [0, 2.1, 4.2, 0].map((shift) => fold(y, amp, thickness, phase + shift)).join(';')

const STITCH = (() => {
  // Kept to the right of the frame, away from the headline.
  const points = Array.from({ length: 7 }, (_, i) => {
    const x = W * 0.48 + ((W * 0.56) / 6) * i
    const y = 470 + Math.sin(i * 0.9) * 110
    return `${x.toFixed(0)} ${y.toFixed(0)}`
  })
  return `M${points[0]} ${points.slice(1).map((p) => `T${p}`).join(' ')}`
})()

/**
 * A looping, code-drawn backdrop for the heroes: folds of cloth drifting over a twill weave, a slow light
 * sweep and a running stitch. It takes the hero's text colour, so it suits every colour scheme and slide.
 * Like the background video, it runs only on screen and holds still for calm stores and reduced motion.
 */
export function HeroLoop({ calm = false }: { calm?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const reduced = usePrefersReducedMotion()
  const still = calm || reduced

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    if (still) {
      svg.pauseAnimations()
      svg.setCurrentTime(6)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) svg.unpauseAnimations()
      else svg.pauseAnimations()
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [still])

  return (
    <svg ref={ref} className="hero-loop" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <defs>
        <pattern id="hero-loop-twill" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <path d="M0 0v14" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
        </pattern>
        <linearGradient id="hero-loop-sheen" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="0.5" stopColor="currentColor" stopOpacity="0.09" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hero-loop-fade" cx="0.68" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.35" />
        </radialGradient>
        <mask id="hero-loop-mask">
          <rect width={W} height={H} fill="url(#hero-loop-fade)" />
        </mask>
      </defs>
      <g mask="url(#hero-loop-mask)">
        <rect width={W} height={H} fill="url(#hero-loop-twill)" opacity="0.06" />
        {FOLDS.map((item, index) => (
          <path key={index} d={fold(item.y, item.amp, item.thickness, item.phase)} fill="currentColor" opacity={item.opacity}>
            <animate attributeName="d" dur={`${item.seconds}s`} repeatCount="indefinite" values={morph(item)} calcMode="spline" keyTimes="0;0.33;0.66;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" />
          </path>
        ))}
        <rect x={-W * 0.4} y="0" width={W * 0.4} height={H} fill="url(#hero-loop-sheen)" transform="skewX(-14)">
          <animateTransform attributeName="transform" type="translate" additive="sum" values={`0 0;${W * 1.9} 0`} dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.6 0 0.4 1" />
        </rect>
        <path d={STITCH} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10 14" strokeLinecap="round" opacity="0.22">
          <animate attributeName="stroke-dashoffset" values="0;-240" dur="6s" repeatCount="indefinite" />
        </path>
      </g>
    </svg>
  )
}
