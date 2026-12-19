import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/pageMetadata'

import { UnsubscribeForm } from './UnsubscribeForm'

export const generateMetadata = (): Promise<Metadata> => pageMetadata({ title: 'Unsubscribe', path: '/unsubscribe', noindex: true })

/** The link in every newsletter. It asks before acting, because mail scanners open links on their own. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ e?: string; t?: string }> }) {
  const { e = '', t = '' } = await searchParams
  return (
    <div className="page-width prose-section">
      <h1 className="display">Unsubscribe</h1>
      <UnsubscribeForm email={e} token={t} />
    </div>
  )
}
