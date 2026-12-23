# A2: database changes move from the website build to an approved GitHub workflow

Status: **prepared on `learners-cra5a-academic-calendar`, not merged.** Founder review first
(approval A2, 17 December 2026: "subject to my review before anything is merged into integration").

## Why

Today every Vercel build on integration or main runs the database migrations and the content
import itself. For that, Vercel holds the database **owner** password, and so does the running
website. While the website is the owner, any website bug could switch off the new curriculum
guards (CRA5E.3 report, outstanding O2 and O3).

The fix has two halves:

1. A GitHub workflow, **Database changes**, does the migrations and the import. It gets the owner
   password only after you approve that run in GitHub.
2. The website build stops changing the database. It only checks, read-only, that the database
   already matches the code it is about to deploy, and stops (nothing deployed) when it does not.

## The switch: merging this changes nothing by itself

The build behaviour is chosen by one Vercel setting, `BUILD_DATABASE_CHANGES`:

| Value                    | What a Vercel build on integration/main does                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| not set (today), `build` | exactly what it does today: approval file, migrations, content import, test family, then the website                                                                                      |
| `workflow`               | **no database changes at all**. Reads the migration list and content version (one READ ONLY transaction). If anything is missing it stops before deploying and says which workflow to run |
| anything else (a typo)   | stops with a message. A typo never falls back to the build changing the database                                                                                                          |

Other branches' previews are unchanged in both modes: they never change the shared database.

So the order is: merge A2 (nothing changes) → set up the GitHub environments → run the workflow
once on preview to prove it → set `BUILD_DATABASE_CHANGES=workflow` in Vercel (Preview) → later the
same for Production → only then remove the owner password from Vercel (A6).

## What is in the package

| File                                       | What it is                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `scripts/build/database-readiness.ts`      | the switch, and the read-only "is the database ready for this commit?" check                                        |
| `scripts/build/database-readiness.test.ts` | 8 tests: default unchanged, typo refused, missing / unknown / unfinished / rolled-back migrations, content mismatch |
| `scripts/build/check-database-ready.ts`    | the same check as a command (the workflow's last step)                                                              |
| `scripts/build/check-database-approval.ts` | the existing approval-file rule (`deploy/database-approval.json`) as a command, reads files only                    |
| `scripts/vercel-build.ts`                  | uses the switch; with no setting, unchanged                                                                         |
| `.github/workflows/database-changes.yml`   | the workflow                                                                                                        |

Verified here (local PostgreSQL 17, made-up data only): the ready check says "ready" on a fully
built test database; on a database with migrations but no content it says
`content version in the database is none`; with one migration removed from the history it also
names that migration; exit code 1 in both. Unit tests, typecheck, lint and formatting pass.
The workflow cannot be run from here (GitHub starts a hand-run workflow only from the default
branch), so it is **not yet tested on GitHub**.

Full local rehearsal (17 December 2026, PostgreSQL 18.7, the version Neon reports):
`run-a2-rehearsal.sh`. It plays the whole sequence: a Vercel-style build that stops, a typo,
the approval check, the workflow's apply steps, the learner-data comparison, and the build again.
It passed:

- for integration plus only A2's files (nothing pending: the build passes at once, the apply job
  changes nothing);
- for this branch with the release candidate (the build stops, the apply job adds the two
  migrations, the build then passes and builds the website).

No learner or parent row changed in either run. How to test it on hosted services without risk
to the restored deployment: `a2-safe-testing-review.md`. Keeping the preview deployment from
being deleted: `preview-backend-retention.md`.

## The workflow, in plain words

You start it by hand in GitHub (Actions → Database changes → Run workflow) and fill in three boxes:
the target (preview or production), the Neon recovery point you made just before, and the full
commit code you mean to apply (so a later push cannot slip in). Then:

1. **checks** (no passwords): preview only from `integration`, production only from `main`; the
   commit matches; a recovery point is given; your approval file names this commit's content
   version for that target.
2. **apply**: waits for **your approval in GitHub**. Only then does it receive the owner password,
   applies migrations, imports the content (same import, same locks and the same question
   preflight as today's build), creates the made-up preview test family (preview only, only if its
   settings exist), and finishes with the read-only ready check.

Only one database change runs at a time. Nothing in it resets, drops or wipes a database.

The first run that applies the curriculum-verification release candidate is special: before it you
make the Neon recovery branch (A3), and it is followed by the role and verification steps in the
CRA5E.3 report (A4, A5). `docs/specs/cra5e3/proposed-workflows/database-migration.yml` keeps those
extra release-candidate checks (exact before/after fingerprints) for that run.

## What you would create in GitHub (after the merge, not now)

Repository → Settings → Environments → New environment, twice:

| Environment                   | Required reviewers | Deployment branches | Secrets                                                                                                                          | Variables                                                                    |
| ----------------------------- | ------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `database-changes-preview`    | you                | `integration` only  | `OWNER_DATABASE_URL`, `AUTH_SECRET`; optional `TEST_FAMILY_PARENT_EMAIL`, `TEST_FAMILY_PARENT_PASSWORD`, `TEST_FAMILY_CHILD_PIN` | `APP_URL`, `ALLOW_DRAFT_CONTENT=true`; optional `TEST_FAMILY_CHILD_NICKNAME` |
| `database-changes-production` | you                | `main` only         | `OWNER_DATABASE_URL`, `AUTH_SECRET`                                                                                              | `APP_URL`, `ALLOW_DRAFT_CONTENT=false`                                       |

- `OWNER_DATABASE_URL`: the owner connection string of that Neon database (direct, not pooled).
- `AUTH_SECRET` and `APP_URL`: the **same values** as Vercel uses for that environment. The preview
  import signs the demo admin's two-step secret with `AUTH_SECRET`; a different value would break
  the demo admin login.
- You paste these only into GitHub's own forms. Never into the chat.

Required reviewers on environments are free on public repositories. The existing `preflight`
environment is not touched.

## Honest limits and open points

- **Merge A2 on its own, without the release candidate.** A2's files apply cleanly onto
  integration (verified). A generic workflow run would otherwise also apply the release
  candidate's migrations without its A3 to A5 steps (`a2-safe-testing-review.md`, rehearsal B).
- **Not tested on GitHub.** First real use should be a preview run with no pending migrations (it
  then only re-imports nothing and checks), to prove the secrets and approval flow.
- The ready check reads `public._prisma_migrations`. Once the website uses its own restricted login
  (`learners_web`, A6), that login needs read access to that table, or Vercel's build keeps a
  separate read-only login for the check. To decide at A6.
- In `workflow` mode the made-up test family is created by the workflow, not by preview builds.
- If you ever need to go back: delete the Vercel setting (or set it to `build`), and the build does
  what it does today. That needs the owner password still in Vercel, so do it before A6.
- Principle 7 (founder, 17 December 2026): this workflow is now the only way learner tables change
  once the switch is on. Any migration that changes learner tables must also get a recovery and
  data-preservation review before its run (`docs/specs/cra-mtl-compatibility.md`, section 7).
