# 19. Mathematics generator audit (CRA4B step 8)

Method: `scripts/audit2027/maths_generator_sample.ts` runs a bounded, seeded, read-only sample (200 samples per template item per level 1–3). It does not enumerate the full pool. Output: `12-maths-generator-sample.json`. Command: `npx tsx scripts/audit2027/maths_generator_sample.ts 200`.

## Results (Gr 6 and Gr 7 templates)

| Measure                                                      | Result                    |
| ------------------------------------------------------------ | ------------------------- |
| Template items sampled                                       | 174 (Gr 6: 102; Gr 7: 72) |
| Generator runs                                               | 522 (174 × levels 1–3)    |
| Samples                                                      | 104,400                   |
| Generation errors                                            | 0                         |
| Numeric answers that are not whole numbers                   | 0                         |
| Multiple-choice items with missing answer                    | 0                         |
| Multiple-choice items with repeated answer                   | 0                         |
| Multiple-choice items where a wrong option equals the answer | 0                         |
| Minimum distinct prompt+answer+choices variants at level 3   | 3 (median 196)            |

The structural checks pass. The zero-wrong-option check matches guard S2-a (already in the integration branch).

## Operand limits and the ceiling question

- Largest level-3 numbers: Gr 6 expand-number 9,000,000 (range 1,000,000–9,999,999); Gr 6 multiply 9,072,088 (4-digit × 3-digit); Gr 7 add 1,971,732.
- These ranges follow the CAPS minimums ("at least" wording, e.g. "multiplication of at least whole 4-digit by 3-digit numbers"). There is **no ceiling** for Gr 4–7. The existing guard test (`src/practice/maths/grade-range-guards.test.ts`) covers Grades 1–3 only.
- Founder decision needed: whether to add a ceiling for Gr 4–7 (proposed: the CAPS "at least" range is a floor; keep, but add a guard that flags any number above a stated per-grade maximum so the owner sees it).

## Notation

- Gr 6 uses ×, ÷, −, /, :, +.
- Gr 7 also uses ASCII " x " 600 times, all from G7-T2-05-01 "substitute" (variable letter form). Acceptable for algebra; flag for teacher preference (× vs x).

## Newly required skills (2027 additions)

| Skill                                                               | Status                                                                                                                           |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Gr 6 Probability ("up to 50 trials", accepted per founder decision) | **No template exists.** Gap for content work.                                                                                    |
| Gr 7 Probability (CAPS 5.4, p.36 printed)                           | **No template exists.** Gap.                                                                                                     |
| Gr 7 Algebraic expressions (CAPS 2.3/2.4, pp.23–24)                 | **No template exists.** Gap.                                                                                                     |
| Gr 6 composite shapes and tessellations                             | ATP-only removal in 2027; CAPS content present. Covered only by G6-T3-04 symmetry/transformation templates. Keep; do not delete. |
| Gr 6 four operations wording                                        | ATP-only removal; keep existing templates.                                                                                       |

Templates touching 2027-affected topics: G6-T2-02 (6), G6-T3-04 (3), G6-T4-05 (4), G6-T4-02 (5), G6-T1-05 (6), G7-T2-05 (6), G7-T4-03 (7).

## Low-variety items

Some level-3 items have few distinct variants (minimum 3). The JSON lists them under `distinctPromptAnswerPairs`. Recommended: review items with fewer than 10 variants (educator review, not automatic change). Nothing is removed.

## Not changed

No template, generator, question or ID was edited. The audit script only reads `src/practice/*` and writes a report under `reports/`.

## Follow-ups

- Backlog items in 08: Gr 6/7 probability and algebra templates (content work, through the normal draft → review process); ceiling decision; low-variety review; × vs x notation decision.
