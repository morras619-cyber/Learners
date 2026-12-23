# 18. Branch reconciliation strategy: integration curriculum vs mobile work (CRA4B step 7)

**Plan only. No merge, rebase, cherry-pick or push was performed for this step.**

## Current state

| Branch                                             | Role                           | Relationship                                       |
| -------------------------------------------------- | ------------------------------ | -------------------------------------------------- |
| `169afaf` (integration, founder-approved baseline) | Curriculum and web app         | Founder accepted as baseline for CRA4B             |
| `learners-mobile-development`                      | Mobile API and native-app work | Not an ancestor of 169afaf                         |
| merge base `db4eaf0`                               | Common ancestor                | Both branches diverged after it                    |
| `learners-2027-curriculum-audit`                   | Audit documents only           | Separate; do not merge into or move the audit work |

Founder instructions carried over: do not merge into main; do not move, merge or overwrite audit work; preserve all questions, templates, IDs and learner records.

## Principles

1. **Integration is the curriculum source of truth.** Curriculum content is taken from 169afaf, not re-typed.
2. **Mobile work is preserved as a whole.** Its approved changes are carried forward, not reduced to a summary.
3. **IDs are not renumbered.** Any conflict is resolved by keeping both IDs and adding a mapping, not by renaming.
4. **Small reviewable steps.** Each step is one commit that passes `npm run ci` on its own.
5. **No DB writes** during reconciliation. Schema changes go through migrations with their own approval.

## Overlap areas (from the earlier mobile reconciliation, 09)

| Area                                                                     | Overlap                                                   | Approach                                                                                           |
| ------------------------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Mobile curriculum API (`src/lib/mobile-curriculum.ts`)                   | Reads term numbers from topics                            | Keep the mobile endpoint shape; read term from the active version after the versioning change (17) |
| Mobile practice, checkup and lesson routes                               | Keyed by skill and objective codes                        | No change needed if codes are preserved                                                            |
| Mobile auth routes                                                       | Security hardening (MI-3 pending on the integration side) | Merge security changes first, then mobile features on top                                          |
| Deployment safety scripts (`mobile_reconcile.py`, preflight, seed locks) | Shared scripts                                            | Use `mobile_reconcile.py` as the reconciliation tool; review its output before each step           |
| Docs in `docs/mobile/integration`                                        | Staged by the integration work                            | Keep both; add a cross-reference page rather than rewriting either                                 |

## Recommended sequence

1. **Freeze**: record both branch heads and create backup tags (`backup/integration-<date>`, `backup/mobile-<date>`). No deletion.
2. **Inventory**: run `mobile_reconcile.py` in dry-run mode on a scratch branch created from 169afaf. Save the report to the audit folder.
3. **Security first**: bring the mobile auth changes in as a separate, reviewed commit. Tests: existing auth tests plus the family-scope test.
4. **Curriculum-neutral mobile changes**: bring mobile routes that do not read term data. Run `npm run ci` after each.
5. **Term-dependent mobile changes**: wait for the versioning and calendar changes (17). Do not bring these in before the calendar table exists.
6. **Verification**: full `npm run ci`, `test:db` on a non-production test database only, and the mobile preview build. Confirm learner data counts unchanged in a read-only check.
7. **Founder review** of the merged branch before any merge into main.

## Conflict rules

- Curriculum file conflicts: take the integration version, then re-apply the mobile change by hand if it is still needed.
- Question or template conflicts: never delete. Keep both; flag duplicates for educator review.
- Generated files (`prisma` client, `next typegen`): regenerate; do not hand-merge.
- Lock files: take the newer one, then run `npm ci` and check the diff.

## Verification checklist per step

- `git status` clean except the intended files
- `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`
- No `process.env` added (use `getConfig()`)
- No model ID in repository files
- Data inventory updated for any schema change

## Not in scope here

Merging, pushing to integration or main, or any deploy. Each needs founder approval after the steps above.
