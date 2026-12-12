'use client'

import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '@/components/useMotion'

const DURATION = 1600

/** Splits "1,200" or "4.5" into a number plus how to print it again, or null when it is not a number. */
const parse = (text: string): { value: number; decimals: number; grouped: boolean } | null => {
  if (!/^\d[\d,]*(\.\d+)?$/.test(text)) return null
  const plain = text.replace(/,/g, '')
  return { value: Number(plain), decimals: plain.split('.')[1]?.length ?? 0, grouped: text.includes(',') }
}

const format = (value: number, decimals: number, grouped: boolean): string =>
  value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped })

/** Counts from zero to the number once it scrolls into view. Server render and calm motion show the final number. */
export function CountUp({ text }: { text: string }) {
  const reduced = usePrefersReducedMotion()
  const target = parse(text)
  const node = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(text)

  useEffect(() => {
    const element = node.current
    if (!target || !element || reduced || document.documentElement.dataset.motion === 'calm') return
    let frame = 0
    const run = () => {
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION)
        const eased = 1 - Math.pow(1 - progress, 4)
        setShown(format(target.value * eased, target.decimals, target.grouped))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        run()
      },
      { threshold: 0.6 },
    )
    setShown(format(0, target.decimals, target.grouped))
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
    // the target is derived from text, so text is the real dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduced])

  return (
    <span ref={node} className="count-up">
      {shown}
    </span>
  )
}
