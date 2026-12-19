import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { adminOr404 } from '@/auth/adminGate'

/** A plain link target, so build mode can open in a new tab straight into the editor. */
export async function GET() {
  await adminOr404()
  ;(await draftMode()).enable()
  redirect('/build')
}
