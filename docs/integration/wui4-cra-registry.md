# WUI4: CRA registry, learner-schema guard and inactive CRA6 pilot

Date: 17 December 2026. Branch: `wraggies-unified-candidate`. Source: `origin/learners-cra5a-academic-calendar`
(merge base `169afaf`). Approved by the founder on 17 December 2026 ("Please proceed with WUI4 ... Maintain the
separate approval requirements for database migrations").

## What came in

| Part                        | Files                                                                                                                                                                                                                                                                  | What it does today                                                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curriculum version registry | `src/curriculum/version-registry*.ts`, `version-registry.baseline.json`, `version-record-hash.ts`, `evidence-path.ts`, `scripts/curriculum/version-record-hash.ts`                                                                                                     | Code-side record of each curriculum version, its sources (with checksums) and QA evidence. Tests only; nothing in the app reads it.                                                |
| Numeric registry            | `src/curriculum/numeric-registry*.ts`                                                                                                                                                                                                                                  | Number-range rules per grade, checked by tests. Not used by question choice.                                                                                                       |
| School calendar data        | `src/lib/school-calendar*.ts`, `docs/sources/calendar/*.pdf`                                                                                                                                                                                                           | Term dates the registry checks against. **Data only.** Missions, reminders and holiday behaviour do not use it (postponed by the founder).                                         |
| Learner-schema guard        | `src/db/learner-schema-review.ts` + test, `docs/recovery/learner-schema-review.json`                                                                                                                                                                                   | Fingerprints every learner-data table in `prisma/schema.prisma`. If a learner table changes without a fresh review record, the test fails. It passes against the candidate schema. |
| CRA6 fraction skill pilot   | `data/curriculum/learning-skills/fractions-pilot.json`, `src/curriculum/learning-skills-pilot.ts` + test                                                                                                                                                               | 10 proposed skills and 25 proposed objective links, validated in tests. **Inactive**: no table, no import, no runtime reader.                                                      |
| Specs and evidence          | `docs/specs/cra5c*` to `cra6-*`, `curriculum-versioning.md`, `numeric-registry.md`, `academic-calendar.md`, `holiday-missions.md`, `cra-mtl-compatibility.md`, `docs/specs/cra5e1/**`, `docs/specs/cra5e3/**`, `docs/data-inventory.md` (proposed-fields section only) | The reviewed plans and local rehearsal evidence. The `proposed-workflows/` file is a document, not an active workflow.                                                             |

## What was deliberately left out

- **Both release-candidate migrations** (`20270601090000_curriculum_verification`,
  `20270601090100_curriculum_activation_guard`), the `prisma/schema.prisma` changes and `migration-order.txt`.
  These need their own approval and must go through the A3 to A5 path, never the generic A2 path.
  `cra5e1-proposal.test.ts` now checks the candidate either has no trace of them (today) or an exact copy
  (after a later approved step).
- Seed, store, mission, calendar-behaviour and e2e changes from the CRA branch, and every `*.db.test.ts` change
  tied to the new schema.

## New guards

- `src/curriculum/cra-inactive.test.ts` fails if any app, mobile or script file outside these modules imports
  the registry, numeric registry, pilot, school calendar, record hash or evidence path (the only exception is the
  record-hash command-line script). It also fails if a pilot skill becomes `approved`, `active` or `retired`, or
  if a link's verification becomes anything other than `proposed`.
- `scripts/build/ci-scope.mjs` now treats `docs/specs/cra5e1/`, `docs/specs/cra5c1-source-reconciliation.md`
  and `docs/recovery/` as read by tests, so changes there always run the full CI.

## Checks

- Locally: prettier clean; lint (0 errors, existing warnings in the frozen MTL library only); typecheck; all
  108 unit test files (3,028 tests). `prisma/` unchanged.
- GitHub: CI, candidate mobile verification and candidate MTL library on the pushed commit.

## Not authorised by this step

No migration, schema change, seed, hosted database, Neon, Vercel or deployment change. The proposed CRA6 keys
are not certified or active.
