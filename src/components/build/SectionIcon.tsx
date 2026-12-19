import type { CSSProperties, ReactNode } from 'react'

/** Delay and pivot for one animated part. The animations themselves live in build.css and only run while the row is hovered or focused. */
const part = (cls: string, delay = 0, origin?: string, extra = ''): { className: string; style: CSSProperties } => ({
  className: `si-${cls}${extra ? ` si-${extra}` : ''}`,
  style: { '--d': `${delay}ms`, ...(origin ? { transformOrigin: origin } : {}) } as CSSProperties,
})

const ICONS: Record<string, ReactNode> = {
  heroCampaign: (
    <>
      <rect x="3" y="6" width="26" height="20" rx="3" />
      <path d="M3 21l8-6 6 5 4-3 8 6" />
      <circle cx="21" cy="12" r="5" {...part('pulse', 0, undefined, 'ring')} />
      <circle cx="21" cy="12" r="1.8" className="si-fill" />
    </>
  ),
  heroSlides: (
    <>
      <g {...part('slide')}>
        <rect x="6" y="7" width="20" height="16" rx="2.5" />
        <path d="M6 18l6-4 5 3 4-3 5 4" />
      </g>
      <circle cx="12" cy="27" r="1.2" className="si-fill" />
      <circle cx="16" cy="27" r="1.2" {...part('pop', 150, undefined, 'fill')} />
      <circle cx="20" cy="27" r="1.2" {...part('pop', 300, undefined, 'fill')} />
    </>
  ),
  ticker: (
    <>
      <path d="M3 10h26M3 22h26" />
      <g {...part('marquee')}>
        <rect x="4" y="13" width="8" height="6" rx="3" />
        <rect x="15" y="13" width="6" height="6" rx="3" />
        <rect x="24" y="13" width="8" height="6" rx="3" />
        <rect x="35" y="13" width="6" height="6" rx="3" />
      </g>
    </>
  ),
  categoryTiles: (
    <>
      <rect x="4" y="4" width="11" height="11" rx="2.5" {...part('pop', 0)} />
      <rect x="17" y="4" width="11" height="11" rx="2.5" {...part('pop', 120)} />
      <rect x="4" y="17" width="11" height="11" rx="2.5" {...part('pop', 240)} />
      <rect x="17" y="17" width="11" height="11" rx="2.5" {...part('pop', 360)} />
    </>
  ),
  imageBand: (
    <>
      <rect x="3" y="9" width="26" height="14" rx="3" />
      <path d="M3 19l7-4 6 4 5-3 8 4" />
      <rect x="-6" y="9" width="6" height="14" {...part('sweep', 0, undefined, 'glint')} />
    </>
  ),
  newIn: (
    <>
      <g {...part('slide')}>
        <rect x="3" y="9" width="11" height="15" rx="2.5" />
        <rect x="17" y="9" width="11" height="15" rx="2.5" />
        <rect x="31" y="9" width="11" height="15" rx="2.5" />
      </g>
      <path d="M26 3l1 2.4 2.4 1-2.4 1L26 9.8l-1-2.4-2.4-1 2.4-1z" {...part('spin', 0, undefined, 'fill')} />
    </>
  ),
  collectionsFeature: (
    <>
      <g transform="rotate(-7 16 27)">
        <rect x="8" y="7" width="16" height="20" rx="3" {...part('fanl', 0, '50% 100%')} />
      </g>
      <g transform="rotate(7 16 27)">
        <rect x="8" y="7" width="16" height="20" rx="3" {...part('fanr', 0, '50% 100%')} />
      </g>
      <rect x="8" y="7" width="16" height="20" rx="3" className="si-solid" />
    </>
  ),
  lookbook: (
    <>
      <rect x="4" y="5" width="11" height="19" rx="2.5" {...part('rise', 0)} />
      <rect x="17" y="9" width="11" height="19" rx="2.5" {...part('rise', 180)} />
      <path d="M7 28h5M20 5h5" />
    </>
  ),
  shopTheLook: (
    <>
      <rect x="3" y="5" width="18" height="22" rx="3" />
      <circle cx="12" cy="14" r="4.5" {...part('pulse', 0, undefined, 'ring')} />
      <circle cx="12" cy="14" r="1.8" className="si-fill" />
      <g {...part('popin', 0, '0 50%')}>
        <rect x="19" y="11" width="10" height="8" rx="2" className="si-solid" />
        <path d="M21.5 15h5" />
      </g>
    </>
  ),
  materialFacts: (
    <>
      <path d="M4 28h24" />
      <rect x="6" y="14" width="5" height="14" rx="1.5" {...part('growy', 0, '50% 100%')} />
      <rect x="13.5" y="6" width="5" height="22" rx="1.5" {...part('growy', 140, '50% 100%')} />
      <rect x="21" y="18" width="5" height="10" rx="1.5" {...part('growy', 280, '50% 100%')} />
    </>
  ),
  textSection: (
    <>
      <path d="M5 8h14" strokeWidth="2.6" {...part('growx', 0, '0 50%')} />
      <path d="M5 15h22" {...part('growx', 140, '0 50%')} />
      <path d="M5 20h22" {...part('growx', 260, '0 50%')} />
      <path d="M5 25h13" {...part('growx', 380, '0 50%')} />
    </>
  ),
  shopByColour: (
    <>
      <circle cx="16" cy="16" r="11" />
      <circle cx="16" cy="16" r="6.5" className="si-solid si-colour" />
    </>
  ),
  expandingCollections: (
    <>
      <rect x="3" y="6" width="6" height="20" rx="2" {...part('squeeze', 0, '0 50%')} />
      <rect x="11" y="6" width="10" height="20" rx="2" {...part('widen', 0, '50% 50%', 'solid')} />
      <rect x="23" y="6" width="6" height="20" rx="2" {...part('squeeze', 0, '100% 50%')} />
    </>
  ),
  categoryIndex: (
    <>
      <path d="M4 9h16M4 16h20M4 23h12" />
      <rect x="19" y="5" width="9" height="11" rx="2" {...part('drift', 0, undefined, 'solid')} />
    </>
  ),
  dropCountdown: (
    <>
      <circle cx="16" cy="17" r="11" />
      <path d="M13 3.5h6" />
      <path d="M16 17V10" {...part('spin', 0, '16px 17px')} />
      <path d="M16 17h5" {...part('spin', 0, '16px 17px', 'slow')} />
      <circle cx="16" cy="17" r="1.3" className="si-fill" />
    </>
  ),
  beforeAfter: (
    <>
      <rect x="3" y="6" width="26" height="20" rx="3" />
      <path d="M3 20l7-5 5 4" />
      <rect x="16" y="6.8" width="12.2" height="18.4" className="si-solid" />
      <g {...part('compare')}>
        <path d="M16 4v24" />
        <circle cx="16" cy="16" r="3" className="si-solid" />
      </g>
    </>
  ),
  reviewTicker: (
    <>
      <g {...part('marquee')}>
        <rect x="3" y="7" width="10" height="7" rx="2" />
        <rect x="15" y="7" width="10" height="7" rx="2" />
        <rect x="27" y="7" width="10" height="7" rx="2" />
      </g>
      <g {...part('marqueer')}>
        <rect x="-5" y="18" width="10" height="7" rx="2" />
        <rect x="7" y="18" width="10" height="7" rx="2" />
        <rect x="19" y="18" width="10" height="7" rx="2" />
      </g>
    </>
  ),
  cardStack: (
    <>
      <rect x="8" y="9" width="16" height="19" rx="3" transform="rotate(-6 16 18)" />
      <rect x="8" y="9" width="16" height="19" rx="3" transform="rotate(5 16 18)" />
      <g {...part('swing', 0, '50% 100%')}>
        <rect x="8" y="6" width="16" height="19" rx="3" className="si-solid" />
        <path d="M12 12h8M12 16h5" />
      </g>
    </>
  ),
  bigType: (
    <>
      <path d="M4 25l7.5-18L19 25M6.8 19h9.4" strokeWidth="2.4" className="si-colour-stroke" />
      <path d="M21 25V14M21 17.5c0-2.4 1.8-3.8 4-3.8s4 1.4 4 3.8V25" strokeWidth="2.4" {...part('wave')} />
    </>
  ),
  contactForm: (
    <>
      <rect x="3" y="8" width="26" height="17" rx="3" />
      <path d="M3.8 10l12.2 9 12.2-9" {...part('flap', 0, '50% 0')} />
      <path d="M8 22h5" />
    </>
  ),
  newsletter: (
    <g {...part('fly')}>
      <path d="M4 15L28 5l-6 22-6-8z" />
      <path d="M16 19l12-14" />
    </g>
  ),
}

const FALLBACK = <rect x="5" y="5" width="22" height="22" rx="4" />

/** A small line icon for a section type. It sits still until the row it is in is hovered or focused, then plays a loop of what the section does. */
export function SectionIcon({ slug }: { slug: string }) {
  return (
    <svg className="si" viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {ICONS[slug] ?? FALLBACK}
    </svg>
  )
}
