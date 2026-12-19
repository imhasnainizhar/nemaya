import { describe, expect, it } from 'vitest'

import { FeedbackInput, fieldErrors } from '@/lib/forms'

const valid = { name: 'Sam', email: 'sam@example.com', topic: 'feedback', message: 'The hoodie fits perfectly, thank you.' }

describe('contact form rules', () => {
  it('accepts a complete message and trims it', () => {
    const parsed = FeedbackInput.parse({ ...valid, name: '  Sam  ', message: '  The hoodie fits perfectly.  ' })
    expect(parsed.name).toBe('Sam')
    expect(parsed.message).toBe('The hoodie fits perfectly.')
  })

  it('reports each broken field once, next to that field', () => {
    const result = FeedbackInput.safeParse({ name: '', email: 'not-an-email', topic: 'spam', message: 'short' })
    expect(result.success).toBe(false)
    if (result.success) return
    expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(['email', 'message', 'name', 'topic'])
  })

  it('refuses a message that is too long or an unknown topic', () => {
    expect(FeedbackInput.safeParse({ ...valid, message: 'x'.repeat(2001) }).success).toBe(false)
    expect(FeedbackInput.safeParse({ ...valid, topic: 'refund-me' }).success).toBe(false)
  })
})
