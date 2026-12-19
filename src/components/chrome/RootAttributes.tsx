'use client'

import { useEffect } from 'react'

type Props = { motion: string; style: string; gaps: string; theme: string; nav: string }

/**
 * The server sets these on <html> for the first paint. A soft refresh (build mode saving a draft)
 * does not touch <html>, so this keeps the attributes in step with the latest settings.
 */
export function RootAttributes({ motion, style, gaps, theme, nav }: Props) {
  useEffect(() => {
    const root = document.documentElement.dataset
    root.motion = motion
    root.style = style
    root.gaps = gaps
    root.theme = theme
    root.nav = nav
  }, [motion, style, gaps, theme, nav])
  return null
}
