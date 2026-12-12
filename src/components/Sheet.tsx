'use client'

import { useRef, type ReactNode } from 'react'

import { useDialog } from './useDialog'

type Props = {
  id: string
  open: boolean
  onClose: () => void
  side: 'left' | 'right'
  labelledBy: string
  className?: string
  onEscape?: () => boolean
  aside?: ReactNode
  children: ReactNode
}

export function Sheet({ id, open, onClose, side, labelledBy, className, onEscape, aside, children }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  useDialog(open, onClose, panel, onEscape)

  return (
    <div className="sheet-root" data-open={open} data-side={side}>
      <div className="sheet-scrim" aria-hidden onClick={onClose} />
      <div ref={panel} id={id} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className="sheet-frame" inert={!open}>
        <div className={`sheet ${className ?? ''}`}>
          <span className="sheet__handle" aria-hidden />
          {children}
        </div>
        {aside}
      </div>
    </div>
  )
}
