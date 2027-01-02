# Project status

**Read this first** at the start of any session, after `AGENTS.md`, `CLAUDE.md` and
`docs/learners-philosophy.md`. It says what is authoritative, what is experimental or inactive,
what is protected, and what comes next. Last updated: 1 January 2027
(preview baseline `integration` at `b736139`, content `263e9fef…`, FD-0128).

- The full milestone history (MIF1-MIF3, K4, D1-D3, G3-G5, A1, the pilot, the simulations and
  the decisions of 10-22 December 2026) is kept unchanged in
  [docs/archive/project-status-history-2026-12-22.md](docs/archive/project-status-history-2026-12-22.md).
  Records that cite "PROJECT_STATUS.md, MIF2 r2" or "PROJECT_STATUS.md, K4.2" mean its sections.
- Founder view: [dashboard](docs/founder/dashboard.md). Decisions:
  [register](docs/decisions/register.md). Readiness: [register](docs/release/readiness.md).

## Standing rules (founder; do not break without explicit approval)

- **Do not activate experimental functionality.** Nothing listed under "Experimental or
  inactive" may change what a child or parent sees or what is stored about them.
- **The live Learning Brain stays authoritative** (`src/learning/brain.ts`, the 80% rule in
  `src/diagnosis/evidence.ts`). Do not change its rules or thresholds.
- **No database or schema changes, no parent-facing diagnostic claims** without approval. Local
  migrations asked for by a founder decision are not applied to any hosted database.
- **Protected baselines stay untouched** (list below).
- **Behaviour locks:** `src/diagnosis/quality.lock.test.ts` and
  `src/learning/next/outcomes.lock.test.ts`. An intended change needs a founder decision, then a
  deliberate snapshot update.
- No external AI, APIs or API keys in the product or the simulations.
- **One application (FD-0090, 25 December 2026, permanent):** integrate verified work into
  `integration` at each milestone; see the
  [directive](docs/founder/directives/2026-12-25-one-application.md), the
  [switch register](docs/release/feature-switches.md) and the
  [branch register](docs/release/branches.md).
- Work on short-lived branches from `integration`; no merge to `main`, deployment or production
  change without approval. Merging verified work into `integration` is covered by the standing
  approval of 22 December 2026 (`docs/deployment-safety.md`, approval list item 8).
- The three known browser-test failures are not to be fixed in this milestone (founder).
- **Deployment and database safety** (12 December 2026, `docs/deployment-safety.md`): no build
  ever resets a database; a published question id's marking never changes (marking lock); a
  correction gets a new id and a `superseded` entry; only `integration` and `main` may change
  the shared preview database.

## What is authoritative (live in the app)

| Component                                    | Where                                            |
| -------------------------------------------- | ------------------------------------------------ |
| Learning Brain (evidence, levels, next step) | `src/learning/brain.ts`                          |
| Evidence rules and the 80% rule              | `src/diagnosis/evidence.ts`                      |
| Question generators                          | `src/diagnosis/generators*.ts`                   |
| Help, then try again                         | `src/learning/independence.ts`                   |
| Teaching engine (`TEACHING_ENGINE`)          | `src/learning/engine/` (on everywhere)           |
| Reteach policy (v4.3 default; v4.4 off)      | `docs/specs/reteach-policy.md` (FD-0069)         |
| Founder approval of content                  | `docs/specs/founder-approval.md`, hold list      |
| Teaching journeys (data-driven)              | `data/journeys/`, `src/learning/journeys/`       |
| Phone app backend (same server as the site)  | `src/app/api/mobile/v1/`, `mobile/mobileApi.cjs` |
| Early Help (`EARLY_HELP`)                    | `src/learning/early-help.ts`                     |
| Pizza Shop (`PIZZA_SHOP`)                    | `src/games/pizza/`                               |

Founder-approved content is released to the private release candidate only (not to a hosted
database); held items are in `data/approval/hold-list.json`.

**One application (FD-0040, 22 December 2026).** `src/lib/config.ts` switches on
`TEACHING_ENGINE`, `EARLY_HELP` and `PIZZA_SHOP` by default in every environment, production
included; each variable is only a kill switch (`=false`). Content shown is decided by approval
status, never by these switches; a journey starts only when its lessons, step-back skill and
questions are approved. **Engines v4.4 (`RETEACH_V44`) and v4.5 (`TEACHING_V45`): off until #51
is resolved; not complete or commercially ready (FD-0067, FD-0069).** Engine v4.3 is the stable
default; production refuses either newer engine; they are for controlled synthetic testing only.
The engine regression standard (`docs/standards/engine-regression-standard.md`) decides when a
version may become the default; its failing tests run in the `engine-regression` project
(`npm run test:engines`, not part of `npm run ci`).
Teaching scenes run wherever the engine runs (draft scenes only where drafts are allowed); the
phone API no longer answers 404 in production. The Pizza Shop stays out of store builds until its
webview dependency and real payload are packaged and tested. Kept
refused in production: draft content, the next-engine shadow, `TEST_ENVIRONMENT` and the day
shift (also on Vercel), in-memory email. Launch steps and migrations: [production readiness](docs/release/production-readiness.md) (the
preview has all 39; there is no production database).

## Experimental or inactive (never activate without approval)

| Component                                           | Where                                    | State                                                                                            |
| --------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Question-quality assessment                         | `src/diagnosis/quality.ts`               | Kept, locked, unused                                                                             |
| Improvement tracker                                 | `src/learning/next/outcomes.ts`          | Experimental, locked                                                                             |
| Error-pattern reader, capability switches           | `src/learning/next/`                     | Inactive                                                                                         |
| Next diagnosis engine shadow (`NEXT_ENGINE_SHADOW`) | `src/learning/next/shadow.ts`            | Test view only; refused in production                                                            |
| MIF2 difficulty readers r1 and r2 (frozen code)     | `src/teaching/difficulty/` (in the app)  | Frozen, inactive, simulation only                                                                |
| First-day diagnostic research (EI engines)          | branch `wraggies-first-day-diagnostic`   | Branch only, never activated                                                                     |
| MIF3 strategy library, D1-D3 review players         | `src/teaching/mif3/`, `review/teaching/` | Review only                                                                                      |
| Teaching simulations T1, T2, v3, v4; S1 and DX      | `src/simulation/`                        | Simulation only                                                                                  |
| Living mascot (Skia 2.14.0, A1.15)                  | `mobile/livingMascot/switch.cjs`         | Dev and private test only; store builds off until the founder's phone check (`RELEASED = false`) |
| Photo recognition of homework                       | none approved                            | Inactive                                                                                         |

The r1/r2 code sits in the app's source tree but nothing in the app uses it. The EI engines exist
only on their research branch.

Still not approved for the app (archived status, "What is experimental" and the 10 December
2026 checkpoint): automatic referrals, new diagnostic conclusions, and mastery or retention
claims from the next engine or the simulations; changes to the live Brain, database or parent reporting without a founder decision. Approved
since: D1-D3 and engine v4.4/v4.5 teaching for the private release candidate (FD-0035) and the
MIF1.2 Brain change (FD-0024), and production defaults for approved features (FD-0040, above).

A guard test (`src/learning/next/shadow.test.ts`) fails if any app file outside
`src/learning/next` or the simulation imports the next engine. The preview-reset scripts of
`learners-mobile-development` must never be restored.

## Evidence rules that must not weaken

- **MIF1.2:** a first try inside the teaching window (the rest of that South African day and 6
  hours) after a lesson, hints, a journey sitting on the same skill or help earlier in the
  session is at most "Getting it", never "Can do it alone" or "Remembers it".
- An immediate check never counts as mastery.
- Grade 6 fractions mix-ups without enough question forms or questions are blocked from teaching
  journeys and keep the existing practice. On the candidate (checked 22 December 2026) that is
  eight: the six of the archived status (STOPS_AFTER_FIRST_STEP, ANSWERS_A_DIFFERENT_QUESTION,
  PART_TO_PART, FRACTION_UPSIDE_DOWN, EQUIV_CHANGES_ONE_PART, MIXED_CONVERSION) plus
  PERCENT_FROM_DIGITS and PERCENT_AS_PLAIN_NUMBER (no story question yet). Worked out by
  `mixUpBlocked` in `src/learning/packs/grade6-fractions.ts`.
- Ideas I1-I8 and their explanations A and B (`data/diagnostics/grade6_fractions_ideas.json`)
  are draft, awaiting teacher review.

## Protected baselines

- The frozen S1 simulation (`data/simulation/frozen/`).
- The frozen DX system, current freeze DX v2.3 (`data/simulation/frozen/dx-v2.3-manifest.json`):
  `npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts --check` must say "Frozen system
  intact".
- The sealed hidden test sets (`data/simulation/hidden/`, byte-exact; never read, reformat or
  edit). Every used set needs a new set to judge a changed engine.
- MIF2 held-out records and freezes (`data/simulation/difficulty/`, checksummed).
- Marking locks and `superseded` lists; migrations; curriculum versions, approvals and hold
  lists.
- Astra's approved art and its checksums (`docs/design/intelligent-teaching/`,
  `mobile/assets/`).
- Security, recovery and decision history (`docs/deployment-safety.md`, `docs/recovery/`,
  `docs/archive/`).

## Current priorities (founder, 22 December 2026)

**Since 1 January 2027 the first educational priority is Universal Educational Intelligence** (#6, FD-0123, FD-0124), with
Wraggies Marking Intelligence (#130). Coverage register: `docs/review/uei1/`; what comes next: `docs/specs/uei2-uei3-specification.md`.
UEI1, UEI2, UEI3 and the safeguards are on the preview (FD-0128). The next joined version is `feature/uei-next`. Since FD-0127 the work goes wide:
[docs/specs/uei-scale-plan.md](docs/specs/uei-scale-plan.md). Nothing of it is active.

1. One application and one permanent preview (`integration`, website and phone, one backend).
2. Same-day teaching (day-one teaching, engine v4.5).
3. Grades 1-7 expansion (teaching journeys).
4. Animated teaching (mascot teachers with React Native Skia).
5. Accuracy and assessment integrity.
6. Homework Helper.
7. Commercial and launch readiness.

Alongside: the business-grade consolidation
([directive](docs/founder/directives/2026-12-22-business-grade-consolidation.md)).

## Waiting for the founder

See the [dashboard](docs/founder/dashboard.md) "Decisions waiting for you" and
[docs/open-questions.md](docs/open-questions.md).

## Tests

- Before saying any stage is done: `npm run ci`, or one green full GitHub CI run on the same
  commit (`CLAUDE.md`, verification levels).
- Database and browser tests need Postgres and Docker; they are not run in every container.
  Three browser-test failures are known and deliberately not fixed yet.
- Simulation results come from made-up learners and are never evidence about real children.
