<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Wraggies: shared rules for every agent

This is the one starting point for every development agent on Wraggies ("Nou verstaan ek!"):
Claude, Astra and ChatGPT. Agent-specific notes live in their own files (Claude: `CLAUDE.md`).
Where AGENTS.md, CLAUDE.md or an agent file differ, the stricter rule applies.

CAPS-aligned learning app for South African learners, Grades 1-7. Parents pay and monitor;
children practise. The founder is not a developer: explain decisions in plain language, keep code
simple and conventional, never leave the app half-working.

## Read first

1. [Learning philosophy](docs/learners-philosophy.md) (founder, 8 December 2026): Wraggies works
   alongside teachers, never replaces them. It gives each child patient, adaptive, individual
   teaching, keeps trying a genuinely different way until the child understands independently,
   says "we don't know yet" when the evidence is thin, and calls in a parent or teacher when it
   cannot help enough. The benchmark is measurable learning, not how sophisticated the app looks.
2. [Educational standards](docs/standards/educational-standards.md), shared by every agent.
3. [PROJECT_STATUS.md](PROJECT_STATUS.md): what is authoritative, experimental (never activate it
   without approval), protected, and the current priorities.
4. [Founder decision register](docs/decisions/register.md) and the
   [founder dashboard](docs/founder/dashboard.md).

## Where work is tracked (founder, 22 December 2026)

GitHub is the central project management system. Every meaningful piece of work, by any agent
(Claude, Astra, ChatGPT) or the founder, is one issue in this repository, on the private project
[**Wraggies Product Development**](https://github.com/users/morras619-cyber/projects/1/views/1), the central board for Claude, Astra and
ChatGPT alike; sub-issues sit under their parent; no duplicates. Each handover
names the issue, the commit and the test status. Status values, the same for Claude, Astra and
ChatGPT: Backlog, Ready, In Progress, In Review, Founder Approval, Blocked, Integrated. "Integrated" means every
applicable acceptance requirement of the issue is satisfied (for app work: verified and available in
the unified application through normal navigation), not merely merged. Labels change as work moves,
each move with a short evidence comment. No prices, contracts or other confidential business
information in issues (the repository is public): those stay as private draft items on the board.
Board fields are mirrored as labels (`status:`, `owner:`, `workstream:`, `priority:`), one of each
per issue; whoever changes an item updates its labels. Register:
[docs/founder/project-board.md](docs/founder/project-board.md).

## Roles (directive, 22 December 2026)

- **Founder:** direction, approvals, testing, release.
- **Claude:** lead technical and educational implementation, consolidation, coordination.
- **Astra:** graphics, mascots, animation, visual experience.
- **ChatGPT:** independent oversight.

## Branches and workflow

- **`integration`** is the one development and private preview branch. Start every branch from the
  latest `integration`.
- Branches are short-lived and descriptive: `feature/…`, `fix/…`, `docs/…`, each with an issue and
  `integration` as its destination. Never create a permanent per-agent branch or an independent
  version of Wraggies.
- **`main`** is the public production application. Nothing is promoted to `main` or publicly
  deployed without the founder's release authorisation.
- **Vercel deploys `integration` and `main` only** (founder, 1 January 2027, FD-0132, permanent). Every
  other branch: no deployment, full GitHub checks. Push freely, but before pushing to an old branch
  make sure it has `integration`'s `vercel.json`. A testing branch is deployed only with the
  founder's explicit approval. Approved updates go first; never pay to get past a limit. Details:
  `docs/deployment-safety.md`, section 12.
- No history rewriting, no force-push, no branch deletion without separate founder approval.
- Workflow: **Define → Develop → Verify → Correct → Review → Integrate → Experience → Close.** A
  feature is complete only when it is integrated, verified and reachable through normal app
  navigation.
- Verification levels (founder, 18 December 2026): Level 1 (graphics, wording, docs, preview
  settings: targeted and protected-boundary checks only), Level 2 (features: the tests the change
  touches), Level 3 (milestones, schema, auth, marking, mastery, evidence, curriculum imports,
  release, promotion: full GitHub CI). Unsure means the higher level. No duplicate
  local-then-GitHub full runs, no blocking polling of Actions; preview links go to the founder as
  soon as the environment's own checks pass. Details: `CLAUDE.md` "Verification levels" and
  `docs/integration/wui2-ci-efficiency.md` section 7.
- A failing test is fixed before moving on. Never skip or disable a test to get green.

## Disk space and housekeeping

- Check free disk space before large runs (builds, browser suites, image work).
- Use isolated test databases; never point tests at a shared or hosted database.
- Never delete another builder's files, worktrees or uncommitted work. Clean up only what you
  created.
- Move nothing machine-consumed (read by scripts, tests or workflows) until its dependencies have
  been checked.

## Protected material (move or change nothing without a dependency check)

- Migrations and marking locks; `superseded` lists.
- Superseded records and curriculum sources; curriculum versions, approvals and hold lists.
- The frozen DX system, frozen baselines and sealed hidden sets (`data/simulation/hidden/`: never
  read, reformat or edit).
- Evidence and integrity tests; behaviour locks.
- Asset fingerprints and original art (Astra's approved libraries and checksums).
- Security, recovery and decision history.

## Stack

Next.js (App Router, `src/`), TypeScript strict, Tailwind, PostgreSQL via Docker Compose, Prisma
migrations, Zod for every input, Vitest (unit, `*.test.ts` next to the code), Playwright (e2e,
`e2e/`). Read Next.js docs in `node_modules/next/dist/docs/` before using an API; this Next.js
version differs from older ones (e.g. `proxy.ts` replaces middleware). The phone app is Expo in
`mobile/` and uses the same backend as the website.

## Configuration and secrets

- Read settings only through `getConfig()` in `src/lib/config.ts`, never `process.env`.
- Secrets only in env vars. `.env.example` documents every variable; `.env` is never committed.
  Never put secrets, real names or emails in files, logs or commits.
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
- Retired questions are never reintroduced; a published question's marking never changes.
- Where 2012 CAPS and 2026 ATP disagree (e.g. term placement), **flag it to the founder**.

## Children's data and POPIA

- Children have no email/password. Child profile = nickname, grade, avatar, PIN. Nothing else.
  No surname, photo, ID, address, school, phone, or free-text fields for children.
- Every stored field is listed with its purpose in `docs/data-inventory.md`. Update it with every
  schema change.
- Consent is recorded (who, when, notice version, which child) and can be withdrawn.
- Parents can export and delete a child's data; delete really removes or anonymises.
- No third-party analytics, trackers, external fonts or scripts. No public profiles, leaderboards
  or child-to-child messaging.
- Sensitive events go to `audit_log` (login, consent, export/delete, PIN reset, admin edits).
- **Authorization is checked on the server for every query.** Scope every learner-data query by
  the signed-in parent's family. Add a test that tries to read another family's data.
- Never write our own password hashing or session crypto: use the auth library (argon2/bcrypt).
- Mastery: never flag a child "struggling" from one session.
- Rewards: XP only, small daily cap, cosmetic only. No purchasable currency, loot boxes, or
  loss-based streaks.
- No paid runtime AI and no AI marking of children's answers.

## South Africa first

- Real users are South African. Before any real family data exists, the live app and database
  must run on South African hosting. Until then only made-up data may be used on hosted links.
- Keep the code portable: plain PostgreSQL and standard Next.js, no provider-only features.
- Keep pages light: many families pay for mobile data.

## Flag, don't decide

Uncertain CAPS wording or pacing; anything needing a lawyer (consent, retention, children's
privacy); any cost (hosting, email, paid services - prefer free tiers in development); public
release, `main`, repository visibility, branch deletion, hosted database changes and activating
unvalidated research. Bring the founder the exact decision needed.

## Standards that apply to specific work

- **Learners standards charter** (founder-approved 15 December 2026): before planning,
  implementing, reviewing or declaring a milestone complete, read the
  [approved Learners Product and Educational Standards Charter](https://github.com/morras619-cyber/Learners/blob/learners-product-standards/docs/standards/learners-product-standards.md).
  The canonical document lives on the `learners-product-standards` branch; in a Git checkout,
  fetch that branch and read `docs/standards/learners-product-standards.md` there. Use the current
  founder-approved version, not an unapproved revision. Do not rely on memory or a summary. The
  charter supplements existing educational standards, project status and founder decisions. Flag
  any conflict. Approval of the charter is not approval of individual features, content,
  expenses, experimental activation, merges or deployment. Follow the charter's evidence, release
  gates and Definition of Done, and record any outstanding limitations.
- **Wraggies universal design standard** (founder-approved 17 December 2026, permanent): before
  any graphical or screen work, read `docs/standards/wraggies-universal-design-standard.md` (GitHub
  issue #4). Every screen supports phone portrait and landscape, tablet portrait and landscape,
  desktop and ultrawide, in English and Afrikaans, with one shared design system, shared artwork
  and equivalent learning and functionality on native and web. Do not build portrait-only screens.
  A graphical milestone is done only with screenshots in all six formats, automated checks,
  independent review and founder approval. Changes to the standard need founder approval. The
  approved responsive Home designs and checks are recorded in `docs/design/home/README.md`.
- **UI:** mobile-first. Child screens: large touch targets (min 48px), big text, minimal reading.
  Fonts: Fredoka 600/700 for display headings and controls, Nunito Sans for educational text, both
  stored in the project and served by our own server (Nunito: Stage 24, `src/app/fonts/`), with
  system fonts as fallback. Never load fonts from other sites. Brand colours and look: the
  universal standard, `mobile/WRAGGIES-VISUAL-STANDARD.md` and `docs/design/visual-direction.md`.
- **Wraggies Smart Teaching Board** (founder-approved brief, 17 December 2026): before work on the
  practice desk chalkboard, highlighting or step help, read
  `docs/specs/wraggies-smart-teaching-board.md`. Built in small milestones with a report and a stop
  after each. Steps come only from generator numbers or validated annotations and must equal the
  marking answer; never infer an operation from keywords; board help is recorded through the
  existing evidence rule; the board is off in tests, checks, formal and independent modes and
  diagnostics; keep Astra's graphics and the MTL isolation guard.
- **Intelligence research** (founder, 16 December 2026): before any work on homework
  intelligence, machine learning or simulated learners, read
  [WHIE](docs/specs/wraggies-homework-intelligence-engine.md),
  [WLI](docs/specs/wraggies-learning-intelligence.md) and
  [WVLL](docs/specs/wraggies-virtual-learning-laboratory.md). WVLL's proposed first phase is a
  read-only audit and research/evaluation design; begin only when asked by the founder, report and
  stop for approval. Do not treat synthetic scores as real-child efficacy, select a model in
  advance, change protected baselines or activate experiments. Existing rules and canonical
  standards remain binding.
- **Continuous learning and Wraggies World** (founder-endorsed, 16 December 2026): read
  [Continuous Learning Cycle and Content Engine](docs/specs/wraggies-continuous-learning-cycle.md)
  and [Wraggies World](docs/specs/wraggies-world.md) alongside WHIE, WLI and WVLL before work on
  practice progression, daily missions, content sustainability, games, clubhouse or subscription
  retention. CLC1 and WW1 are proposed bounded read-only audits, not automatically authorized
  implementation. Preserve existing rules, protected baselines and approved visual/educational
  content; no artificial content gates, manipulative retention, unverified academic marking or
  paid runtime AI. Report and stop for approval.
- Deterministic rules are not machine learning; no unvalidated predictions; simulations are never
  proof of learning.
