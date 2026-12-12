'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition, type ClipboardEvent, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'

import { checkCode, sendCode } from '@/app/(frontend)/sign-in/actions'
import { ArrowIcon, CheckIcon } from '@/components/icons'

type Step = 'email' | 'code' | 'done'

const blank = (): string[] => Array.from({ length: 6 }, () => '')

export function SignInFlow({ next, art }: { next: string; art: string[] }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [digits, setDigits] = useState<string[]>(blank)
  const [codeMessage, setCodeMessage] = useState('')
  const [locked, setLocked] = useState(false)
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [pending, startTransition] = useTransition()
  const boxes = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (step !== 'code') return
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [step])

  useEffect(() => {
    if (step === 'code') boxes.current[0]?.focus()
  }, [step])

  const waitSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000))

  const submitEmail = (event: FormEvent) => {
    event.preventDefault()
    setEmailError('')
    startTransition(async () => {
      const result = await sendCode(email)
      if (!result.ok) {
        setEmailError(result.message)
        if (result.resendAt) {
          setResendAt(result.resendAt)
          setStep('code')
        }
        return
      }
      setEmail(result.email)
      setResendAt(result.resendAt)
      setNow(Date.now())
      setDigits(blank())
      setCodeMessage('')
      setLocked(false)
      setStep('code')
    })
  }

  const verify = (code: string) => {
    startTransition(async () => {
      const result = await checkCode(email, code, next)
      if (result.ok) {
        setStep('done')
        window.setTimeout(() => {
          router.replace(result.next)
          router.refresh()
        }, 900)
        return
      }
      setCodeMessage(result.message)
      setLocked(Boolean(result.locked))
      setDigits(blank())
      boxes.current[0]?.focus()
    })
  }

  const setDigit = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '')
    if (!clean) {
      setDigits((prev) => prev.map((digit, i) => (i === index ? '' : digit)))
      return
    }
    const nextDigits = [...digits]
    for (let offset = 0; offset < clean.length && index + offset < 6; offset += 1) nextDigits[index + offset] = clean[offset] ?? ''
    setDigits(nextDigits)
    setCodeMessage('')
    const focusAt = Math.min(5, index + clean.length)
    boxes.current[focusAt]?.focus()
    if (nextDigits.every(Boolean)) verify(nextDigits.join(''))
  }

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) boxes.current[index - 1]?.focus()
    if (event.key === 'ArrowLeft' && index > 0) boxes.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < 5) boxes.current[index + 1]?.focus()
  }

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    setDigit(0, pasted)
  }

  const resend = () => {
    startTransition(async () => {
      const result = await sendCode(email)
      if (result.ok) {
        setResendAt(result.resendAt)
        setNow(Date.now())
        setDigits(blank())
        setLocked(false)
        setCodeMessage('We sent a new code.')
        boxes.current[0]?.focus()
      } else {
        setCodeMessage(result.message)
        if (result.resendAt) setResendAt(result.resendAt)
      }
    })
  }

  return (
    <div className="auth" data-step={step}>
      <div className="auth-art" aria-hidden>
        {art.map((src, index) => (
          /* eslint-disable-next-line @next/next/no-img-element -- SVG product art */
          <img key={src} src={src} alt="" style={{ '--i': index } as CSSProperties} />
        ))}
      </div>

      <div className="auth__stage">
        <section className="auth__step" data-active={step === 'email'} inert={step !== 'email'} aria-labelledby="step-email">
          <p className="auth__hello">Hey there</p>
          <h1 id="step-email" className="display auth__heading">
            What&rsquo;s your email?
          </h1>
          <form onSubmit={submitEmail} noValidate className="auth__line">
            <label className="visually-hidden" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(emailError)}
              aria-describedby="email-error"
              autoFocus
              required
            />
            <button type="submit" className="round-btn auth__send" disabled={pending || !email} aria-label={pending ? 'Sending code' : 'Send code'}>
              {pending ? <span className="auth__spinner" /> : <ArrowIcon size={20} />}
            </button>
          </form>
          <p id="email-error" className="form-error" role="alert">
            {emailError}
          </p>
          <p className="auth__fine">We&rsquo;ll send a 6-digit code. No password, and new here works too.</p>
        </section>

        <section className="auth__step" data-active={step === 'code'} inert={step !== 'code'} aria-labelledby="step-code">
          <p className="auth__hello">Nearly there</p>
          <h2 id="step-code" className="display auth__heading">
            Check your inbox
          </h2>
          <p className="auth__lede">
            Code sent to <strong>{email}</strong>
          </p>
          <fieldset className="code-boxes" disabled={pending || locked} aria-describedby="code-message">
            <legend className="visually-hidden">6-digit code</legend>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  boxes.current[index] = element
                }}
                className="code-box"
                style={{ '--i': index } as CSSProperties}
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={index === 0 ? 6 : 1}
                aria-label={`Digit ${index + 1}`}
                value={digit}
                data-filled={Boolean(digit)}
                onChange={(event) => setDigit(index, event.target.value)}
                onKeyDown={(event) => onKeyDown(index, event)}
                onPaste={onPaste}
              />
            ))}
          </fieldset>
          <p id="code-message" className="form-error" role="status" data-tone={codeMessage.startsWith('We sent') ? 'ok' : 'error'}>
            {pending ? 'Checking…' : codeMessage}
          </p>
          <div className="auth__row">
            <button type="button" className="link-button" onClick={resend} disabled={waitSeconds > 0 || pending}>
              {waitSeconds > 0 ? `Resend in ${waitSeconds}s` : 'Resend code'}
            </button>
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setStep('email')
                setEmailError('')
              }}
            >
              Different email
            </button>
          </div>
        </section>

        <section className="auth__step auth__done" data-active={step === 'done'} inert={step !== 'done'} aria-live="polite">
          <span className="auth__check">
            <CheckIcon size={28} />
          </span>
          <h2 className="display auth__heading">You&rsquo;re in</h2>
          <p className="auth__lede">Taking you there now.</p>
        </section>
      </div>
    </div>
  )
}
