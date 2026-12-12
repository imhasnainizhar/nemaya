'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

const WITHOUT_FOOTER = ['/account', '/build', '/checkout']

export function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  return WITHOUT_FOOTER.some((prefix) => pathname.startsWith(prefix)) ? null : children
}
