import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { inter, interTight } from '@/lib/fonts'

import '../(frontend)/styles/base.css'
import './build.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Build mode', robots: { index: false, follow: false } }

export default function BuildLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`}>
      <body className="build-body">{children}</body>
    </html>
  )
}
