# CRA5E.1: curriculum database migration preparation

Status: **prepared, not executed.** Nothing here has run against any database. No migration, no Neon
change, no activation, no deployment, no merge, no edit to the mobile development branches.
Founder approval is required before CRA5E.2 (migration execution).

> **Superseded in part by CRA5E.1B** (`docs/specs/cra5e1b-migration-safety-review.md`). Corrections:
> (1) the rule "a scope row cannot be deleted while an objective exists (Restrict)" was wrong. Deleting an
> objective is refused by `Restrict` on its scope, attempt, mastery and question rows. Deleting a scope row
> is refused by a trigger, because scope rows are never deleted. (2) `rollback.sql` is split into
> `rollback-data.sql` (reversible) and `rollback-schema.sql` (destructive, refuses while scope rows exist),
> plus `rollback-skill-identity.sql`. (3) The backfill is one transaction with preconditions and row-count
> checks, not a bare `UPDATE`. (4) The unique index on scopes excludes rejected rows, so a rejected scope
> can be replaced. The text below is kept as the CRA5E.1 record; where it differs, CRA5E.1B governs.

Files:

- This document (the plan).
- `docs/specs/cra5e1/proposed-migration.sql`: additive DDL (not in `prisma/migrations`).
- `docs/specs/cra5e1/proposed-backfill.sql`: legacy row backfill (separate script).
- `docs/specs/cra5e1/rollback-data.sql`, `rollback-schema.sql`, `rollback-skill-identity.sql`: rollback stages (split in CRA5E.1B).
- `src/curriculum/cra5e1-proposal.test.ts`: guard tests (additive only; skill list equals the numeric registry; backfill and rollback touch only the legacy row).

## 1. Proposed Prisma schema changes

`prisma/schema.prisma` is **not changed** in this stage. The proposal below would be added in CRA5E.2,
and then `prisma migrate diff` must show that the schema and the SQL agree.

```prisma
enum CurriculumLifecycle {
  draft
  in_review
  approved
  retired

  @@schema("curriculum")
}

enum NumericVerification {
  unverified
  verified
  rejected

  @@schema("curriculum")
}

model CurriculumVersion {
  // ...existing fields unchanged (id, name, description, isActive, createdAt)...
  registryId      String?              @unique // "legacy-2026-atp-db", "caps-2027-g7-maths"
  academicYear    Int?
  lifecycleStatus CurriculumLifecycle  @default(draft)
  isGrandfathered Boolean              @default(false)
  recordHash      String?              // SHA-256 of the registry record at approval time
  approvedAt      DateTime?
  numericScopes   ObjectiveNumericScope[]
}

model Objective {
  // ...existing fields unchanged...
  @@unique([id, curriculumVersionId]) // target for the scope's composite key
  numericScopes ObjectiveNumericScope[]
}

model ObjectiveNumericScope {
  id                  String              @id @default(uuid()) @db.Uuid
  objectiveId         String              @db.Uuid
  curriculumVersionId String              @db.Uuid
  objective           Objective           @relation(fields: [objectiveId, curriculumVersionId], references: [id, curriculumVersionId], onDelete: Restrict)
  version             CurriculumVersion   @relation(fields: [curriculumVersionId], references: [id], onDelete: Restrict)
  numericSkill        String
  operation           String?
  termNumber          Int
  verification        NumericVerification @default(unverified)
  sourceDocumentId    String?             @db.Uuid
  sourceDocument      SourceDocument?     @relation(fields: [sourceDocumentId], references: [id], onDelete: Restrict)
  sourcePage          Int?
  evidence            String?             // repository path(s) showing the check
  verifiedAt          DateTime?
  verifiedBy          String?             // a role such as "cra6-reviewer", never a personal name
  createdAt           DateTime            @default(now())

  @@map("objective_numeric_scopes")
  @@schema("curriculum")
}
```

Prisma cannot express the `CHECK` constraints or the `COALESCE` unique index. Those exist only in
`proposed-migration.sql`, and the guard test keeps the skill list in step with the registry.

## 2. Additive SQL migration

See `docs/specs/cra5e1/proposed-migration.sql`. Summary:

| Change                                                                                                                                                  | Type                                   | Effect on existing rows                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| Enums `CurriculumLifecycle`, `NumericVerification`                                                                                                      | new types                              | none                                                                         |
| `curriculum_versions`: `registryId`, `academicYear`, `lifecycleStatus` (default `draft`), `isGrandfathered` (default false), `recordHash`, `approvedAt` | nullable or defaulted columns          | legacy row gets default values, then the backfill (section 3) sets its facts |
| Unique index `curriculum_versions_registryId_key`                                                                                                       | index on a new nullable column         | none (nulls are not compared)                                                |
| Unique index `objectives(id, curriculumVersionId)`                                                                                                      | index on existing columns, same values | none                                                                         |
| Table `objective_numeric_scopes`                                                                                                                        | new table, empty on creation           | none                                                                         |

Not in the migration: any change to `isActive`, `name`, the existing unique index
`curriculum_versions_one_active`, learner tables, questions, objectives' codes or text, or diagnostic skills.

## 3. Curriculum version backfill plan

Runs as a separate script after the migration, under the seed lock and preflight
(`docs/deployment-safety.md` S1 to S3). Never run inside the migration.

1. Read-only preflight: count `curriculum_versions`; confirm exactly one row named `2026 ATP` and that it has `isActive = true`; list every other version name and `isActive`; confirm no `2027` rows exist (expected, from the registry).
2. Read the legacy record from code (`legacy-2026-atp-db` in `version-registry-data.ts`). Its registry facts are: `status: "draft"`, `isActive: true`, all four gates `false`, `academicYear: 2026`, grandfathered. The backfill copies these facts. It does not infer them.
3. Compute `recordHash` = SHA-256 of the canonical JSON of that registry record.
4. Run `proposed-backfill.sql` in one transaction. It must match exactly one row. Otherwise it aborts and changes nothing.
5. Post-check: the legacy row's `id`, `name`, `isActive` and `createdAt` are unchanged; `registryId = legacy-2026-atp-db`; `lifecycleStatus = draft`; `isGrandfathered = true`.
6. Record one `audit_log` entry (`action = "curriculum.backfill"`, `targetType = "curriculum_version"`, `targetId` = the legacy id, metadata = counts and the hash). Metadata holds no personal data.
7. Rerunning the script must change nothing (the `registryId IS NULL` condition).

Versions added later (2027) are created by the import as they are today. Their registry facts are written at import time, with `lifecycleStatus = draft` and `isActive = false`. Activation is a separate founder step (CRA5E.3, not part of this stage).

## 4. Inventory of readers and writers of `CurriculumVersion`

Checked by reading the source (`grep` across `src/`, `e2e/`, `prisma/`, `scripts/`). Nothing was run.

### Writers

| Location                                   | What it writes                                                                                         | Effect of the migration                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `src/curriculum/import.ts:53`              | `upsert` by `name`, `update: {}`, creates with name only. Every content import goes through it.        | None: new columns take defaults. Import must set the registry facts in CRA5E.2. |
| `src/db/seed.ts:209-213`                   | Sets `isActive = true` on `2026 ATP` if no version is active.                                          | None. Must keep working. Must never activate a non-legacy version.              |
| `src/db/schema.db.test.ts:10, 145-150`     | Creates test versions, including two active ones, expecting the one-active index to refuse the second. | None. The index stays.                                                          |
| `src/curriculum/review.db.test.ts:40, 123` | `updateMany` on `isActive`.                                                                            | None. Test DB only.                                                             |
| `src/curriculum/import.db.test.ts`         | Uses the import (writer through `import.ts`).                                                          | None.                                                                           |
| `src/app/admin/*`                          | No write found. Read only.                                                                             | None.                                                                           |

### Readers

| Location                                                                                      | What it reads                                                                         | Effect                                                                                   |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/curriculum/browse.ts:62, 212-217, 260`                                                   | Learner browse filters on `isActive`; admin overview lists `name`, `isActive`, flags. | None.                                                                                    |
| `src/app/admin/page.tsx:60`                                                                   | `name`, `isActive` for display.                                                       | None.                                                                                    |
| `src/app/admin/topics/[topicId]/page.tsx:37`                                                  | `topic.curriculumVersion.name`.                                                       | None.                                                                                    |
| `src/curriculum/names.ts:169`                                                                 | `findUnique` by `name` inside a transaction.                                          | None.                                                                                    |
| `src/questions/import.ts:110`, `import-written.ts:102`, `preflight.ts:178`                    | `findUnique`/`findMany` by `name` to check the version is loaded.                     | None.                                                                                    |
| `src/practice/import-templates.ts:114`                                                        | `findUnique` by `name`.                                                               | None.                                                                                    |
| `src/diagnosis/import.ts:244`                                                                 | `findUnique` by `name`.                                                               | None.                                                                                    |
| `src/db/demo-checkup.ts:66`, `demo-practice.ts:54`, `demo-calendar.ts:37`                     | `findFirstOrThrow` where `isActive`.                                                  | None. Demo only.                                                                         |
| `e2e/seed-journey.ts:30`, `seed-mission.ts:30`, `seed-activities.ts:27`, `seed-history.ts:26` | `findFirstOrThrow` where `isActive`.                                                  | None. E2E seeds.                                                                         |
| `src/lib/mobile-curriculum.db.test.ts:75-85`                                                  | Reads `topic.curriculumVersion.isActive` through the topic.                           | None. The mobile curriculum API must be checked in CRA7 when the active version changes. |
| `src/curriculum/version-registry*.ts`, `numeric-registry*.ts`                                 | Registry code, not the database.                                                      | None.                                                                                    |
| `prisma/migrations/20261203162620_init`, `20270105090000_checkup_diagnosis`                   | Create the table, the one-active index and the foreign keys.                          | None. Left as they are.                                                                  |
| `scripts/curriculum/build-*.ts` (4 files)                                                     | Generators that name the version in file contents. Not checked for database access.   | To confirm before CRA5E.2.                                                               |

### Also on the mobile development branch

`git grep` on `learners-mobile-development` (read only, no edits) finds the same readers and writers above, with the same `isActive` use. Any change there is a separate decision, and this stage does not change that branch.

### Learner records that depend on objective, skill or topic identity

These keep their current ids and foreign keys. None is changed by the migration.

| Table                                                                                 | Key it points to                      | On delete          |
| ------------------------------------------------------------------------------------- | ------------------------------------- | ------------------ |
| `attempts`, `mastery`, `diagnostic_items`                                             | `objectives.id`                       | Restrict           |
| `questions`                                                                           | `objectives.id`                       | Restrict           |
| `diagnostic_skills`                                                                   | `topics.id`, `curriculum_versions.id` | Restrict           |
| `skill_journeys`, `stickers`, `attempts`, `diagnostic_items`                          | `diagnostic_skills.id`                | Restrict           |
| `practice_sessions`, `practice_test_answers`, `class_topics`, `calendar_event_topics` | `topics.id`                           | Restrict           |
| `learning_decisions`, `help_tries`                                                    | attempt, question, skill links        | Cascade or SetNull |

## 5. Legacy compatibility assessment

- **Additive only.** No existing column changes type, name or meaning. No existing row is updated by the migration. Checked by guard test.
- **Live behaviour unchanged.** The only activation flag, `isActive`, and its one-active index are untouched. Every reader in section 4 uses `name` or `isActive` only.
- **Prisma client.** New fields are optional or defaulted, so `create({ data: { name } })` still compiles and works.
- **Legacy 2026 stays live.** It is `isActive = true` and grandfathered. The grandfathered rule in `isUsable` still holds. Nothing in CRA5E.1 activates, deactivates or reclassifies it for learners.
- **New risk to guard in CRA5E.2.** A writer that sets `isActive = true` on a version whose `lifecycleStatus` is not `approved` would bypass the gate. CRA5E.2 must add a guard in every activation path (seed, admin, import) and a test for it.
- **Mobile API.** The mobile curriculum API reads through the topic relation and `isActive`. The migration does not change it. CRA7 checks it when a 2027 version is activated.

## 6. Objective and skill identity preservation rules

1. **Row id is identity.** Attempts, mastery, skill journeys and questions point at row ids, not at codes. No migration step changes an existing `objectives.id` or `diagnostic_skills.id`.
2. **Codes are unique per version only.** The existing constraint `(curriculumVersionId, code)` stays. The same code in two versions is two rows.
3. **Never reuse a row across versions (recommended, founder to confirm, decision D1).** A 2027 objective gets its own row even when its code matches a 2026 one. Reusing a row would attach 2026 evidence to a 2027 objective. The open question in `curriculum-versioning.md` (reuse or create) is answered here only as a recommendation; once D1 is confirmed it is recorded per objective in the CRA6 register.
4. **Diagnostic skills follow the same rule.** New skills are new rows in the new version. Skill journeys keep pointing at the row they started on.
5. **Questions never move.** A question keeps its id and its objective row. A question is never deleted to make room for a new version.
6. **Verified membership is attached to a row, not to a code.** `objective_numeric_scopes.objectiveId` plus `curriculumVersionId` (through the composite key) proves the objective belongs to that version. A code that merely matches is not enough.
7. **Verified membership fixes the permitted skill, operation and term.** Per the founder's CRA6 requirement, a verified scope row says which `numericSkill`, which `operation` (or none, for the whole skill) and which `termNumber` the objective may use. A request is permitted only when a verified row matches all three, the objective row is in the requested version, and that version is approved and active. This is the replacement for the code-side `VERIFIED_OBJECTIVE_MEMBERSHIP` map in CRA6. In the migration, `termNumber` must also equal the term in the objective's code and its topic (checked by the CRA6 importer and a test; SQL cannot see the code).
8. **Term restrictions are not inferred from the code.** Only the verified scope row sets a term restriction.
9. **Scope rows are append-only in practice.** A wrong verification is corrected by setting `verification = 'rejected'` and adding a new row, with an audit entry. The row is not edited into a different meaning.

## 7. Rollback and recovery procedures

Rollback is staged, from least to most invasive.

| Stage     | What                                                                                                                           | When                                                                                                             | Data risk                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| A. Code   | Revert the application code that reads the new columns. The old code is unaffected by the migration.                           | Any time                                                                                                         | None                                                                                                               |
| C. Data   | Run the data rollback in `rollback-data.sql`: reset only the legacy row's new columns to their defaults, inside a transaction. | If the backfill is wrong                                                                                         | None to learner data. Reversible by rerunning the backfill.                                                        |
| B. Schema | Drop the new table, indexes, columns and enum types.                                                                           | Founder approval only, and only after confirming no verified scope row exists and no code reads the new columns. | Deletes new columns and the scope table. Registry facts can be re-derived from code. Learner tables are untouched. |

**Before execution (CRA5E.2), founder checks:**

1. A recovery point for the shared database. Whether Neon offers a branch or point-in-time restore on the current plan must be checked before relying on it (possible cost: flag to the founder).
2. Row counts and a checksum for: `curriculum_versions`, `objectives`, `questions`, `attempts`, `mastery`, `skill_journeys`, `practice_sessions`, `practice_tests`, `consent_records`, `audit_log`.
3. The exact SQL run and the migration name, recorded in the CRA5E.2 report.

**After execution:** the same counts and checksums must match, except the `curriculum_versions` row that the backfill changed (checked field by field). Any mismatch stops the release.

**If a problem is found after release:** stop the deploy (see `docs/deployment-safety.md`), apply stage A, then stage C. Use stage B only with approval. If the recovery point must be used, restore to a separate branch first, compare, and promote only with founder approval.

## 8. Isolated database test requirements

These tests must pass before CRA5E.2 is allowed to touch anything shared.

1. **Isolated database only.** A local PostgreSQL started by `docker-compose.yml`, with a database name that ends in `_test`, on `localhost`. A test helper refuses any other host, including the Neon URL, and refuses a name without `_test`. No `TEST_DATABASE_URL` pointing at Neon. No heavy queries against the shared database.
2. **Fresh build.** Create an empty database, apply every existing migration in order, then load the same fixtures as `schema.db.test.ts` and the learner fixtures used by `e2e/seed-*.ts` (a parent, a child, attempts, mastery, a skill journey, a practice test, consent, audit).
3. **Snapshot.** Read every row in the tables listed in section 7 and store a checksum.
4. **Apply the proposed migration.** Then:
   - every snapshot checksum is unchanged (the migration updates no rows);
   - `curriculum_versions_one_active` still refuses a second active version;
   - the skill and term checks refuse invalid values (`numericSkill` outside the list, `termNumber` 0 or 5, `verified` without evidence);
   - the composite key refuses a scope whose version differs from the objective's version;
   - the same objective and skill and term cannot appear twice, with and without an operation (the COALESCE index);
   - an objective with scope rows cannot be deleted (Restrict); a scope row itself is never deleted (trigger, CRA5E.1B correction);
   - the existing `schema.db.test.ts` and `import.db.test.ts` pass unchanged.
5. **Apply the backfill.** It updates exactly one row. A second run updates zero. The legacy row's `id`, `name`, `isActive` and `createdAt` are unchanged.
6. **Rollback.** Run stage C: the legacy row returns to the pre-backfill values and the learner checksums still match. Run stage B on an empty scope table: it succeeds and the schema returns to its original state (compare with `prisma migrate diff`).
7. **Prisma agreement.** After CRA5E.2 adds the schema proposal, `prisma migrate diff --from-migrations --to-schema-datamodel` must show only the SQL-only items (CHECK constraints, COALESCE index), and nothing else.
8. **Time and cost.** Local only, no paid service. Record the runtime and the commands in the CRA5E.2 report.

## 9. Migration acceptance criteria

The migration is accepted for execution only when all of these are true:

1. The founder has approved this document, decisions D1 to D5 (section 10), and CRA5E.2 in writing.
2. Section 8 passes on a fresh local database, with the output recorded.
3. The guard tests in `cra5e1-proposal.test.ts` pass, and the full unit suite passes (`npx vitest run --project unit`).
4. `npx prettier --check .`, `npx eslint .` and `npm run typecheck` pass.
5. The inventory in section 4 is re-checked at execution time (no new reader or writer since this stage). Any new one is added before execution.
6. `docs/data-inventory.md` lists the new columns, the new table and their purpose, as CLAUDE.md requires for every schema change. It does not yet list `curriculum_versions` (checked: no entry found). Adding it is part of CRA5E.2.
7. Recovery checks in section 7 are in place: counts and checksums taken; a recovery point confirmed (or the founder accepts the risk in writing).
8. No activation: after execution, the active version is still `2026 ATP`, and no version other than the legacy one has `isActive = true`.
9. No learner table changes: row counts and checksums match after execution.
10. `audit_log` has one entry for the backfill, with no personal data.
11. The founder approves the execution (CRA5E.2) separately from this preparation.

## 10. Decisions for the founder before CRA5E.2

- **D1. New row per version (recommended).** A 2027 objective or skill gets a new row even when its code matches an older one. Reuse is refused. (Section 6, rule 3.)
- **D2. Recovery point.** Confirm whether Neon branch or point-in-time restore is available on the current plan, and whether it has a cost. Flagged for your decision; nothing has been done on Neon.
- **D3. Legacy status.** The legacy row keeps `lifecycleStatus = draft` (its registry status) and `isGrandfathered = true`. It stays live. Confirm.
- **D4. `verifiedBy` holds a role, not a name.** Recommended for privacy and simplicity. Confirm.
- **D5. Scope of CRA5E.2.** Run the additive migration and the backfill as two separate, approved steps (recommended), or one combined step.

## 11. What this stage did and did not do

Did: read the schema, the migrations and every reader and writer listed in section 4; wrote the proposed SQL and backfill; wrote the rollback; wrote guard tests; wrote this plan.

Did not: run any migration or SQL against any database; change `prisma/schema.prisma` or `prisma/migrations`; connect to Neon; activate, approve or deactivate any version; deploy; merge; edit `learners-mobile-development` (read only).

## 12. Open items carried into CRA6

- Objective membership per version must be verified and loaded as scope rows (section 6, rule 7). Until then, runtime generation stays blocked.
- The CRA6 register items (`docs/specs/cra6-reconciliation-register.md`) remain open. R-07 (term restrictions) and R-22 (objective mapping per operation) are now the rows that the scope table will hold.
