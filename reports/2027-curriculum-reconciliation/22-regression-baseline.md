# 22. Regression baseline (CRA4B step 10)

Recorded on the audit worktree (`/home/user/learners-2027-audit`, branch `learners-2027-curriculum-audit`). Logs were written under `/tmp/claude-0/cra4b/baseline/` (session scratch, not committed). No runtime code, DB, questions or curriculum were changed.

## Results

| Check                  | Command                                                        | Result                                                                                                                                                                                                                                               |
| ---------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install                | `npm ci`                                                       | Pass (715 packages; deprecation warnings only)                                                                                                                                                                                                       |
| Lint                   | `npx eslint .`                                                 | **Pass** (exit 0, no output)                                                                                                                                                                                                                         |
| Format                 | `npx prettier --check .`                                       | **Fail** (exit 1, before fix): 12 audit files only (reports 00, 01, 04, 05–11, 12 JSON, and `scripts/audit2027/maths_generator_sample.ts`). Fix: `npx prettier --write` on those files, then re-check. Re-run after fix: pass (all files formatted). |
| Generated types        | `npx next typegen`                                             | Pass                                                                                                                                                                                                                                                 |
| Typecheck              | `npx tsc --noEmit`                                             | **Pass** (exit 0) after fixing one type error in the audit script                                                                                                                                                                                    |
| Unit tests             | `npx vitest run --project unit`                                | 93 files; 2683 tests passed; **1 failed under load**: `src/simulation/dx3/dx3.test.ts` "reproduces the frozen system exactly…" (5000 ms timeout). Ran while lint, prettier and tsc were running concurrently.                                        |
| dx3 re-run alone       | `npx vitest run --project unit src/simulation/dx3/dx3.test.ts` | **Pass** 8/8 (exit 0). Not skipped or disabled.                                                                                                                                                                                                      |
| Maths generator sample | `npx tsx scripts/audit2027/maths_generator_sample.ts 200`      | Completed (104,400 samples, 0 errors; see 19)                                                                                                                                                                                                        |

## Not run, and why

| Check                   | Reason                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run test:db`       | Needs `TEST_DATABASE_URL`. No database writes were allowed in CRA4B.                                                                 |
| `npm run test:e2e`      | Needs database and running server. Not run.                                                                                          |
| `npm run build`         | Not run in this pass; build traffic and the audit scope do not need it. To run before any merge (18).                                |
| `npm run ci` as a whole | Its `typecheck` step runs `prisma generate`, which rewrites tracked generated files. The equivalent steps were run directly instead. |

## Known issues

1. Prettier failed on audit files only (fixed with prettier --write on those files; re-check passes). Not a runtime issue.
2. The dx3 timeout is load-sensitive (5 s limit). Flag for the owner: consider a longer timeout or a faster test, but do not change it silently (it is a protected baseline in the project rules).
3. `npm run test:db` and `test:e2e` have not been run on this branch in CRA4B; their last status is from the integration branch.

## Baseline statement

Non-destructive checks pass except the Prettier formatting on audit files and a load-sensitive dx3 timing test that passes alone. The regression baseline for CRA4B is this record plus the integration commit 169afaf.
