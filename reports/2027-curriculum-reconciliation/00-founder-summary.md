# CRA2027 founder summary (partial, for review)

Status: **partial. CRA1 is mostly done; CRA2 covers Grade 6 and 7 Maths and the Grade 6 Social Sciences wording. CRA3 and CRA4 are drafted but not complete.** Nothing in the repository's curriculum, questions, app code or database has been changed.

Audit branch: `learners-2027-curriculum-audit` (worktree `/home/user/learners-2027-audit`), created from `origin/integration` at `169afaf`. Not pushed, not merged.

## What the DBE documents say

1. **Circular S19 of 2026** (signed Dr G Whittle, 25/11/26) keeps the 2023/24 ATPs for 2027 and lists revisions only for Maths Gr 6, 7, 8, Social Sciences Gr 4 to 9, and Physical Sciences Gr 11. Its para 8 says the changes are not a curriculum review. It does not list other subjects.
2. **Maths Gr 6 (2027 ATP)** changes, all in the ATP text and checked against the 2023/24 ATP:
   - Number sentences move from Term 2 to Term 1 (sequencing).
   - Time moves from Term 4 to Term 2 (sequencing).
   - Transformations in Term 3 lose "composite shapes" and "tessellations". Confirmed on the page image.
   - "Use all four basic operations to solve problems in context" is absent from Term 4.
   - Probability is added to Term 4.
   - Hours and week counts change in several terms.
3. **Maths Gr 7 (2027 ATP)**: Algebraic expressions (algebraic language) are added in Term 2. This matches the circular's "reinstated Algebraic Language". Probability is added to Term 4. The Term 3 headings are unchanged.
4. **Social Sciences Gr 6 (2027 ATP)**: the topic sequence is the same as 2023/24. The changes are calendar dates and assessment-administration notes. Wording is near-identical, apart from "Fair trade"/"Fairtrade" and "globalisation"/"globalization".
5. **Social Sciences Gr 4 (2027 ATP)**: the format is now one combined table. Topic mapping is not finished.
6. **Programme of Assessment, Social Sciences Gr 4 to 9 (2027)**: SBA is 80%, with a mid-year exam and an end-year exam. Only the Gr 4 block has been read.

## Effect on the Learners repository (read-only counts)

Script: `scripts/audit2027/count_impact.py`. Output: `04-question-impact.json`.

| Stream | Topic (2023/24 map) | Question templates linked | Status |
|---|---|---|---|
| Gr 6 Maths | Number sentences (G6-T2-02) | 6 | moved_term |
| Gr 6 Maths | Time (G6-T4-02) | 5 | moved_term |
| Gr 6 Maths | Symmetry and transformations (G6-T3-04) | 3 (2 of 5 objectives have no templates) | scope_reduced |
| Gr 6 Maths | Use all four operations (G6-T4-05) | 4 | removed_from_ATP. Not yet confirmed as removed from CAPS |
| Gr 6 Maths | Probability | none in repo | added |
| Gr 7 Maths | Functions and relationships (G7-T2-05) | 6 | Algebra added before it |
| Gr 7 Maths | Algebraic expressions | none in repo | added (reinstated) |
| Gr 7 Maths | Data handling (G7-T4-03) | 7 (6 of 12 objectives have no templates) | Probability added in the same term |

Repo baseline: Gr 6 topic map has 100 objectives and 102 templates. Gr 7 topic map has 78 objectives and 72 templates. Both maps are 2023/24-based. The 2026 and 2027 Maths ATPs were not previously used for Gr 6 and 7.

## Decisions for you (the founder)

1. **Baseline branch.** The audit uses `origin/integration@169afaf`. It is the newest branch with the curriculum and questions. `main` is older and is not an ancestor of integration. Please confirm.
2. **"Use all four operations" in Gr 6 Term 4.** The 2027 ATP no longer lists it. The circular does not say it is removed from CAPS. Keeping the four linked templates is the safe default. Please decide, with an educator, whether it stays.
3. **Gr 4 Maths file.** DBE labels `2026_ATP_Mathematics_Grade 4.pdf` as "Mathematics (2027)", but its title reads 2026. The audit treats it as 2026. Please check with DBE.
4. **Missing documents.** The 2027 ATPs for Social Sciences Gr 5 and Gr 7 were not on the DBE index, and no 2027 school calendar was found. These are blockers for those streams and for week dates.

## Not done

- Gr 7 Maths term-by-term wording check (Term 1 and Term 3 detail).
- Gr 4 Social Sciences topic mapping. Gr 5 and Gr 7 Social Sciences are not possible until the ATPs are found.
- History and Geography for Gr 4 to 7 at topic level (only Gr 6 wording checked).
- Other subjects (Life Skills, English, Afrikaans, NST, Technology, EMS, Creative Arts, LO) are not checked against 2027 sources. The circular does not list them, so they are marked retained_by_circular, not verified.
- No tests were run for this audit, because no code changed. See `07-validation-and-educator-review.md`.

Nothing has been committed to `main`, `integration` or any learner branch. The audit branch holds only documents, sources and one read-only script (see the commit noted in the chat reply).
