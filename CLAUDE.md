# CLAUDE.md - working rules for this project

@AGENTS.md

## Learners standards charter (founder-approved 15 December 2026)

Before planning, implementing, reviewing or declaring a milestone complete, read the
[approved Learners Product and Educational Standards Charter](https://github.com/morras619-cyber/Learners/blob/learners-product-standards/docs/standards/learners-product-standards.md).
The canonical document lives on the `learners-product-standards` branch; in a Git checkout,
fetch that branch and read `docs/standards/learners-product-standards.md` there. Use the current
founder-approved version, not an unapproved revision. Do not rely on memory or a summary.
The charter supplements existing educational standards, project status and founder decisions.
Flag any conflict. Approval of the charter is not approval of individual features, content,
expenses, experimental activation, merges or deployment. Follow the charter's evidence,
release gates and Definition of Done, and record any outstanding limitations.

CAPS-aligned learning app for South African learners, Grades 1-7. Parents pay and
monitor; children practise. Solo founder, not a developer: explain decisions in plain
language, keep code simple and conventional, never leave the app half-working.

## Core principle (founder, 8 December 2026)

Read `docs/learners-philosophy.md` before planning any stage. Learners works alongside teachers,
never replaces them: it gives each child patient, adaptive, individual teaching, keeps trying a
genuinely different way until the child understands independently, says "we don't know yet" when
the evidence is thin, and calls in a parent or teacher when it cannot help enough. The benchmark
is measurable learning, not how sophisticated the app looks.

## Current priority (founder, 18 December 2026)

One guided Grade 6 fractions experience behind one Home button, reusing the existing Brain (no
competing learner profile, evidence system or engine). Frozen: STB expansion, new games, new
illustrations, advanced Homework Helper, unnecessary redesigns. Deterministic rules are not
machine learning; no unvalidated predictions, no paid runtime AI; simulations are never proof
of learning. Plan: `docs/specs/stage-49-learning-brain.md` section 21.

## Project status

Read `PROJECT_STATUS.md` at the start of every session: what is authoritative, what is
experimental (never activate it without approval), protected baselines, and open decisions.

## Specialist agents

Sixteen development-time agents live in `.claude/agents/` (founder, 9 December 2026). They share
`docs/standards/educational-standards.md`, which every agent reads first. Rules:

- Use only the agents a task needs (usually 1 to 3). The main session coordinates, runs
  `npm run ci`, reports and stops.
- Writers never review their own work. Reviewer agents may not change files: check
  `git status` after each reviewer run, and discard the run if files changed.
- Every finding ends as a fix, a test, or a teacher-review or open-question line. Otherwise drop it.
- A reviewer is trusted only after its canary run (`docs/review/agent-canaries/`). The key file
  stays out of agents' sight. Merge agents whose canary results overlap.
- No agent approves content, changes statuses or the schema, merges, deploys or adds paid services.
- Agents are internal quality tools, never shown to parents or children.

## How we work

- Build in **stages** (see README "Build stages"). Finish a stage, run all checks, report,
  then **stop for approval**. Do not skip ahead.
- End of each stage report: what was built, which tests ran and passed, what was uncertain,
  what to check by hand.
- A failing test is fixed before moving on. Never skip or disable a test to get green.
- `npm run ci` must pass before saying a stage is done. A successful **full** GitHub CI run on the
  same commit counts the same as a local `npm run ci` (founder, 17 December 2026): the `CI`
  workflow at level `full` with `ci-result` green. A light (documents-only) or skipped run does not
  count. Database-version, migration and recovery rehearsals still run where their checklist says.

## Verification levels (founder efficiency directive, 18 December 2026)

Release-candidate deadline 31 December 2026. Verify by risk; when unsure, use the higher level.

- **Level 1, rapid:** graphics, layout, wording, single assets, preview configuration, docs.
  Targeted checks plus the protected-boundary checks that apply (`scripts/build/*.test.ts`,
  frozen and marking locks). No full database or browser suite for unrelated changes.
- **Level 2, feature:** new components, feature improvements, Smart Teaching Board question
  families, mobile and website integration, new teaching. Run the unit, integration, database and
  platform tests the change actually touches.
- **Level 3, full:** milestones, shared architecture, sign-in and authorisation, database and
  schema, marking, mastery and learner evidence, curriculum imports, release candidates, promotion
  into integration or main. The complete suite: full GitHub CI (`ci-result` green at level full).
- Never run the full suite locally and then again on GitHub: one green full GitHub CI run on the
  exact commit is enough. A light or Level 1 check never satisfies a full or release gate.
- Don't block on GitHub Actions. Report the commit, checks done, checks outstanding, workflow
  links and known failures, then carry on with safe work. Never call something verified before its
  required checks have passed.
- Founder preview requests come first: once the temporary environment passes its startup,
  connection and safety checks, send the link straight away, marked development-only while other
  checks are pending. Pending checks never authorise a deployment.
- Batch related changes into one coherent push; don't rebuild unrelated parts.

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
- Approval kind is recorded apart from status (founder decision, 22 December 2026): "I approve
  the existing curriculum content and question bank for integration into Wraggies ... Founder
  approval, AI review and teacher review remain distinct." Founder approval (basis `founder`,
  `/admin/founder-approval`, hold list `data/approval/hold-list.json`) authorises
  release-candidate integration; teacher review stays a separate, later, ongoing record (basis
  `teacher`). Never call founder-approved content teacher-reviewed.
- Imports never reword objectives. Keep ATP page numbers.
- Curriculum is versioned (e.g. "2026 ATP"); new versions import without code changes.
- Any screen showing non-approved (draft or in-review) content shows `<PrototypeBanner />`
  ("Prototype - content not yet teacher-reviewed"). Founder-approved content shows no banner, and
  nothing may claim it is teacher-reviewed (22 December 2026).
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

**Universal design standard (founder, 17 December 2026, permanent):** read
`docs/standards/wraggies-universal-design-standard.md` (issue #4) before every graphical task. Every screen
must work in phone portrait, phone landscape, tablet portrait, tablet landscape, desktop and ultrawide,
in English and Afrikaans, with one shared design system and equivalent learning on native and web.
Never build a portrait-only screen that needs redesigning later. A graphical milestone is done only with
screenshots in all six formats, automated checks, independent review and founder approval.

Child screens: large touch targets (min 48px), big text, minimal reading. Fonts: Fredoka 600/700 for
display headings and controls, Nunito Sans for educational text, both stored in the project and served
by our own server (Nunito: Stage 24, `src/app/fonts/`), with system fonts as fallback. Never load fonts
from other sites. Brand colours and look: the universal standard above, `mobile/WRAGGIES-VISUAL-STANDARD.md`
and `docs/design/visual-direction.md`.

## Founder-priority intelligence research — 16 December 2026

Before any work on homework intelligence, machine learning or simulated learners, read the three saved specifications on `learners-mobile-development`: [WHIE](docs/specs/wraggies-homework-intelligence-engine.md), [WLI](docs/specs/wraggies-learning-intelligence.md), and [WVLL](docs/specs/wraggies-virtual-learning-laboratory.md). The founder specifically requested that Claude see the WVLL research handover after usage limits reset. WVLL's proposed first phase is a read-only audit and research/evaluation design; begin only when asked by the founder, report and stop for approval. Do not treat synthetic scores as real-child efficacy, select a model in advance, change protected baselines or activate experiments. Existing rules and canonical standards remain binding.

## Founder-endorsed continuous learning and World strategy — 16 December 2026

Read [Continuous Learning Cycle and Content Engine](docs/specs/wraggies-continuous-learning-cycle.md) and [Wraggies World](docs/specs/wraggies-world.md) alongside WHIE, WLI and WVLL before work on practice progression, daily missions, content sustainability, games, clubhouse or subscription retention. Founder agreed to the direction and requested documentation. CLC1 and WW1 are proposed bounded read-only audits, not automatically authorized implementation. Preserve existing rules, protected baselines and approved visual/educational content; no artificial content gates, manipulative retention, unverified academic marking or paid runtime AI. Report and stop for approval.

## Smart Teaching Board

Read [the Smart Teaching Board spec](docs/specs/wraggies-smart-teaching-board.md) before any work on the
practice desk chalkboard. Founder-approved brief (17 December 2026), built in small milestones with a
report and a stop after each. Trusted steps only (generator numbers or validated annotations, checked
against the marking answer), no keyword guessing, one evidence system, off in formal and independent
modes, Astra's graphics preserved.
