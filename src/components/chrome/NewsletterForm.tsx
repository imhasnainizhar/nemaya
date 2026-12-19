'use client'

import { useActionState } from 'react'

import { subscribe, type FormState } from '@/app/(frontend)/actions'

export function NewsletterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { status: 'idle' })
  return (
    <form action={action} className="newsletter">
      <input name="source" type="hidden" value="footer" />
      <input name="website" tabIndex={-1} autoComplete="off" className="contact__trap" aria-hidden />
      <label htmlFor="newsletter-email">Get the next drop first</label>
      <div className="newsletter__row">
        <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="you@email.com" required aria-describedby="newsletter-status" />
        <button type="submit" disabled={pending}>
          {pending ? 'Adding…' : 'Subscribe'}
        </button>
      </div>
      <p id="newsletter-status" role="status" className="newsletter__status" data-state={state.status}>
        {state.status === 'idle' ? '' : state.message}
      </p>
    </form>
  )
}
