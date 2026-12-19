/** The animated profile pictures a customer can choose from. The drawings live in components/account/Avatar.tsx. */
export const AVATARS = [
  { key: 'fox', label: 'Fox' },
  { key: 'owl', label: 'Owl' },
  { key: 'bear', label: 'Bear' },
  { key: 'frog', label: 'Frog' },
  { key: 'cat', label: 'Cat' },
  { key: 'sun', label: 'Sun' },
  { key: 'mountain', label: 'Mountain' },
  { key: 'leaf', label: 'Leaf' },
] as const

export type AvatarKey = (typeof AVATARS)[number]['key']

export const AVATAR_KEYS = AVATARS.map((avatar) => avatar.key) as [AvatarKey, ...AvatarKey[]]

export const isAvatarKey = (value: unknown): value is AvatarKey => AVATAR_KEYS.some((key) => key === value)
