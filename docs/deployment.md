# Deployment (test links)

Hosting for **preview/test links only** while we build. No real family data goes here.

- **Host:** Vercel, Hobby (free) plan, project `learners`, connected to this GitHub repo.
- **Builds:** every push to any branch gets its own preview link. Pushes to `main` become the
  "production" deployment.
- **Who can open preview links:** by default only people logged in to the Vercel account
  (Vercel Authentication). Keep it that way until launch.
- **Database:** Neon (free plan) through Vercel's Storage tab, which sets `DATABASE_URL`
  (pooled, used by the app) and `DATABASE_URL_UNPOOLED` (direct, used for migrations).
- **Environment variables set in Vercel:** `AUTH_SECRET` (random, private) plus the Neon ones.
- **Each deploy** runs `vercel-build` (skips the database steps until a real database is connected): create/update tables (migrations), load the curriculum
  (safe to repeat), add the demo family (not in production), then build the app. The app works out `APP_ENV` and `APP_URL` from Vercel itself.
- On preview links, draft curriculum content is allowed and shows the prototype banner. On
  production, drafts are off unless explicitly overridden (see `src/lib/config.ts`).

- **Database on the test links:** a free Neon database (Vercel Marketplace, "Create New Neon
  Account", connected to the **Preview** environment only, prefix `DATABASE`, so the app gets
  `DATABASE_URL` and `DATABASE_URL_UNPOOLED`). It is outside South Africa, so **only made-up
  data** may be typed in. The demo parent, demo children and demo admin are added on every
  build (see README "Demo family"). They cannot log in on the hosted preview
  (#113): use the test family there.
- **Sign-up on preview links does not work yet:** it needs an email service to send
  confirmation links. No email provider is chosen (cost decision). Use the demo accounts, or
  try sign-up locally with Mailpit.

## Before real users (decisions for the founder)

- **Visitor addresses for rate limits:** log-in limits are counted per visitor IP, read from
  the `x-forwarded-for` header. Vercel sets this header itself, so it can be trusted there. On
  any other host (e.g. South African hosting), the server must sit behind a proxy that
  overwrites that header, or the limits can be dodged. Check this when moving hosts.

- Vercel Hobby does not allow commercial use: a paid plan (about US$20/month) or another host
  is needed before charging subscriptions.
- Builds and data currently run outside South Africa. Before storing real families' data, decide
  where data lives; POPIA has rules on cross-border transfers (lawyer question).

## Deployment safety (founder, 12 December 2026)

All safeguards, procedures and founder steps for builds and the shared preview database are in
**`docs/deployment-safety.md`**: the marking lock, the question preflight before any question is
written, one import at a time, only `integration` and `main` may change the shared database, no
website builds from the phone branch, and the read-only hosted preflight.

## No automatic database reset (founder, 12 December 2026)

This replaces the preview-reset rule of 11 December 2026. **No build ever wipes, resets or
replaces a database.** If the content import fails or is refused (for example because stored
wording or marking would change), the build stops with the error and the database stays exactly
as it was. A person then decides what to do, with the founder's approval.

## Content fingerprint: unchanged content is not re-imported (Phase 0)

The seed (`scripts/db/seed.ts`) computes one fingerprint of every content file under `data/`
(except `data/simulation/`), the Prisma schema and migrations, and every source file the seed
loads (`scripts/db/content-fingerprint.ts`). The database remembers the fingerprint of its last
successful import as the description of the `curriculum` schema (`src/db/content-version.ts`;
no table is added). If they match, the curriculum import is skipped, so the build reads almost
nothing from the database. The fingerprint is written only after a complete import, so a failed
import is retried next time. `npm run db:seed -- --force` imports everything regardless.
