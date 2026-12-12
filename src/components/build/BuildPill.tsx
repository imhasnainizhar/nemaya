import { enterBuildMode } from '@/app/(build)/build/actions'

export function BuildPill() {
  return (
    <form action={enterBuildMode} className="build-pill">
      <button type="submit">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
        </svg>
        Build mode
      </button>
    </form>
  )
}
