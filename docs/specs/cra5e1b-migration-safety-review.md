# CRA5E.1B: migration safety and learning continuity review

Status: **proposal and isolated verification complete. Not executed against any shared or hosted database.**
Stop point: this stage ends here, for independent review. CRA5E.2 (migration execution) and CRA6 have not started.

Not done in this stage, on purpose: no Neon action (including the recovery branch, approved only in principle as
D2), no curriculum activation, no deployment, no merge, no edits to the mobile development branches, no Prisma schema
or migration change, no pull request.

## 1. Founder decisions and how this stage answers them

| Decision                                                                                                                                      | Answer in this stage                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1: separate row identities for curriculum objectives and diagnostic skills; permanent skill identity with verified cross-version equivalence | Objectives and diagnostic skills stay separate rows. A new `learning_skills` table gives a permanent, curriculum-independent identity; `learning_skill_equivalences` links objective and diagnostic rows to it with a relation and verified evidence. Cross-version links are tested (section 5). No mastery moves. |
| D2: recovery branch approved in principle                                                                                                     | Not created. Remains a precondition for CRA5E.2.                                                                                                                                                                                                                                                                    |
| D3: keep the grandfathered 2026 curriculum live                                                                                               | The legacy row keeps `isActive = true`, name, id and createdAt. Backfill only fills new columns. Checked by digests (section 4).                                                                                                                                                                                    |
| D4: store reviewer roles, not names                                                                                                           | `verifiedBy` accepts only `cra6-reviewer`, `numeric-reviewer` or `founder` (SQL CHECK, and `REVIEWER_ROLES` in code). Tested.                                                                                                                                                                                       |
| D5: migration and backfill are separate stages with separate approval                                                                         | Three separate scripts: `proposed-migration.sql` (stage A, additive), `proposed-backfill.sql` (stage A2, data), `rollback-data.sql` / `rollback-schema.sql` (stages C and B). Each needs its own approval.                                                                                                          |

## 2. Corrected proposal, item by item

**Item 1: unique-index conflict.** A plain unique index on `(objectiveId, numericSkill, operation, termNumber)` would
stop a rejected scope from being replaced. The index is now partial: `WHERE verification <> 'rejected'`. Rejected rows
stay as history; a replacement can be added. A rejected row needs a `rejectionReason`. Tested: a live duplicate is refused;
after rejection, a replacement is accepted and both rows remain.

**Item 2: atomic, idempotent backfill.** `proposed-backfill.sql` is one transaction. Before any write it:

- refuses a malformed hash (must be 64 lowercase hex);
- refuses if the version count differs from the expected count (passed in by the operator);
- requires exactly one `2026 ATP` row, and that it is the only active version;
- refuses drift: if the row already has different registry facts, it stops;
- refuses if another version already claims the legacy id;
- locks all version rows `FOR UPDATE`.

It then updates `WHERE name = '2026 ATP' AND "registryId" IS NULL`, requires 0 or 1 rows changed, checks the total row
count is unchanged, and writes one `app.audit_log` row (`curriculum.backfill`) only when it changed something.
Rerun: no change, no second audit row. Tested (section 4).

**Item 3: foreign-key deletion assumptions.** The CRA5E.1 plan said a scope row is blocked by `Restrict`. That was
wrong. The accurate rules, checked in tests:

- Deleting an **objective** is blocked by `RESTRICT` from scope rows, attempts, mastery, questions and diagnostic items.
- Deleting a **scope row** is blocked by a trigger, because scope rows are never deleted (a rejection is recorded instead).
- Deleting a **curriculum version** with scope rows, objectives or topics is blocked by `RESTRICT`.
- A scope row's version must match its objective's version (composite foreign key, tested).
  The CRA5E.1 plan is corrected by a supersession note.

**Item 4: data rollback separated from schema rollback.**

- `rollback-data.sql` (stage C, reversible): resets only the legacy row's new columns to defaults, in one transaction.
  Refuses if any other version has registry facts, or if the legacy lifecycle is no longer `draft`. Audit row only on change.
- `rollback-schema.sql` (stage B, destructive, separate approval): refuses while scope rows exist, while
  `registryId` is still set, or while the skill-identity tables exist. Only then does it drop tables, indexes and types.
- `rollback-skill-identity.sql`: refuses while any link or learning skill exists.

**Item 5: verification evidence.** Enforced in SQL, not only in docs: `sourcePage > 0`; evidence must be a repository path
(`docs/` or `data/`, no whitespace, no bare filenames such as `notes.md`); a verified scope needs every evidence field
(`sourceDocumentId`, `sourcePage`, `evidence`, `verifiedAt`, `verifiedBy`). Blank text is refused. A verified scope is
frozen: it can only be rejected, and its evidence cannot change while being rejected.

**Item 6: null operations cannot grant permissions.** SQL: `operation` is `NOT NULL` and non-blank. Code:
`authoriseNumeric` refuses a null, undefined, empty or whitespace operation, and requires an **exact** match on objective
code, skill, operation and term against a verified scope. A scope for one skill, operation or term grants nothing else.
The old "objective code is a member" test was replaced with this.

**Item 7: readers and writers.** Verified by search of `src/` (not by running the app):

- Production objective and diagnostic-skill lookups use the version-aware compound key (`curriculumVersionId_code`) in
  `import.ts`, `names.ts`, `diagnosis/import.ts`, `questions/import.ts` and `import-written.ts`. `preflight.ts` keys by
  `version|code`. Updates by id in `status.ts`, `diagnosis/import.ts` and `checkup.ts`.
- `browse.ts` filters topics by the active version.
- Raw SQL writes to curriculum tables: none. `src/db/content-version.ts` writes a schema comment only.
- **Test code that will become ambiguous once a second version shares a code** (fix in CRA5E.2, not in this stage):
  `src/authorization.db.test.ts` (diagnostic skill `FR6-EQUIV`), `src/curriculum/import.db.test.ts` (objective by code),
  many `topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })` lookups in `authorization.db.test.ts`,
  `names.db.test.ts`, `topic-maps.db.test.ts`, `acceptance.db.test.ts`, and `mobile-p2.db.test.ts` (diagnostic skill by code).
  The migration does not break these today, because the second version does not exist yet; it would once one is imported.

## 3. Numeric registry change (item 6 in code)

- `ObjectiveMembership` now maps version id to verified `VerifiedScope` records (objective code, skill, operation, term).
  The live map is still empty: nothing is verified, so every runtime request is refused.
- `REVIEWER_ROLES` is exported for the guard test.
- Tests: exact match permitted; wrong operation, skill or term refused; null, undefined, empty and whitespace operations
  refused; roles equal the stored roles.
- `cra5e1-proposal.test.ts` was rewritten for the CRA5E.1B file set. It checks: additive-only migration (no DROP,
  destructive UPDATE/DELETE statements, TRUNCATE statements, or column type change); no activation check on
  `isActive`; skill list and reviewer roles equal the code constants; `sourcePage > 0`; evidence path rule; backfill
  guarded; skill keys contain no digits, so a grade cannot be part of a permanent skill identity.

## 4. Verification results

**Environment.** Docker is not available here, so PostgreSQL 16.15 (local binaries, a private cluster on localhost port
55432). The project's compose file uses PostgreSQL 17. **Result on 17 is not verified.** All 36 migrations in
`prisma/migrations` applied in sorted order with `psql -v ON_ERROR_STOP=1` first, which is the baseline.

**Isolated runner:** `docs/specs/cra5e1/tests/run-isolated.sh`. It refuses any host other than localhost or 127.0.0.1,
and any database name not ending in `_test`. It rebuilds each database from the real migrations. Last run: **31 checks
passed, exit 0** (`docs/specs/cra5e1/tests/last-run.txt`).

- Database A, migration: fixtures; migration applies; skill identity applies; 20-migration checks (existing data
  digests unchanged, legacy row defaults, live-key duplicate refused, rejected row replaced, every invalid shape refused,
  verified scope frozen, DELETE and TRUNCATE refused, FK and Restrict protections, learner rows survive refused deletes,
  same code in two versions is two rows); 40-skill-identity checks (key shape, link shapes, cross-version link with no
  mastery transfer, one verified home per row, no delete, deprecation final); schema rollback refused while scope rows
  exist; skill-identity rollback refused while links exist.
- Database B, backfill and data rollback: missing variables refused; malformed hash refused; wrong count refused; one
  run applies with one audit row; rerun is a no-op with no second audit row; facts recorded; drift refused; data
  rollback reverts the legacy row, is idempotent, and writes one revert audit row; schema rollback then succeeds.
- Database C, round trip: fixtures, migration, skill identity, backfill, data rollback, skill-identity rollback and
  schema rollback. The `curriculum` and `app` schema dump afterwards is **identical** to the dump before the migration.

**Unit and static checks** (`/home/user/learners-cra5a`):

- `npm run typecheck`: passed (types generated).
- `eslint` on the changed TypeScript files: passed.
- `prettier --check` on `src/curriculum` and `docs/specs/cra5e1`: passed.
- `vitest run --project unit`: **97 files, 2,928 tests passed.**
- `numeric-registry.test.ts` and `cra5e1-proposal.test.ts`: 142 passed.

**Not executed:** the Prisma round trip (`prisma migrate diff` against the proposed schema), because the schema file is
unchanged in this stage and the SQL is hand-written; the app's own `*.db.test.ts` suites, which need the Docker database;
PostgreSQL 17; the mobile branches (not touched).

## 5. Learning skill identity and cross-version equivalence (item 8)

**Design.** Three layers, which must not be merged:

1. **Objective rows** (`curriculum.objectives`): one per curriculum version and code. They are the "what the curriculum says".
2. **Diagnostic skill rows** (`curriculum.diagnostic_skills`): the diagnosis unit. Kept separate from objectives (D1).
3. **Learning skills** (`curriculum.learning_skills`, new): a permanent, curriculum-independent identity with a stable
   `skillKey` (for example `maths.fractions.comparing`). The key is letters and underscores only, so no grade or version
   can be part of it. A skill is never deleted; it is deprecated, with a successor.

Links (`curriculum.learning_skill_equivalences`) point an objective row or a diagnostic row to a learning skill, with:

- a relation: `same_skill`, `narrower`, `broader` or `overlaps`;
- a verification state: `proposed`, `verified` or `rejected`, with the same evidence rules as scopes;
- at most one live link per (row, skill); at most one verified `same_skill` home per row.

**Why this supports the future learner record.** Mastery stays on the objective rows it was earned on. A future learner
evidence table would be keyed by `learning_skill_id`, and the links would say which curriculum rows feed it. That lets a
child's knowledge carry across a curriculum version change **only where a verified `same_skill` link says so**. In this
stage: no learner table, no copying, no transfer. The test proves that linking O1 (2026) and O1B (2027) to one skill
leaves the mastery rows unchanged.

**Risks.** A wrong `same_skill` link would merge two different skills in future evidence. Mitigations: verified-only
links are the only ones a future reader may use; links are never deleted, only rejected; reviewer roles and evidence
are required. The reviewer must confirm the relation for each link before any learner evidence uses it.

## 6. Consumers (item 9)

- **"Wraggies Learning Navigator": not defined anywhere in this repository** (search of `docs/` and `src/` found nothing).
  **Open question for the founder:** what it is, what data it needs, and whether it is planned for CRA6 or later. The
  design above is neutral to it, but it must not be assumed.
- **Practice Centre** (`src/practice`): reads objectives and questions through the version-aware keys. It would need
  `learning_skill` lookups only if it reports across versions.
- **Homework Helper:** the spec is `docs/product-strategy/05-homework-helper.md`. It is a typed-question feature, not yet built.
  It would read learning skills for "what is this child working on", and must read only verified links.
- **Teaching engine** (`src/diagnosis`, `dx3/system`): the closest consumer of diagnostic skills. The journey and
  decision tables are keyed to diagnostic skill rows today. Learning skills would sit above them.
- **Educational games:** no game code was found in `src/`. The planning documents in `docs/product-strategy/` were not
  reviewed in detail in this stage, so no claim is made about them.

## 7. Risks and limits

1. **Trigger-only protection.** The scope and link guards are triggers. The database owner can disable them. CRA5E.2
   must run the migration under a role that cannot disable triggers, and must confirm this on Neon before running.
2. **Backfill needs `psql`.** The backfill is a psql script, not a Prisma migration. The deployment process must run it
   with `ON_ERROR_STOP=1` and the operator-supplied hash and count. This is a process risk and is written into the acceptance criteria.
3. **Hash and count inputs come from the operator.** A wrong hash is refused only if it is malformed or drifts; a
   well-formed wrong hash on the first run would be recorded. CRA5E.2 must check the hash against the file it came from.
4. **PostgreSQL version.** Tested on 16, not 17.
5. **Test fixtures are synthetic.** They prove the SQL behaves as written; they do not prove the real 2026 data is clean.
6. **Reviewer roles are a fixed list.** Adding a role needs a migration (CHECK constraint) and a code change.
7. **The rollback is destructive for scope and link data.** It is refused while rows exist, so it can only remove empty tables.
8. **Cross-version test code** (section 2, item 7) will break once a second version is imported, so it must be fixed in CRA5E.2 before import.

## 8. Acceptance criteria for CRA5E.2 (migration execution) and the backfill, separately

CRA5E.2 (migration execution) may start only when all of these hold:

- Founder approval of this review, and of each of D1–D5 as applied.
- The recovery branch for the shared database exists (D2), created by the founder's go-ahead, not by this work.
- `run-isolated.sh` passes on PostgreSQL 17 (not only 16).
- The Prisma schema is updated to match the SQL, `prisma migrate diff` is clean, and the app's `*.db.test.ts` suites pass.
- The cross-version test code in section 2, item 7 is version-scoped.
- The migration runs under a role that cannot disable triggers.

The backfill is a **separate** execution and needs its own approval, which must check:

- the hash and count against the reviewed files;
- the legacy row is still the only `2026 ATP` row and still the only active version;
- after the run: `isActive` true, `academicYear` 2026, `lifecycleStatus` draft, `isGrandfathered` true, one audit row;
- the learner-data digests (section 4) are unchanged.

## 9. Open items for the independent reviewer

1. Confirm the verification relation list (`same_skill`, `narrower`, `broader`, `overlaps`) and what each means for learner evidence.
2. Confirm the three reviewer roles.
3. Decide whether learning skill keys should be reviewed by a curriculum reviewer before they are created.
4. Confirm that the Wraggies Learning Navigator question (section 6) is recorded as open, not assumed.
5. Confirm the trigger-protection risk (section 7.1) is acceptable with the role-based mitigation.
