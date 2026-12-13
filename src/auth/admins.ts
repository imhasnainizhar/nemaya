/**
 * Who is an admin comes from ADMIN_EMAILS (comma-separated). It is applied at every sign-in: listed emails become
 * admins, and when the list is set, admins who are no longer on it go back to being customers.
 */
export const adminEmails = (value = process.env.ADMIN_EMAILS): Set<string> =>
  new Set(
    (value ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email.includes('@')),
  )

export type Role = 'admin' | 'customer'

/** The role a user should have after signing in, or null to leave it as it is. */
export const roleOnSignIn = (email: string, current: Role | null, list: Set<string> = adminEmails()): Role | null => {
  if (list.size === 0) return null
  const wanted: Role = list.has(email.trim().toLowerCase()) ? 'admin' : 'customer'
  return wanted === current ? null : wanted
}
