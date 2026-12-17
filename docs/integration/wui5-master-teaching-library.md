# WUI5: Master Teaching Library on the unified candidate

Founder decision, 17 December 2026: bring in the Master Teaching Library (MTL), its unified
compiler and all 112 authoring tests. Keep one marking and learner-evidence system. The first-day
diagnostic engine and the EI3 experiments stay out, kept in the history of
`wraggies-first-day-diagnostic`.

## What came in

| Item                                                                | Where                                                 | How                                                                                                                                                                                                            |
| ------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Library, 11 lesson manifests, unified compiler, review pages, notes | `docs/specs/master-teaching-library/` (33 files)      | Byte for byte from `wraggies-first-day-diagnostic` at `cb2aa74` (MTL5B.5). The compiler checks each manifest's Git fingerprint, so the files must not be reformatted; the folder is in `.prettierignore`.      |
| 112 authoring tests                                                 | `docs/specs/master-teaching-library/mtl5b/*.test.cjs` | Unchanged. Run by `.github/workflows/candidate-mtl-library.yml`.                                                                                                                                               |
| MTL1 support-priority module                                        | `scripts/review/master-teaching-library.ts`           | Formatted to the repository style. One import changed (next row).                                                                                                                                              |
| MTL1 tests (11)                                                     | `scripts/review/master-teaching-library.test.ts`      | Moved from `src/learning/first-day/` so that no first-day folder enters the app. Only import paths changed. Runs in the normal unit tests.                                                                     |
| Fraction reader                                                     | `scripts/review/mtl-fraction.ts` + test               | `parseDraftFraction` copied from the EI3 marking prototype into an MTL-owned file. Same logic; `1n` written as `BigInt(1)` for this repository's TypeScript target. The MTL no longer depends on any EI3 file. |
| Visual review scripts                                               | `scripts/review/check-mtl{2,3,4a,4b}-*.ts`            | Formatted only. Run by hand (`npx tsx ...`); not part of CI.                                                                                                                                                   |

Compiled library: 11 lessons, 188 frames, 22 independent tasks (`consolidate.cjs --summary`).

## What stayed out

- The first-day engine (`src/learning/first-day/diagnostic.ts`, `teaching*.ts`,
  `parent-report.ts`): it is a second evidence and marking path.
- All EI3 experiment code, specs and results, their roughly 25 workflows, and the first-day
  previews (`scripts/first-day-preview`, `mobile/FirstDayPreview.js`).
- The MTL branch's own workflows. They pin commits on that branch; the candidate workflow above
  replaces them.

## One marking and evidence system

The MTL is a review-only authoring library. Its own notes say it is "not an app asset,
production schema, backend API or marking system". `scripts/review/mtl-boundary.test.ts`
enforces that no web or native app file refers to it, its fraction reader or its compiled
lessons. Live marking stays in `src/questions` under the marking lock; learner evidence stays in
the existing store. Lessons reach children only after a later, separately approved step that
routes them through those systems.

## Still open

- Educator, language, accessibility and device review of the 11 lessons (all `draft`).
- Native compatibility (TeachingScene) and the shared wire format: Astra's unpublished work is
  reviewed when it arrives.
- CRA skill mapping: the lessons keep provisional legacy codes; `stableKey` stays empty until
  the certified mapping (WUI4 step).
