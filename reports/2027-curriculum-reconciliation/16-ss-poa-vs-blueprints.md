# 16. Social Sciences 2027 Programme of Assessment vs exam blueprints (CRA4B step 5)

Sources: `docs/sources/2027/2027_Programme_of_Assessment_Social_Sciences_Gr4-9.pdf` (2027 PoA); `data/exams/blueprints.json` (status `draft`, version `2026-12 (Stage 31a, draft)`). Blueprint sources cite the 2023/24 ATPs and KABV, not the 2027 PoA. No blueprint was edited in this audit.

## Comparison

| Grade | 2027 PoA (marks by term)                                                                                                     | Blueprints in app                                                                                                                                                   | Result                                                                                                                                                                                  |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gr 4  | 25 marks. T1 test 10; T2 controlled test 10; T3 test 15 (source-based 10); T4 exam 15 (source-based 11, paragraph 4)         | SSG-G4-TEST writtenInTerms [1,2,3,4]; SSH-G4-TEST writtenInTerms [2,3]; SSH-G4-YEAR-END kind `controlled_test`; no SSG-G4 JUNE or YEAR-END                          | **Mismatch.** Blueprint term lists do not match PoA; SSH-G4 year-end type is controlled test, PoA says exam; SSG-G4 has no June or year-end blueprint.                                  |
| Gr 5  | 30 marks. T1/T3 test 10; T2 controlled 10 + ... (10+20 split); T4 exam 20                                                    | SSG-G5-TEST [1] 30; SSG-G5-JUNE [2] 10+20; SSG-G5-YEAR-END [4] 10+20; SSH-G5-TEST [1,3] 30; SSH-G5-JUNE [2]; SSH-G5-YEAR-END [4]                                    | **Consistent** with the PoA totals and term placement.                                                                                                                                  |
| Gr 6  | 40-mark tasks, but the PoA component marks in the controlled test and exam list add to **30** (T1 10 + T2 20; T3 10 + T4 20) | SSH-G6-TEST [1] 40; SSG-G6-TEST [1,3] 40; SSH/SSG-G6-JUNE and YEAR-END use 15+25 = 40                                                                               | **PoA internally inconsistent** (30 vs 40). Blueprints follow the 2023/24 Gr 6 ATP (15+25 = 40), which is internally consistent. Do not change until DBE confirms (see 20, question 1). |
| Gr 7  | 50 marks. T1 15 + T2 35 = 50; T3 15 + T4 35 = 50                                                                             | SSG-G7-TEST [3] 50; SSG-G7-JUNE [2] 15+35; SSG-G7-YEAR-END exam [4] 15+35; SSH-G7-TEST [1,3] 50 with paragraph and essay; SSH-G7-JUNE [2]; SSH-G7-YEAR-END exam [4] | **Consistent.**                                                                                                                                                                         |

Gr 8 and Gr 9 (75 marks in the PoA) have no SS blueprints in the app. Out of scope for Grades 1–7 in this audit; record as a gap for when those grades are added.

## Mismatches to record

1. **Gr 6 total**: PoA component marks 30; the 40-mark tasks in the same document; blueprints 40. Owner: DBE clarification (20).
2. **Gr 4 term lists**: SSG-G4-TEST lists four terms, which is not a single written term; SSH-G4-TEST lists [2,3] while the PoA has a Term 2 controlled test and a Term 3 test (both can be true, but the blueprint does not say which is which). Owner: educator review (21).
3. **Gr 4 year-end type**: SSH-G4-YEAR-END is `controlled_test`; PoA says exam. Owner: educator review.
4. **Gr 4 June and year-end gap**: no SSG-G4 JUNE or YEAR-END blueprints. Owner: product decision (backlog).

## Runtime effect

`src/exams/practice-test.ts:122` calls `blueprintsFor(subject, grade)` without a term, so `writtenInTerms` is never enforced (see 15, section B). The mismatches therefore do not show to children or parents today, but the blueprint data is what a future "term test" feature would use. Blueprints remain `draft`.

## Recommended handling

- No blueprint edit in CRA4B. The founder decision required: which Gr 6 split is correct (DBE question 1).
- Backlog B5 (08): after DBE answers, correct blueprints and add writtenInTerms enforcement with a test.
- Gr 4 mismatches go to educator review (21, items D10–D11).
