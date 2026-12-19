import type { Field } from 'payload'

import { PAGE_BLOCKS } from './schema'

/** A plain description of a block field, safe to send to the browser for build mode's inspector. */
export type FieldSpec =
  | { kind: 'text' | 'textarea' | 'colour' | 'date'; name: string; label: string; required: boolean; description?: string }
  | { kind: 'number'; name: string; label: string; required: boolean; min?: number; max?: number }
  | { kind: 'checkbox'; name: string; label: string; description?: string }
  | { kind: 'select'; name: string; label: string; required: boolean; options: { label: string; value: string }[] }
  | { kind: 'relationship'; name: string; label: string; required: boolean; relationTo: 'products' | 'edits'; hasMany: boolean; minRows?: number; maxRows?: number }
  | { kind: 'upload'; name: string; label: string; required: boolean; accept: 'image' | 'video'; description?: string }
  | { kind: 'array'; name: string; label: string; singular: string; fields: FieldSpec[]; minRows?: number; maxRows?: number }

export type BlockGroup = 'hero' | 'content' | 'motion'

export type BlockSpec = { slug: string; label: string; group: BlockGroup; description: string; motion?: string; fields: FieldSpec[] }

const LABELS: Record<string, string> = {
  ctaLabel: 'Button text',
  ctaEdit: 'Button links to',
  eyebrow: 'Small line above',
  goesLiveAt: 'Goes live at',
  pickedBy: 'Picked by',
  lineOne: 'First line',
  lineTwo: 'Second line',
  beforeLabel: 'Before label',
  afterLabel: 'After label',
  seconds: 'Change slide every',
  edits: 'Collections',
  edit: 'Collection',
  slides: 'Slides',
  x: 'Across (%)',
  y: 'Down (%)',
  limit: 'How many',
  layout: 'Show as',
  clipOverflow: 'Clip swiper at the page edge',
  thanks: 'Message after sending',
  ink: 'Text colour',
}

const ABOUT: Record<string, { group: BlockGroup; description: string; motion?: string }> = {
  heroCampaign: { group: 'hero', description: 'One big image with product hotspots', motion: 'Headline rises in; hotspots pulse and open a product card. Drag dots here to move them.' },
  heroSlides: { group: 'hero', description: 'Cycles through your collections', motion: 'Background and art cross-fade; titles slide up from a mask.' },
  ticker: { group: 'content', description: 'A slow scrolling line of words' },
  categoryTiles: { group: 'content', description: 'Every category with a thumbnail' },
  imageBand: { group: 'content', description: 'A full-width colour band for one collection' },
  newIn: { group: 'content', description: 'The newest pieces as a swiper or a grid' },
  collectionsFeature: { group: 'content', description: 'Collection cards that stack as you scroll' },
  lookbook: { group: 'content', description: 'Tall product images with captions' },
  shopTheLook: { group: 'content', description: 'One image with dots that open product cards', motion: 'Dots pulse; cards pop open beside them. Drag dots here to move them.' },
  materialFacts: { group: 'content', description: 'Big numbers about what it is made of' },
  textSection: { group: 'content', description: 'A heading and paragraphs' },
  shopByColour: { group: 'motion', description: 'The section repaints itself per colour', motion: 'Background, name and product change together every 5 seconds.' },
  expandingCollections: { group: 'motion', description: 'Panels that open on hover', motion: 'The hovered panel widens and its art slides in.' },
  categoryIndex: { group: 'motion', description: 'Huge category names with a floating image', motion: 'A product image follows the pointer and tilts as it moves.' },
  dropCountdown: { group: 'motion', description: 'Counts down to your next drop', motion: 'Digits roll like a flip clock; art floats around a turning ring.' },
  beforeAfter: { group: 'motion', description: 'Drag to compare two images', motion: 'The handle nudges until someone drags it.' },
  reviewTicker: { group: 'motion', description: 'Two rows of reviews drifting past', motion: 'Rows scroll in opposite directions and pause on hover.' },
  cardStack: { group: 'motion', description: 'Staff picks you flick through', motion: 'Cards fan out and the top one swings away.' },
  newsletter: { group: 'content', description: 'An email signup that feeds your newsletter list' },
  contactForm: { group: 'content', description: 'A form that sends messages to your inbox' },
  bigType: { group: 'motion', description: 'Huge words filled with moving colour', motion: 'Colour pans through the letters; spacing opens on hover.' },
}

const prettify = (name: string): string => {
  const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const labelOf = (field: { name: string; label?: unknown }): string =>
  typeof field.label === 'string' ? field.label : (LABELS[field.name] ?? prettify(field.name))

const descriptionOf = (field: Field): string | undefined => {
  const admin = 'admin' in field ? field.admin : undefined
  const description = admin && 'description' in admin ? admin.description : undefined
  return typeof description === 'string' ? description : undefined
}

const toSpec = (field: Field): FieldSpec[] => {
  if (!('name' in field) || field.name === 'hidden') return []
  const base = { name: field.name, label: labelOf(field) }
  const required = 'required' in field && field.required === true
  switch (field.type) {
    case 'text':
      return [{ ...base, kind: field.custom?.colour === true ? 'colour' : 'text', required, description: descriptionOf(field) }]
    case 'textarea':
      return [{ ...base, kind: 'textarea', required, description: descriptionOf(field) }]
    case 'date':
      return [{ ...base, kind: 'date', required }]
    case 'number':
      return [{ ...base, kind: 'number', required, min: field.min, max: field.max }]
    case 'checkbox':
      return [{ ...base, kind: 'checkbox', description: descriptionOf(field) }]
    case 'select':
      return [
        {
          ...base,
          kind: 'select',
          required,
          options: field.options.map((option) => (typeof option === 'string' ? { label: option, value: option } : { label: String(option.label), value: option.value })),
        },
      ]
    case 'relationship': {
      const target = field.relationTo
      if (target !== 'products' && target !== 'edits') return []
      return [
        {
          ...base,
          kind: 'relationship',
          required,
          relationTo: target,
          hasMany: field.hasMany === true,
          minRows: 'minRows' in field ? field.minRows : undefined,
          maxRows: 'maxRows' in field ? field.maxRows : undefined,
        },
      ]
    }
    case 'upload':
      return [{ ...base, kind: 'upload', required, accept: field.custom?.accept === 'video' ? 'video' : 'image', description: descriptionOf(field) }]
    case 'array':
      return [
        {
          ...base,
          kind: 'array',
          singular: prettify(field.name.replace(/s$/, '')),
          fields: field.fields.flatMap(toSpec),
          minRows: field.minRows,
          maxRows: field.maxRows,
        },
      ]
    default:
      return []
  }
}

export const BLOCK_SPECS: BlockSpec[] = PAGE_BLOCKS.map((block) => {
  const about = ABOUT[block.slug] ?? { group: 'content' as const, description: '' }
  const singular = block.labels?.singular
  return {
    slug: block.slug,
    label: typeof singular === 'string' ? singular : prettify(block.slug),
    group: about.group,
    description: about.description,
    motion: about.motion,
    fields: block.fields.flatMap(toSpec),
  }
})
