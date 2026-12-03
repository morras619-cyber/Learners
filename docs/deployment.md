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

## Before real users (decisions for the founder)

- Vercel Hobby does not allow commercial use: a paid plan (about US$20/month) or another host
  is needed before charging subscriptions.
- Builds and data currently run outside South Africa. Before storing real families' data, decide
  where data lives; POPIA has rules on cross-border transfers (lawyer question).
