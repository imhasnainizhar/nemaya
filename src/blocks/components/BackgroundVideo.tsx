'use client'

import { useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '@/components/useMotion'

/**
 * A silent looping clip that fills its section. It only plays while on screen, and stays on its first
 * frame for visitors who ask for less motion or when the store is set to calm.
 */
export function BackgroundVideo({ src, calm = false }: { src: string; calm?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = usePrefersReducedMotion()
  const still = calm || reduced

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (still) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [still, src])

  return (
    <div className="bg-video" aria-hidden>
      <video ref={ref} src={src} muted loop playsInline preload={still ? 'metadata' : 'auto'} />
      <span className="bg-video__scrim" />
    </div>
  )
}
