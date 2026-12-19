'use client'

import { useDocumentInfo, useFormModified } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Result = { ok: boolean; message: string }

const call = async (path: string, init?: RequestInit): Promise<{ ok: boolean; body: { message?: string; count?: number } }> => {
  const response = await fetch(`/api/newsletters${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...init })
  return { ok: response.ok, body: await response.json().catch(() => ({})) }
}

/** The send panel on a newsletter's edit page: a test to yourself, then the real send to everyone. */
export function SendNewsletter() {
  const { id, savedDocumentData } = useDocumentInfo()
  const modified = useFormModified()
  const [count, setCount] = useState<number | null>(null)
  const [busy, setBusy] = useState<'test' | 'all' | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [confirming, setConfirming] = useState(false)

  const status = typeof savedDocumentData?.status === 'string' ? savedDocumentData.status : 'draft'
  const sent = status === 'sent'

  useEffect(() => {
    void call('/audience').then(({ ok, body }) => setCount(ok && typeof body.count === 'number' ? body.count : null))
  }, [])

  if (!id) return <p style={{ margin: '0 0 24px', color: 'var(--theme-elevation-500)' }}>Save the newsletter to send it.</p>

  const send = async (mode: 'test' | 'all') => {
    setBusy(mode)
    setResult(null)
    setConfirming(false)
    const { ok, body } = await call(`/${id}/send`, { method: 'POST', body: JSON.stringify({ mode }) })
    setResult({ ok, message: body.message ?? (ok ? 'Done.' : 'Something went wrong.') })
    setBusy(null)
    // A send changes the status and counts in the sidebar, so reload the page to show them.
    if (mode === 'all' && ok) window.setTimeout(() => window.location.reload(), 1200)
  }

  return (
    <div style={{ margin: '0 0 28px', padding: 20, border: '1px solid var(--theme-elevation-150)', borderRadius: 8, display: 'grid', gap: 14 }}>
      <strong>{sent ? 'This newsletter has been sent' : 'Send this newsletter'}</strong>
      {sent ? null : (
        <>
          <span style={{ color: 'var(--theme-elevation-600)' }}>
            {count === null ? 'Counting the audience…' : `It will go to ${count} ${count === 1 ? 'person' : 'people'}: everyone subscribed, plus customers who ticked drop emails.`}
          </span>
          {modified ? <span style={{ color: 'var(--theme-warning-600, #b45309)' }}>You have unsaved changes. Save first so the email matches what you see.</span> : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn--style-secondary btn--size-medium" disabled={busy !== null || modified} onClick={() => void send('test')}>
              {busy === 'test' ? 'Sending test…' : 'Send me a test'}
            </button>
            {confirming ? (
              <>
                <button type="button" className="btn btn--style-primary btn--size-medium" disabled={busy !== null} onClick={() => void send('all')}>
                  {busy === 'all' ? 'Sending…' : `Yes, send to ${count ?? 'everyone'}`}
                </button>
                <button type="button" className="btn btn--style-secondary btn--size-medium" disabled={busy !== null} onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="btn btn--style-primary btn--size-medium" disabled={busy !== null || modified || !count} onClick={() => setConfirming(true)}>
                Send to everyone
              </button>
            )}
          </div>
        </>
      )}
      {result ? (
        <span role="status" style={{ color: result.ok ? 'var(--theme-success-600, #15803d)' : 'var(--theme-error-600, #b91c1c)' }}>
          {result.message}
        </span>
      ) : null}
    </div>
  )
}
