# Curriculum versioning (CRA5B)

Status: architecture and registry implemented on `learners-cra5a-academic-calendar`. **No database change, no activation of any 2027 content, no change to what learners see.** Awaiting founder approval before CRA5C.

## Problem

The database holds one curriculum version named "2026 ATP" (`src/db/seed.ts`, `ACTIVE_VERSION`). It holds 2023/24 and CAPS 2011 content, so the name is misleading. The app selects content by `isActive` only (`src/curriculum/browse.ts`). There is no record of which academic year a version applies to, which source documents it was built from, or whether it has been approved. A 2027 version cannot be prepared without touching the live one.

## Separation of three things

| Concept                                | Example                                                      | Where it lives                                                                     |
| -------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Academic year (when learners use it)   | 2027                                                         | `academicYear` on the record; school calendar in `src/lib/school-calendar-data.ts` |
| Source document family                 | "2027 ATP", "2023/24 ATP", "2026 ATP retained provisionally" | `sourceAtp` on the record and its `sources`                                        |
| Version record (identity and approval) | `caps-2027-g6-maths`                                         | `src/curriculum/version-registry-data.ts`                                          |

The parent-facing label follows the academic year, and only after approval ("2027 CAPS/KABV"). The source family is shown to reviewers, never as the parent label.

## Record

| Field                | Meaning                                                                                                              | Frozen? |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- | ------- |
| `id`                 | Immutable identifier, lowercase words joined by hyphens, carrying the academic year (`caps-2027-g6-maths`)           | yes     |
| `academicYear`       | School year the version applies to                                                                                   | yes     |
| `grades`, `subjects` | Grades (1–7) and subject codes it covers (`MATH`, `SSH`, `SSG`, …)                                                   | yes     |
| `sources`            | Official documents: id, title, repository path, SHA-256, role (`atp`, `programme_of_assessment`, `caps`, `calendar`) | yes     |
| `sourceAtp`          | Human description of the source family                                                                               | no      |
| `missingSources`     | Known gaps; a version with gaps cannot be activated                                                                  | no      |
| `status`             | `draft` → `in_review` → `approved` → `retired`                                                                       | no      |
| `isActive`           | Whether learners see it                                                                                              | no      |
| `gates`              | `sourcesVerified`, `contentAudited`, `educatorReviewed`, `founderApproved`                                           | no      |
| `dbName`             | Name in the database, if any (for the legacy record only, so far)                                                    | no      |
| `legacyLive`         | Marks the live legacy record, grandfathered; cannot be used for new versions                                         | no      |
| `notes`              | Decisions and interpretations, each traced to a founder decision or a source                                         | no      |

## Rules (implemented in `src/curriculum/version-registry.ts`, tested in `version-registry.test.ts`)

1. **Never overwrite.** A correction is a new record with a new id. `changedFrozenFields()` reports any change to id, academic year, grades, subjects or sources. Status, gates and notes may change.
2. **Activation needs every gate.** `activationBlockers()` lists what is missing: status not approved, any gate not passed, no sources, or missing sources. No code path sets an educator or founder gate.
3. **One active version per grade, subject and year.** `activeVersionFor()` throws if two are active.
4. **No fallback to another year.** A 2030 request returns nothing. A 2027 request returns nothing until a 2027 version is approved and active.
5. **Parent label only when fully approved.** `parentLabel()` returns "2027 CAPS/KABV" only for an active record with every gate passed. Otherwise null, and the app keeps its existing label. The legacy record never gets an official label.
6. **Checksums are checked.** The test suite recomputes the SHA-256 of every source file. A changed file fails the build.
7. **Revision before the first school day.** `revisionOnlyOn()` offers revision only when the year's version is not active and the day is before that year's first learner day (`firstLearnerDay()` from the school calendar). Unknown years have no first day, so nothing is offered for them.

## Identifiers and learner data

- Record ids are the stable keys for versions. They are never reused.
- Question ids, objective codes and skill identities stay as they are. A new version creates new curriculum rows (topics, terms, objectives) under its own database version id. Existing learner records keep pointing at the rows they were answered against.
- Where a 2027 objective has the same code as a 2023/24 objective, CRA5E must decide whether to reuse or create a new row; that decision is recorded per objective, not assumed here.

## Current registry (CRA5B)

| Record                                     | Year | Grades / subjects     | Status             | Active          | Gaps                                                                        |
| ------------------------------------------ | ---- | --------------------- | ------------------ | --------------- | --------------------------------------------------------------------------- |
| `legacy-2026-atp-db` (database "2026 ATP") | 2026 | 1–7, 14 subject codes | draft, legacy live | yes (unchanged) | content not teacher-reviewed                                                |
| `caps-2027-g4-ss`                          | 2027 | 4 · SSH, SSG          | draft              | no              | none recorded                                                               |
| `caps-2027-g5-ss`                          | 2027 | 5 · SSH, SSG          | draft              | no              | none recorded                                                               |
| `caps-2027-g6-ss`                          | 2027 | 6 · SSH, SSG          | draft              | no              | none recorded; 15+25 split recorded as an interpretation                    |
| `caps-2027-g7-ss`                          | 2027 | 7 · SSH, SSG          | draft              | no              | CAPS SS Gr 7–9 (2011) not registered                                        |
| `caps-2027-g6-maths`                       | 2027 | 6 · MATH              | draft              | no              | none recorded                                                               |
| `caps-2027-g7-maths`                       | 2027 | 7 · MATH              | draft              | no              | none recorded                                                               |
| `caps-2027-g4-maths-provisional`           | 2027 | 4 · MATH              | draft              | no              | no 2027 Gr 4 Maths ATP in the repository (2026 file retained provisionally) |

Natural Sciences, NST, Technology, Life Skills, EMS, LO and Creative Arts 2027 records are **not yet in the registry**: their source files are not confirmed in the repository. They are added in CRA6 once confirmed.

## Migration plan (not started; each step needs approval)

1. **CRA5C–CRA5D** (no DB change): registry used by read-only tooling and reports.
2. **CRA5E**, with approval: add nullable columns to `CurriculumVersion` (`academicYear`, `sourceAtp`, `status`, `immutableId`, `approvedAt`), backfill from this registry, and keep `name` unique. Do not rename "2026 ATP" until every reader uses the new label.
3. Import the 2027 topic maps as new, inactive versions. Confirm counts against the registry per grade and subject.
4. Activate a 2027 version only after its gates pass, with a recorded founder approval and an audit log entry (`audit_log`).
5. Rollback: set `isActive` back to false on the 2027 version. Learners return to the previous active version. No data is deleted.

## What CRA5B does not do

- No database migration, seed change or import.
- No change to `isActive` on any version. The legacy version stays live.
- No activation of 2027 content, no parent-facing 2027 label.
- No change to question ids, skill identities, learner records or the mobile curriculum API. The mobile curriculum API reads term numbers from topics and should be checked when the active version changes (CRA7).
- No educator or founder approval is recorded. Every 2027 gate beyond source verification is open.

## Verification

- `npx vitest run --project unit src/curriculum/version-registry.test.ts`: 27 tests, including checksum checks against the repository files.
- Typecheck, lint, Prettier and the full unit suite: see the CRA5B report.
- `npm run test:db`: not run (no isolated test database; see the calendar spec).
