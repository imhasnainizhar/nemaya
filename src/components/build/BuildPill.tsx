/** Shown only to admins, on every storefront page: edit the site, or manage orders and products. */
export function BuildPill() {
  return (
    <div className="build-pill">
      <a href="/build/start" target="_blank" rel="noopener" className="build-pill__edit">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
        </svg>
        Build mode
      </a>
      {/* The admin panel has its own root layout, so this becomes a full page load. */}
      <a href="/admin" target="_blank" rel="noopener" className="build-pill__admin">
        Store admin
      </a>
    </div>
  )
}
