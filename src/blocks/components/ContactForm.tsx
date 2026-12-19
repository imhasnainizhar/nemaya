'use client'

import { useActionState } from 'react'

import { sendFeedback, type ContactState } from '@/app/(frontend)/actions'
import { FEEDBACK_TOPICS } from '@/lib/forms'

type Props = { eyebrow: string; heading: string; body: string; ctaLabel: string; thanks: string }

export function ContactForm({ eyebrow, heading, body, ctaLabel, thanks }: Props) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendFeedback, { status: 'idle' })
  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : {}

  return (
    <section className="page-width contact" aria-labelledby="contact-heading">
      <div className="contact__intro">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 id="contact-heading" className="display">
          {heading}
        </h2>
        {body ? <p>{body}</p> : null}
      </div>
      {state.status === 'ok' ? (
        <p className="contact__thanks" role="status">
          {thanks}
        </p>
      ) : (
        <form action={action} className="contact__form" noValidate>
          {/* Real visitors never see this field. */}
          <input name="website" tabIndex={-1} autoComplete="off" className="contact__trap" aria-hidden />
          <label className="field">
            Name
            <input className="input" name="name" autoComplete="name" defaultValue={values.name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} maxLength={80} required />
            {errors.name ? (
              <span id="contact-name-error" className="field__error">
                {errors.name}
              </span>
            ) : null}
          </label>
          <label className="field">
            Email
            <input className="input" name="email" type="email" autoComplete="email" defaultValue={values.email} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} maxLength={254} required />
            {errors.email ? (
              <span id="contact-email-error" className="field__error">
                {errors.email}
              </span>
            ) : null}
          </label>
          <label className="field contact__wide">
            This is about
            <select className="input" name="topic" defaultValue={values.topic ?? 'feedback'}>
              {FEEDBACK_TOPICS.map((topic) => (
                <option key={topic.value} value={topic.value}>
                  {topic.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field contact__wide">
            Message
            <textarea className="input contact__message" name="message" rows={6} defaultValue={values.message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} maxLength={2000} required />
            {errors.message ? (
              <span id="contact-message-error" className="field__error">
                {errors.message}
              </span>
            ) : null}
          </label>
          <div className="contact__send contact__wide">
            <button type="submit" className="btn btn--dark" disabled={pending}>
              {pending ? 'Sending…' : ctaLabel}
            </button>
            <span role="alert" className="field__error">
              {state.status === 'error' && !Object.keys(errors).length ? state.message : ''}
            </span>
          </div>
        </form>
      )}
    </section>
  )
}
