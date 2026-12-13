import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { signOut } from '../sign-in/actions'

export const metadata: Metadata = { title: 'Sign out', robots: { index: false, follow: false } }

export default function SignOutPage() {
  async function action() {
    'use server'
    await signOut()
    redirect('/')
  }
  return (
    <div className="page-width narrow-page rise">
      <h1 className="display">Sign out?</h1>
      <p>You can sign back in any time with a code sent to your email.</p>
      <form action={action}>
        <button type="submit" className="btn btn--dark">
          Sign out
        </button>
      </form>
    </div>
  )
}
