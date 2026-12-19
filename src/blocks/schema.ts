import type { Block, Field } from 'payload'

import { colourOptions } from '@/lib/palette'

const heading = (defaultValue: string): Field => ({ name: 'heading', type: 'text', required: true, defaultValue })
const eyebrow = (defaultValue: string): Field => ({ name: 'eyebrow', type: 'text', defaultValue })
const image = (name: string, required = true): Field => ({ name, type: 'upload', relationTo: 'media', required })
const product = (name = 'product'): Field => ({ name, type: 'relationship', relationTo: 'products', required: true })
const fullHeight: Field = {
  name: 'fullHeight',
  label: 'Fill the screen',
  type: 'checkbox',
  defaultValue: false,
  admin: { description: 'The hero takes the full height of the screen, phones included.' },
}

/** No default on purpose: left empty, the section takes its colours from the site's colour scheme. */
/** An optional looping clip behind a section. Text over it turns light so it stays readable. */
const video: Field = {
  name: 'video',
  type: 'upload',
  relationTo: 'media',
  filterOptions: { mimeType: { contains: 'video' } },
  custom: { accept: 'video' },
  admin: { description: 'Optional. A short, silent MP4 or WebM loop, under about 10 MB. It plays behind the section and the text turns light over it.' },
}

/** On by default; a block saved before this field existed reads null, which the renderer also treats as on. */
const backdropLoop: Field = {
  name: 'backdropLoop',
  label: 'Animated backdrop',
  type: 'checkbox',
  defaultValue: true,
  admin: { description: 'Slow folds of cloth drift behind the hero. Hidden when a video is set, and still for calm stores.' },
}

const hexColour = (name: string): Field => ({
  name,
  type: 'text',
  custom: { colour: true },
  admin: { description: 'Leave empty to follow the colour scheme.' },
  validate: (value: unknown) => (value === null || value === undefined || value === '' || (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) ? true : 'Use a colour like #2F3624'),
})

export const HeroCampaign: Block = {
  slug: 'heroCampaign',
  interfaceName: 'HeroCampaignBlock',
  labels: { singular: 'Hero · A Shoppable campaign', plural: 'Hero · A Shoppable campaign' },
  fields: [
    eyebrow('Autumn 2026 · New collection'),
    { name: 'headline', type: 'text', required: true, defaultValue: 'Earth Tones' },
    { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'Shop the collection' },
    { name: 'ctaEdit', type: 'relationship', relationTo: 'edits' },
    hexColour('background'),
    video,
    backdropLoop,
    fullHeight,
    {
      name: 'hotspots',
      type: 'array',
      maxRows: 5,
      admin: { description: 'Drag the dots on the preview to move them.' },
      fields: [product(), { name: 'x', type: 'number', min: 0, max: 100, required: true }, { name: 'y', type: 'number', min: 0, max: 100, required: true }],
    },
  ],
}

export const HeroSlides: Block = {
  slug: 'heroSlides',
  interfaceName: 'HeroSlidesBlock',
  labels: { singular: 'Hero · B Collection slideshow', plural: 'Hero · B Collection slideshow' },
  fields: [
    { name: 'slides', type: 'relationship', relationTo: 'edits', hasMany: true, required: true, minRows: 1 },
    {
      name: 'seconds',
      type: 'select',
      required: true,
      defaultValue: '6',
      options: [
        { label: '4s', value: '4' },
        { label: '6s', value: '6' },
        { label: '8s', value: '8' },
      ],
    },
    { name: 'autoplay', type: 'checkbox', defaultValue: true },
    video,
    backdropLoop,
    fullHeight,
  ],
}

export const Ticker: Block = {
  slug: 'ticker',
  interfaceName: 'TickerBlock',
  labels: { singular: 'Materials strip', plural: 'Materials strips' },
  fields: [{ name: 'items', type: 'array', minRows: 1, fields: [{ name: 'text', type: 'text', required: true }] }],
}

export const CategoryTiles: Block = {
  slug: 'categoryTiles',
  interfaceName: 'CategoryTilesBlock',
  labels: { singular: 'Shop by category', plural: 'Shop by category' },
  fields: [heading('Shop by category')],
}

export const ImageBand: Block = {
  slug: 'imageBand',
  interfaceName: 'ImageBandBlock',
  labels: { singular: 'Image band', plural: 'Image bands' },
  fields: [eyebrow('Made slow'), heading('Dyed after it is sewn'), { name: 'body', type: 'textarea' }, { name: 'edit', type: 'relationship', relationTo: 'edits' }, video],
}

export const NewIn: Block = {
  slug: 'newIn',
  interfaceName: 'NewInBlock',
  labels: { singular: 'New in', plural: 'New in' },
  fields: [
    heading('New in'),
    { name: 'limit', type: 'number', min: 2, max: 8, defaultValue: 4 },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'swiper',
      options: [
        { label: 'Swiper (swipe sideways)', value: 'swiper' },
        { label: 'Grid', value: 'grid' },
      ],
    },
    {
      name: 'clipOverflow',
      label: 'Clip swiper at the page edge',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Off: cards slide out past the page edge to the screen edge. On: they are cut off at the page edge. Swiper only.', condition: (_data, sibling) => sibling?.layout !== 'grid' },
    },
  ],
}

export const CollectionsFeature: Block = {
  slug: 'collectionsFeature',
  interfaceName: 'CollectionsFeatureBlock',
  labels: { singular: 'Collections', plural: 'Collections' },
  fields: [heading('Collections'), { name: 'edits', type: 'relationship', relationTo: 'edits', hasMany: true }],
}

export const Lookbook: Block = {
  slug: 'lookbook',
  interfaceName: 'LookbookBlock',
  labels: { singular: 'Lookbook', plural: 'Lookbooks' },
  fields: [eyebrow('Lookbook'), heading('Worn in, all week'), { name: 'products', type: 'relationship', relationTo: 'products', hasMany: true, maxRows: 6 }],
}

export const ShopTheLook: Block = {
  slug: 'shopTheLook',
  interfaceName: 'ShopTheLookBlock',
  labels: { singular: 'Shop the look', plural: 'Shop the look' },
  fields: [
    eyebrow('Shop the look'),
    heading('Layered for the cold'),
    { name: 'body', type: 'textarea' },
    {
      ...image('image', false),
      admin: { description: 'Leave empty to build the look from the products’ own cut-outs, placed at each dot.' },
    } as Field,
    {
      name: 'imageSide',
      label: 'Image side',
      type: 'select',
      required: true,
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    hexColour('background'),
    {
      name: 'spots',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      admin: { description: 'Drag the dots on the preview to move them.' },
      fields: [product(), { name: 'x', type: 'number', min: 0, max: 100, required: true, defaultValue: 50 }, { name: 'y', type: 'number', min: 0, max: 100, required: true, defaultValue: 50 }],
    },
  ],
}

export const MaterialFacts: Block = {
  slug: 'materialFacts',
  interfaceName: 'MaterialFactsBlock',
  labels: { singular: 'Materials facts', plural: 'Materials facts' },
  fields: [
    heading('What it is made of'),
    { name: 'facts', type: 'array', maxRows: 4, fields: [{ name: 'value', type: 'text', required: true }, { name: 'label', type: 'text', required: true }] },
  ],
}

export const ShopByColour: Block = {
  slug: 'shopByColour',
  interfaceName: 'ShopByColourBlock',
  labels: { singular: 'Shop by colour', plural: 'Shop by colour' },
  fields: [
    {
      name: 'colours',
      type: 'array',
      minRows: 2,
      maxRows: 6,
      fields: [
        { name: 'colour', type: 'select', options: colourOptions, required: true },
        product(),
        { name: 'blurb', type: 'textarea', required: true },
        hexColour('background'),
        hexColour('ink'),
      ],
    },
  ],
}

export const ExpandingCollections: Block = {
  slug: 'expandingCollections',
  interfaceName: 'ExpandingCollectionsBlock',
  labels: { singular: 'Expanding collections', plural: 'Expanding collections' },
  fields: [heading('Collections'), { name: 'edits', type: 'relationship', relationTo: 'edits', hasMany: true, minRows: 3, maxRows: 5 }],
}

export const CategoryIndex: Block = {
  slug: 'categoryIndex',
  interfaceName: 'CategoryIndexBlock',
  labels: { singular: 'Category index', plural: 'Category index' },
  fields: [heading('Shop by category')],
}

export const DropCountdown: Block = {
  slug: 'dropCountdown',
  interfaceName: 'DropCountdownBlock',
  labels: { singular: 'Drop countdown', plural: 'Drop countdowns' },
  fields: [
    eyebrow('Next drop'),
    { name: 'title', type: 'text', required: true },
    { name: 'goesLiveAt', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'note', type: 'text' },
    hexColour('background'),
    { name: 'products', type: 'relationship', relationTo: 'products', hasMany: true, maxRows: 3 },
  ],
}

export const BeforeAfter: Block = {
  slug: 'beforeAfter',
  interfaceName: 'BeforeAfterBlock',
  labels: { singular: 'Before and after', plural: 'Before and after' },
  fields: [
    eyebrow('Garment dyed'),
    heading('Dyed after it is sewn.'),
    { name: 'body', type: 'textarea' },
    image('before'),
    { name: 'beforeLabel', type: 'text', defaultValue: 'Undyed' },
    image('after'),
    { name: 'afterLabel', type: 'text', defaultValue: 'Moss dye' },
    { name: 'steps', type: 'array', maxRows: 3, fields: [{ name: 'text', type: 'text', required: true }] },
  ],
}

export const ReviewTicker: Block = {
  slug: 'reviewTicker',
  interfaceName: 'ReviewTickerBlock',
  labels: { singular: 'Review ticker', plural: 'Review tickers' },
  fields: [
    eyebrow('Reviews'),
    heading('Worn in, by you'),
    {
      name: 'reviews',
      type: 'array',
      minRows: 2,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'city', type: 'text' },
        product(),
        { name: 'rating', type: 'number', min: 1, max: 5, required: true, defaultValue: 5 },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
  ],
}

export const CardStack: Block = {
  slug: 'cardStack',
  interfaceName: 'CardStackBlock',
  labels: { singular: 'Card stack', plural: 'Card stacks' },
  fields: [
    eyebrow('Staff picks'),
    heading("What we're wearing this week"),
    { name: 'picks', type: 'array', minRows: 3, maxRows: 8, fields: [product(), { name: 'pickedBy', type: 'text', required: true }] },
  ],
}

export const BigType: Block = {
  slug: 'bigType',
  interfaceName: 'BigTypeBlock',
  labels: { singular: 'Big type', plural: 'Big type' },
  fields: [
    { name: 'lineOne', type: 'text', required: true, defaultValue: 'Made slow.' },
    { name: 'lineTwo', type: 'text', required: true, defaultValue: 'Worn daily.' },
    { name: 'facts', type: 'array', maxRows: 3, fields: [{ name: 'value', type: 'text', required: true }, { name: 'label', type: 'text', required: true }] },
  ],
}

export const TextSection: Block = {
  slug: 'textSection',
  interfaceName: 'TextSectionBlock',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [heading('Heading'), { name: 'body', type: 'textarea', required: true, admin: { description: 'Blank lines start new paragraphs.' } }],
}

export const ContactForm: Block = {
  slug: 'contactForm',
  interfaceName: 'ContactFormBlock',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    eyebrow('Contact'),
    heading('Tell us what you think'),
    { name: 'body', type: 'textarea', defaultValue: 'Questions, feedback or a problem with an order. A person reads every message.' },
    { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'Send message' },
    { name: 'thanks', type: 'text', required: true, defaultValue: 'Thanks. We read every message and reply within two working days.' },
  ],
}

export const NewsletterSignup: Block = {
  slug: 'newsletter',
  interfaceName: 'NewsletterBlock',
  labels: { singular: 'Newsletter signup', plural: 'Newsletter signups' },
  fields: [
    eyebrow('Newsletter'),
    heading('Get the next drop first'),
    { name: 'body', type: 'textarea', defaultValue: 'One email when a collection goes live. No spam, and you can leave any time.' },
    { name: 'ctaLabel', type: 'text', required: true, defaultValue: 'Subscribe' },
  ],
}

const hidden: Field = { name: 'hidden', type: 'checkbox', defaultValue: false, admin: { description: 'Hide this section on the live site.' } }

const withHidden = (block: Block): Block => ({ ...block, fields: [...block.fields, hidden] })

export const PAGE_BLOCKS: Block[] = [
  TextSection,
  HeroCampaign,
  HeroSlides,
  Ticker,
  CategoryTiles,
  ImageBand,
  NewIn,
  CollectionsFeature,
  Lookbook,
  ShopTheLook,
  MaterialFacts,
  ShopByColour,
  ExpandingCollections,
  CategoryIndex,
  DropCountdown,
  BeforeAfter,
  ReviewTicker,
  CardStack,
  BigType,
  ContactForm,
  NewsletterSignup,
].map(withHidden)
