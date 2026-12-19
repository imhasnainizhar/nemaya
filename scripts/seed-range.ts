/**
 * Adds the wider demo range (about 32 products in each collection) to whichever database the env points at,
 * or removes it again. It touches only range products and their generated art: pages, orders and
 * hand-made products are left as they are.
 *
 *   pnpm seed:range           add the range, or bring it up to date
 *   pnpm seed:range:remove    delete every range product and its art
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { removeRange, seedRange } from '@/seed/range'

const payload = await getPayload({ config })
const command = process.argv[2]

if (command === 'apply') {
  payload.logger.info(`seed:range: ${await seedRange(payload)} range products in place`)
} else if (command === 'remove') {
  const removed = await removeRange(payload)
  payload.logger.info(`seed:range: removed ${removed.products} products and ${removed.media} images`)
} else {
  payload.logger.error('seed:range: use "apply" or "remove"')
  process.exit(1)
}
process.exit(0)
