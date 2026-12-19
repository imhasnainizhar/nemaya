import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { COLLECTIONS } from './collections'
import { SiteSettings } from './globals/SiteSettings'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const required = (name: string): string => {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeLogin: ['@/components/admin/EmailCodeLogin'],
      logout: { Button: '@/components/admin/SignOutButton' },
    },
    meta: { titleSuffix: ' · nemaya admin' },
  },
  collections: COLLECTIONS,
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: required('PAYLOAD_SECRET'),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: required('DATABASE_URL') },
    migrationDir: path.resolve(dirname, 'migrations'),
    push: false,
  }),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS ?? 'onboarding@resend.dev',
        defaultFromName: 'nemaya',
      })
    : undefined,
  sharp,
  plugins: [
    // Vercel's filesystem is read-only, so uploads must go to Blob there; local dev without a token writes to disk.
    // alwaysInsertFields keeps the media schema, and so the migrations, the same whether or not Blob is on.
    vercelBlobStorage({
      alwaysInsertFields: true,
      // Files go straight from the browser to Blob, so videos are not capped by the function request size.
      clientUploads: true,
      enabled: Boolean(process.env.VERCEL) || Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.VERCEL ? required('BLOB_READ_WRITE_TOKEN') : process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
})
