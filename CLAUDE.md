# CLAUDE.md - working rules for this project

@AGENTS.md

CAPS-aligned learning app for South African learners, Grades 1-7. Parents pay and
monitor; children practise. Solo founder, not a developer: explain decisions in plain
language, keep code simple and conventional, never leave the app half-working.

## Core principle (founder, 8 December 2026)

Read `docs/learners-philosophy.md` before planning any stage. Learners works alongside teachers,
never replaces them: it gives each child patient, adaptive, individual teaching, keeps trying a
genuinely different way until the child understands independently, says "we don't know yet" when
the evidence is thin, and calls in a parent or teacher when it cannot help enough. The benchmark
is measurable learning, not how sophisticated the app looks.

## How we work

- Build in **stages** (see README "Build stages"). Finish a stage, run all checks, report,
  then **stop for approval**. Do not skip ahead.
- End of each stage report: what was built, which tests ran and passed, what was uncertain,
  what to check by hand.
- A failing test is fixed before moving on. Never skip or disable a test to get green.
- `npm run ci` must pass before saying a stage is done.

## Stack

Next.js (App Router, `src/`), TypeScript strict, Tailwind, PostgreSQL via Docker Compose,
Prisma migrations, Zod for every input, Vitest (unit, `*.test.ts` next to the code),
Playwright (e2e, `e2e/`). Read Next.js docs in `node_modules/next/dist/docs/` before using
an API; this Next.js version differs from older ones (e.g. `proxy.ts` replaces middleware).

## Configuration

- Read settings only through `getConfig()` in `src/lib/config.ts`, never `process.env`.
- Secrets only in env vars. `.env.example` documents every variable; `.env` is never committed.
- `ALLOW_DRAFT_CONTENT`: true locally, defaults to false in production; the server refuses to
  start in production with it true unless `ALLOW_DRAFT_CONTENT_IN_PRODUCTION_I_UNDERSTAND=yes`.

## Curriculum content rules (non-negotiable)

- **Never invent CAPS requirements.** Curriculum lives in the database, not in code.
- Every topic/objective has a source reference: document name, version/year, page.
- Status lifecycle: `draft` -> `in_review` -> `approved` -> `retired`. Everything starts `draft`.
- Imports never reword objectives. Keep ATP page numbers.
- Curriculum is versioned (e.g. "2026 ATP"); new versions import without code changes.
- Any screen showing non-approved content shows `<PrototypeBanner />`
  ("Prototype - content not yet teacher-reviewed").
- Arithmetic questions come from templates where code computes the answer.
- Where 2012 CAPS and 2026 ATP disagree (e.g. term placement), **flag it to the founder**.

## Children's data and POPIA

- Children have no email/password. Child profile = nickname, grade, avatar, PIN. Nothing else.
  No surname, photo, ID, address, school, phone, or free-text fields for children.
- Every stored field is listed with its purpose in `docs/data-inventory.md`. Update it with
  every schema change.
- Consent is recorded (who, when, notice version, which child) and can be withdrawn.
- Parents can export and delete a child's data; delete really removes or anonymises.
- No third-party analytics, trackers, external fonts or scripts. No public profiles,
  leaderboards or child-to-child messaging.
- Sensitive events go to `audit_log` (login, consent, export/delete, PIN reset, admin edits).
- **Authorization is checked on the server for every query.** Scope every learner-data query
  by the signed-in parent's family. Add a test that tries to read another family's data.
- Never write our own password hashing or session crypto: use the auth library (argon2/bcrypt).
- Mastery: never flag a child "struggling" from one session.
- Rewards: XP only, small daily cap, cosmetic only. No purchasable currency, loot boxes, or
  loss-based streaks.

## South Africa first

- Real users are South African. Before any real family data exists, the live app and database
  must run on South African hosting. Until then only made-up data may be used on hosted links.
- Keep the code portable: plain PostgreSQL and standard Next.js, no provider-only features.
- Keep pages light: many families pay for mobile data.

## Flag, don't decide

Uncertain CAPS wording or pacing; anything needing a lawyer (consent, retention, children's
privacy); any cost (hosting, email, paid services - prefer free tiers in development).

## UI

Mobile-first. Child screens: large touch targets (min 48px), big text, minimal reading.
Font: Nunito Sans, stored in the project and served by our own server (founder decision,
Stage 24; `src/app/fonts/`), with system fonts as fallback. Never load fonts from other sites.
Brand colours and look: `docs/design/visual-direction.md`.
