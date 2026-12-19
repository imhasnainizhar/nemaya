import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'

import type { Payload } from 'payload'

import { normalizeEmail } from '@/auth/tokens'
import type { Newsletter } from '@/payload-types'

import { siteUrl } from './site'

const secret = (): string => {
  const value = process.env.PAYLOAD_SECRET
  if (!value || value.length < 32) throw new Error('PAYLOAD_SECRET must be set to at least 32 characters')
  return value
}

/** Signs an address so an unsubscribe link only works for the person it was sent to. */
export const unsubscribeToken = (email: string): string => createHmac('sha256', secret()).update(`unsubscribe:${normalizeEmail(email)}`).digest('base64url')

export const unsubscribeTokenMatches = (email: string, token: string): boolean => {
  const expected = Buffer.from(unsubscribeToken(email))
  const given = Buffer.from(token)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

export const unsubscribeUrl = (email: string): string => {
  const url = new URL('/unsubscribe', siteUrl())
  url.searchParams.set('e', normalizeEmail(email))
  url.searchParams.set('t', unsubscribeToken(email))
  return url.toString()
}

const escapeHtml = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const paragraphs = (body: string): string[] =>
  body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

type Content = Pick<Newsletter, 'subject' | 'preheader' | 'body' | 'ctaLabel' | 'ctaUrl'>

/** A link that is safe to put in an email: a full https address, or a path on the shop. */
export const absoluteLink = (value: string | null | undefined): string | null => {
  const link = value?.trim()
  if (!link) return null
  if (link.startsWith('/')) return new URL(link, siteUrl()).toString()
  return /^https:\/\//i.test(link) ? link : null
}

/** The email as HTML and plain text, with the reader's own unsubscribe link at the bottom. */
export function renderNewsletter(content: Content, storeName: string, unsubscribe: string): { html: string; text: string } {
  const cta = absoluteLink(content.ctaUrl)
  const label = content.ctaLabel?.trim() || 'Shop now'
  const blocks = paragraphs(content.body)
  const html = `<!doctype html><html><body style="margin:0;background:#f7f6f3;font-family:Inter,Helvetica,Arial,sans-serif;color:#151412">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(content.preheader ?? '')}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td style="padding:0 0 24px;font-size:24px;font-weight:600;letter-spacing:-0.03em">${escapeHtml(storeName)}</td></tr>
<tr><td style="background:#ffffff;border-radius:20px;padding:36px 32px">
<h1 style="margin:0 0 18px;font-size:28px;line-height:1.15;letter-spacing:-0.03em;font-weight:600">${escapeHtml(content.subject)}</h1>
${blocks.map((paragraph) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#4f4b44">${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`).join('\n')}
${cta ? `<p style="margin:24px 0 0"><a href="${escapeHtml(cta)}" style="display:inline-block;background:#151412;color:#f7f6f3;text-decoration:none;font-weight:500;padding:14px 26px;border-radius:999px">${escapeHtml(label)}</a></p>` : ''}
</td></tr>
<tr><td style="padding:20px 8px 0;font-size:12px;line-height:1.5;color:#6b675f">You get this because you signed up to ${escapeHtml(storeName)} emails. <a href="${escapeHtml(unsubscribe)}" style="color:#6b675f">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`
  const text = [content.subject, '', ...blocks.flatMap((paragraph) => [paragraph, '']), ...(cta ? [`${label}: ${cta}`, ''] : []), `Unsubscribe: ${unsubscribe}`].join('\n')
  return { html, text }
}

/** Everyone who should get a newsletter: active subscribers plus customers who ticked "drop emails", once each. */
export async function audience(payload: Payload): Promise<string[]> {
  const emails = new Set<string>()
  const collect = async (collection: 'subscribers' | 'users', where: Parameters<Payload['find']>[0]['where']) => {
    let page = 1
    for (;;) {
      const result = await payload.find({ collection, where, page, limit: 500, depth: 0, pagination: true, overrideAccess: true, select: { email: true } })
      for (const doc of result.docs) if (doc.email) emails.add(normalizeEmail(doc.email))
      if (!result.hasNextPage) break
      page += 1
    }
  }
  await collect('subscribers', { subscribed: { not_equals: false } })
  await collect('users', { newsletter: { equals: true } })
  return [...emails].sort()
}

type Message = { to: string; subject: string; html: string; text: string; headers: Record<string, string> }

const BATCH = 100

const sender = (): string => {
  const address = process.env.EMAIL_FROM_ADDRESS ?? 'onboarding@resend.dev'
  return `nemaya <${address}>`
}

/**
 * Sends each message to its own recipient. With a Resend key it uses Resend's batch endpoint (100 a call, so a long list
 * is a handful of requests); without one, mail goes through Payload's mailer, which prints it to the log in development.
 */
export async function deliver(payload: Payload, messages: Message[]): Promise<{ sent: number; failed: number }> {
  const key = process.env.RESEND_API_KEY
  let sent = 0
  let failed = 0
  if (!key) {
    for (const message of messages) {
      try {
        await payload.sendEmail(message)
        sent += 1
      } catch {
        failed += 1
      }
    }
    return { sent, failed }
  }
  for (let start = 0; start < messages.length; start += BATCH) {
    const chunk = messages.slice(start, start + BATCH)
    try {
      const response = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(chunk.map((message) => ({ from: sender(), ...message }))),
      })
      if (response.ok) sent += chunk.length
      else {
        failed += chunk.length
        payload.logger.error(`newsletter batch failed: ${response.status} ${await response.text()}`)
      }
    } catch (error) {
      failed += chunk.length
      payload.logger.error(`newsletter batch failed: ${error instanceof Error ? error.message : 'unknown error'}`)
    }
  }
  return { sent, failed }
}

export const toMessage = (content: Content, storeName: string, to: string): Message => {
  const link = unsubscribeUrl(to)
  const { html, text } = renderNewsletter(content, storeName, link)
  return { to, subject: content.subject, html, text, headers: { 'List-Unsubscribe': `<${link}>` } }
}
