<img width="1919" height="1076" alt="Screenshot_2026-12-20_17-38-26" src="https://github.com/user-attachments/assets/18a2a857-2d6c-4f53-9890-6a3cbf427401" />


# nemaya

An organic streetwear storefront. Payload CMS 3 and Next.js 16 in one app, Postgres on Neon, media on Vercel Blob, sign-in emails through Resend.

## What's in it

- **Storefront:** home built from sections, shop with filters and search, collections, product pages, bag, checkout review, account (orders, wishlist, settings), and help pages.
- **Sign in by email code only.** No passwords or social logins. A visitor enters an email, gets a six-digit code, and is signed in. Codes are stored as HMAC hashes, expire after 10 minutes, and lock after 5 wrong tries. Sessions are httpOnly cookies backed by the `sessions` collection.
- **Build mode** (`/build`, admins only). Edit the page on the site itself: add, hide, reorder and remove sections; switch the hero between layout A (shoppable campaign) and B (collection slideshow); change site settings. Edits save as drafts as you type and go live only when you press Publish. The preview is the real storefront in draft mode.
- **Sections:** 2 heroes, 8 content sections and 8 motion sections (shop by colour, expanding collections, category index, drop countdown, before and after, review ticker, card stack, big type). With site motion set to Calm, or for visitors who ask for reduced motion, every section holds still.

<img width="1919" height="1077" alt="Screenshot_2026-12-20_17-39-12" src="https://github.com/user-attachments/assets/2412cffa-93b8-4333-bde1-9fa16c3b53cc" />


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

To make yourself an admin, add your email to `ADMIN_EMAILS` and sign in with it. The Build mode and Store admin buttons then appear at the bottom of every page. `/build` and `/admin` answer 404 to everyone else, signed in or not.

## Environment

| Name | Needed | What for |
| --- | --- | --- |
| `DATABASE_URL` | always | Postgres connection string (Neon's pooled URL on Vercel) |
| `PAYLOAD_SECRET` | always | Signs Payload tokens and keys the sign-in code and session hashes. At least 32 characters. |
| `BLOB_READ_WRITE_TOKEN` | on Vercel | Media uploads. Vercel's filesystem is read-only. |
| `RESEND_API_KEY` | production | Sends sign-in codes and order confirmations |
| `EMAIL_FROM_ADDRESS` | production | Sender address on a domain verified in Resend |
| `ADMIN_EMAILS` | to have admins | Comma-separated admin emails. Applied at each sign-in: listed emails become admins, admins no longer listed become customers. |
| `SEED_ADMIN_EMAIL` | seeding | The email that gets the admin role |
| `NEXT_PUBLIC_SITE_URL` | optional | Public address for canonical links, share images and the sitemap. Defaults to the Vercel production domain. |
| `STRIPE_SECRET_KEY` | to take payments | Stripe secret key. Leave blank and checkout says payment isn't switched on yet. |
| `STRIPE_WEBHOOK_SECRET` | to take payments | Signing secret of the Stripe webhook below |

## Orders and payments

Checkout prices the bag again from the database (the browser's prices are ignored), checks sizes and stock, then opens Stripe Checkout, which collects the card, email and delivery address. The order is written when Stripe confirms payment: by the webhook at `/webhooks/stripe` (send it `checkout.session.completed` and `checkout.session.async_payment_succeeded`) or by the page Stripe returns the shopper to, whichever comes first. Each Stripe session makes one order, however many times either runs.

- **Guests** can check out; their email becomes a customer account they sign in to later.
- **Stock** is counted only for products with stock rows. Paid orders count it down under a row lock, mark a size sold out once every colour of it is gone, and flag the order if two shoppers bought the last piece at once.
- **Ships to** in site settings limits the countries Stripe accepts addresses from.

To try it locally, use Stripe test keys and forward webhooks with `stripe listen --forward-to localhost:3000/webhooks/stripe`.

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
