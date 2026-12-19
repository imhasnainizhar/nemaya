import type { CollectionConfig, PayloadRequest } from 'payload'

import { adminOnly, isAdminUser } from '@/access'

const json = (body: unknown, status = 200): Response => Response.json(body, { status })

const TEST_ONLY = new Set(['test', 'all'])

/** `POST /api/newsletters/:id/send` with `{ mode: 'test' | 'all' }`, and `GET /api/newsletters/audience`. Admins only. */
const sendEndpoint = async (req: PayloadRequest): Promise<Response> => {
  if (!isAdminUser(req.user)) return json({ message: 'Admins only.' }, 403)
  const { audience, deliver, toMessage } = await import('@/lib/newsletter')
  const { getSettings } = await import('@/lib/data')

  const id = Number(req.routeParams?.id)
  const body = (await req.json?.().catch(() => null)) as { mode?: string } | null
  const mode = body?.mode ?? ''
  if (!Number.isInteger(id) || !TEST_ONLY.has(mode)) return json({ message: 'Choose a test send or a send to everyone.' }, 400)

  const { storeName } = await getSettings()
  const newsletter = await req.payload.findByID({ collection: 'newsletters', id, depth: 0, overrideAccess: true }).catch(() => null)
  if (!newsletter) return json({ message: 'Save the newsletter first.' }, 404)

  if (mode === 'test') {
    const to = req.user?.email
    if (!to) return json({ message: 'Your account has no email address.' }, 400)
    const result = await deliver(req.payload, [toMessage(newsletter, storeName, to)])
    return json({ message: result.sent ? `Test sent to ${to}.` : 'The test email could not be sent. Check the email settings.', ...result }, result.sent ? 200 : 502)
  }

  // Claim the send in one step, so two clicks (or two admins) can never email the list twice.
  const claimed = await req.payload.update({
    collection: 'newsletters',
    where: { and: [{ id: { equals: id } }, { status: { equals: 'draft' } }] },
    data: { status: 'sending' },
    overrideAccess: true,
    depth: 0,
  })
  if (!claimed.docs.length) return json({ message: 'This newsletter is already sending or was sent.' }, 409)

  try {
    const recipients = await audience(req.payload)
    if (!recipients.length) {
      await req.payload.update({ collection: 'newsletters', id, data: { status: 'draft' }, overrideAccess: true, depth: 0 })
      return json({ message: 'There is nobody to send to yet.' }, 400)
    }
    const result = await deliver(req.payload, recipients.map((to) => toMessage(newsletter, storeName, to)))
    await req.payload.update({
      collection: 'newsletters',
      id,
      data: { status: result.sent ? 'sent' : 'draft', sentAt: result.sent ? new Date().toISOString() : null, recipientCount: result.sent, failedCount: result.failed },
      overrideAccess: true,
      depth: 0,
    })
    return json({ message: result.sent ? `Sent to ${result.sent} ${result.sent === 1 ? 'person' : 'people'}${result.failed ? `, ${result.failed} failed` : ''}.` : 'Nothing could be sent. Check the email settings.', ...result }, result.sent ? 200 : 502)
  } catch (error) {
    await req.payload.update({ collection: 'newsletters', id, data: { status: 'draft' }, overrideAccess: true, depth: 0 })
    throw error
  }
}

const audienceEndpoint = async (req: PayloadRequest): Promise<Response> => {
  if (!isAdminUser(req.user)) return json({ message: 'Admins only.' }, 403)
  const { audience } = await import('@/lib/newsletter')
  return json({ count: (await audience(req.payload)).length })
}

export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  labels: { singular: 'Newsletter', plural: 'Newsletters' },
  admin: { group: 'Inbox', useAsTitle: 'subject', defaultColumns: ['subject', 'status', 'sentAt', 'recipientCount'] },
  defaultSort: '-createdAt',
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  endpoints: [
    { path: '/audience', method: 'get', handler: audienceEndpoint },
    { path: '/:id/send', method: 'post', handler: sendEndpoint },
  ],
  fields: [
    { name: 'subject', type: 'text', required: true, maxLength: 120 },
    { name: 'preheader', type: 'text', maxLength: 140, admin: { description: 'The grey preview line most inboxes show after the subject.' } },
    { name: 'body', type: 'textarea', required: true, maxLength: 8000, admin: { description: 'Plain text. A blank line starts a new paragraph.' } },
    { name: 'ctaLabel', label: 'Button text', type: 'text', maxLength: 40, admin: { description: 'Leave the button address empty for no button.' } },
    {
      name: 'ctaUrl',
      label: 'Button address',
      type: 'text',
      maxLength: 300,
      admin: { description: 'A path on the shop like /collections/earth-tones, or a full https:// address.' },
      validate: (value: unknown) => (!value || (typeof value === 'string' && (value.startsWith('/') || /^https:\/\//i.test(value))) ? true : 'Use a path like /shop or an address starting with https://'),
    },
    { name: 'send', type: 'ui', admin: { components: { Field: '@/components/admin/SendNewsletter#SendNewsletter' } } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Sending', value: 'sending' },
        { label: 'Sent', value: 'sent' },
      ],
      access: { update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'sentAt', type: 'date', access: { update: () => false }, admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'recipientCount', label: 'Sent to', type: 'number', access: { update: () => false }, admin: { position: 'sidebar', readOnly: true } },
    { name: 'failedCount', label: 'Failed', type: 'number', access: { update: () => false }, admin: { position: 'sidebar', readOnly: true } },
  ],
}
