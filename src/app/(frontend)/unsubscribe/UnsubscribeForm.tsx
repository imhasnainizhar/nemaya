'use client'

import { useActionState } from 'react'

import { unsubscribe, type UnsubscribeState } from './actions'

export function UnsubscribeForm({ email, token }: { email: string; token: string }) {
  const [state, action, pending] = useActionState<UnsubscribeState, FormData>(unsubscribe, { status: 'idle' })
  if (state.status === 'done') return <p role="status">You are unsubscribed. We will not email you newsletters any more.</p>
  if (!email || !token) return <p>This link is incomplete. Open it again from the email.</p>
  return (
    <form action={action}>
      <p>
        Stop newsletters to <strong>{email}</strong>?
      </p>
      <input type="hidden" name="e" value={email} />
      <input type="hidden" name="t" value={token} />
      <button type="submit" className="btn btn--dark" disabled={pending}>
        {pending ? 'Unsubscribing…' : 'Unsubscribe'}
      </button>
      {state.status === 'error' ? (
        <p role="alert" className="field__error">
          That link did not work. Open it again from the email.
        </p>
      ) : null}
    </form>
  )
}
