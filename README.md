# nemaya

An organic streetwear storefront. Payload CMS 3 and Next.js 16 in one app, Postgres on Neon, media on Vercel Blob, sign-in emails through Resend.

## What's in it

- **Storefront:** home built from sections, shop with filters and search, collections, product pages, bag, checkout review, account (orders, wishlist, settings), and help pages.
- **Sign in by email code only.** No passwords or social logins. A visitor enters an email, gets a six-digit code, and is signed in. Codes are stored as HMAC hashes, expire after 10 minutes, and lock after 5 wrong tries. Sessions are httpOnly cookies backed by the `sessions` collection.
- **Build mode** (`/build`, admins only). Edit the page on the site itself: add, hide, reorder and remove sections; switch the hero between layout A (shoppable campaign) and B (collection slideshow); change site settings. Edits save as drafts as you type and go live only when you press Publish. The preview is the real storefront in draft mode.
- **Sections:** 2 heroes, 8 content sections and 8 motion sections (shop by colour, expanding collections, category index, drop countdown, before and after, review ticker, card stack, big type). With site motion set to Calm, or for visitors who ask for reduced motion, every section holds still.

## Run it locally

You need Node 22.12 or newer, pnpm, and a Postgres database (a Neon branch works).

```bash
pnpm install
vercel env pull .env.local
pnpm migrate
pnpm seed
pnpm dev
```

Without `RESEND_API_KEY`, sign-in codes are printed to the server log instead of emailed. That fallback is for development only; production refuses to send a code without the key.

To make yourself an admin, set `SEED_ADMIN_EMAIL` before `pnpm seed`, then sign in with that email. The Build mode button appears at the bottom of every page.

## Environment

| Name | Needed | What for |
| --- | --- | --- |
| `DATABASE_URL` | always | Postgres connection string (Neon's pooled URL on Vercel) |
| `PAYLOAD_SECRET` | always | Signs Payload tokens and keys the sign-in code and session hashes. At least 32 characters. |
| `BLOB_READ_WRITE_TOKEN` | on Vercel | Media uploads. Vercel's filesystem is read-only. |
| `RESEND_API_KEY` | production | Sends sign-in codes |
| `EMAIL_FROM_ADDRESS` | production | Sender address on a domain verified in Resend |
| `SEED_ADMIN_EMAIL` | seeding | The email that gets the admin role |

## Changing the schema

The database is never pushed automatically. After changing a collection, global or block:

```bash
pnpm migrate:create <name>
pnpm generate:types
```

Commit the migration and the regenerated `src/payload-types.ts`. CI fails when either is missing.

## Checks

```bash
pnpm check
```

This runs typecheck, lint and unit tests. `pnpm test:e2e` runs the browser tests (desktop and phone) against a migrated, seeded database.

## CI and deploys

- **GitHub Actions** (`.github/workflows/ci.yml`) runs on every pull request and on `main`. The first job checks generated types, migration drift, typecheck, lint and unit tests. The second starts Postgres, migrates, seeds, builds, and runs the browser tests.
- **Vercel** deploys every branch as a preview and `main` to production. The `vercel-build` script runs `payload migrate` before `next build`, so a deploy never serves code ahead of its schema.
