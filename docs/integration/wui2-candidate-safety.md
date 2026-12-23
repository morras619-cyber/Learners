# WUI2 — Unified candidate: safety before the first push

Date: 17 December 2026. Founder approval: WUI2, same day. Central issue: #2.

## The candidate

- Branch: `wraggies-unified-candidate`.
- Based on: `integration` at `169afaf6e14432e8e0173e99a35e2a3a3d037d01`. This was the pinned
  checkpoint, re-confirmed on GitHub before the branch was created.
- Purpose: the single place where the reconciliation steps in
  `docs/integration/wui1-reconciliation-audit.md` (section 10) are combined and verified.
- It is never merged into `integration` or `main` without the founder's explicit approval
  (WUI7).

## Safeguards in the first commit (before any push)

Each safeguard works on its own:

1. **Vercel deployments switched off for this branch.** `vercel.json` sets
   `git.deploymentEnabled["wraggies-unified-candidate"] = false`. Vercel reads `vercel.json`
   from the commit it is deploying, so this takes effect from the first push. No Vercel setting
   was changed.
2. **The ignore step never builds it.** `scripts/build/vercel-ignore.mjs` lists the branch in
   `NEVER_BUILD_BRANCHES`, so even if a build started it would be skipped.
3. **The build may not write to the database from this branch.** This safeguard was already in
   integration. `scripts/build/database-branches.ts` allows database changes only from
   `integration` and `main`. Any other branch is built against the database as it is.
4. **The A2 workflow refuses this branch.** Once A2 is added, `database-changes.yml` is manual
   only. It accepts only `preview` from `integration` and `production` from `main`, after the
   founder approves the run in a GitHub environment.

The CRA branch (`learners-cra5a-academic-calendar`) received safeguards 1 and 2 in commit
`fbaa85c`.

## GitHub workflow triggers (checked 17 December 2026, integration 169afaf)

| Workflow                                          | Runs on                                                       | Secrets                            | Runs for the candidate?              |
| ------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------- | ------------------------------------ |
| `ci.yml` (parallel jobs since the WUI2 CI review) | every push; pull requests from forks; manual                  | none; a throwaway Postgres per job | **yes: safe** (local databases only) |
| `bmr3-reading-reconciliation.yml`                 | push `learners-reading-reconciliation`; PR into `integration` | none                               | no                                   |
| `bmr3-regenerate-review.yml`                      | push `learners-reading-reconciliation` (one path)             | none                               | no                                   |
| `bmr4-hosted-preflight.yml`                       | push `integration` (own file only)                            | `PREFLIGHT_*` (read-only role)     | no                                   |
| `bmr7-content-compatibility.yml`                  | push / PR for `integration`, `learners-mobile-development`    | none                               | no                                   |
| `m2-reconciliation-validation.yml`                | push `learners-m2-reconciliation`, `integration`              | none                               | no                                   |
| `mascot-inventory.yml`                            | push `learners-mobile-development` (mascot paths)             | none                               | no                                   |
| `mobile-ci.yml`                                   | push `learners-mobile-development` (mobile paths)             | `Expo`                             | no                                   |
| `mobile-preview.yml`                              | push `learners-mobile-development` (preview request)          | `Expo`                             | no                                   |
| `question-preflight.yml`                          | push `integration`; manual                                    | `PREFLIGHT_*` (read-only role)     | no                                   |

`scripts/build/workflow-safety.test.ts` enforces this on every CI run:

- no workflow uses `pull_request_target`;
- any workflow that uses a secret must name its branches, without wildcards, and never name an
  isolated branch;
- `ci.yml` uses no secrets and only a `localhost` database.

Note for later steps: BMR7 does not run automatically on the candidate. Its checks are run by
hand on the candidate during WUI3 (mobile reconciliation).

## The draft pull request integration → main (preview retention)

Checked before opening it:

- **GitHub Actions:** a pull request into `main` starts only `ci.yml`, with a local database
  and no secrets. BMR3 and BMR7 run only for pull requests into `integration` or
  `learners-mobile-development`.
- **Vercel:** Vercel builds pushed commits. Opening a pull request pushes nothing. Integration's
  latest commit already has its deployment status. If Vercel ever rebuilt integration's
  commit, it would follow the same rules as a normal integration push: the ignore step, then the
  approval-file and content-fingerprint gate. Unchanged content imports nothing.
- **Merging** would be the dangerous step, because `main` may write to the production database
  through the build. The pull request is opened as a **draft**, which GitHub cannot merge until
  it is marked ready. It must not be merged.
