import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SignInFlow } from '@/components/account/SignInFlow'
import { cutoutOf } from '@/blocks/context'
import { getCatalog, getViewer } from '@/lib/data'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ title: 'Sign in', path: '/sign-in', noindex: true })

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/account'
  if (await getViewer()) redirect(target)
  const catalog = await getCatalog()
  const art = [...new Set(catalog.products.map(cutoutOf).filter(Boolean))].slice(0, 6)
  return <SignInFlow next={target} art={art} />
}
