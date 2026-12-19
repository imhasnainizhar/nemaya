import { z } from 'zod'

export const FEEDBACK_TOPICS = [
  { value: 'feedback', label: 'Feedback' },
  { value: 'order', label: 'An order' },
  { value: 'product', label: 'A product' },
  { value: 'other', label: 'Something else' },
] as const

const TOPIC_VALUES = FEEDBACK_TOPICS.map((topic) => topic.value) as [(typeof FEEDBACK_TOPICS)[number]['value'], ...(typeof FEEDBACK_TOPICS)[number]['value'][]]

/** What the contact form accepts. The same rules run in the server action and the admin collection's own validation. */
export const FeedbackInput = z.object({
  name: z.string().trim().min(1, 'Tell us your name').max(80, 'Keep your name under 80 characters'),
  email: z.string().trim().email('Enter an email like you@email.com').max(254, 'That email is too long'),
  topic: z.enum(TOPIC_VALUES, 'Pick what this is about'),
  message: z.string().trim().min(10, 'Say a little more, at least 10 characters').max(2000, 'Keep it under 2,000 characters'),
})

export type FeedbackFields = keyof z.infer<typeof FeedbackInput>

export type FieldErrors = Partial<Record<FeedbackFields, string>>

/** The first message for each field, so a form can show it next to the input. */
export const fieldErrors = (error: z.ZodError): FieldErrors => {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && !(field in errors)) errors[field as FeedbackFields] = issue.message
  }
  return errors
}
