# Curriculum versioning (CRA5B)

Status: architecture and registry, corrected in CRA5B.1 (safeguards, rollback, baseline) on `learners-cra5a-academic-calendar`. **No database change, no activation of any 2027 content, no change to what learners see.** Awaiting founder approval before CRA5C.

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

| Field                | Meaning                                                                                                             | Frozen? |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- | ------- |
| `id`                 | Immutable identifier, lowercase words joined by hyphens, carrying the academic year (`caps-2027-g6-maths`)          | yes     |
| `academicYear`       | School year the version applies to                                                                                  | yes     |
| `grades`, `subjects` | Grades (1–7) and subject codes it covers (`MATH`, `SSH`, `SSG`, …)                                                  | yes     |
| `sources`            | Documents: id, title, repository path, SHA-256, role (see source roles below)                                       | yes     |
| `sourceAtp`          | Human description of the source family                                                                              | no      |
| `missingSources`     | Known gaps; a version with gaps cannot be activated                                                                 | no      |
| `status`             | `draft` → `in_review` → `approved` → `retired`                                                                      | no      |
| `isActive`           | Whether learners see it                                                                                             | no      |
| `gates`              | `sourcesVerified`, `contentAudited`, `educationalQualityAssured`, `founderApproved` (strict: no other keys)         | no      |
| `qualityEvidence`    | Evidence for `educationalQualityAssured`: eight areas, each with status, evidence paths and open issues (see below) | no      |
| `educatorFeedback`   | Optional external educator feedback: role, scope, date received. Never a gate. No names.                            | no      |
| `dbName`             | Name in the database, if any (for the legacy record only, so far)                                                   | no      |

The record schema is strict: any key not listed here (for example a `legacyLive` flag) makes the record invalid.

### Source roles (CRA5B.1)

| Role                               | Meaning                                                | Counts towards approval? |
| ---------------------------------- | ------------------------------------------------------ | ------------------------ |
| `official_atp`                     | Annual teaching plan published by the DBE              | yes                      |
| `official_programme_of_assessment` | Programme of assessment published by the DBE           | yes                      |
| `official_caps`                    | CAPS document published by the DBE                     | yes                      |
| `official_calendar`                | Government Gazette school calendar                     | no (dates only)          |
| `internal_topic_map`               | Spreadsheet this project built from official documents | no, never                |

A version needs at least one `official_atp`, `official_programme_of_assessment` or `official_caps` source to be approved. A calendar alone is not enough.
| `notes` | Decisions and interpretations, each traced to a founder decision or a source | no |

## Educational quality assurance (policy of 16 December 2026)

External educator approval is **not** a mandatory development or release gate. The registry gate that replaced `educatorReviewed` is `educationalQualityAssured`. It is true only when evidence supports it. The full policy is `docs/specs/curriculum-educational-quality-policy.md` on the `learners-mobile-development` branch; this registry applies it.

Eight evidence areas, each `not_started`, `partial` or `complete`, with evidence paths and open issues:

| Area                        | What the evidence must show                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| `sourceAlignment`           | CAPS/KABV and ATP traceability by year, grade, term and objective; conflicts resolved or blocked |
| `contentAudit`              | Displayed content inspected: wording, distractors, hints, worked answers, contextual fidelity    |
| `bilingualVerification`     | English and Afrikaans wording and terminology checked as displayed                               |
| `mathematicalAccuracy`      | Answer keys, alternative answers, numerical constraints, wrong-answer and boundary cases         |
| `ageAppropriateWording`     | Reading level and wording suited to the grade band                                               |
| `simulatedLearnerReasoning` | Simulated learner reasoning and misconception coverage; no assisted work counted as mastery      |
| `learnerUsability`          | Practical testing with learners or supervised test users, with consent and privacy safeguards    |
| `technicalValidation`       | Fail-closed version and skill selection, shared numerical policy, family isolation, tests        |

Rules (enforced by `activationBlockers`, `qaEvidenceGaps` and `validateRegistry`, tested in `version-registry.test.ts`):

- A version cannot be selected unless all eight areas are `complete`, each has at least one evidence path, and none has an open issue. A `complete` status with an open issue is still blocked.
- `educationalQualityAssured: true` with incomplete evidence is a registry error.
- Founder approval, `sourcesVerified`, `contentAudited` and the official-source rule all still apply.
- Educator feedback is recorded for transparency and scope only. It never satisfies the gate, and a version with no feedback is not blocked by it.
- Existing audits are reused, not repeated: the CA-series curriculum audits (`docs/review/curriculum-audit/`), the maths answer and range guards, and the CAPS/KABV source register. Unresolved conflicts (U-numbers in `09-unresolved-conflicts.md`) are open issues and block the area.
- **No record is marked complete by this change.** Every gate remains as it was, and every 2027 record keeps U-07 (2027 not covered by the 2025 circular) as an open alignment issue.

## Rules (implemented in `src/curriculum/version-registry.ts`, tested in `version-registry.test.ts`)

1. **Never overwrite.** A correction is a new record with a new id. `changedFrozenFields()` reports any change to id, academic year, grades, subjects or sources. Status, gates and notes may change.
2. **Activation needs every gate.** `activationBlockers()` lists what is missing: status not approved, any gate not passed, no sources, no official curriculum source, missing sources, or any incomplete quality evidence. No code path sets the quality or founder gate.
   2a. **Selection enforces the gates, not `isActive`.** `isUsable()` is the single check: a record is used only if it is `isActive`, not `retired`, and either grandfathered (below) or has no activation blockers. `activeVersionFor()` uses `isUsable()`, so an active but unapproved record is never returned.
   2b. **Grandfathering is an allowlist, not a flag.** `GRANDFATHERED` names exactly one record: `legacy-2026-atp-db`, database name "2026 ATP", academic year 2026. Match is on all three. No new record can claim the exception: the schema has no such field, and `validateRegistry()` rejects any record that reuses the legacy id with another database name.
3. **One usable version per grade, subject and year.** `activeVersionFor()` throws if two are usable.
4. **No fallback to another year.** A 2030 request returns nothing. A 2027 request returns nothing until a 2027 version is approved and active.
5. **Parent label only when fully approved.** `parentLabel()` returns "2027 CAPS/KABV" only for an active record with every gate passed. Otherwise null, and the app keeps its existing label. The legacy record never gets an official label.
6. **Checksums are checked.** The test suite recomputes the SHA-256 of every source file. A changed file fails the build.
7. **Revision before the first school day.** `resolveForLearner()` returns `revision_only` when no version for that year is usable and the day is before that year's first learner day (`firstLearnerDay()` from the school calendar). It returns `not_available` otherwise. Unknown years have no first day, so nothing is offered for them.
8. **Baseline.** `src/curriculum/version-registry.baseline.json` is a committed copy of the frozen part of every record. A test fails if any baseline record is removed or its frozen fields change. New records may be added. Updating the baseline is a deliberate, reviewed change, never a side effect of a test run.

## Rollback and the no-fallback policy (CRA5B.1)

The policy is: **no cross-year fallback**. A learner in 2027 is never given a 2026 curriculum, and a 2027 request never returns a 2026 record, even when 2027 is switched off.

Rollback of a version means: set its `isActive` to false (`planRollback()`). Nothing else changes:

- The record keeps its id, year, grades, subjects, sources and status, so the history of every learner who used it still points at a real version.
- No other record is activated. In particular the 2026 legacy record is not reactivated to cover a 2027 gap.
- After rollback, `resolveForLearner()` gives `revision_only` (before the first school day of that year) or `not_available`. It never shows the previous year's content as the current year's approved curriculum.
- Learner progress, answers, evidence and mastery are never deleted or rewritten by a rollback. The app shows what is available now, and the records remain for audit.

If a version has a defect, the remedy is a corrected **new** record (new id, new sources or content, its own approval), not an edit to the old one. The old record is rolled back.

Rollback of the grandfathered legacy record would leave 2026 with no usable version. That is a founder decision and is not made by code.

## Identifiers and learner data

- Record ids are the stable keys for versions. They are never reused.
- Question ids, objective codes and skill identities stay as they are. A new version creates new curriculum rows (topics, terms, objectives) under its own database version id. Existing learner records keep pointing at the rows they were answered against.
- Where a 2027 objective has the same code as a 2023/24 objective, CRA5E must decide whether to reuse or create a new row; that decision is recorded per objective, not assumed here.

## Current registry (CRA5B)

| Record                                     | Year | Grades / subjects     | Status               | Active          | Gaps                                                                        |
| ------------------------------------------ | ---- | --------------------- | -------------------- | --------------- | --------------------------------------------------------------------------- |
| `legacy-2026-atp-db` (database "2026 ATP") | 2026 | 1–7, 14 subject codes | draft, grandfathered | yes (unchanged) | content not teacher-reviewed                                                |
| `caps-2027-g4-ss`                          | 2027 | 4 · SSH, SSG          | draft                | no              | none recorded                                                               |
| `caps-2027-g5-ss`                          | 2027 | 5 · SSH, SSG          | draft                | no              | none recorded                                                               |
| `caps-2027-g6-ss`                          | 2027 | 6 · SSH, SSG          | draft                | no              | none recorded; 15+25 split recorded as an interpretation                    |
| `caps-2027-g7-ss`                          | 2027 | 7 · SSH, SSG          | draft                | no              | CAPS SS Gr 7–9 (2011) not registered                                        |
| `caps-2027-g6-maths`                       | 2027 | 6 · MATH              | draft                | no              | none recorded                                                               |
| `caps-2027-g7-maths`                       | 2027 | 7 · MATH              | draft                | no              | none recorded                                                               |
| `caps-2027-g4-maths-provisional`           | 2027 | 4 · MATH              | draft                | no              | no 2027 Gr 4 Maths ATP in the repository (2026 file retained provisionally) |

Natural Sciences, NST, Technology, Life Skills, EMS, LO and Creative Arts 2027 records are **not yet in the registry**: their source files are not confirmed in the repository. They are added in CRA6 once confirmed.

## Migration plan (not started; each step needs approval)

1. **CRA5C–CRA5D** (no DB change): registry used by read-only tooling and reports.
2. **CRA5E**, with approval: add nullable columns to `CurriculumVersion` (`academicYear`, `sourceAtp`, `status`, `immutableId`, `approvedAt`), backfill from this registry, and keep `name` unique. Do not rename "2026 ATP" until every reader uses the new label.
3. Import the 2027 topic maps as new, inactive versions. Confirm counts against the registry per grade and subject.
4. Activate a 2027 version only after its gates pass, with a recorded founder approval and an audit log entry (`audit_log`).
5. Rollback: set `isActive` back to false on the 2027 version (`planRollback()`). Learners see revision or nothing for 2027; they are not returned to 2026 (see the rollback section). No data is deleted.

## What CRA5B does not do

- No database migration, seed change or import.
- No change to `isActive` on any version. The legacy version stays live.
- No activation of 2027 content, no parent-facing 2027 label.
- No change to question ids, skill identities, learner records or the mobile curriculum API. The mobile curriculum API reads term numbers from topics and should be checked when the active version changes (CRA7).
- No educator or founder approval is recorded. Every 2027 gate beyond source verification is open.

## Verification

- `npx vitest run --project unit src/curriculum/version-registry.test.ts`: tests cover selection safeguards (unapproved, gate-open, calendar-only, missing-source, retired, `legacyLive` bypass, copied legacy id), the rollback and no-fallback behaviour, the baseline, and checksums against the repository files.
- Typecheck, lint, Prettier and the full unit suite: see the CRA5B report.
- `npm run test:db`: not run (no isolated test database; see the calendar spec).
