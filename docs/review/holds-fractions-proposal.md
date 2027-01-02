# Held Grade 6 fractions items: change proposal (22 December 2026)

Founder: "Keep the seven Grade 6 fractions items ... held until their actual educational issues
have been resolved." The seven database rows: 3 diagnostic items (`FR6-EQUIV/simplify`,
`FR6-MIXED/mixed-to-improper`, `FR6-MIXED/improper-to-mixed`) and 4 lessons (`FR6-EQUIV/2` and
`FR6-MIXED/2`, English and Afrikaans). All data lives in the frozen
`data/diagnostics/grade6_fractions.json` (generators in frozen `src/diagnosis/generators.ts`);
nothing frozen was edited. `dx-freeze` still prints "Frozen system intact: 51 files match 2026-12-22".

CAPS Intermediate Phase Mathematics (2011), Grade 6, p.227 (PDF p.232): "It is not expected that
learners know rules for simplifying fractions or for converting between mixed numbers and
fraction forms. Learners should know when a fraction is equal to or greater than 1."

## What is already resolved (outside or before the freeze)

| Item          | Issue (I3 A2, A3)                                                        | State now                                                                                                                         |
| ------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 3 items       | Grade 7 skills assessed in Grade 6; `simplify` marks 6/8 wrong for 12/16 | Listed in `src/diagnosis/retired-forms.ts` (8b90bdb, 10 Dec): never served by the check-up, the g6-pool-3 pack or skill-gap packs |
| `FR6-EQUIV/2` | taught "this is called simplifying"                                      | Rewritten in ee1e67e (10 Dec, before v2.3): 12 dots, 3/4 = 9/12, multiply top and bottom; no simplifying                          |
| `FR6-MIXED/2` | taught "2 3/4 = 11/4"                                                    | Rewritten in ee1e67e: jump through a whole (5 1/4 - 2 3/4 = 2 2/4); no conversion                                                 |

The lesson rewrites were committed as "not yet reviewed" and were never independently re-checked.
`src/diagnosis/held-fractions.test.ts` now pins this state. All five holds are marked
`fixed-awaiting-recheck` in `data/approval/hold-list.json` and stay held.

## Proposed frozen change (needs a founder decision and a new frozen version; NOT made)

`data/diagnostics/grade6_fractions.json`, array `items`: delete the three `"use": "recheck"`
objects at lines 615-625 (`"generator": "simplify"`), 700-707 (`"mixed-to-improper"`) and
708-715 (`"improper-to-mixed"`). Before: 60 items; after: 57. Nothing else changes; the
generators can stay in `generators.ts` (unused). Lessons: no change needed.

**Effect on recorded results: they change.** Checked in a scratch copy outside the repository
(control run first: reproduces the recorded files byte for byte). With the three items removed,
`npm run sim:report` and `npm run sim:dx` change all three result files:
`data/simulation/baseline.json` (97 -> 95 known failures: 2 appear, 4 go, e.g. +"E10
H10-grade7-with-grade6-gaps FR6-EQUIV", -"E9 H08-weak-vocabulary-only FR6-MIXED"),
`docs/review/simulation/fractions-report.md` and `dx-report.md` (e.g. S1 R0 questions 318 -> 328,
a DX column 64 -> 63 of 327). The S1 recheck pool shrinks, so seeded runs draw other questions.

**Recommendation:** do not change the frozen file now. The items are never served, so the
educational defect no longer reaches children; the rows are harmless as draft. Remove them only
in a future approved freeze (v2.4) that re-records results. Alternatively the founder may retire
the three item rows in the database (agents may not change statuses). An independent reviewer
should re-check both lesson 2 texts (and Afrikaans terms, A9) before the holds are lifted.
