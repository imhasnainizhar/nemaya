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
    { name: 'transparentNav', label: 'See-through nav on home', type: 'checkbox', defaultValue: true },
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
