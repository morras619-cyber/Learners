# The two curriculum release migrations: local rehearsal (issue #20)

25 December 2026. Authority: FD-0093 (local, disposable databases only). **Nothing here ran against
a hosted database, and this record does not ask for or grant that.** The migrations are not on
`integration` and not in the consolidated candidate. They stay on
`learners-cra5a-academic-calendar` (fbaa85c) until the founder approves their own release run.

## Inventory

| Item                     | Migration                                                                             | What it does                                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curriculum verification  | `20270601090000_curriculum_verification`, SHA-256 below                               | Adds three empty tables (`learning_skills`, `learning_skill_equivalences`, `objective_numeric_scopes`), six columns on `curriculum_versions`, checks and trigger functions. No row is updated or deleted |
| Activation protection    | `20270601090100_curriculum_activation_guard`, SHA-256 below                           | A guard so that a curriculum version can be made active only when its approval facts are complete                                                                                                        |
| Backfill (separate step) | `docs/specs/cra5e1/proposed-backfill.sql` on that branch                              | Records the facts of today's "2026 ATP" version as grandfathered. Changes one row and writes one audit row                                                                                               |
| Roles (separate step)    | `proposed-roles.sql`                                                                  | Five limited database roles                                                                                                                                                                              |
| Seed change              | `src/db/seed.ts` on that branch                                                       | The import never activates a version by itself. **Not rehearsed again today**: that branch is old, and the change must first be carried onto today's code                                                |
| Active-version filter    | Already in the candidate (`src/learning/engine/store.ts`, `store-version.db.test.ts`) | Needs no migration                                                                                                                                                                                       |

Full SHA-256 values:

- `fb3142e44e28486090f9168e499bca3e18c272f80ffb4e69d46c8c0d6a2d18ba` (verification)
- `fe68822bfeaeb72bf4d23322912aa7df7ea2573eee246bc66a48c628f1fbe62d` (activation guard)

## Rehearsal 1: rules, refusals and recovery on small fixtures

A throwaway PostgreSQL 16.15 server, started for this and stopped afterwards. The baseline was
today's 39 migrations. Script: `docs/specs/cra5e1/tests/run-isolated.sh` on that branch, unchanged.

**54 of 54 checks passed.** Among them: 41 migration, 29 skill identity, 30 role, 20 reviewer
sign-off and 8 activation checks; the backfill refuses wrong facts, runs once and changes nothing
when run again; every rollback refuses when run in the wrong order or while recorded decisions would
be lost; a full backup taken before the migration restores to identical data; after a full round
trip the schema and permissions are identical to the start.

## Rehearsal 2: the real volume of content, with learner records

A copy of a database built by today's `integration` code: 58 tables, 23,408 questions, 427 rows of
made-up family and learner records, with one open teaching journey.

| Check                                                      | Result                                                                                                                |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Both migrations apply                                      | Yes                                                                                                                   |
| Existing rows changed, compared over every existing column | None, in all 58 tables                                                                                                |
| New tables                                                 | The three above, empty                                                                                                |
| New columns                                                | `curriculum_versions`: `registryId`, `academicYear`, `lifecycleStatus`, `isGrandfathered`, `recordHash`, `approvedAt` |
| Active curriculum versions afterwards                      | One, as before                                                                                                        |
| Backup taken before, restored into a new database          | Identical data and columns                                                                                            |

## Backup and recovery for a real run (proposal, for independent review)

1. The founder makes a Neon recovery branch just before the run and notes its name and time.
2. The read-only check confirms 39 migrations, one active version and the expected row counts.
3. The two migrations run through their own approved release workflow, never through the ordinary
   preview build.
4. The same comparison as in rehearsal 2 runs before and after. Any changed row stops the release.
5. The backfill and the roles are separate, later steps, each with its own check.
6. To go back: the tested rollback files, in the tested order; or, if anything is unclear, the
   recovery branch becomes the database again.

## Still open before a hosted run can be asked for

- The branch is far behind `integration`. The schema, seed change, activation test and workflow must
  be carried onto today's code and pass the full checks.
- The hosted server is PostgreSQL 18.7 (17 December rehearsals on 18 passed; today's was on 16).
- Independent review of this procedure.
- A separate, explicit founder approval for the hosted run.
