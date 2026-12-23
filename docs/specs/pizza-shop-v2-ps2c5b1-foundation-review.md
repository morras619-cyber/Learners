# PS2C.5B.1 — Foundation Phase educational content review

Date 2026-12-16. Source commit fef7503cf5dd4b9c9affd7da0990bbb583062e77; previous PS2C.5 dedicated CI completed successfully (run 49880495338). This is a source-level review of all 19 Grade 1–3 mapping links / 1,066 mapping-specific candidates, not a claim to have individually manually read 1,066 distinct prompts or tested children. Candidate status unchanged.

## Reviewed family inventory (both languages; prompt, choices, hints, solution, intended context)

| Grade/term | Objective   | Activity   | Review finding/disposition                                                                                                                                                 |
| ---------- | ----------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1/1        | G1-T1-03-01 | count      | Concrete mushrooms, one-to-one counting, display actual objects. Count options within 1–10.                                                                                |
| 1/1        | G1-T1-07-01 | share      | All objects must be used; equal distribution, no symbolic division, exact/no-remainder subset.                                                                             |
| 1/2        | G1-T2-07-03 | price      | Extra toppings rather than implausibly cheap entire ingredient purchases. Whole rand only.                                                                                 |
| 1/2        | G1-T2-07-03 | change     | Explicit price and payment; simple subtraction hint, not arbitrary tender.                                                                                                 |
| 2/1        | G2-T1-03-01 | count      | Concrete object subset 1–20, source template up to 60. Not full coverage.                                                                                                  |
| 2/1        | G2-T1-07-03 | share      | Equal distribution, use all objects; divisor 2 from source template.                                                                                                       |
| 2/1        | G2-T1-07-02 | price      | Explicit two add-on prices; whole rand, positive amounts.                                                                                                                  |
| 2/1        | G2-T1-07-02 | change     | Payment minus price; actual checkout values must match later.                                                                                                              |
| 2/2        | G2-T2-09-01 | unit       | FP-01: source objective specifically thirds/fifths; block the two half/quarter candidates in review disposition. Reviewed thirds/fifths use only those two answer choices. |
| 2/2        | G2-T2-09-02 | unit       | Diagram recognition candidate with unit-only choices; source scope and rendering still require review.                                                                     |
| 3/1        | G3-T1-03-01 | count      | Concrete counting subset 1–20, source counting out up to 180; not full count-out assessment.                                                                               |
| 3/1        | G3-T1-07-04 | share      | Equal groups, all mushrooms; integer-only subset, not proof of fraction sharing.                                                                                           |
| 3/1        | G3-T1-07-02 | price      | Whole-rand topping totals.                                                                                                                                                 |
| 3/1        | G3-T1-07-02 | change     | Whole-rand payment minus cost.                                                                                                                                             |
| 3/1        | G3-T1-07-03 | slicePrice | Total price distributed over equally priced slices; specific price hint and worked per-slice price.                                                                        |
| 3/1        | G3-T1-09-01 | unit       | Unit-only names in prompts/choices; no non-unit distractors.                                                                                                               |
| 3/1        | G3-T1-07-04 | portion    | Explicit half/third/quarter wording, concrete equal grouping by denominator, take one group.                                                                               |
| 3/3        | G3-T3-09-01 | nonunit    | Named slice amounts preserve pictured denominator; equal-size slices essential.                                                                                            |
| 3/3        | G3-T3-09-01 | equivalent | Half/two quarters, same size pizza diagrams; choice payload now has equal partition and shaded count, no direct answer metadata.                                           |

## Boundaries and residual risks

- 63 G1, 467 G2, 536 G3. 2 G2 candidates flagged blocked-source-scope; 1,064 other candidates are template-reviewed, not release-approved. Historical raw pools retained and are NOT filtered automatically: future integration must enforce dispositions explicitly. FP-01 requires a corrected source mapping or removal before release. The narrow mapping is based on the repository transcription; independent official ATP/KABV and bilingual terminology verification remain open.
- Shared object distribution requires every mushroom be used; grouping visuals must not pre-sort the objects into the correct answer. Diagram questions require actual equal-sized slices, not only labels. Money questions need visual coins/notes where appropriate and actual checkout amounts; no automatic mutation of game state. The Foundation Phase should not be forced to read long text while playing.
- Grade 3 diagram-choice metadata is provided for all options, not the correct option alone; explicit otherN removed from public operands. Offline IDs/operands are not an assessment security boundary. Actual renderer, accessibility, real learner testing, objective-level taught scope, shared CRA range policies and Claude cross-review remain open. No game, DB, CRA branch or production changes.

## Verification

Added regression tests for all 1,066 candidates, precise scope mismatch, count boundaries, age-appropriate notation, explicit distribution, grade 3 equivalence choice diagrams and removal of direct answer metadata. CI pending at commit.
