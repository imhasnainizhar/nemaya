'use client'

import { useActionState } from 'react'

import { subscribe, type FormState } from '@/app/(frontend)/actions'

type Props = { eyebrow: string; heading: string; body: string; ctaLabel: string }

export function NewsletterSignup({ eyebrow, heading, body, ctaLabel }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribe, { status: 'idle' })
  return (
    <section className="signup" aria-labelledby="signup-heading">
      <div className="page-width signup__inner">
        <div className="signup__copy">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2 id="signup-heading" className="display">
            {heading}
          </h2>
          {body ? <p>{body}</p> : null}
        </div>
        {state.status === 'ok' ? (
          <p className="signup__thanks" role="status">
            {state.message}
          </p>
        ) : (
          <form action={action} className="signup__form">
            <input name="source" type="hidden" value="section" />
            <input name="website" tabIndex={-1} autoComplete="off" className="contact__trap" aria-hidden />
            <label className="visually-hidden" htmlFor="signup-email">
              Email
            </label>
            <input id="signup-email" className="input" name="email" type="email" autoComplete="email" placeholder="you@email.com" required aria-invalid={state.status === 'error'} aria-describedby="signup-status" />
            <button type="submit" className="btn btn--dark" disabled={pending}>
              {pending ? 'Adding…' : ctaLabel}
            </button>
            <p id="signup-status" role="status" className="field__error signup__status">
              {state.status === 'error' ? state.message : ''}
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
