# CRA5E.2 execution-readiness report

**Status: for founder approval. Nothing has been executed against any shared database.** No Neon
recovery branch was created, no backfill run, no curriculum activated, nothing deployed or merged,
and no mobile branch touched. Every database result below comes from local, throwaway `*_test`
databases.

> **CRA5E.3 note.** `docs/specs/cra5e2/proposed-schema.prisma` and `docs/specs/cra5e2/run-db-compat.sh`
> were superseded and removed in CRA5E.3: the schema is now in `prisma/schema.prisma` (release
> candidate, CRA branch only) and the suite runner is `docs/specs/cra5e3/run-db-suite.sh`. See
> `docs/specs/cra5e3-execution-safety.md`.

Founder decisions recorded in this stage (16 December 2026):

1. **Wraggies Learning Navigator**: documented as a vision only
   (`docs/product-strategy/14-wraggies-learning-navigator.md`). Not implemented in CRA5E or CRA6.
2. **Role-based database protection**: designed and tested (`proposed-roles.sql`).
3. **Skill review**: a skill starts `proposed`; only a curriculum reviewer role approves it, with
   evidence; duplicate meanings are refused; an approved skill's meaning is frozen.
4. **Equivalence relationships**: the direction of every relation is written into the database
   (`COMMENT ON TYPE`) and the proposed Prisma schema. Read it as
   "<curriculum row> IS <relation> <learning skill>".

## 1. Verified results

### 1.1 Migration and rollback on PostgreSQL 16 (local)

`docs/specs/cra5e1/tests/run-isolated.sh`, result in `tests/last-run.txt`: **50 of 50 steps
passed**, including 107 individual SQL checks.

| Database | What it proved                                                                                                                                                                                                                                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A        | Migration and skill identity apply on the real schema built from `prisma/migrations`. Test 20: 41 checks (no existing value changes; CHECKs; complete evidence paths; guard trigger). Test 40: 29 checks (decisions 3 and 4). Test 50: 29 checks (roles). Rollbacks refuse while data exists. Roles roll back cleanly. |
| B        | Backfill refusals (missing/malformed hash, wrong count, drift), idempotent re-run, one audit row. Activation guard (test 60, 8 checks). Recovery in order: data rollback, guard rollback, schema rollback. After recovery every protected column matches the pre-migration digests.                                    |
| D        | **Restore rehearsal**: a full `pg_dump` taken before the migration restores into an empty database with identical data digests, the pre-migration schema and exactly one active version.                                                                                                                               |
| C        | Round trip of every stage and its rollback (migration, skill identity, backfill, activation guard, roles): the `pg_dump` of schema and grants is identical to the baseline.                                                                                                                                            |

### 1.1b PostgreSQL 17.12 (local, same scripts)

Run after the founder's one-time approval of the binary setup step. Result in
`tests/last-run-pg17.txt`.

- **Every SQL check passes on 17.12**: test 20 (41), test 40 (29), test 50 (29), test 60 (8);
  backfill refusals and re-run; data, guard, schema and role rollbacks; digests after recovery.
- **4 runner steps fail, all for one tooling reason**: the only local client tools are version 16,
  and `pg_dump` 16 refuses to dump a 17 server. The failing steps are database B's restore-point
  dump and the three database D restore checks that depend on it. Database C's `pg_dump`
  comparison also cannot run (it compared two empty outputs), so it was replaced on 17 with a
  catalog comparison.
- **Catalog round trip on 17** (every stage applied, then every rollback): columns, constraints,
  indexes, triggers, functions, enum types and default privileges are identical to the baseline,
  and no grant to any `learners_*` role remains. The only difference is how "owner-only access"
  is written: before, the access list was empty (meaning the default, owner only); after the role
  rollback it lists the owner explicitly. Who can do what is the same.
- **App database suite on 17 with the migration and skill identity applied**: 44 files, 1,330 of
  1,330 tests passed (`docs/specs/cra5e2/run-db-compat.sh migrated`, local server only).
- Not verified on 17: the restore rehearsal itself (needs `pg_dump`/`pg_restore` 17).

### 1.2 Activation protection

- **Layer 1 (privileges)**: the everyday app role has no write access to `curriculum_versions`
  (test 50: activate, approve, grandfather and insert all refused with "permission denied").
- **Layer 2 (trigger, `proposed-activation-guard.sql`)**: even the owner cannot activate a version
  unless it is `approved` with `approvedAt`, or is the grandfathered legacy row. Grandfathering
  cannot be given to any other row (test 60).
- The guard is a separate stage, applied after the backfill, because today's seed activates
  "2026 ATP" on a fresh database and must change in the same release.

### 1.3 Reviewer permissions and restricted application access (test 50)

| Role                               | Can                                                                                                                                                                            | Cannot (verified)                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Owner (migration credential)       | everything; used only by builds and migrations                                                                                                                                 | n/a                                                                                                                                                                                                                      |
| `learners_app` (website)           | read the curriculum; read and write learner data (practice session, answer, mastery, audit insert all verified); change only review status on topics, objectives and questions | write versions, scopes, skills or links; TRUNCATE; disable triggers; `session_replication_role`; create, alter or drop tables or constraints; change objective text; delete curriculum; change the append-only audit log |
| `learners_reviewer` (CRA6 tooling) | read the curriculum; insert and update scopes, skills and links (the guard triggers still decide what may change)                                                              | delete; TRUNCATE; replica mode; disable triggers; read learner data; change versions or objective status                                                                                                                 |

Every runtime raw SQL statement in the app was checked: all touch only app tables the app role may
use. The one owner-only statement (`COMMENT ON SCHEMA`, the content fingerprint) runs only in the
build-time seed. The running app uses only `DATABASE_URL`; the owner connection
(`DATABASE_URL_UNPOOLED`) is used only by migrations and the seed.

### 1.4 Skill identity and relationships (test 40)

- A skill starts `proposed`. Approval needs `approvedBy` in (`cra6-reviewer`, `founder`), a date
  and a review evidence file. A personal name, `numeric-reviewer` or a folder path is refused.
- Approved meaning is frozen: subject, title, description and approval fields cannot change; the
  key never changes; delete refused; active cannot go back to proposed; deprecated is final.
- Duplicate meaning: the same title (ignoring case and extra spaces) in the same subject is
  refused while the first is not deprecated.
- **Links cannot cross subjects** (checked for objective and check-up skill links), and a verified
  link needs an approved skill. Links are never deleted; the relation of a link cannot change.
- Cross-version `same_skill` links for the same objective code in two versions are accepted and
  leave mastery untouched (evidence eligibility, not mastery transfer).

### 1.5 Evidence paths

The database accepts only a complete `docs/` or `data/` file path ending in a file extension (no
`..`, hidden folders, double slashes, trailing slash, leading space, other folders, over 300
characters). Ten refusals are tested in SQL. `src/curriculum/evidence-path.ts` uses the identical
expression (a unit test compares it with the SQL text) and adds what the database cannot see: the
file must exist, be a regular file and stay inside the repository (symbolic links checked). The
CRA6 import must call `checkEvidencePath` before writing.

### 1.6 Backfill hash

- `recordHash` = SHA-256 of the canonical JSON (sorted keys, no spaces) of the registry record's
  **frozen fields** (id, academicYear, grades, subjects, sources).
- Legacy value: `61442939b2912aa63ba6c1aeb079891b8c1f8e36cd13242edb7f173e97f00c68`, from
  `npx tsx scripts/curriculum/version-record-hash.ts`, confirmed independently with Python, and
  pinned in a unit test.
- **Change from the CRA5E.1 note** ("hash of the registry record"): the whole record includes
  quality notes that are meant to change. Hashing them would make the stored value look like
  drift after any routine edit. Please confirm this change.

### 1.7 Prisma reconciliation

`docs/specs/cra5e2/proposed-schema.prisma` (the current schema plus the new fields, enums and
models; `prisma/schema.prisma` is unchanged) passes `prisma validate`. `prisma migrate diff`
from a database carrying the proposed SQL to the proposed schema reports **"No difference
detected"**.

SQL-only items (Prisma cannot express them; they live in the SQL files and are tested there):
all CHECK constraints; partial unique indexes (`objective_numeric_scopes_live_key`, the four
`learning_skill_equivalences_*_live_key` and `*_home_key`); the expression index
`learning_skills_title_key`; the four trigger functions and their triggers; the activation guard;
the `EquivalenceRelation` type comment; all grants and roles.

**Ordering requirement found:** a diff from the migrated database to the _current_ schema
proposes dropping every new table and column. The `prisma/schema.prisma` change must therefore
ship in the same release as the migration, and `npm run db:migrate` (`prisma migrate dev`) must
never run against a database carrying the proposed SQL with the old schema. `prisma migrate
deploy` (what the build uses) does not diff and is safe.

### 1.8 Cross-version lookups

- Production: `src/learning/engine/store.ts` looked up a check-up skill by code alone; with a second
  version holding the same code it could pick the wrong one. **Fixed** (active version only). A new
  database test (`store-version.db.test.ts`) **passes with the fix and fails without it**.
- Every other production lookup was reviewed and is already version-scoped.
- All 34 code-only lookups in test files now name the active version.

### 1.9 Backward compatibility with the Practice Centre

The app's full existing database test suite (44 files, current Prisma client, unchanged) was run
twice on fresh local databases built by `prisma migrate deploy`: once on today's schema, and once
with the proposed migration and skill identity applied (`docs/specs/cra5e2/run-db-compat.sh`).

| Run                                            | Files | Tests | Result     |
| ---------------------------------------------- | ----- | ----- | ---------- |
| Today's schema (baseline)                      | 44    | 1,330 | all passed |
| With the proposed migration and skill identity | 44    | 1,330 | all passed |

The results are identical test for test, including practice rounds and help, mastery, XP, phone
practice, practice tests, check-ups, journeys, calendars, consent, export and delete, and the
cross-family authorisation tests. The first full run showed two failures in
`src/curriculum/import.db.test.ts`, in **both** modes. My own version-scoping change caused them:
those tests import into a version that is not active. I corrected them to use the imported version,
and that file then passed 12 of 12 in both modes.

Two environment notes: the suite needs `APP_URL` and `AUTH_SECRET`; the runner sets the same
throwaway test values CI uses (a fresh random secret each run). Each run takes about 37 minutes.

### 1.10 Other checks

- Data inventory updated (`docs/data-inventory.md`, "Proposed curriculum verification fields").
- Guard test `cra5e1-proposal.test.ts` updated: 23 checks over the proposal files.
- Unit suite, lint, format and typecheck: see the stage report.

## 2. Outstanding requirements (not verified, or needing a decision)

1. **PostgreSQL 17 restore rehearsal.** All SQL checks pass on 17.12 (section 1.1b), but the
   backup-and-restore rehearsal needs version 17 client tools, which are not available here. On
   execution day the Neon recovery branch is the real restore point; if a `pg_dump` copy is also
   wanted, it must be taken with client tools that match Neon's server version.
2. **Neon's PostgreSQL version and roles** must be read (read-only) at execution. Neon's
   `neondb_owner` is not a superuser; the tests assume the owner owns every table, which must be
   confirmed on the hosted database.
3. **Credential split at execution** (needs your decision on where secrets live): create a login
   `learners_web` in `learners_app`, set the website's `DATABASE_URL` to it, keep the owner only in
   `DATABASE_URL_UNPOOLED` for builds. On Vercel both variables are visible to the running app
   unless scoped; whether the owner credential can be kept out of the runtime is a hosting
   decision to flag.
4. **Seed and schema change ship with the activation guard.** Today's seed activates "2026 ATP" on
   a fresh database, and four database test files create active versions directly; they must set
   `lifecycleStatus`/`isGrandfathered` once the guard exists. Not yet written (it is a code change
   for the execution stage).
5. **Skill approver roles** (`cra6-reviewer`, `founder`): please confirm. `numeric-reviewer` may
   verify numeric scopes and links but not approve skill meanings.
6. **Hash definition change** (section 1.6): please confirm.
7. **The database test suite runs as the owner**, so the role limits are proved by the SQL test 50
   (including Practice Centre writes as `learners_app`), not by the whole app suite. Running the
   app suite as `learners_app` is possible later but needs the test reset to run as the owner.
8. **Backfill row count** (`expected_versions`) comes from one read-only count at execution.

## 3. Recovery procedure (for execution day; nothing done yet)

1. Founder creates the Neon recovery branch immediately before execution (decision D2).
2. Apply in order, each as its own step: migration, skill identity, backfill (with the hash above
   and the counted rows), activation guard (with the seed change), roles (then switch credentials).
3. If something is wrong, undo in reverse: switch the website back to the owner credential,
   `rollback-roles.sql`, `rollback-activation-guard.sql`, `rollback-data.sql` (same hash and
   count), `rollback-skill-identity.sql` (refuses while skills or links exist),
   `rollback-schema.sql` (refuses while scope rows exist or the guard is present).
4. If the rollbacks cannot be used, restore from the recovery branch. Rehearsed locally with
   `pg_dump`/`pg_restore` (database D): data and schema identical to before.
