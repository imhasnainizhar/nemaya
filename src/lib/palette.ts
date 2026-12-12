export const COLOURS = {
  bark: { label: 'Bark', hex: '#3A322A' },
  sand: { label: 'Sand', hex: '#D9CBB4' },
  linen: { label: 'Linen', hex: '#EFE8DC' },
  moss: { label: 'Moss', hex: '#5E6B45' },
  clay: { label: 'Clay', hex: '#B5643C' },
  stone: { label: 'Stone', hex: '#8A8072' },
  sage: { label: 'Sage', hex: '#A9B49A' },
  ochre: { label: 'Ochre', hex: '#C99A4B' },
} as const

export type ColourKey = keyof typeof COLOURS

export const COLOUR_KEYS = Object.keys(COLOURS) as ColourKey[]

export const isColourKey = (value: string): value is ColourKey => value in COLOURS

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One size'] as const

export type Size = (typeof SIZES)[number]

export const colourOptions = COLOUR_KEYS.map((key) => ({ label: COLOURS[key].label, value: key }))

export const sizeOptions = SIZES.map((size) => ({ label: size, value: size }))
