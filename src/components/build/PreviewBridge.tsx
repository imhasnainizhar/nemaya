'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { PreviewMessage } from './messages'

/** Runs inside build mode's preview iframe: refreshes on save, reports clicks, outlines the chosen section. */
export function PreviewBridge() {
  const router = useRouter()

  useEffect(() => {
    if (window.parent === window) return
    document.documentElement.dataset.embedded = 'true'
    const post = (message: PreviewMessage) => window.parent.postMessage(message, window.location.origin)

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      const parsed = PreviewMessage.safeParse(event.data)
      if (!parsed.success) return
      const message = parsed.data
      if (message.type === 'nemaya:refresh') router.refresh()
      if (message.type === 'nemaya:highlight') {
        document.querySelectorAll('[data-block][data-selected]').forEach((element) => element.removeAttribute('data-selected'))
        if (!message.id) return
        const target = document.querySelector(`[data-block="${CSS.escape(message.id)}"]`)
        if (!target) return
        target.setAttribute('data-selected', 'true')
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const block = event.target.closest('[data-block]')
      const id = block?.getAttribute('data-block')
      if (!id) return
      if (event.target.closest('a[href]')) event.preventDefault()
      post({ type: 'nemaya:select', id })
    }

    window.addEventListener('message', onMessage)
    document.addEventListener('click', onClick, true)
    post({ type: 'nemaya:ready' })
    return () => {
      window.removeEventListener('message', onMessage)
      document.removeEventListener('click', onClick, true)
    }
  }, [router])

  return null
}
