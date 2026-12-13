/**
 * Who is an admin comes from ADMIN_EMAILS (comma-separated). It is applied at sign-in and on every signed-in request,
 * so a change to the list takes effect without signing out: listed emails become admins, and when the list is set,
 * admins who are no longer on it go back to being customers.
 */
export const adminEmails = (value = process.env.ADMIN_EMAILS): Set<string> =>
  new Set(
    (value ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email.includes('@')),
  )

export type Role = 'admin' | 'customer'

/** The role ADMIN_EMAILS gives this email, or null when it already has it or no list is set. */
export const roleFromList = (email: string, current: Role | null, list: Set<string> = adminEmails()): Role | null => {
  if (list.size === 0) return null
  const wanted: Role = list.has(email.trim().toLowerCase()) ? 'admin' : 'customer'
  return wanted === current ? null : wanted
}
