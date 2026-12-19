import type { ReactNode } from 'react'

import { isAvatarKey, type AvatarKey } from '@/lib/avatars'

const eyes = (xs: number[], y: number, r = 2.4) =>
  xs.map((x) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r + 0.4} fill="#1d1a16" className="av-blink" />)

const PICTURES: Record<AvatarKey, { background: string; art: ReactNode }> = {
  fox: {
    background: '#f0d9cc',
    art: (
      <>
        <g className="av-twitch">
          <path d="M14 30L16 8l16 12z" fill="#d9692f" />
          <path d="M18 24l1-9 7 6z" fill="#f5c9a8" />
        </g>
        <path d="M50 30L48 8 32 20z" fill="#d9692f" />
        <path d="M46 24l-1-9-7 6z" fill="#f5c9a8" />
        <path d="M10 30c0-9 10-14 22-14s22 5 22 14c0 12-9 24-22 24S10 42 10 30z" fill="#e87b3c" />
        <path d="M10 33c6 2 12 8 22 8s16-6 22-8c-2 12-10 21-22 21S12 45 10 33z" fill="#fbeee2" />
        {eyes([24, 40], 32)}
        <path d="M29.5 43h5l-2.5 3z" fill="#1d1a16" />
      </>
    ),
  },
  owl: {
    background: '#dde3d2',
    art: (
      <>
        <path d="M12 14l10 6M52 14l-10 6" stroke="#6b4f35" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="32" cy="36" rx="22" ry="22" fill="#8a6a49" />
        <ellipse cx="32" cy="42" rx="12" ry="13" fill="#d9c3a0" />
        <circle cx="22" cy="30" r="9" fill="#f7f1e4" />
        <circle cx="42" cy="30" r="9" fill="#f7f1e4" />
        <g className="av-look">
          <circle cx="22" cy="30" r="4" fill="#1d1a16" className="av-blink" />
          <circle cx="42" cy="30" r="4" fill="#1d1a16" className="av-blink" />
        </g>
        <path d="M29 37h6l-3 5z" fill="#e2a23b" />
      </>
    ),
  },
  bear: {
    background: '#efe8da',
    art: (
      <>
        <circle cx="15" cy="17" r="8" fill="#8b5e3c" />
        <circle cx="49" cy="17" r="8" fill="#8b5e3c" />
        <circle cx="15" cy="17" r="4" fill="#d9b48f" />
        <circle cx="49" cy="17" r="4" fill="#d9b48f" />
        <circle cx="32" cy="34" r="22" fill="#a2704a" />
        <ellipse cx="32" cy="42" rx="10" ry="8" fill="#e7cfae" />
        {eyes([23, 41], 30)}
        <ellipse cx="32" cy="39" rx="3.6" ry="2.6" fill="#2a1f17" />
        <path d="M32 41.6v3M28.5 45c1.5 1.5 5.5 1.5 7 0" stroke="#2a1f17" strokeWidth="1.6" strokeLinecap="round" fill="none" className="av-smile" />
      </>
    ),
  },
  frog: {
    background: '#e3ebc9',
    art: (
      <>
        <circle cx="20" cy="20" r="9" fill="#5f9a47" />
        <circle cx="44" cy="20" r="9" fill="#5f9a47" />
        <circle cx="20" cy="20" r="6" fill="#f7f6ec" />
        <circle cx="44" cy="20" r="6" fill="#f7f6ec" />
        <g className="av-look">
          <circle cx="20" cy="20" r="3" fill="#1d1a16" className="av-blink" />
          <circle cx="44" cy="20" r="3" fill="#1d1a16" className="av-blink" />
        </g>
        <ellipse cx="32" cy="38" rx="23" ry="19" fill="#6fb054" />
        <path d="M16 41c4 5 10 7 16 7s12-2 16-7" stroke="#2f5a22" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <ellipse cx="32" cy="50" rx="9" ry="5" fill="#cfe8a8" className="av-puff" />
        <circle cx="26" cy="35" r="1.2" fill="#2f5a22" />
        <circle cx="38" cy="35" r="1.2" fill="#2f5a22" />
      </>
    ),
  },
  cat: {
    background: '#e6e0f0',
    art: (
      <>
        <path d="M12 32L14 9l15 11zM52 32L50 9 35 20z" fill="#7d7a86" />
        <path d="M16 25l1-9 7 5zM48 25l-1-9-7 5z" fill="#e9b7c0" />
        <ellipse cx="32" cy="36" rx="22" ry="19" fill="#9a97a6" />
        {eyes([23, 41], 33, 2.6)}
        <path d="M30 40h4l-2 2.4z" fill="#d9808f" />
        <g className="av-wiggle" stroke="#f1eff5" strokeWidth="1.4" strokeLinecap="round">
          <path d="M8 38l11 2M8 44l11-2M56 38l-11 2M56 44l-11-2" />
        </g>
      </>
    ),
  },
  sun: {
    background: '#fbe7b7',
    art: (
      <>
        <g className="av-spin" stroke="#e29a2b" strokeWidth="4" strokeLinecap="round">
          <path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6" />
        </g>
        <circle cx="32" cy="32" r="15" fill="#f4b73e" />
        {eyes([27, 37], 30, 1.8)}
        <path d="M26 36c2 4 10 4 12 0" stroke="#7a4a10" strokeWidth="2" strokeLinecap="round" fill="none" className="av-smile" />
      </>
    ),
  },
  mountain: {
    background: '#cfe0ea',
    art: (
      <>
        <circle cx="46" cy="20" r="7" fill="#f6d27a" className="av-rise" />
        <g className="av-drift">
          <ellipse cx="18" cy="16" rx="8" ry="3.4" fill="#fff" opacity="0.9" />
          <ellipse cx="24" cy="14" rx="5" ry="3" fill="#fff" opacity="0.9" />
        </g>
        <path d="M0 52L20 22l12 16 10-12 22 26z" fill="#6c8a6f" />
        <path d="M20 22l-6 8 4 2 3-4 3 4 4-2z" fill="#f3f5f0" />
        <path d="M0 64V52c14-2 26-2 64 0v12z" fill="#4a5536" />
      </>
    ),
  },
  leaf: {
    background: '#f2e4cf',
    art: (
      <g className="av-sway">
        <path d="M32 56C12 48 10 24 32 8c22 16 20 40 0 48z" fill="#6c8f4a" />
        <path d="M32 56V18M32 30l-9-7M32 38l10-8M32 46l-8-6" stroke="#2f4a22" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M32 56v6" stroke="#6b4f35" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
}

type Props = { avatar: string | null | undefined; initials: string; size?: number }

/** The customer's chosen animated picture, or their initials when none is chosen. Motion follows the store's calm setting. */
export function Avatar({ avatar, initials, size = 56 }: Props) {
  const picture = isAvatarKey(avatar) ? PICTURES[avatar] : null
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} data-picture={picture ? avatar : undefined} aria-hidden>
      {picture ? (
        <svg viewBox="0 0 64 64" width={size} height={size}>
          <rect width="64" height="64" fill={picture.background} />
          {picture.art}
        </svg>
      ) : (
        initials
      )}
    </span>
  )
}
