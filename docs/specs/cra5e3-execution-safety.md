# CRA5E.3 Execution Safety Closure

**Status: for founder approval. Nothing has been executed against the shared Neon database.** No
Neon recovery branch was created, no backfill run, no curriculum version activated, nothing
deployed, nothing merged into integration or main, CRA6 not started, and no mobile branch touched.
Every database result below comes from local, throwaway `*_test` databases on PostgreSQL 16.15
and 17.12 in this session's container.

Founder decisions recorded for this stage (17 December 2026):

1. The curriculum record fingerprint (`recordHash`) covers only protected, immutable fields; mutable
   quality and review notes are excluded (already so in `src/curriculum/version-record-hash.ts`;
   unchanged here).
2. Only authenticated `cra6-reviewer` and `founder` identities may approve skill meanings; numeric
   reviewers may not. Now enforced by database roles, not by the `approvedBy` text (section 2.3).

Legend: **Verified** means run here with the result shown in the evidence file. **Outstanding** means
not done, with the reason.

---

## 1. CRA5E.3.1 Release completeness

### What was built

| Item                                                                                                                                                                                                                      | Where                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Release-candidate migrations, exact copies of the tested stage files (psql-only lines removed)                                                                                                                            | `prisma/migrations/20270601090000_curriculum_verification`, `prisma/migrations/20270601090100_curriculum_activation_guard` |
| Guard test that the migrations stay identical to the stage files                                                                                                                                                          | `src/curriculum/cra5e1-proposal.test.ts` ("release candidate migrations are exact copies")                                 |
| Prisma schema reconciled with the migration (new fields, enums, tables, three login columns)                                                                                                                              | `prisma/schema.prisma`                                                                                                     |
| Seed change required by the activation guard: on a fresh database the seed activates "2026 ATP" only together with its legacy facts (registry id, year, status, grandfathered, record hash); it refuses any other version | `src/db/seed.ts` (`legacyActivationFacts`)                                                                                 |
| Test fixtures corrected: version fixtures that are made active are now approved, with dates; a new activation-guard test                                                                                                  | `src/db/schema.db.test.ts`, `src/db/seed-activation.db.test.ts`                                                            |
| Superseded CRA5E.2 files removed (`proposed-schema.prisma` now lives in `prisma/schema.prisma`; `run-db-compat.sh` replaced by `docs/specs/cra5e3/run-db-suite.sh`)                                                       | `docs/specs/cra5e2/`                                                                                                       |

The migrations sit only on this CRA branch. Only integration and main builds may run migrations
against the shared database, and only after the database approval file names them
(`scripts/build/database-branches.ts`, `deploy/database-approval.json`; both unchanged).

### Verified

| Check                                                                                                                                                                                   | Result                                     | Evidence                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Fresh installation, PG16 and PG17: `prisma migrate deploy` applies all 37 migrations; `prisma migrate diff` against `prisma/schema.prisma`                                              | No difference detected (both)              | this report; reproduced by `run-db-suite.sh` (prints the count)                                    |
| Existing-database upgrade, PG16 and PG17: database built by the code before the release candidate (35 migrations + its seed, demo family included), then upgraded in the proposed order | ALL UPGRADE CHECKS PASSED (13 checks each) | `docs/specs/cra5e3/evidence/upgrade-path-pg16.txt`, `upgrade-path-pg17.txt`; `run-upgrade-path.sh` |
| ... migrate applies exactly the two release-candidate migrations; the active version stays active (the guard fires only on turning active)                                              | pass                                       | same                                                                                               |
| ... backfill gives "2026 ATP" exactly the legacy facts; a second run changes nothing (one audit row)                                                                                    | pass                                       | same                                                                                               |
| ... the new seed (forced full import) changes no version id, name, `isActive`, `createdAt` or fact; 2027 not active                                                                     | pass                                       | same                                                                                               |
| ... every learner and parent row identical before and after the upgrade                                                                                                                 | pass                                       | same                                                                                               |
| ... no schema drift after the upgrade                                                                                                                                                   | pass                                       | same                                                                                               |
| Isolated SQL rehearsal (migration, skill identity, reviewer authentication, roles, backfill, guard, every rollback, refusals, round trip)                                               | PG16 and PG17: 54 checks each, ALL PASSED  | `docs/specs/cra5e1/tests/last-run.txt`, `last-run-pg17.txt`                                        |
| Full database test suite as owner on PG17                                                                                                                                               | see section 3 table                        | `docs/specs/cra5e3/evidence/db-suite-owner-pg17.txt`                                               |

---

## 2. CRA5E.3.2 Credential isolation

### 2.1 Today

Vercel holds `DATABASE_URL` and `DATABASE_URL_UNPOOLED`. Vercel gives the same variables to the
build and to the running website. The build runs `prisma migrate deploy` and the seed, so these must
be the database owner's credentials. **So today the running website connects as the owner**, which
can change or drop any table and could switch off any trigger, including the new activation guard
and reviewer checks. The protections built in CRA5E.1B to CRA5E.3 only bite once the website stops
using the owner login. (The website code itself never uses `DATABASE_URL_UNPOOLED`; only the seed's
import lock does: `scripts/db/seed.ts`.)

Other facts found (read-only GitHub API calls):

- The repository is **public**. Its code, SQL and these documents are visible to anyone; none
  contains a secret (checked: no password, token or connection string is committed).
- **`main` and `integration` have no branch protection and no rulesets.** The "branch guards" that
  exist are in the build itself (`scripts/build/database-branches.ts`, `scripts/build/vercel-ignore.mjs`)
  plus the database approval file. They are unchanged by this stage.

### 2.2 Proposed separation (three credentials, plus the existing read-only one)

| Credential           | Database login                                                                                                                  | Member of                                                                                                     | Can                                                                                                                    | Lives only in                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Website              | `learners_web` (new)                                                                                                            | `learners_app`                                                                                                | read curriculum; read/write learner and parent data; change only the review status of topics, objectives and questions | Vercel `DATABASE_URL` (pooled). `DATABASE_URL_UNPOOLED` removed from Vercel                                                                                                          |
| Curriculum reviewers | `learners_founder_login`, `learners_cra6_reviewer_1`, `learners_numeric_reviewer_1` (named by role and number, never by person) | `learners_founder` / `learners_cra6_reviewer` / `learners_numeric_reviewer`, each also in `learners_reviewer` | insert and update verification records only; approvals checked by database role                                        | the reviewer's own password manager; used from the reviewer's machine only. Never in Vercel or GitHub                                                                                |
| Migration (owner)    | the Neon owner login (normally `neondb_owner`)                                                                                  | owns the schema                                                                                               | everything                                                                                                             | GitHub environment `database-migration` secret `OWNER_DATABASE_URL`, released to a job only after the founder approves that run. Removed from Vercel; password rotated after removal |
| Preflight (existing) | `learners_preflight`                                                                                                            | none                                                                                                          | read curriculum, three answer-table id columns, two migration-history columns                                          | GitHub environment `preflight` (unchanged)                                                                                                                                           |

Why this is safe for the website: section 3 runs the whole application test suite with the app
code connected as a login that is only in `learners_app`.

### 2.3 Reviewer approval enforced by authenticated roles (decision 2): verified

`docs/specs/cra5e1/proposed-reviewer-authentication.sql` (part of the release-candidate migration):

- `approvedBy` / `verifiedBy` still say which reviewer role acted, but a trigger now checks that
  the **logged-in database user** actually holds that role's group: approving a skill meaning as
  `founder` needs membership of `learners_founder`; as `cra6-reviewer`, of `learners_cra6_reviewer`.
  `numeric-reviewer` can never approve a skill meaning (the CHECK constraint refuses the name; the
  trigger refuses the role).
- The database records which login decided (`approvedByLogin`, `reviewedByLogin` = `session_user`).
  A value supplied by the caller is discarded and the column cannot be rewritten later.
- Deprecating a skill also needs the cra6-reviewer or founder role; verifying a numeric scope needs
  the named reviewer's role; rejecting needs any reviewer role.
- The website role (`learners_app`) cannot write these tables at all.

Tested in `docs/specs/cra5e1/tests/70-reviewer-auth.sql` (R1 to R8: plain reviewer, numeric reviewer,
cra6 reviewer, founder, forged login values, deprecation, scopes, links, website role), on PG16 and
PG17. Rollback (`rollback-reviewer-authentication.sql`) refuses while any recorded login exists.

Caveat, stated plainly: a superuser passes every membership check. Neon's owner is not a superuser,
but it can create roles and grant itself membership. The owner credential is therefore the one
that must be kept out of everyday use, which is what 2.2 does.

### 2.4 Proposed GitHub Actions migration workflow (investigated, not installed)

`docs/specs/cra5e3/proposed-workflows/database-migration.yml`, kept outside `.github/workflows`, so
it cannot run. In outline:

1. Started by hand only (`workflow_dispatch`); target `preview` only from `integration`, `production`
   only from `main`; the founder types the exact commit SHA and the recovery-branch name.
2. Job `preflight` (existing `preflight` environment, read-only login): the database approval file
   must name the target; then `hosted-preflight.sql` must match the expected fingerprint exactly.
3. Job `migrate` (new `database-migration` environment, **required reviewer: the founder**; free on
   public repositories): `prisma migrate deploy`, then `proposed-roles.sql`, then the preflight again,
   which must match the expected post-release fingerprint, or it stops with "founder decides: R1".
4. One database writer at a time (shared concurrency group).
5. No database dump is ever uploaded as a workflow artifact: artifacts of a public repository can be
   downloaded by other people. The recovery point is a Neon branch the founder creates.

Needed before it can be used (each a separate approval; none done):

- a code change so Vercel builds stop running migrate and seed once the owner credential leaves
  Vercel (otherwise the build fails on the restricted login), and a matching seed job in the workflow;
- the workflow moved into `.github/workflows` on integration, and the `database-migration`
  environment created with the founder as required reviewer, limited to `integration` and `main`;
- if the Neon–Vercel integration injects database variables automatically, check that it does not
  put the owner credential back (to be checked in the Vercel and Neon dashboards by the founder).

Recommended, free, founder's choice: a ruleset on `main` and `integration` (no force-push, no
deletion, CI must pass). Not changed here.

---

## 3. CRA5E.3.3 Restricted application compatibility

Runner: `docs/specs/cra5e3/run-db-suite.sh restricted`. It builds a fresh test database with all
migrations, applies `proposed-roles.sql`, creates a throwaway login that is only in `learners_app`,
and runs the whole database suite with the **app code under test connected as that login**. A
separate owner connection (`TEST_ADMIN_DATABASE_URL`, `adminDb()` in `src/db/test-helpers.ts`) is
used only for migrations, the curriculum seed, emptying tables between tests, and curriculum
fixtures.

| Run                                                   | Server        | App code connects as                           | Result                                                 | Evidence                                                            |
| ----------------------------------------------------- | ------------- | ---------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------- |
| Owner (as CI does today), release candidate included  | PG17.12 local | database owner                                 | 45 files, **1334 of 1334 passed**                      | `docs/specs/cra5e3/evidence/db-suite-owner-pg17.txt`                |
| Restricted, first run                                 | PG16.15 local | throwaway login, member of `learners_app` only | 1331 of 1334 passed; 3 failures, all test-side (below) | `docs/specs/cra5e3/evidence/db-suite-restricted-pg16-first-run.txt` |
| Restricted, final clean run after the test-side fixes | PG16.15 local | throwaway login, member of `learners_app` only | 45 files, **1334 of 1334 passed**                      | `docs/specs/cra5e3/evidence/db-suite-restricted-pg16.txt`           |

The restricted run's login is created for the run and removed afterwards; no login is left in the
group. PG16 and PG17 give the same grants and behaviour for everything used here (the isolated
rehearsal passes identically on both).

### What failed under the new permissions, and how it was resolved

- **Test fixtures that write curriculum** (create versions, topics, questions; import topic maps,
  names, diagnostics, question files; reset statuses). These are setup, not website operations:
  the website never imports curriculum. They now use the privileged test connection (`fixtures`
  in 14 test files; `seedCurriculum(adminDb())` in 36). The functions under test still receive the
  restricted connection.
- **Website operations: none needed a new grant.** The one curriculum write the website does, the
  admin review-status change (`src/curriculum/status.ts`), is covered by the existing column grant
  (`status`, `reviewedById`, `reviewedAt`, `updatedAt` on topics, objectives, questions).
- **Two test-only causes, also resolved in the tests, not with grants:** a preflight test read
  the migration history table (`_prisma_migrations`), which the website never reads (only the
  read-only preflight login does, and it has its own narrow grant); and a content-version test
  stored and cleared the content version, which only the seed does, as owner. Both tests now do
  that step through the privileged connection; the functions under test still run restricted.
  **Least-privilege outcome: no grant was added to `learners_app`.**

Areas covered by the suite run as the restricted login: practice and marking (`src/practice`,
`src/questions`), mastery and the learning engine (`src/learning`), learning journeys
(`src/learning/engine/sitting`, `store`), XP and missions (`src/practice/activities`, `src/missions`),
parent dashboards (`src/dashboard`), device linking and the mobile API (`src/lib/mobile-*`),
consent, export and account deletion (`src/lib/child-data`, `src/authorization`), family isolation
(`src/authorization.db.test.ts`), calendar, study plans, practice tests and notifications.

---

## 4. CRA5E.3.4 Recovery verification

### 4.0 PostgreSQL 18 (Neon reports 18; added 17 December 2026): verified locally

The hosted Neon project reports PostgreSQL 18, so the PG16 and PG17 rehearsals were repeated on a
local PostgreSQL 18.7 server. It ran with PG18.7 client tools, with no changes to the release
candidate.

| Check                                                                           | Result on PG18.7                                   | Evidence                                       |
| ------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------- |
| Read-only preflight (psql): owner, read-only login, after the release candidate | fingerprints identical to PG16 and PG17            | `cra5e3/evidence/preflight-pg18-*.txt`         |
| A1 dashboard preflight                                                          | 0 STOP before, 13 STOP after the release candidate | `cra5e3/evidence/preflight-dashboard-pg18.txt` |
| Existing-database upgrade                                                       | ALL UPGRADE CHECKS PASSED                          | `cra5e3/evidence/upgrade-path-pg18.txt`        |
| Backup and restore rehearsal (PG18 `pg_dump`/`pg_restore`)                      | ALL RECOVERY CHECKS PASSED                         | `cra5e3/evidence/recovery-pg18.txt`            |
| Full database suite as the restricted login (`learners_app`)                    | 45 files, **1334 of 1334 passed**                  | `cra5e3/evidence/db-suite-restricted-pg18.txt` |
| A2 end-to-end rehearsal (both directions)                                       | ALL A2 REHEARSAL CHECKS PASSED                     | `cra5e3/evidence/a2-rehearsal-*-pg18.txt`      |

**One difference found and fixed.** PostgreSQL 18 lists each NOT NULL rule as its own constraint
(`pg_constraint.contype = 'n'`); 16 and 17 do not. The preflight's constraints fingerprint would
therefore have said STOP on Neon, although nothing was wrong.

- Fix: both preflight queries now leave those rows out. They are still covered by the columns
  fingerprint (`attnotnull`).
- The expected digests are unchanged on 16 and 17, and PG18 now matches them, so
  `proposed-workflows/database-migration.yml` needs no change.
- No migration in the release candidate depends on the difference.

### 4.1 PostgreSQL 17 backup and restore rehearsal: verified

With PostgreSQL 17.12 client tools (`pg_dump`, `pg_restore`, `psql`; conda-forge packages unpacked
to a scratch folder, nothing installed system-wide) against a 17.12 server: restore-point dump,
restore into a new database, data digests of every protected table equal, pre-migration schema
back, exactly one active version, and the full round-trip schema-and-grants comparison. 54 checks,
all passed (`docs/specs/cra5e1/tests/last-run-pg17.txt`). The CRA5E.2 gap (version 16 tools could
not dump a 17 server) is closed.

### 4.2 Recovery ladder (least damaging first)

| Level                                                                      | When                                             | What                                                                                                                                                                                                                                                                                | Learner activity after the recovery point                                                  |
| -------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| R1 Roll back with scripts                                                  | the release candidate misbehaves; data intact    | in this order: `rollback-roles.sql` (after the website is back on the owner login), `rollback-activation-guard.sql`, `rollback-data.sql`, `rollback-reviewer-authentication.sql`, `rollback-skill-identity.sql`, `rollback-schema.sql`. Each refuses if it would lose recorded work | untouched: the scripts never touch learner tables. Verified in the round trip (PG16, PG17) |
| R2 Re-import curriculum                                                    | curriculum content damaged, structure fine       | run the seed from the same commit; imports never reword, keep ids and codes                                                                                                                                                                                                         | untouched                                                                                  |
| R3 Restore the recovery point into a new branch, carry learner data across | the database is unusable and R1/R2 cannot fix it | see 4.3                                                                                                                                                                                                                                                                             | kept: whole learner schema copied from the live branch                                     |

Never overwrite the live branch. R3 builds a new branch and switches the website to it only after
the checks pass; the old branch stays as evidence.

### 4.3 R3 rehearsed: keeping learner activity written after the recovery point (verified)

`docs/specs/cra5e3/run-recovery-rehearsal.sh`, PostgreSQL 17.12, ALL RECOVERY CHECKS PASSED
(`docs/specs/cra5e3/evidence/recovery-pg17.txt`):

1. T0: a database built by today's code (35 migrations + seed), dumped (stands in for the Neon
   recovery branch).
2. Live: release candidate, backfill and new seed applied; then learner activity after T0 (a new
   practice session with 10 attempts, a profile update).
3. Recovery: T0 restored into a new database; in **one transaction** the four curriculum keys that
   point at `app.users` (reviewer and "added by" columns) are set aside, the restored learner tables
   are emptied, the live learner data is loaded, and the keys are added back, which re-checks every
   row.
4. Result: every learner table identical to the live database (row digests of all 34 tables),
   attempts after T0 present (215 to 225), curriculum exactly as at T0 (23,408 questions, no
   release-candidate columns), one active version, 35 migrations.

Why this works without timestamps (many learner tables, including attempts, have none): the release
candidate never changes the shape of any learner table (checked in the rehearsal), so the live
learner schema can be copied whole. If learners answered questions added after T0, the load fails
safely on the foreign key; then re-run the seed (R2) on the new branch first. Only standard owner
commands are used (no superuser-only option), so it works with Neon's owner login.

Found while rehearsing, now handled: curriculum tables reference `app.users`, so learner tables
cannot simply be emptied (PostgreSQL refuses), and emptying them with CASCADE would wipe
curriculum rows. The rehearsed procedure handles this explicitly.

---

## 5. CRA5E.3.5 Final verification

### 5.1 Hosted read-only preflight: prepared and rehearsed locally; NOT run against Neon

`docs/specs/cra5e3/hosted-preflight.sql` covers server version, ownership, roles, the proposed
groups, active curriculum versions, release-candidate absence, migration history, a schema
fingerprint of `app` and `curriculum` (columns, constraints, indexes, triggers, functions, enums),
and open connections. Read-only transaction, rolled back, 20 s per statement, catalog reads only.
Expected values: `docs/specs/cra5e3/hosted-preflight-expected.md`. Rehearsed as the read-only
login and as the owner on PG16 and PG17 (identical fingerprints), and after the release candidate
(fingerprint changes as expected): `docs/specs/cra5e3/evidence/preflight-*.txt`.

**Not run against Neon:** this session has no Neon credentials, and the Neon host is not
reachable from this container. It must be run by the founder (psql with the `learners_preflight`
password) or by the proposed workflow.

### 5.2 Complete CI suite

Run locally against PostgreSQL 17.12 with the same settings as `.github/workflows/ci.yml`
(evidence: `docs/specs/cra5e3/evidence/ci-pg17.txt`):

| Step                                                     | Result                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| Formatting, lint, type check                             | pass (and again after the test fix below)                  |
| Unit and database tests (`vitest run`, both projects)    | **144 files, 4311 of 4311 passed**                         |
| Production build                                         | pass (67 pages)                                            |
| Browser end-to-end tests (production build, two servers) | **67 of 67 passed** (third run, freshly migrated database) |

How the browser tests got there, stated plainly:

1. First run: all browser tests failed to start. The container's preinstalled Chromium did not
   match the project's Playwright version; the config's documented `PW_CHROMIUM_PATH` setting fixed
   it. Not a test or application failure.
2. Second run: 64 of 67. Two admin log-in failures were caused by my local runner (a new random
   `AUTH_SECRET` per run, while the demo admin's two-step secret was stored under the previous
   one); CI uses one fixed secret, and both passed in the third run. The third failure was real
   and date-dependent: since CRA5A (school calendar, commit `ce5de57`) a new child is correctly
   offered nothing new during school holidays, and 17 December is a holiday, so the daily-missions
   test, which assumed a school day, found no adventure card. **Fixed in the test only**
   (`e2e/daily-missions.spec.ts`: the parent first marks an "in class now" topic for every subject
   the child takes, so the test works on any date). The rest of that test, including the seeded
   "Something new" step, is unchanged.
3. Third run: 67 of 67.

Correction (CRA5E.3 follow-up, 17 December 2026): an earlier draft of this section reported an open
question, that marking an "in class now" topic for every subject made the adventure card disappear.
That was wrong. The cause was my own test: it counted the subject boxes before the page had drawn
them, so it chose nothing, and the page still said "Saved." With the count made after the form is
visible, all seven subjects of the Grade 4 test child work and the card appears. There is no
application fault. The test now chooses every subject (and checks at least four were found), and
three new planner tests (`src/missions/plan.test.ts`) cover school holidays with every subject in
class. Details: `docs/specs/holiday-missions.md`, section 1.

---

## 5a. Follow-up after the founder's review (17 December 2026)

A0 approved; shared-database execution remains no-go. Prepared since, on this branch only:

- **A1**: step-by-step Neon website instructions, no PowerShell:
  `cra5e3/a1-neon-dashboard-preflight.md`, with the one-SELECT query
  `cra5e3/hosted-preflight-dashboard.sql` (rehearsed: 0 STOP before, 13 STOP after the release
  candidate, PostgreSQL 16 and 17).
- **A2** (for review, not merged): `cra5e3/a2-database-changes.md`. A Vercel setting
  `BUILD_DATABASE_CHANGES=workflow` stops builds changing the database; the "Database changes"
  GitHub workflow does it with founder approval. Without the setting nothing changes.
- Daily-missions "every subject" note corrected (section 5, run 2): a test race, no app fault.
- Holiday missions design and CRA/MTL compatibility: `holiday-missions.md`,
  `cra-mtl-compatibility.md` (with a new learner-schema recovery-review guard, principle 7).

## 6. Execution order, rollback conditions and founder approvals

Each step names its own approval. Nothing below has been done.

| #   | Step                                                                                                                                                                                                                   | Who                             | Approval                            | Stop / roll back if                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| 0   | Approve this report; decide branch rulesets                                                                                                                                                                            | founder                         | **A0**                              |                                                                   |
| 1   | Run the hosted read-only preflight (5.1) and send the output                                                                                                                                                           | founder                         | A1 (read-only run)                  | any no-go row in `hosted-preflight-expected.md`                   |
| 2   | Land the execution tooling on integration: release-candidate migrations, seed change, build change (no migrate/seed in Vercel), migration workflow, environment `database-migration` with founder as required reviewer | Claude prepares, founder merges | **A2** (merge)                      | CI not green on integration                                       |
| 3   | Create the Neon recovery branch (preview database first) and note its time                                                                                                                                             | founder                         | **A3**                              |                                                                   |
| 4   | Run the migration workflow for **preview**: preflight, approval, migrate, roles, post-check                                                                                                                            | founder approves the run        | **A4**                              | post-check fingerprint differs: R1                                |
| 5   | Backfill on preview (`proposed-backfill.sql`, legacy hash and row count)                                                                                                                                               | founder                         | **A5** (separate, decision D5)      | any refusal: nothing changed; investigate                         |
| 6   | Create `learners_web` (password from the password manager, Neon SQL Editor); switch Vercel preview `DATABASE_URL` to it; remove `DATABASE_URL_UNPOOLED` from Vercel; redeploy                                          | founder                         | **A6**                              | site errors: switch the variable back (instant), then investigate |
| 7   | Rotate the owner password (old copies in Vercel history become useless); store it only in the GitHub environment                                                                                                       | founder                         | A6                                  |                                                                   |
| 8   | Hands-on check of the preview site (practice, marking, parent dashboard, device link, consent, export, delete)                                                                                                         | founder                         |                                     | any failure: step 6 rollback; then R1 if schema-related           |
| 9   | Repeat steps 3 to 8 for **production** after at least one quiet day on preview                                                                                                                                         | founder                         | **A7**                              | as above                                                          |
| 10  | Create reviewer logins (CRA6 preparation)                                                                                                                                                                              | founder                         | **A8**, and only with CRA6 approval |                                                                   |

Not part of this plan and still needing their own approval: activating any curriculum version
(2027 stays inactive), CRA6.

---

## 7. Go / no-go

**Recommendation: NO-GO for executing anything on the shared Neon database now. GO for the next
two approval steps only: A1 (founder runs the read-only hosted preflight) and A2 (land the
execution tooling on integration through review).**

Why not GO for execution yet (each is an outstanding requirement, not a known defect):

| #   | Outstanding                                                                                                                                                                                        | Why it blocks                                                                                                                          | Closed by      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| O1  | Hosted read-only preflight not run on Neon (no credentials or network here)                                                                                                                        | everything verified here assumes Neon matches the expected fingerprint (35 migrations, one active version, no release-candidate parts) | A1             |
| O2  | The website still connects as the database owner; `learners_web` does not exist on Neon; owner password not rotated                                                                                | while the website is the owner, the new guards can be switched off by any website bug                                                  | A6, step 7     |
| O3  | Build change (no migrate or seed inside Vercel builds) and the migration workflow are designed but not written into the build or `.github/workflows`; `database-migration` environment not created | without them, removing the owner credential from Vercel breaks integration and main builds                                             | A2             |
| O4  | No branch protection or ruleset on `main` and `integration` (public repository)                                                                                                                    | anyone with push rights could change what the build runs against the database                                                          | A0 (founder)   |
| O5  | Whether the Neon–Vercel integration re-injects the owner credential is unknown                                                                                                                     | would silently undo O2                                                                                                                 | founder, at A6 |
| O6  | Neon recovery branch not created; R3 rehearsed locally only                                                                                                                                        | the recovery point must exist before any write                                                                                         | A3             |

What is verified and supports going ahead to A1 and A2: the release candidate installs fresh and
upgrades an existing database with no drift and no change to any learner row (PG16 and PG17); the
isolated SQL rehearsal passes on both versions (54 checks each); reviewer approval is enforced by
authenticated database roles; the whole app database suite passes with the app code connected as
the restricted website role, with no new grant; backup, restore and the learner-preserving recovery
were rehearsed with PostgreSQL 17 tools; and the full CI suite passes locally on PostgreSQL 17
(5.2), after a date-dependent browser test from CRA5A was fixed.

Not part of this recommendation, each needing its own approval: activating any curriculum version
(2027 stays inactive), merging into integration or main, deploying, and CRA6.
