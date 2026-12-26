# 09 · Branch synchronisation

Status: Facts [CONFIRMED] with git on 12 December 2026 (second founder review). The branch strategy is **approved in principle**. Each merge and push needs your approval.

## The branches today

| Branch                         | Latest commit                                                                       | Owner            | Notes                       |
| ------------------------------ | ----------------------------------------------------------------------------------- | ---------------- | --------------------------- |
| `main`                         | b509fa9 "Initial commit" (3 Dec)                                                    | —                | Not used since the start    |
| `claude/hopeful-planck-40qwru` | e1a66ed (12 Dec)                                                                    | Claude           | Backend and education work  |
| `learners-mobile-development`  | **84588d1** (12 Dec), subject dashboards and term topic navigation (visual preview) | ChatGPT          | Never changed by Claude     |
| `integration`                  | d001ca4 (12 Dec)                                                                    | Shared, reviewed | Created 12 Dec from e1a66ed |

**First sync, already done (12 December, under your "1. Yes" approval of that day):**

- `integration` was created from e1a66ed and the mobile branch at **5f872cf** was merged in (merge commit 163f252), with no text conflicts.
- 5073a5f: root code-style checks skip `mobile/`; the 4 mobile backend files were reformatted (spacing only).
- d001ca4: the 5 mobile routes had a setting (`dynamic = "force-dynamic"`) that this Next.js version refuses, which broke the website build. It was removed (the routes are still dynamic). These are **shared files** (`src/app/api/mobile/**`); ChatGPT should take the same change on the mobile branch, by pulling from `integration` or by request.
- Checks: 3,850 of 3,850 unit tests; lint, types, format and build passed; 66 of 67 browser tests (the one failure is a known random flake in a Grade 1 English test, present before the merge).
- Both original branches were left untouched.

## Hidden conflicts (no text conflict, but things still break)

**Status on `integration` (12 Dec):** 1 fixed (5073a5f); 2 open, to be fixed in the route hardening (MI-3); 3 being fixed by Phase 0 and the new free database; 4 and 5 open (Phases 3 and 5). A sixth item was found and fixed: the `dynamic` route setting that broke the website build (d001ca4).

1. **Root code-style check fails on the mobile branch.**
   - `prettier --check` reports 35 files: the minified `mobile/*.js` and `*.cjs`, plus product-strategy docs that were later fixed on Claude's branch.
   - The 4 mobile backend files also fail prettier.
   - Root `eslint .` will also scan `mobile/`.
   - Fix: add `mobile/` to `.prettierignore` and to eslint's ignores, and format the 4 backend files.
2. **The mobile routes are not yet scanned by the access guard.** `access-checks.test.ts` requires known helpers such as `requireChild`. The mobile routes use the new `mobileBearer` / `mobileLearner` helpers, so either the guard learns these helpers or the routes call an approved one. This must be checked by running the test on the integration branch. [UNKNOWN until run]
3. **Vercel builds for the mobile branch fail.** This is the Neon suspension (document 07), not a code fault. Each push to either branch also triggers a preview build and uses database transfer.
4. **Avatar keys** match one-to-one today (10 buddies). If Claude renames or adds a buddy, the mobile `previewProfile.cjs` breaks quietly. A shared list, served from `/profile` or a JSON file, avoids this.
5. **The demo learner on mobile** ("Thabo", `demo-learner-1`) is not the seeded demo child. It is harmless, but it must be removed, not merged into real flows.

## Protected areas: never overwritten by Claude

- `mobile/**`: all screens, the Adventure dashboard, mascots, animations, art, `app.json` (Expo config, EAS project ID), the package files.
- `.github/workflows/mobile-ci.yml`, `mobile-preview.yml` (preview infrastructure).
- `mobile/.preview-request`.

Claude changes these **only** with your explicit approval for that change. Normally ChatGPT makes the change from Claude's written request.

**Shared files** (both sides may need them; changes go through a reviewed pull request):

- `src/lib/mobile-api.ts`
- `src/lib/mobile-device-api.ts`
- `src/app/api/mobile/**`
- `docs/mobile/**`
- `.prettierignore`
- `eslint.config.mjs`
- root `README.md`

## Second sync: exact procedure (prepared; **waiting for your approval**)

**Incoming:** the mobile branch moved from 5f872cf to **84588d1** (3 commits: f0bd370 "Request mobile preview", b79c655 "Add native Learning Centre preview and curriculum parity notes", 84588d1 "Add subject dashboards and term topic navigation preview"). Checked 13 December 2026: every changed file is under `mobile/`, and a trial merge with `integration` at 42045e4 has no conflicts.

| Changed file                                                                         | Change                                                                                            | Shared or protected? |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | -------------------- |
| `mobile/App.js`                                                                      | Learn tab and Practice Centre open the Learning Centre; sample practice renamed `sample-practice` | Protected (ChatGPT)  |
| `mobile/LearningCentre.js`                                                           | New screen: subject grid, Grade 6 fixtures, "design preview" notice                               | Protected            |
| `mobile/learningPreview.cjs`                                                         | 7 Grade 6 visual fixtures; empty for other grades ("never use these to determine eligibility")    | Protected            |
| `mobile/tests/learningPreview.test.cjs`                                              | Fixture tests                                                                                     | Protected            |
| `mobile/LEARNING-CENTRE.md`                                                          | Notes listing the website services to reuse                                                       | Protected            |
| (84588d1) `LearningCentre.js`, `learningPreview.cjs`, its test, `LEARNING-CENTRE.md` | Subject dashboards and term/topic navigation, still on visual fixtures                            | Protected            |
| `mobile/.preview-request`                                                            | Preview trigger                                                                                   | Protected            |

**No backend file, shared file or root configuration changed.** `git merge-tree` reports no conflicts.

**Steps (after your approval):**

1. `git fetch` all three branches; confirm the heads are still e1a66ed / 84588d1 / 42045e4 (`integration`). If anything moved, stop and report.
2. Confirm `integration` has no uncommitted work, so the merge is reviewed on a clean tree. (Phase 0 and the curriculum routes are already committed: 8e534fc, 42045e4.)
3. `git merge --no-ff origin/learners-mobile-development` into `integration`. Never use force-push, rebase, or a whole-tree `-X ours/theirs`.
4. **Security verification:**
   - list every changed file outside `mobile/`: expected none;
   - search the incoming files for secrets, tokens, URLs of real services and personal data: expected none;
   - confirm the app still holds no real answer keys beyond the labelled sample activity (already known; scheduled for removal in Phase 5);
   - confirm no new network calls or third-party SDKs (`mobile/package.json` unchanged).
5. **Regression tests:** root `npm run ci` (format, lint, types, unit and database tests, build, browser tests) and the mobile tests (`cd mobile && npm test`).
6. Write the sync report: commits, files, checks, results.
7. **Push `integration` only after you approve the report.**

**Rollback:**

- Before pushing: `git reset --hard` to the recorded pre-merge `integration` head. This affects only the local copy.
- After pushing: `git revert -m 1 <merge commit>` on `integration`, a normal new commit. No history is rewritten.
- The original branches are never touched, so either side can always be re-merged later.

## Recurring sync process (approved in principle)

1. `git fetch` both working branches.
2. Record each side's latest commit, the merge base, and `git diff --stat` per side since the last sync.
3. List shared files touched by both sides; if any, stop and report. Do not auto-resolve.
4. Only pushed work is synced.
5. Merge into `integration` (no force-push, no rebase of shared history).
6. Run both CIs on `integration`.
7. Write a one-page sync report; push after your approval.

**Working branches pull from `integration`** only when they need the other side's work. ChatGPT pulls the API contracts and shared-file fixes; Claude pulls only if backend files changed on the mobile side.

**Releases:** in the future, `integration` → `main` only for an approved release.

## What not to do

- Do not merge Claude's whole branch into the mobile branch, or the other way round, without this review. Your instruction is noted.
- Do not let either agent edit the other's protected area to "make CI green".
- Do not resolve conflicts in shared backend files by picking one side wholesale.
