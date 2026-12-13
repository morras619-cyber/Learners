# 07 · Database migration plan (provider-independent)

Status: The facts are [CONFIRMED] from your Neon figures and the earlier audits. The plan is [PROPOSED]. **Nothing may be purchased, upgraded, migrated, reset or deleted without your approval.**

## Where we are

- **Neon Free:**
  - AWS US East 1, PostgreSQL 18, 1 branch.
  - Storage 73 MB plus 49 MB history.
  - Connected through the Vercel Marketplace to **preview builds only**. Production has no database.
- **The problem is transfer, not storage.** This month 5.5 GB of 5 GB was used, so the database is suspended until the monthly reset, about 20 days from 12 December. [CONFIRMED]
- **Cause:** each preview build re-reads every question and objective to check for changes (about 45–50 MB per build), across 314 builds in 8 days. 20% of those builds were documentation-only commits. [CONFIRMED by measurement]
- **No real family data exists.** Only made-up demo data is on hosted links.

## Principle: the database is rebuildable from GitHub

Everything in the `curriculum` schema (curriculum, questions, diagnostics, lessons) is **rebuilt from files in `data/`** by the migrations plus the seed. It is not unique to the database.

The `app` schema holds accounts and learner history. Today that is only demo data, which the seed recreates.

**So moving provider today loses nothing.** That changes the day the first real family signs up. From then on:

- `app` data must be backed up;
- migrations must be planned;
- the database must be in South Africa (CLAUDE.md).

## Keep the code portable [CONFIRMED]

- Plain PostgreSQL through Prisma, with the `pg` adapter.
- No Neon-only features are used.
- The only setting is `DATABASE_URL`, read through `getConfig()`.
- Any provider in the table below works by changing that one secret.

## Options for development and preview (your earlier choice: Neon Launch versus fixed-price Aiven)

Prices are [FROM SEARCH]. Confirm them on the provider's own billing page before deciding.

|                      | Neon Free (now)                          | Neon Launch                                                  | Aiven Developer                                    |
| -------------------- | ---------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| Price                | R0                                       | Usage-based: about $3.50–6/month at our usage, **≈ R60–105** | Fixed about $5/month, **≈ R87**                    |
| Transfer             | 5 GB/month, then suspended               | 500 GB included, then $0.09/GB                               | Not the limiting factor                            |
| Storage              | 0.5 GB                                   | Pay per GB-month ($0.35)                                     | 8 GB                                               |
| Region               | US East                                  | US/EU (no South Africa)                                      | No region choice on Developer tier                 |
| Branches per preview | Yes                                      | Yes                                                          | No                                                 |
| Sleeps when idle     | Yes (cold starts)                        | Yes                                                          | Always on                                          |
| Connections          | Pooled                                   | Pooled                                                       | 20, no pooling. Needs care with serverless         |
| Risk                 | Suspends again if builds keep re-reading | Bill grows with use; set a spending limit                    | 20 connections can run out under Vercel serverless |

**Founder decision (12 December 2026):** establish a **new free PostgreSQL database** for development and preview **as soon as Phase 0 is in place**. Do not wait for the Neon reset. No paid plan. The existing Neon database and all its content are **kept**: never deleted, reset or replaced without your approval.

### Steps for the new free database

| #   | Step                                                                                                                                                                                                                                                               | Who       | Status                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------ |
| 1   | Phase 0 build fixes: content fingerprint, no automatic reset, docs-only build skip, bulk import reads, exists queries                                                                                                                                              | Claude    | Committed on `integration` (8e534fc) |
| 2   | Choose a free provider. Candidates: a new **Neon Free** project (check first whether the 5 GB transfer limit is per project or per account), **Supabase Free**, **Aiven Free**. Each is plain PostgreSQL; check its free-tier limits and region on its own website | You       | Open                                 |
| 3   | Create the database yourself in the provider's dashboard                                                                                                                                                                                                           | You       | Open                                 |
| 4   | Paste its connection address into **Vercel → Settings → Environment Variables** for the **Preview** environment only (`DATABASE_URL`, and `DATABASE_URL_UNPOOLED` if the provider gives a direct address). **Never paste it in chat or in a file**                 | You       | Open                                 |
| 5   | The next preview build runs the migrations and one full import (about 45–50 MB once), then stores the content fingerprint                                                                                                                                          | Automatic | —                                    |
| 6   | Later builds without content changes skip the import (measured locally: 1 s instead of 15 s, almost no database reads); docs-only and phone-only commits do not build at all                                                                                       | Automatic | —                                    |
| 7   | Smoke test: health route, demo parent sign-in, child PIN login, one practice answer, one parent report                                                                                                                                                             | Claude    | After step 5                         |

**Only made-up data** may ever be stored there. Before the first real family, South African hosting is required (below).

### Later

1. **When mobile integration testing starts (Phase 12):** check that the free database's limits still fit; if not, the choice between paid options is your decision.
2. **Before real families (Phase 16):** move to **South African hosting**. Earlier hosting notes estimate AWS Cape Town or Azure Johannesburg at about **R550–800/month** (`docs/decisions/hosting-and-email.md`). This is a separate, lawyer-informed decision.

## How a migration would be done (when approved)

1. **Freeze writes.** Put the preview into maintenance, or simply stop using it.
2. **Create the new database.** Same PostgreSQL major version or newer, with both schemas.
3. **`prisma migrate deploy`** runs the same migrations from GitHub.
4. **Curriculum:** run the seed. It is rebuilt from `data/`, so no copy is needed.
5. **App data:**
   - If it is demo data, re-seed it.
   - If it is real data, run `pg_dump --schema=app` from the old database and `pg_restore` into the new one, then compare row counts per table and the newest `createdAt` per table.
6. **Switch `DATABASE_URL`** in the hosting settings. You do this, or approve it.
7. **Smoke test:** health route, sign-in, child PIN login, one practice answer, one parent report.
8. **Keep the old database read-only for 14 days, then delete it.** Deleting needs your approval.

**Never run `prisma migrate reset` against any hosted database.** Prisma also blocks AI agents from running it.

**The automatic preview reset has been removed (Phase 0, founder decision 12 December 2026).** A failed or refused content import now stops the build and changes nothing; no build ever wipes, resets or replaces a database. A test guards this (`scripts/vercel-build.test.ts`).

## Efficiency fixes that reduce transfer on any provider (Phase 0, committed on `integration`)

- 4a: Content fingerprint: the seed skips the import when nothing changed. Stored as the description of the `curriculum` schema, so **no schema change**.
- 4b: Bulk reads in the question and written-answer importers: one query per file, only the columns needed.
- 4c: `vercel.json` ignored-build step: no build for commits that touch only `docs/`, Markdown, `mobile/` or `.github/`.
- Runtime: "exists" queries instead of whole-bank loads (topic page, study plan, quick-challenge offer); the study plan uses one grouped query.
- Not yet done: bulk reads in the topic-map, names, templates and diagnostics importers (smaller files; the fingerprint skip already covers unchanged builds), and a versioned content cache.
