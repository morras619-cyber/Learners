# WUI2 — CI efficiency review and risk-based testing

Date: 17 December 2026. Founder request: faster development without lowering quality. Central
issue: #2. This document records measurements and changes on `wraggies-unified-candidate` only.
Other branches keep their own `ci.yml` until the candidate is approved and merged (WUI7).

## 1. Measurements (before)

### GitHub, CRA branch, commit d5a5ea1 (run 50046501136), one job, all steps in sequence

| Stage                                   |         Time |
| --------------------------------------- | -----------: |
| Set-up, checkout, Node, `npm ci`        |         ~40s |
| Playwright browser install              |          21s |
| `format:check` (Prettier over the repo) |          89s |
| `lint`                                  |          24s |
| `typecheck`                             |          24s |
| `test`: unit and db together            | **40.3 min** |
| `build`                                 |          38s |
| `test:e2e` (67 browser tests)           |      5.4 min |
| **Total**                               |  **~49 min** |

Inside `test`:

- **db project:** 45 files, run one at a time by design. The files add up to 37 minutes.
  - 34 of the files reload the whole curriculum before they start. That takes about 40 seconds
    each on GitHub.
  - `src/curriculum/names.db.test.ts` reloads it before each of its 12 tests: 7.5 minutes. Its
    tests change curriculum rows, so the reloads are needed for correctness as the file is written
    now.
  - Other slow files: `exists-queries` 141s, `session` 85s, `mobile-curriculum` 81s, `import` 80s.
- **unit project:** 102 files, 6.5 minutes of work. It runs at the same time as the db project and
  competes with it for the processor. On its own the unit project takes **67 seconds** locally
  (2,701 tests).

Local full CI on the candidate (PG17, this machine) took 29 minutes: tests 22 minutes, browser
tests 5 minutes. All 4,026 tests and 67 browser tests passed.

### Wasted and duplicate runs (GitHub, 16–17 December)

- Of 38 CI runs, **32 came from `wraggies-first-day-diagnostic`**. That branch pushes commits
  one by one, sometimes four in the same minute, and each push started a full CI.
  - All 32 failed after about 2.5 minutes at the format check.
  - No run was cancelled when a newer push superseded it.
- **The CI for `bc04439` (a documents-only commit) ran for 43 minutes and failed.** Two CPU-heavy
  unit tests (`questions/formats.test.ts`, `simulation/dx3/dx3.test.ts`) exceeded the 5-second
  default timeout while the db tests loaded the same processor. Nothing was wrong with the code.
- `ci.yml` ran on both `push` and `pull_request` for every branch. With draft PR #3 open, every
  push to `integration` would run the full 49-minute CI twice.
- Locally I ran the full CI and then GitHub ran it again for the same commit. That doubled the
  waiting time without adding any safety.

### What is not a bottleneck

- **Dependency caching:** `npm ci` already uses the npm cache (15–20 seconds). The browser
  install takes 21–33 seconds. Caching either would save under 30 seconds per run.
- **Build:** 38 seconds.

## 2. Changes made on the candidate

All of these keep **exactly the same checks as `npm run ci`**. No test was removed, skipped or
weakened.

1. **Parallel jobs** (`.github/workflows/ci.yml`). Each job gets its own throwaway Postgres
   container:

   | Job         | Runs                                            | Notes                                                     |
   | ----------- | ----------------------------------------------- | --------------------------------------------------------- |
   | `static`    | format, lint, typecheck                         | always                                                    |
   | `unit`      | all unit tests                                  |                                                           |
   | `db`        | db tests in **5 shards**                        | each shard has its own database, so they cannot interfere |
   | `e2e`       | migrations, production build, all browser tests |                                                           |
   | `ci-result` | one status                                      | green only when every job this level needs passed         |

   The repository is public, so GitHub's standard runners are free. Parallel jobs cost nothing.

2. **Cancel superseded runs:** a newer push to the same work branch cancels the older run.
   **`integration` and `main` never cancel**, so every commit there is verified in full.
3. **No duplicate pull request runs:** a pull request from a branch of this repository is already
   tested by its push run. Pull requests from forks still run in full.
4. **Light runs for documentation and graphics only** (`scripts/build/ci-scope.mjs`):
   - When every changed file is documentation or a picture that no code or test reads, only
     `static` runs (format, lint, typecheck).
   - Always full:
     - `integration` and `main`;
     - a branch's first push;
     - manual runs;
     - any change to code, content, schema, migrations, workflows, settings, `public/`, mobile
       code, agent instructions, or the documents tests read (`docs/review`, `docs/sources`,
       `docs/standards`, `docs/specs/master-teaching-library`).
   - **Guard:** `scripts/build/ci-scope.test.ts` fails if app code or any test starts reading a
     `docs/` or `design/` path that the rule would treat as light. I checked that the guard
     fails when a tested folder is removed from the rule.
5. **Unit test timeout 30 seconds** (`vitest.config.mts`). This stops the false failure seen on
   `bc04439`. A timeout only limits how long a test may take; every assertion still runs.
6. **Local shortcuts** (`package.json`):
   - `npm run check:quick`: format, lint, typecheck, unit tests. About 3 minutes locally.
   - `npm run test:related -- <files>`: Vitest runs the tests that import the changed files.

**Expected GitHub time for a full run: about 12–13 minutes instead of about 49.**

| Job                                                | Estimate                  |
| -------------------------------------------------- | ------------------------- |
| Longest db shard (the one with `names.db.test.ts`) | ~11 min plus 1 min set-up |
| Browser tests                                      | ~7.5 min                  |
| Static checks                                      | ~3 min                    |

The first push of the candidate measures the real figure (section 5).

## 3. Risk-based testing tiers

| Change                                                                                                                                        | Local check before pushing                                                                                 | GitHub on the work branch |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------- |
| Documentation or graphics only (no tested document)                                                                                           | `npx prettier --check <files>`                                                                             | **light**: static only    |
| One feature (code or tests)                                                                                                                   | `npm run check:quick` plus `npm run test:related -- <files>`, plus the db test files of the touched module | **full**, parallel        |
| Database, migrations, `prisma/`, `scripts/db`, auth or family scoping, marking, question or curriculum content, learner-data export or delete | the above plus the touched module's db tests **locally against PostgreSQL**                                | **full**, parallel        |
| Workflows, Vercel or build settings                                                                                                           | the safety tests (`scripts/build/*.test.ts`)                                                               | **full**, parallel        |

**Mandatory full CI** (all GitHub jobs green on the exact commit, `ci-result` success):

- every push to `integration` and `main` (automatic, never cancelled);
- the end of every WUI reconciliation step, before it is reported done;
- WUI6 combined verification;
- every release candidate and every database-change approval.

Separate from CI, and run as before at the right checkpoints:

- PG18 rehearsals;
- migration and recovery rehearsals;
- restricted-role db suite;
- BMR7 content compatibility;
- the A2 local end-to-end rehearsal.

**Local full `npm run ci` is no longer repeated for every commit.** It is kept for:

- database-version or recovery rehearsals, where the local server version matters;
- times when GitHub is unavailable;
- when the founder asks for it.

CLAUDE.md says "`npm run ci` must pass before saying a stage is done". GitHub's full level runs
exactly those commands, split into jobs. I propose to read the rule as "the full CI (GitHub
`ci-result` at full level, or local `npm run ci`) must pass". Changing CLAUDE.md is the founder's
decision.

## 4. Not changed, proposed next (needs a decision)

1. **Fast curriculum snapshot for db tests (largest remaining gain).**
   - Load the curriculum once per database. Then restore it with a copy from a snapshot schema, in
     seconds, instead of re-importing it about 40 times (about 21 minutes of the 37).
   - Tests that check the import itself (`names`, `import`, `seed-activation`) keep using the real
     import.
   - Expected effect: db shards about 3–4 minutes, full GitHub run about 8 minutes.
   - This changes test infrastructure, so it is proposed with a QA review (`qa-engineer`) and a
     check that every test still passes and still fails when it should.
2. **Other branches:**
   - The new `ci.yml` helps only on the candidate until it reaches `integration`.
   - The diagnostic branch still starts a full CI for every pushed commit. Recommendation for its
     authors: push in batches, or copy the `concurrency` block into that branch's `ci.yml`.
3. **Prettier and ESLint caches** (`--cache`, kept with `actions/cache`): about 1 minute saved in
   `static`. `static` is not the slowest job, so this is low priority.
4. **Require `ci-result` on `main` and `integration`** in GitHub branch rules. This is a
   repository setting, so it is the founder's to make; recommended only.

## 5. Measured after

Candidate commit `5ef8cae`, GitHub run 50064656474, first push, so the full level ran.
**Result: success in 9.0 minutes from start to finish** (13:31:57 to 13:40:59 UTC), against about
49 minutes before.

| Job                              |    Time | Result                       |
| -------------------------------- | ------: | ---------------------------- |
| scope                            | 0.2 min | full                         |
| static (format, lint, typecheck) | 2.2 min | passed                       |
| unit                             | 1.9 min | 96 files, 2,701 tests passed |
| db shard 1                       | 6.8 min | 9 files, 146 tests           |
| db shard 2                       | 8.6 min | 9 files, 663 tests           |
| db shard 3                       | 8.0 min | 9 files, 338 tests           |
| db shard 4                       | 3.8 min | 8 files, 90 tests            |
| db shard 5                       | 6.3 min | 8 files, 92 tests            |
| e2e (migrate, build, browser)    | 7.8 min | 67 passed                    |
| ci-result                        | 0.0 min | success                      |

**Nothing was dropped.**

- The db shards ran 43 of 43 files and 1,329 tests.
- Unit plus db made 4,030 tests: the 4,026 from the local full run on `17dad13`, plus the 4 new
  CI-scope tests.
- All 67 browser tests ran.

Vercel created no deployment and posted no status for the candidate's commits, so the
`deploymentEnabled: false` safeguard works.

## 6. Required checks: a light or skipped run must never count (founder request, WUI2)

**Finding: with `ci.yml` alone, a required check could be met without the full CI.**

- GitHub reports a job that is skipped by its `if` condition as **success**. A required check in
  that state does not block a merge.
- **Skipped run.** A pull request from a branch of this repository skips its own `ci-result` (to
  avoid running CI twice). Requiring `ci-result` would accept that skipped check.
- **Light run.** A documents-only push run posts a green `ci-result` on the same commit. A pull
  request whose head commit only had a light run could therefore show a green `ci-result`.

**Fix** (candidate, `ci-required.yml`). The check to require is **`required-full-ci`**.

- It runs only for pull requests into `integration` or `main`. A push run can never create a
  check with this name, light or skipped.
- It always runs the CI workflow at the full level (`force_full`), whoever opened the pull
  request.
- It has `if: always()`, so it is never skipped. It fails unless the full CI succeeded **and**
  reported level `full`.
- `ci.yml` no longer runs its own skippable pull-request run for `integration` or `main`.
- `scripts/build/workflow-safety.test.ts` enforces each of these points on every CI run.

**Before enforcing it in branch rules (a GitHub setting, the founder's decision):**

- `ci-required.yml` takes effect for pull requests into `integration` only once it is on
  `integration`. The first pull request from the candidate into `integration` (WUI7) is the live
  proof. Check that `required-full-ci` appears on it, runs every job, and that no other check
  named `required-full-ci` exists on that commit.
- Only then add `required-full-ci` (not `ci-result`) as the required check for `integration` and
  `main`.
- Direct pushes to `integration` always run the full CI and never cancel, but branch rules are
  what stop an unverified merge.

## 7. Founder efficiency directive (18 December 2026)

Approved and applied on `wraggies-unified-candidate`:

- **Verification levels 1 to 3** (CLAUDE.md, "Verification levels"). Level 3 stays the full
  GitHub CI; a lighter check never satisfies a full or release gate.
- **Candidate workflows run only when what they read changes** (push to the candidate only; pull
  requests into integration always run in full):
  - `candidate-mtl-library.yml`: `docs/specs/master-teaching-library/**`, `review/**`, itself.
  - `candidate-mobile-verification.yml`: `mobile/**`, `src/**`, `data/**`, `prisma/**`,
    `scripts/**`, `docs/mobile/**`, package files, the Vitest config, itself.
- **CI treats `.github/test-environment-request` as light** (`scripts/build/ci-scope.mjs`), so
  starting a temporary test environment costs only the static checks.
- Measured before (recent candidate runs): CI average 8.5 min (longest 14.5), mobile verification
  2.1 min, Master Teaching Library 0.5 min, test environment 2.2 min. Each trivial push started
  about 11 runner-minutes of checks; a test-environment request now starts the environment and
  the static CI checks only.

Unchanged: the WUI2 workflow-safety test, protected and frozen-file checks, marking lock,
security tests, full CI for every push to integration and main, and the required full CI for
pull requests into them.
