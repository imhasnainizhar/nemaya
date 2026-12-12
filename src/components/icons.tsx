import type { SVGProps } from 'react'

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export const MenuIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const SearchIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
)

export const ArrowIcon = ({ size = 22 }) => (
  <svg {...base(size)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const BackIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
)

export const ChevronIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const CloseIcon = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={1.8}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const FilterIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
)

export const HeartIcon = ({ size = 20, filled = false }) => (
  <svg {...base(size)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
)

export const CheckIcon = ({ size = 18 }) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <path d="m5 12 5 5 9-10" />
  </svg>
)

export const UserIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
)

export const BagIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M5 8h14l-1 12H6z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
)

export const PlusIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const MinusIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M5 12h14" />
  </svg>
)

export const StarIcon = ({ size = 14, filled = true }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'var(--clay)' : 'var(--line-strong)'} aria-hidden>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </svg>
)
