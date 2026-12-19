import type { GlobalConfig } from 'payload'

import { adminOnly, anyone } from '@/access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  versions: { drafts: true, max: 50 },
  access: { read: anyone, update: adminOnly },
  fields: [
    { name: 'storeName', type: 'text', required: true, defaultValue: 'nemaya' },
    { name: 'announcement', type: 'text', defaultValue: 'Earth Tones is out now · Organic cotton, European flax, recycled fill · Made slow, in small runs' },
    { name: 'freeShippingFrom', label: 'Free shipping from (cents)', type: 'number', required: true, min: 0, defaultValue: 10000 },
    { name: 'shippingFee', label: 'Shipping fee (cents)', type: 'number', required: true, min: 0, defaultValue: 800 },
    {
      name: 'shipsTo',
      label: 'Ships to',
      type: 'text',
      required: true,
      defaultValue: 'US, CA, GB, AU',
      admin: { description: 'Two-letter country codes, separated by commas. Checkout only accepts addresses in these countries.' },
      validate: (value: unknown) =>
        typeof value === 'string' && value.split(',').every((code) => /^[A-Z]{2}$/.test(code.trim())) ? true : 'Use two-letter country codes like US, GB',
    },
    {
      name: 'currency',
      type: 'select',
      required: true,
      defaultValue: 'USD',
      options: ['USD', 'EUR', 'GBP'].map((value) => ({ label: value, value })),
    },
    {
      name: 'style',
      type: 'select',
      required: true,
      defaultValue: 'modern',
      options: [
        { label: 'Modern', value: 'modern' },
        { label: 'Minimal', value: 'minimal' },
      ],
      admin: { description: 'Minimal squares off every corner and puts the menu against the screen edge.' },
    },
    {
      name: 'minimalGaps',
      label: 'Gaps between cards in minimal',
      type: 'checkbox',
      defaultValue: false,
      admin: { condition: (data) => data?.style === 'minimal' },
    },
    {
      name: 'theme',
      label: 'Colour scheme',
      type: 'select',
      required: true,
      defaultValue: 'organic',
      options: [
        { label: 'Organic (warm paper and moss)', value: 'organic' },
        { label: 'Black (dark)', value: 'black' },
        { label: 'White (clean and bright)', value: 'white' },
        { label: 'Forest green', value: 'forest' },
        { label: 'Mars (red dust)', value: 'mars' },
      ],
    },
    {
      name: 'navLayout',
      label: 'Navigation on desktop',
      type: 'select',
      required: true,
      defaultValue: 'classic',
      options: [
        { label: 'Classic bar across the top', value: 'classic' },
        { label: 'Floating bar', value: 'floating' },
        { label: 'Dock at the bottom', value: 'dock' },
      ],
      admin: { description: 'Phones and tablets always use the classic bar.' },
    },
    { name: 'transparentNav', label: 'See-through nav on home', type: 'checkbox', defaultValue: true },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Shown in place of the store name in the header. A wide image with a transparent background works best.' },
    },
    {
      name: 'favicon',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'The small icon in browser tabs. A square PNG, at least 64 by 64.' },
    },
    { name: 'metaTitle', label: 'Search and share title', type: 'text', maxLength: 70, admin: { description: 'Leave blank to use the store name and tagline.' } },
    { name: 'metaDescription', label: 'Search and share description', type: 'textarea', maxLength: 200, admin: { description: 'Leave blank to use the default description.' } },
    {
      name: 'ogImage',
      label: 'Share image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Shown when a link is shared. 1200 by 630 works best. Leave blank for the generated one.' },
    },
    {
      name: 'motion',
      type: 'select',
      required: true,
      defaultValue: 'full',
      options: [
        { label: 'Full', value: 'full' },
        { label: 'Calm', value: 'calm' },
      ],
    },
  ],
}
