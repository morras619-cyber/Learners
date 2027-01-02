# A2 review: can the sequence be tested without risk to the restored deployment or learner records?

Status: **review only (17 December 2026).** Nothing was merged, deployed or run against Neon,
Vercel or GitHub. Everything below that touches a hosted service needs your approval first.

## Short answer

**Yes.** It can be tested in three layers. Each layer needs no more exposure than the one
before, and the restored integration deployment is never involved:

1. **Locally, on copies of the database (done).** Both directions were rehearsed on
   PostgreSQL 18, the version Neon reports.
2. **On a Neon branch that only GitHub uses (your approval).** This is a copy-on-write copy of
   the database. Vercel never points at it, so the restored deployment cannot be affected.
3. **On the real preview database, with nothing pending (your approval).** The first real run
   applies nothing and only proves the passwords and the approval flow.

The release-candidate run (A3 to A5 in the CRA5E.3 report) comes only after these steps.

## What makes it safe, in plain words

- **Merging A2 changes nothing by itself.** Until you add the Vercel setting
  `BUILD_DATABASE_CHANGES=workflow`, the build behaves exactly as today.
- **A failed build never replaces a working deployment.** When a Vercel build stops, the previous
  deployment keeps serving. Every A2 stop happens before the website is built, so the restored
  deployment stays live.
- **The workflow only runs when you start it, and only after you approve.** It gets the owner
  password only inside the approved GitHub environment. You choose which database that
  environment points at, so for the test it can be a Neon branch.
- **Learner records are never deleted or rewritten.** The rehearsals compare every learner and
  parent row before and after:
  - the integration-plus-A2 run changed none;
  - the release-candidate run changed none (results below);
  - the only new rows were the made-up test family.

## Layer 1: local rehearsals (done, PostgreSQL 18.7)

Script: `docs/specs/cra5e3/run-a2-rehearsal.sh`. It runs on a local server only and uses made-up
data only.

### A. Integration plus A2 only, against a database built by integration (the planned first real run)

Evidence: `evidence/a2-rehearsal-integration-plus-a2-pg18.txt`.

| Step                                                          | Result                                                                              |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Database built by integration (`169afaf`)                     | 35 migrations; 23,408 questions, 1,498 topics, 7,276 objectives                     |
| Vercel-style build on integration with `workflow`             | read-only check: "Database ready for this commit"; database unchanged (checksum)    |
| Typo in the setting (`worklfow`)                              | stopped, database unchanged                                                         |
| Approval file: none / this content version / production       | refused / accepted / still refused                                                  |
| Workflow apply job: migrate, import, test family, ready check | nothing to migrate; import skipped (content unchanged); made-up family added; ready |
| Learner and parent rows                                       | all 480 unchanged; 10 new (the made-up test family only)                            |

Plus: A2's files apply cleanly onto integration by themselves. Typecheck, lint, formatting and the
unit tests pass (24 tests in `scripts/build/`).

- **Fixed while testing:** one A2 test assumed the release-candidate migrations were present. It
  now checks only the order and the first migration, so A2 can be merged without the release
  candidate.
- **One step not proven here:** the website build itself in this scratch copy. The copy borrows
  its packages from another folder, which Next.js refuses. Run B below builds the website in the
  real checkout.

### B. This branch (release candidate included), against a database built by the older code

Evidence: `evidence/a2-rehearsal-release-candidate-pg18.txt`.

**ALL A2 REHEARSAL CHECKS PASSED.**

| Step                                                                | Result                                                                                                                                                          |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database built by the code before the release candidate (`37802ac`) | 35 migrations; 23,408 questions, 1,498 topics, 7,276 objectives; 480 learner/parent rows                                                                        |
| Vercel-style build on integration with `workflow`                   | **stopped**, website not built; named both missing migrations and the content difference; database unchanged (checksum)                                         |
| Typo in the setting                                                 | stopped, database unchanged                                                                                                                                     |
| Approval file: none / this content version / production             | refused / accepted / still refused; database unchanged                                                                                                          |
| Workflow apply job                                                  | applied exactly the two release-candidate migrations; import passed its question preflight; made-up family added; ready check "ready"; still one active version |
| Learner and parent rows                                             | all 480 unchanged; 10 new (the made-up test family only)                                                                                                        |
| The same Vercel-style build again                                   | read-only check "ready", **website built** (exit 0); the build changed nothing in the database                                                                  |

**Finding: the generic workflow would also apply the release candidate.** If the release candidate
reached integration, an approved generic run would apply its two migrations without the extra
release-candidate steps:

- the Neon recovery branch (A3);
- the exact before/after fingerprints;
- the backfill and the role steps (A4, A5).

The rehearsal shows that run would not harm data. The active version stays active, and no learner
row changes. But it would skip checks we promised. So:

- merge A2 **without** the release candidate;
- keep the release candidate off integration until its own run is approved;
- run its first application through `proposed-workflows/database-migration.yml`, with the A3 to A5
  steps.

Your approval of each workflow run is the safety catch, and the run form shows the commit you are
approving.

### What the numbers say about Neon

The integration-built copy has **exactly** the topics (1,498) and objectives (7,276) that
ChatGPT read from Neon.

Neon has **8 more questions** (23,416 against 23,408):

- This is expected to be harmless. Imports never delete questions, so rows from earlier imports
  that the files have since replaced stay in the database.
- It is not checked from here, because reading Neon needs your approval.
- The A1 preflight does not count rows, so this does not affect its result.
- To confirm, ask for a read-only count of superseded or retired questions on Neon. That is a
  separate approval.

## Layer 2: a hosted rehearsal on a Neon branch (needs your approval)

1. **In Neon, create a branch from the main database.** Name it, for example, `a2-rehearsal`.
   - It is a copy-on-write copy, so it costs almost nothing until written.
   - Check your plan's branch limit first.
   - It contains copies of the made-up preview learner records. They stay inside Neon.
2. **Merge A2 into integration.** This changes nothing (see above). Also put the workflow file on
   `main`, because GitHub lists a hand-run workflow only from the default branch. The file
   is inert until someone starts it and you approve. Both merges need your approval.
3. **In GitHub, create the environment `database-changes-preview`** with you as required reviewer.
   Set `OWNER_DATABASE_URL` to the **branch's** owner connection string, not the main database's.
   `APP_URL` and `AUTH_SECRET` are the preview values. You enter them in GitHub's form only.
4. **Run "Database changes" for preview** from integration and approve it.
   - Expected: no migrations to apply, import skipped, ready check passes.
   - Optional: also run the read-only A1 preflight against the branch.
5. **Delete the Neon branch,** or keep it as a recovery point. Then point the environment's
   `OWNER_DATABASE_URL` at the main database for the real run (layer 3).

Vercel is never touched in layer 2:

- its settings still point at the main database;
- `BUILD_DATABASE_CHANGES` is still unset;
- the restored deployment keeps serving.

## Layer 3: the real preview database, nothing pending (needs your approval)

The same run as layer 2, step 4, against the main preview database. With nothing pending it
writes nothing to the database except the import lock and the content check, as every build
does today.

Only after that:

- set `BUILD_DATABASE_CHANGES=workflow` in Vercel (Preview); this is a Vercel settings change;
- watch one integration build stop or pass correctly;
- later, do the same for Production;
- only then (A6), remove the owner password from Vercel.

## Risks found and how they are handled

| Risk                                                                         | Handling                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Merging the whole CRA branch instead of A2 would bring the release candidate | Merge A2 as its own small change (its files apply cleanly onto integration; verified). The release candidate keeps its own A3–A5 steps                                                                    |
| The workflow file must be on `main` before it can be started                 | The file is inert; it needs your approval in GitHub and refuses preview from any branch but integration                                                                                                   |
| `AUTH_SECRET` or `APP_URL` in GitHub differ from Vercel's                    | Layer 2 shows it: the demo admin login would fail on the branch, not on the real preview                                                                                                                  |
| The first release-candidate run needs the backfill and role steps            | A generic run would apply its migrations without them (rehearsal B). Keep the release candidate off integration until its own run is approved; use `proposed-workflows/database-migration.yml` with A3–A5 |
| Vercel deletes the preview deployment again (retention)                      | Separate review: `preview-backend-retention.md` (draft pull request from integration to main)                                                                                                             |
