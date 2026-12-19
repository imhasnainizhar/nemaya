'use client'

import Lenis from 'lenis'
import { useEffect } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'

/**
 * Inertial page scroll. It is off for visitors who ask for less motion (OS setting or the store's "calm" motion),
 * paused while a dialog locks the body, and leaves nested scrollers (rails, panels) to scroll natively.
 */
export function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement
    const body = document.body
    const reduced = window.matchMedia(REDUCED)
    let lenis: Lenis | null = null

    const sync = () => {
      const wanted = !reduced.matches && root.dataset.motion !== 'calm'
      if (wanted && !lenis) {
        lenis = new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true })
      } else if (!wanted && lenis) {
        lenis.destroy()
        lenis = null
      }
      if (lenis) {
        if (body.dataset.locked === 'true') lenis.stop()
        else lenis.start()
      }
    }

    sync()
    reduced.addEventListener('change', sync)
    const watcher = new MutationObserver(sync)
    watcher.observe(root, { attributes: true, attributeFilter: ['data-motion'] })
    watcher.observe(body, { attributes: true, attributeFilter: ['data-locked'] })

    return () => {
      reduced.removeEventListener('change', sync)
      watcher.disconnect()
      lenis?.destroy()
    }
  }, [])

  return null
}
