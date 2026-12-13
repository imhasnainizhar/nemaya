'use client'

import { useRef, useState, type PointerEvent, type RefObject } from 'react'

import type { PreviewMessage } from '@/components/build/messages'

/** A dot placed on an image, in percent. `slot` is its index in the block's saved list, which skips no rows. */
export type SpotPosition = { x: number; y: number; slot: number }

type Drag = { index: number; pointer: number; startX: number; startY: number; moved: boolean }

const clamp = (value: number) => Math.round(Math.min(97, Math.max(3, value)) * 10) / 10

/**
 * Build mode's preview: dots on `area` can be dragged, and each drop is reported to the editor, which saves it.
 * Elsewhere (the live site, or an admin browsing in draft mode) the dots only open and close.
 */
export function useSpotDrag(spots: SpotPosition[], editable: boolean, area: RefObject<HTMLElement | null>, onDragStart: () => void) {
  const [positions, setPositions] = useState(spots)
  const drag = useRef<Drag | null>(null)
  const justDragged = useRef(false)

  // Saved positions come back from the server after a drop; take them over the local copy.
  const saved = spots.map(({ x, y, slot }) => `${slot}:${x},${y}`).join(';')
  const [synced, setSynced] = useState(saved)
  if (synced !== saved) {
    setSynced(saved)
    setPositions(spots)
  }

  const toPercent = (event: PointerEvent) => {
    const box = area.current?.getBoundingClientRect()
    if (!box) return null
    return { x: clamp(((event.clientX - box.left) / box.width) * 100), y: clamp(((event.clientY - box.top) / box.height) * 100) }
  }

  const handlers = (index: number) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!editable || document.documentElement.dataset.embedded !== 'true') return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { index, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      if (!current || current.pointer !== event.pointerId) return
      if (!current.moved && Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 4) return
      if (!current.moved) onDragStart()
      current.moved = true
      const next = toPercent(event)
      if (next) setPositions((prev) => prev.map((position, i) => (i === current.index ? { ...position, ...next } : position)))
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      const current = drag.current
      drag.current = null
      if (!current?.moved) return
      justDragged.current = true
      const next = toPercent(event)
      const blockId = area.current?.closest('[data-block]')?.getAttribute('data-block')
      const slot = positions[current.index]?.slot
      if (!next || !blockId || slot === undefined) return
      const message: PreviewMessage = { type: 'nemaya:move-spot', id: blockId, index: slot, ...next }
      window.parent.postMessage(message, window.location.origin)
    },
    onPointerCancel: () => {
      drag.current = null
    },
  })

  /** A finished drag also produces a click: true means this click ended a drag and should be ignored. */
  const swallowClick = () => {
    if (!justDragged.current) return false
    justDragged.current = false
    return true
  }

  return { positions, handlers, swallowClick }
}
