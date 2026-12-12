'use client'

import { useEffect, useEffectEvent, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

let openCount = 0

/**
 * Shared behaviour for every slide-in panel: Escape closes, Tab stays inside,
 * the page behind stops scrolling, and focus returns to whatever opened it.
 */
export function useDialog(open: boolean, onClose: () => void, panel: RefObject<HTMLElement | null>, onEscape?: () => boolean): void {
  const onEscapeKey = useEffectEvent(() => {
    if (onEscape?.()) return
    onClose()
  })

  useEffect(() => {
    if (!open) return
    const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
    openCount += 1
    document.body.dataset.locked = 'true'

    const focusFirst = window.setTimeout(() => {
      const first = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus({ preventScroll: true })
    }, 60)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onEscapeKey()
        return
      }
      if (event.key !== 'Tab' || !panel.current) return
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null && !el.closest('[inert]'))
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      window.clearTimeout(focusFirst)
      document.removeEventListener('keydown', onKey)
      openCount -= 1
      if (openCount === 0) delete document.body.dataset.locked
      returnTo?.focus({ preventScroll: true })
    }
  }, [open, panel])
}
