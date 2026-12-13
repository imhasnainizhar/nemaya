import Link from 'next/link'

import { enterBuildMode } from '@/app/(build)/build/actions'

/** Shown only to admins, on every storefront page: edit the site, or manage orders and products. */
export function BuildPill() {
  return (
    <div className="build-pill">
      <form action={enterBuildMode}>
        <button type="submit">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
          </svg>
          Build mode
        </button>
      </form>
      {/* The admin panel has its own root layout, so this becomes a full page load. */}
      <Link href="/admin" prefetch={false} className="build-pill__admin">
        Store admin
      </Link>
    </div>
  )
}
