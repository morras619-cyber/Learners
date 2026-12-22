# Project status

**Read this first** at the start of any session, after `AGENTS.md`, `CLAUDE.md` and
`docs/learners-philosophy.md`. It says what is authoritative, what is experimental or inactive,
what is protected, and what comes next. Last updated: 22 December 2026.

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
| Teaching engine v4.3 (`TEACHING_ENGINE`)     | `src/learning/engine/` (off in production)       |
| One reteach policy (engine v4.4)             | `docs/specs/reteach-policy.md`                   |
| Founder approval of content                  | `docs/specs/founder-approval.md`, hold list      |
| Teaching journeys (data-driven)              | `data/journeys/`, `src/learning/journeys/`       |
| Phone app backend (same server as the site)  | `src/app/api/mobile/v1/`, `mobile/mobileApi.cjs` |

Founder-approved content is released to the private release candidate only (not to a hosted
database); held items are in `data/approval/hold-list.json`. Engine v4.4 runs only with draft
content or in the temporary test environment, and is refused in production
(`src/lib/config.ts`).

## Experimental or inactive (never activate without approval)

| Component                                           | Where                                    | State                                 |
| --------------------------------------------------- | ---------------------------------------- | ------------------------------------- |
| Question-quality assessment                         | `src/diagnosis/quality.ts`               | Kept, locked, unused                  |
| Improvement tracker                                 | `src/learning/next/outcomes.ts`          | Experimental, locked                  |
| Error-pattern reader, capability switches           | `src/learning/next/`                     | Inactive                              |
| Next diagnosis engine shadow (`NEXT_ENGINE_SHADOW`) | `src/learning/next/shadow.ts`            | Test view only; refused in production |
| MIF2 difficulty readers r1 and r2                   | `src/teaching/difficulty/`               | Frozen, simulation only               |
| First-day diagnostic research (MIF2 r2, EI engines) | branch `wraggies-first-day-diagnostic`   | Preserved, never activated            |
| MIF3 strategy library, D1-D3 review players         | `src/teaching/mif3/`, `review/teaching/` | Review only                           |
| Teaching simulations T1, T2, v3, v4; S1 and DX      | `src/simulation/`                        | Simulation only                       |
| Living mascot layer (`LIVING_LAYER_ON = false`)     | `mobile/livingMascot/`                   | Still poses until approved            |
| Early Help (`EARLY_HELP`)                           | `src/learning/early-help.ts`             | Outside production only               |
| Pizza Shop (`PIZZA_SHOP`)                           | `src/games/pizza/`                       | Test environment only                 |
| Photo recognition of homework                       | none approved                            | Inactive                              |

A guard test (`src/learning/next/shadow.test.ts`) fails if any app file outside
`src/learning/next` or the simulation imports the next engine. The preview-reset scripts of
`learners-mobile-development` must never be restored.

## Protected baselines

- The frozen S1 simulation (`data/simulation/frozen/`).
- The frozen DX system: `npx tsx --tsconfig tsconfig.json scripts/review/dx-freeze.ts --check`
  must say "Frozen system intact".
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
