import type { CollectionConfig } from 'payload'

import { adminOnly, adminOrOwner, adminOrSelf, anyone, nobody, publishedOrAdmin, adminFieldOnly } from '@/access'
import { emailCodeStrategy } from '@/auth/strategy'
import { PAGE_BLOCKS } from '@/blocks/schema'
import { AVATARS } from '@/lib/avatars'
import { FEEDBACK_TOPICS } from '@/lib/forms'
import { colourOptions, sizeOptions } from '@/lib/palette'

import { Newsletters } from './newsletters'

const slugField = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar' },
  validate: (value: unknown) => (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? true : 'Use lowercase words joined by hyphens'),
} as const

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'name', 'role'] },
  auth: { disableLocalStrategy: true, strategies: [emailCodeStrategy] },
  access: { read: adminOrSelf, create: adminOnly, update: adminOrSelf, delete: adminOnly, admin: ({ req }) => req.user?.role === 'admin' },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    { name: 'name', type: 'text' },
    {
      name: 'avatar',
      type: 'select',
      options: AVATARS.map(({ key, label }) => ({ label, value: key })),
      admin: { description: 'The animated profile picture the customer chose. Empty shows their initials.' },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'customer',
      options: [
        { label: 'Customer', value: 'customer' },
        { label: 'Admin', value: 'admin' },
      ],
      access: { update: adminFieldOnly, create: adminFieldOnly },
      saveToJWT: true,
    },
    { name: 'wishlist', type: 'relationship', relationTo: 'products', hasMany: true },
    { name: 'newsletter', type: 'checkbox', defaultValue: false },
  ],
}

export const Sessions: CollectionConfig = {
  slug: 'sessions',
  admin: { hidden: true },
  access: { read: nobody, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'tokenHash', type: 'text', required: true, unique: true, index: true },
    { name: 'expiresAt', type: 'date', required: true, index: true },
  ],
}

export const LoginCodes: CollectionConfig = {
  slug: 'login-codes',
  admin: { hidden: true },
  access: { read: nobody, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: 'email', type: 'email', required: true, index: true },
    { name: 'codeHash', type: 'text', required: true },
    { name: 'expiresAt', type: 'date', required: true },
    { name: 'attempts', type: 'number', required: true, defaultValue: 0 },
    { name: 'usedAt', type: 'date' },
  ],
}

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: anyone, create: adminOnly, update: adminOnly, delete: adminOnly },
  upload: { mimeTypes: ['image/*', 'video/mp4', 'video/webm'] },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'credit', type: 'text', admin: { description: 'Who made it and where it came from, for stock photos and clips.' } },
  ],
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    { name: 'blurb', type: 'text' },
    { name: 'order', type: 'number', required: true, defaultValue: 0 },
  ],
}

export const Edits: CollectionConfig = {
  slug: 'edits',
  labels: { singular: 'Collection', plural: 'Collections' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'season', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    { name: 'season', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'background', type: 'text', required: true, defaultValue: '#2F3624' },
    { name: 'ink', type: 'text', required: true, defaultValue: '#F2F0E9' },
    { name: 'muted', type: 'text', required: true, defaultValue: '#C9D1B8' },
    { name: 'art', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 2 },
    { name: 'order', type: 'number', required: true, defaultValue: 0 },
  ],
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'price', 'compareAtPrice'] },
  access: { read: anyone, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    { name: 'category', type: 'relationship', relationTo: 'categories', required: true, index: true },
    { name: 'edits', label: 'Collections', type: 'relationship', relationTo: 'edits', hasMany: true, index: true },
    { name: 'price', label: 'Price (cents)', type: 'number', required: true, min: 0, admin: { step: 1 } },
    { name: 'compareAtPrice', label: 'Was price (cents)', type: 'number', min: 0, admin: { step: 1, description: 'Set to show the piece as on sale.' } },
    { name: 'description', type: 'textarea', required: true },
    { name: 'material', type: 'text', required: true },
    {
      name: 'colours',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'colour', type: 'select', options: colourOptions, required: true },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    { name: 'cutout', type: 'upload', relationTo: 'media', admin: { description: 'Transparent image used in motion sections.' } },
    { name: 'sizes', type: 'select', hasMany: true, options: sizeOptions, required: true },
    { name: 'soldOutSizes', type: 'select', hasMany: true, options: sizeOptions },
    {
      name: 'stock',
      type: 'array',
      admin: {
        description:
          'Leave empty to sell without counting stock. Once there are rows, a colour and size with no row counts as none left, and paid orders count stock down.',
      },
      fields: [
        { name: 'colour', type: 'select', options: colourOptions, required: true },
        { name: 'size', type: 'select', options: sizeOptions, required: true },
        { name: 'quantity', type: 'number', required: true, min: 0, defaultValue: 0, admin: { step: 1 } },
      ],
    },
    { name: 'releasedAt', type: 'date', required: true, index: true },
  ],
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: { useAsTitle: 'number', defaultColumns: ['number', 'email', 'status', 'total', 'placedAt'] },
  defaultSort: '-placedAt',
  access: { read: adminOrOwner, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'number', type: 'text', required: true, unique: true },
    { name: 'customer', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'email', type: 'email', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'placed',
      options: ['placed', 'packed', 'shipped', 'delivered'].map((value) => ({ label: value[0].toUpperCase() + value.slice(1), value })),
    },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'colour', type: 'select', options: colourOptions, required: true },
        { name: 'size', type: 'select', options: sizeOptions, required: true },
        { name: 'quantity', type: 'number', min: 1, required: true },
        { name: 'unitPrice', type: 'number', min: 0, required: true },
      ],
    },
    { name: 'subtotal', type: 'number', required: true },
    { name: 'shipping', type: 'number', required: true },
    { name: 'total', type: 'number', required: true },
    { name: 'shipTo', type: 'textarea', required: true },
    { name: 'placedAt', type: 'date', required: true },
    { name: 'currency', type: 'text', required: true, defaultValue: 'USD' },
    {
      name: 'stripeSessionId',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar', description: 'Set for orders paid through Stripe Checkout.' },
    },
    { name: 'paymentIntent', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'stockShort',
      label: 'Paid for more than was in stock',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Two shoppers bought the last pieces at once. Contact the customer or restock.' },
    },
    { name: 'shippedAt', type: 'date' },
    { name: 'deliveredAt', type: 'date' },
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'] },
  versions: { drafts: true, maxPerDoc: 50 },
  access: { read: publishedOrAdmin, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'landing',
      options: [
        { label: 'Landing page', value: 'landing' },
        { label: 'Help page', value: 'help' },
      ],
      admin: { position: 'sidebar', description: 'Help pages are listed in the footer at /help/<slug>.' },
    },
    { name: 'layout', type: 'blocks', blocks: PAGE_BLOCKS },
  ],
}

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: { group: 'Inbox', useAsTitle: 'email', defaultColumns: ['email', 'subscribed', 'source', 'createdAt'] },
  access: { read: adminOnly, create: nobody, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'subscribed', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to stop sending newsletters to this address.' } },
    { name: 'source', type: 'text', admin: { readOnly: true, description: 'Where they signed up.' } },
  ],
}

export const Feedback: CollectionConfig = {
  slug: 'feedback',
  labels: { singular: 'Message', plural: 'Messages' },
  admin: { group: 'Inbox', useAsTitle: 'subject', defaultColumns: ['subject', 'name', 'email', 'topic', 'status', 'createdAt'] },
  defaultSort: '-createdAt',
  // Visitors write through the contact form's server action, never through the API.
  access: { read: adminOnly, create: nobody, update: adminOnly, delete: adminOnly },
  fields: [
    {
      name: 'subject',
      type: 'text',
      admin: { hidden: true },
      hooks: { beforeValidate: [({ siblingData }) => `${siblingData?.name ?? 'Someone'} · ${siblingData?.topic ?? 'message'}`] },
    },
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'email', type: 'email', required: true },
    { name: 'topic', type: 'select', required: true, defaultValue: 'feedback', options: FEEDBACK_TOPICS.map(({ value, label }) => ({ label, value })) },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Handled', value: 'handled' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}

export const COLLECTIONS = [Feedback, Newsletters, Subscribers, Users, Sessions, LoginCodes, Media, Categories, Edits, Products, Orders, Pages]
