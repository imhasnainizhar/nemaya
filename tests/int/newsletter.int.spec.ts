import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { absoluteLink, renderNewsletter, unsubscribeToken, unsubscribeTokenMatches, unsubscribeUrl } from '@/lib/newsletter'

const content = { subject: 'Earth Tones is live', preheader: 'Moss, clay and stone', body: 'First paragraph.\n\nSecond <b>one</b>.', ctaLabel: 'Shop it', ctaUrl: '/collections/earth-tones' }

describe('newsletter', () => {
  const original = process.env.PAYLOAD_SECRET
  beforeEach(() => {
    process.env.PAYLOAD_SECRET = 'a'.repeat(48)
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shop.example'
  })
  afterEach(() => {
    process.env.PAYLOAD_SECRET = original
    delete process.env.NEXT_PUBLIC_SITE_URL
  })

  it('makes an unsubscribe link that only works for its own address', () => {
    const token = unsubscribeToken('Sam@Example.com')
    expect(unsubscribeTokenMatches('sam@example.com', token)).toBe(true)
    expect(unsubscribeTokenMatches('other@example.com', token)).toBe(false)
    expect(unsubscribeTokenMatches('sam@example.com', 'x'.repeat(token.length))).toBe(false)
    expect(unsubscribeUrl('sam@example.com')).toContain('https://shop.example/unsubscribe?e=sam%40example.com&t=')
  })

  it('writes both HTML and plain text, with the unsubscribe link in each', () => {
    const { html, text } = renderNewsletter(content, 'nemaya', 'https://shop.example/unsubscribe?e=a')
    expect(html).toContain('href="https://shop.example/collections/earth-tones"')
    expect(html).toContain('https://shop.example/unsubscribe?e=a')
    expect(text).toContain('Shop it: https://shop.example/collections/earth-tones')
    expect(text).toContain('Unsubscribe: https://shop.example/unsubscribe?e=a')
  })

  it('escapes what the admin types instead of letting it become markup', () => {
    const { html } = renderNewsletter(content, 'nemaya', 'https://shop.example/u')
    expect(html).toContain('Second &lt;b&gt;one&lt;/b&gt;.')
    expect(html).not.toContain('<b>one</b>')
  })

  it('only links to paths on the shop or full https addresses', () => {
    expect(absoluteLink('javascript:alert(1)')).toBeNull()
    expect(absoluteLink('http://insecure.example')).toBeNull()
    expect(absoluteLink('https://ok.example/x')).toBe('https://ok.example/x')
    expect(absoluteLink('')).toBeNull()
    const { html } = renderNewsletter({ ...content, ctaUrl: 'javascript:alert(1)' }, 'nemaya', 'https://shop.example/u')
    expect(html).not.toContain('javascript:')
  })
})
