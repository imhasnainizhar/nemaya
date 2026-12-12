import Link from 'next/link'

export default function EmailCodeLogin() {
  return (
    <div style={{ display: 'grid', gap: 12, textAlign: 'center' }}>
      <p style={{ margin: 0 }}>Admins sign in with an email code, the same way customers do.</p>
      <Link href="/sign-in?next=/admin" className="btn btn--style-primary btn--size-large">
        Sign in with email code
      </Link>
    </div>
  )
}
