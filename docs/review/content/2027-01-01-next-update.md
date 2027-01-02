# Content before and after: 4417c6f (approved preview) → next update, `feature/uei-next`

Made by `scripts/review/content-report.ts` from files only. It counts content. It does not say that a lesson teaches well, or that children learn.

Long lists of question ids are cut here ("… and N more"); the script writes them in full. Losses are never cut.

**Reductions found.** 6 questions can no longer be asked (in one language or both). Lessons lost: 0 English, 0 Afrikaans. Second ways lost: 0 English, 0 Afrikaans. Objectives that fell below "enough questions" on any count: 0.

The check passes: every loss, if there is one, is explained in the register. An explained loss is still a loss and is listed below.

**At risk, not lost:** 2 objectives would fall below "enough questions" if their doubted questions turned out to be wrong (section 2).

## 1. Reductions

A place is listed when it went down, and also when it lost something while the total stayed the same or grew. Losses are never taken off against gains.

### By subject

| Where | Language | What                            | Before → after   | Lost | Gained |                          |
| ----- | -------- | ------------------------------- | ---------------- | ---- | ------ | ------------------------ |
| MATH  | both     | questions children can be asked | 1256 → 1259 (+3) | 6    | 9      | **hidden behind a gain** |

### By grade

| Where   | Language  | What                            | Before → after    | Lost | Gained |                          |
| ------- | --------- | ------------------------------- | ----------------- | ---- | ------ | ------------------------ |
| Grade 6 | Afrikaans | questions children can be asked | 2222 → 2264 (+42) | 6    | 48     | **hidden behind a gain** |
| Grade 6 | English   | questions children can be asked | 2236 → 2263 (+27) | 6    | 33     | **hidden behind a gain** |

### By subject and grade

| Where        | Language | What                            | Before → after | Lost | Gained |                          |
| ------------ | -------- | ------------------------------- | -------------- | ---- | ------ | ------------------------ |
| MATH Grade 6 | both     | questions children can be asked | 165 → 168 (+3) | 6    | 9      | **hidden behind a gain** |

### By objective

| Where       | Language | What                            | Before → after | Lost | Gained |                          |
| ----------- | -------- | ------------------------------- | -------------- | ---- | ------ | ------------------------ |
| G6-T2-06-02 | both     | questions children can be asked | 4 → 7 (+3)     | 3    | 6      | **hidden behind a gain** |
| G6-T2-06-03 | both     | questions children can be asked | 4 → 3 (−1)     | 2    | 1      | **went down**            |
| G6-T2-06-06 | both     | questions children can be asked | 2 → 3 (+1)     | 1    | 2      | **hidden behind a gain** |

### Every loss by id

| Where                   | What     | How many | Why                    | In the register | Ids                                                                                                                                                                          |
| ----------------------- | -------- | -------- | ---------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MATH Grade 6, Afrikaans | question | 6        | no longer in the files | yes             | DEC6-COMPARE/dec-between, DEC6-COMPARE/dec-compare-pair, DEC6-COMPARE/dec-compare-story, DEC6-COMPARE/dec-digit-value, DEC6-COMPARE/dec-grid-decimal, DEC6-COMPARE/dec-order |
| MATH Grade 6, English   | question | 6        | no longer in the files | yes             | DEC6-COMPARE/dec-between, DEC6-COMPARE/dec-compare-pair, DEC6-COMPARE/dec-compare-story, DEC6-COMPARE/dec-digit-value, DEC6-COMPARE/dec-grid-decimal, DEC6-COMPARE/dec-order |

### Retired questions that nothing replaces

None.

### Held back in the newer version

No child is asked these 8 (the hold list and `held-content.ts`). They stay missing until they are corrected and read again. New since 4417c6f (approved preview): 0.

| Where          | Ids                                                                          |
| -------------- | ---------------------------------------------------------------------------- |
| AFRFAL Grade 7 | AFRFAL-G7-T1-02-01-Q6, AFRFAL-G7-T3-02-01-Q7, AFRFAL-G7-T3-02-02-Q8          |
| AFRHL Grade 4  | AFRHL-G4-T1-04-03-Q3                                                         |
| AFRHL Grade 7  | AFRHL-G7-T2-04-04-Q4                                                         |
| MATH Grade 6   | FR6-EQUIV/simplify, FR6-MIXED/improper-to-mixed, FR6-MIXED/mixed-to-improper |

### Not explained yet

Nothing.

## 2. At risk, not lost

Somebody doubts 110 questions (`src/evidence/doubted-questions.ts`; the findings are in `docs/review/uei1/content-findings.md`). Children still get them, and their marks count as before, also for work done alone and later. Only the mix-up that a wrong answer names is not used as a reason. So nothing is lost today, and these questions are counted as usable everywhere in this report.

If every doubted question turned out to be wrong, these objectives would no longer have enough questions. None of this is in the reductions above.

| Where      | Language  | Would fall below | Objectives: questions now → without the doubted ones |
| ---------- | --------- | ---------------- | ---------------------------------------------------- |
| NS Grade 7 | Afrikaans | enough alone     | NS-G7-T3-05-03 (8 → 2), NS-G7-T4-01-12 (8 → 2)       |
| NS Grade 7 | English   | enough alone     | NS-G7-T3-05-03 (8 → 2), NS-G7-T4-01-12 (8 → 2)       |

Plan: a teacher or first-language reader looks at each finding. A question that is fine comes off the list of doubts. A wrong one is corrected under a new id, or replaced.

<details><summary>The 110 doubted questions</summary>

| Where            | Ids                                                                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL Grade 3   | AFRFAL-G3-T2-06-09-Q3, AFRFAL-G3-T3-04-09-Q3, AFRFAL-G3-T3-06-04-Q7                                                                                                                    |
| AFRFAL Grade 4   | AFRFAL-G4-T2-04-02-Q1, AFRFAL-G4-T2-04-02-Q2, AFRFAL-G4-T2-04-02-Q3, AFRFAL-G4-T2-04-02-Q4, AFRFAL-G4-T2-04-02-Q5, AFRFAL-G4-T2-04-02-Q6, AFRFAL-G4-T2-04-02-Q7, AFRFAL-G4-T2-04-02-Q8 |
| AFRFAL Grade 5   | AFRFAL-G5-T1-04-05-Q4                                                                                                                                                                  |
| AFRFAL Grade 7   | AFRFAL-G7-T2-04-04-Q4, AFRFAL-G7-T3-04-04-Q3                                                                                                                                           |
| AFRHL Grade 3    | AFRHL-G3-T2-02-03-Q1, AFRHL-G3-T2-02-03-Q2, AFRHL-G3-T2-02-03-Q3, AFRHL-G3-T2-02-03-Q4, AFRHL-G3-T2-02-03-Q5, AFRHL-G3-T2-02-03-Q6, AFRHL-G3-T2-02-03-Q7, AFRHL-G3-T2-02-03-Q8         |
| AFRHL Grade 6    | AFRHL-G6-T2-04-01-Q2, AFRHL-G6-T2-04-02-W2                                                                                                                                             |
| CAVISUAL Grade 7 | CAVISUAL-G7-T4-02-01-Q8                                                                                                                                                                |
| EMS Grade 7      | EMS-G7-T2-02-01-Q3, EMS-G7-T2-03-02-Q2                                                                                                                                                 |
| ENGFAL Grade 2   | ENGFAL-G2-T2-02-31-Q1, ENGFAL-G2-T2-02-49-Q4, ENGFAL-G2-T3-02-34-Q3, ENGFAL-G2-T3-02-36-Q4, ENGFAL-G2-T3-02-38-Q1, ENGFAL-G2-T4-02-31-Q8, ENGFAL-G2-T4-02-33-Q4                        |
| ENGFAL Grade 3   | ENGFAL-G3-T1-02-36-Q3, ENGFAL-G3-T2-02-28-Q3, ENGFAL-G3-T3-07-03-Q4, ENGFAL-G3-T4-07-03-Q1, ENGFAL-G3-T4-07-03-Q2, ENGFAL-G3-T4-07-07-Q5                                               |
| ENGFAL Grade 4   | ENGFAL-G4-T2-04-01-Q3, ENGFAL-G4-T3-04-01-Q3, ENGFAL-G4-T3-04-04-Q1, ENGFAL-G4-T4-04-01-Q7                                                                                             |
| ENGFAL Grade 5   | ENGFAL-G5-T1-02-01-Q7, ENGFAL-G5-T1-04-01-Q2, ENGFAL-G5-T2-02-01-Q1, ENGFAL-G5-T3-04-02-Q3                                                                                             |
| ENGFAL Grade 6   | ENGFAL-G6-T3-04-05-Q1                                                                                                                                                                  |
| ENGFAL Grade 7   | ENGFAL-G7-T1-02-02-Q2, ENGFAL-G7-T4-04-03-Q2                                                                                                                                           |
| ENGHL Grade 2    | ENGHL-G2-T3-04-08-Q3                                                                                                                                                                   |
| ENGHL Grade 3    | ENGHL-G3-T1-04-02-Q1                                                                                                                                                                   |
| ENGHL Grade 4    | ENGHL-G4-T3-04-03-Q8, ENGHL-G4-T3-04-05-Q2, ENGHL-G4-T4-02-01-Q2                                                                                                                       |
| ENGHL Grade 5    | ENGHL-G5-T2-04-01-Q2                                                                                                                                                                   |
| ENGHL Grade 6    | ENGHL-G6-T2-02-03-Q1                                                                                                                                                                   |
| ENGHL Grade 7    | ENGHL-G7-T3-02-01-Q4, ENGHL-G7-T3-04-01-Q8, ENGHL-G7-T4-04-02-Q4                                                                                                                       |
| LS Grade 1       | LS-G1-T1-03-05-Q1, LS-G1-T4-04-01-Q3                                                                                                                                                   |
| LS Grade 3       | LS-G3-T1-02-04-Q2, LS-G3-T4-02-02-Q3                                                                                                                                                   |
| NS Grade 7       | NS-G7-T1-01-04-Q1, NS-G7-T1-02-06-Q1, NS-G7-T1-02-06-Q2, NS-G7-T1-02-06-Q3, NS-G7-T1-02-06-Q4 … and 31 more                                                                            |
| NST Grade 5      | NST-G5-T2-01-04-Q3, NST-G5-T3-01-05-Q2                                                                                                                                                 |
| NST Grade 6      | NST-G6-T2-03-03-Q3, NST-G6-T3-01-04-Q1, NST-G6-T3-01-05-Q3                                                                                                                             |
| SSG Grade 6      | SSG-G6-T1-01-04-Q2, SSG-G6-T3-01-02-Q1                                                                                                                                                 |
| SSH Grade 5      | SSH-G5-T3-01-02-Q1                                                                                                                                                                     |
| SSH Grade 7      | SSH-G7-T1-01-02-W1                                                                                                                                                                     |

</details>

## 3. Questions

|                                                  | Before → after       |
| ------------------------------------------------ | -------------------- |
| **All questions in the files**                   | 23613 → 23904 (+291) |
| Hand-written, tapped or typed                    | 21631 → 21919 (+288) |
| Written answers (practice tests)                 | 716                  |
| Kinds of sum made by code (each gives many sums) | 1061                 |
| Kinds of check-up question                       | 205 → 208 (+3)       |
| Held back                                        | 8                    |
| Retired, kept for old answers only               | 17 → 71 (+54)        |

| What happened                                                                              | How many | Which                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Added                                                                                      | 297      | AFRFAL Grade 4: AFRFAL-G4-T1-02-01-Q10, AFRFAL-G4-T1-02-01-Q9, AFRFAL-G4-T1-02-03-Q10, AFRFAL-G4-T1-02-03-Q9, AFRFAL-G4-T1-04-01-Q10 … and 272 more                                                                                                               |
| Corrected: **the marking changed** (answer, options, accepted answers, settings or format) | 0        | none                                                                                                                                                                                                                                                              |
| Corrected: only words changed                                                              | 0        | none                                                                                                                                                                                                                                                              |
| Moved to another objective                                                                 | 0        | none                                                                                                                                                                                                                                                              |
| Retired in this update                                                                     | 54       | AFRFAL-G1-T2-02-22-Q2, AFRFAL-G3-T1-07-02-Q1, AFRFAL-G3-T1-07-02-Q4, AFRFAL-G3-T1-07-02-Q6, AFRFAL-G3-T4-06-07-Q1 … and 49 more                                                                                                                                   |
| Replaced by a new question                                                                 | 54       | AFRFAL-G1-T2-02-22-Q2 → AFRFAL-G1-T2-02-22-Q2v2, AFRFAL-G3-T1-02-34-Q6 → AFRFAL-G3-T1-02-34-Q6v2, AFRFAL-G3-T1-07-01-Q2 → AFRFAL-G3-T1-07-01-Q2v2, AFRFAL-G3-T1-07-01-Q3 → AFRFAL-G3-T1-07-01-Q3v2, AFRFAL-G3-T1-07-01-Q6 → AFRFAL-G3-T1-07-01-Q6v2 … and 49 more |
| Gone without a new question                                                                | 6        | DEC6-COMPARE/dec-between, DEC6-COMPARE/dec-compare-pair, DEC6-COMPARE/dec-compare-story, DEC6-COMPARE/dec-digit-value, DEC6-COMPARE/dec-grid-decimal, DEC6-COMPARE/dec-order                                                                                      |

For a sum made by code, "the marking changed" means that its settings, or the numbers and answers the code makes from the same start, are different now.

## 4. Lessons

| Questions children can be asked    | English              | Afrikaans            |
| ---------------------------------- | -------------------- | -------------------- |
| All                                | 16013 → 16128 (+115) | 16727 → 16924 (+197) |
| With a lesson                      | 7081 → 8986 (+1905)  | 7231 → 9460 (+2229)  |
| With two ways of explaining        | 5902 → 7955 (+2053)  | 5997 → 8473 (+2476)  |
| A lesson for some of its sums only | 114                  | 114                  |

A question in two languages is counted once in each. Check-up questions have lessons of their own, which are not counted here; written answers have none.

### Lost: 0 English, 0 Afrikaans; second way 0 English, 0 Afrikaans

None.

### Gained: 1905 English, 2229 Afrikaans; second way 2053 English, 2476 Afrikaans

<details><summary>Every id</summary>

| Where                       | What       | How many | Ids                                                                                                                                       |
| --------------------------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| AFRFAL Grade 1, Afrikaans   | second way | 69       | AFRFAL-G1-T1-02-22-Q3, AFRFAL-G1-T1-02-22-Q5, AFRFAL-G1-T1-02-31-Q7, AFRFAL-G1-T1-02-32-Q7, AFRFAL-G1-T1-02-34-Q6 … and 64 more           |
| AFRFAL Grade 1, Afrikaans   | teaching   | 69       | AFRFAL-G1-T1-02-22-Q3, AFRFAL-G1-T1-02-22-Q5, AFRFAL-G1-T1-02-31-Q7, AFRFAL-G1-T1-02-32-Q7, AFRFAL-G1-T1-02-34-Q6 … and 64 more           |
| AFRFAL Grade 2, Afrikaans   | second way | 120      | AFRFAL-G2-T1-02-31-Q8, AFRFAL-G2-T1-02-32-Q3, AFRFAL-G2-T1-02-33-Q3, AFRFAL-G2-T1-02-34-Q1, AFRFAL-G2-T1-02-34-Q2 … and 115 more          |
| AFRFAL Grade 2, Afrikaans   | teaching   | 120      | AFRFAL-G2-T1-02-31-Q8, AFRFAL-G2-T1-02-32-Q3, AFRFAL-G2-T1-02-33-Q3, AFRFAL-G2-T1-02-34-Q1, AFRFAL-G2-T1-02-34-Q2 … and 115 more          |
| AFRFAL Grade 3, Afrikaans   | second way | 315      | AFRFAL-G3-T1-02-29-Q8, AFRFAL-G3-T1-02-30-Q6, AFRFAL-G3-T1-02-31-Q1, AFRFAL-G3-T1-02-31-Q2, AFRFAL-G3-T1-02-31-Q3 … and 310 more          |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-01-Q2                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-01-Q3                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-01-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-02-Q1                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-02-Q4                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T1-07-02-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T2-02-42-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T2-06-01-Q3                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T4-06-07-Q1                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | second way | 1        | AFRFAL-G3-T4-06-07-Q2                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 316      | AFRFAL-G3-T1-02-29-Q8, AFRFAL-G3-T1-02-30-Q6, AFRFAL-G3-T1-02-31-Q1, AFRFAL-G3-T1-02-31-Q2, AFRFAL-G3-T1-02-31-Q3 … and 311 more          |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-01-Q2                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-01-Q3                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-01-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-02-Q1                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-02-Q4                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T1-07-02-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T2-02-42-Q6                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T2-06-01-Q3                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T4-06-07-Q1                                                                                                                     |
| AFRFAL Grade 3, Afrikaans   | teaching   | 1        | AFRFAL-G3-T4-06-07-Q2                                                                                                                     |
| AFRFAL Grade 4, Afrikaans   | second way | 64       | AFRFAL-G4-T1-02-01-Q7, AFRFAL-G4-T1-02-03-Q2, AFRFAL-G4-T1-02-03-Q6, AFRFAL-G4-T1-02-05-Q3, AFRFAL-G4-T1-04-01-Q6 … and 59 more           |
| AFRFAL Grade 4, Afrikaans   | second way | 1        | AFRFAL-G4-T1-04-05-Q3                                                                                                                     |
| AFRFAL Grade 4, Afrikaans   | teaching   | 37       | AFRFAL-G4-T1-04-01-Q7, AFRFAL-G4-T1-04-04-Q8, AFRFAL-G4-T2-04-01-Q1, AFRFAL-G4-T2-04-02-Q2, AFRFAL-G4-T2-04-03-Q3 … and 32 more           |
| AFRFAL Grade 4, Afrikaans   | teaching   | 1        | AFRFAL-G4-T1-04-05-Q3                                                                                                                     |
| AFRFAL Grade 5, Afrikaans   | second way | 59       | AFRFAL-G5-T1-02-01-Q5, AFRFAL-G5-T1-02-01-Q7, AFRFAL-G5-T1-02-02-Q6, AFRFAL-G5-T1-02-03-Q3, AFRFAL-G5-T1-02-04-Q8 … and 54 more           |
| AFRFAL Grade 5, Afrikaans   | teaching   | 30       | AFRFAL-G5-T1-04-01-Q8, AFRFAL-G5-T1-04-04-Q2, AFRFAL-G5-T2-02-01-Q4, AFRFAL-G5-T3-04-02-Q2, AFRFAL-G5-T3-04-03-Q6 … and 25 more           |
| AFRFAL Grade 6, Afrikaans   | second way | 59       | AFRFAL-G6-T1-02-01-Q2, AFRFAL-G6-T1-02-01-Q5, AFRFAL-G6-T1-02-03-Q1, AFRFAL-G6-T1-02-03-Q2, AFRFAL-G6-T1-02-04-Q1 … and 54 more           |
| AFRFAL Grade 6, Afrikaans   | teaching   | 30       | AFRFAL-G6-T1-02-01-Q2, AFRFAL-G6-T1-04-02-Q1, AFRFAL-G6-T2-02-04-Q3, AFRFAL-G6-T2-04-02-Q3, AFRFAL-G6-T2-04-02-Q4 … and 25 more           |
| AFRFAL Grade 7, Afrikaans   | second way | 53       | AFRFAL-G7-T1-02-01-Q4, AFRFAL-G7-T1-02-02-Q5, AFRFAL-G7-T1-04-02-Q1, AFRFAL-G7-T1-04-03-Q2, AFRFAL-G7-T1-04-03-Q5 … and 48 more           |
| AFRFAL Grade 7, Afrikaans   | teaching   | 23       | AFRFAL-G7-T1-04-02-Q1, AFRFAL-G7-T2-04-01-Q6, AFRFAL-G7-T3-04-05-Q2, AFRFAL-G7-T3-04-05-Q6, AFRFAL-G7-T4-02-01-Q3 … and 18 more           |
| AFRHL Grade 1, Afrikaans    | second way | 238      | AFRHL-G1-T1-03-07-Q3, AFRHL-G1-T1-03-07-Q5, AFRHL-G1-T1-03-08-Q8, AFRHL-G1-T1-03-09-Q1, AFRHL-G1-T1-03-09-Q4 … and 233 more               |
| AFRHL Grade 1, Afrikaans    | second way | 1        | AFRHL-G1-T3-05-06-Q2                                                                                                                      |
| AFRHL Grade 1, Afrikaans    | second way | 1        | AFRHL-G1-T3-05-07-Q3                                                                                                                      |
| AFRHL Grade 1, Afrikaans    | second way | 1        | AFRHL-G1-T3-05-07-Q6                                                                                                                      |
| AFRHL Grade 1, Afrikaans    | teaching   | 238      | AFRHL-G1-T1-03-07-Q3, AFRHL-G1-T1-03-07-Q5, AFRHL-G1-T1-03-08-Q8, AFRHL-G1-T1-03-09-Q1, AFRHL-G1-T1-03-09-Q4 … and 233 more               |
| AFRHL Grade 1, Afrikaans    | teaching   | 1        | AFRHL-G1-T3-05-06-Q2                                                                                                                      |
| AFRHL Grade 1, Afrikaans    | teaching   | 1        | AFRHL-G1-T3-05-07-Q3                                                                                                                      |
| AFRHL Grade 1, Afrikaans    | teaching   | 1        | AFRHL-G1-T3-05-07-Q6                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 195      | AFRHL-G2-T1-03-01-Q3, AFRHL-G2-T1-03-01-Q7, AFRHL-G2-T1-03-01-Q8, AFRHL-G2-T1-03-02-Q3, AFRHL-G2-T1-03-02-Q4 … and 190 more               |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T3-03-01-Q4                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T3-03-05-Q8                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T3-03-07-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T3-03-08-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T3-03-09-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | second way | 1        | AFRHL-G2-T4-05-03-Q1                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 196      | AFRHL-G2-T1-03-01-Q3, AFRHL-G2-T1-03-01-Q7, AFRHL-G2-T1-03-01-Q8, AFRHL-G2-T1-03-02-Q3, AFRHL-G2-T1-03-02-Q4 … and 191 more               |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T3-03-01-Q4                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T3-03-05-Q8                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T3-03-07-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T3-03-08-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T3-03-09-Q7                                                                                                                      |
| AFRHL Grade 2, Afrikaans    | teaching   | 1        | AFRHL-G2-T4-05-03-Q1                                                                                                                      |
| AFRHL Grade 3, Afrikaans    | second way | 188      | AFRHL-G3-T1-02-01-Q5, AFRHL-G3-T1-02-01-Q8, AFRHL-G3-T1-02-02-Q4, AFRHL-G3-T1-02-02-Q6, AFRHL-G3-T1-02-02-Q7 … and 183 more               |
| AFRHL Grade 3, Afrikaans    | second way | 1        | AFRHL-G3-T1-02-07-Q8                                                                                                                      |
| AFRHL Grade 3, Afrikaans    | second way | 1        | AFRHL-G3-T3-04-07-Q3                                                                                                                      |
| AFRHL Grade 3, Afrikaans    | teaching   | 156      | AFRHL-G3-T1-02-01-Q5, AFRHL-G3-T1-02-01-Q8, AFRHL-G3-T1-02-02-Q4, AFRHL-G3-T1-02-02-Q6, AFRHL-G3-T1-02-02-Q7 … and 151 more               |
| AFRHL Grade 3, Afrikaans    | teaching   | 1        | AFRHL-G3-T1-02-07-Q8                                                                                                                      |
| AFRHL Grade 3, Afrikaans    | teaching   | 1        | AFRHL-G3-T3-04-07-Q3                                                                                                                      |
| AFRHL Grade 4, Afrikaans    | second way | 73       | AFRHL-G4-T1-02-01-Q3, AFRHL-G4-T1-02-01-Q5, AFRHL-G4-T1-02-03-Q3, AFRHL-G4-T1-02-05-Q1, AFRHL-G4-T1-02-05-Q6 … and 68 more                |
| AFRHL Grade 4, Afrikaans    | second way | 1        | AFRHL-G4-T1-04-05-Q3                                                                                                                      |
| AFRHL Grade 4, Afrikaans    | teaching   | 37       | AFRHL-G4-T1-04-02-Q7, AFRHL-G4-T2-04-01-Q1, AFRHL-G4-T2-04-01-Q6, AFRHL-G4-T2-04-02-Q6, AFRHL-G4-T2-04-04-Q2 … and 32 more                |
| AFRHL Grade 4, Afrikaans    | teaching   | 1        | AFRHL-G4-T1-04-05-Q3                                                                                                                      |
| AFRHL Grade 5, Afrikaans    | second way | 51       | AFRHL-G5-T1-02-01-Q5, AFRHL-G5-T1-02-03-Q7, AFRHL-G5-T1-02-05-Q1, AFRHL-G5-T1-02-05-Q4, AFRHL-G5-T1-04-04-Q2 … and 46 more                |
| AFRHL Grade 5, Afrikaans    | second way | 1        | AFRHL-G5-T3-04-03-Q1                                                                                                                      |
| AFRHL Grade 5, Afrikaans    | second way | 1        | AFRHL-G5-T3-04-03-Q4                                                                                                                      |
| AFRHL Grade 5, Afrikaans    | teaching   | 16       | AFRHL-G5-T3-04-02-Q4, AFRHL-G5-T1-02-05-Q10, AFRHL-G5-T1-02-05-Q9, AFRHL-G5-T1-04-01-Q9, AFRHL-G5-T1-04-02-Q9 … and 11 more               |
| AFRHL Grade 5, Afrikaans    | teaching   | 1        | AFRHL-G5-T3-04-03-Q1                                                                                                                      |
| AFRHL Grade 5, Afrikaans    | teaching   | 1        | AFRHL-G5-T3-04-03-Q4                                                                                                                      |
| AFRHL Grade 6, Afrikaans    | second way | 39       | AFRHL-G6-T1-02-03-Q1, AFRHL-G6-T1-02-03-Q5, AFRHL-G6-T1-02-04-Q2, AFRHL-G6-T1-02-05-Q2, AFRHL-G6-T1-04-02-Q1 … and 34 more                |
| AFRHL Grade 6, Afrikaans    | teaching   | 18       | AFRHL-G6-T1-04-02-Q1, AFRHL-G6-T1-04-02-Q5, AFRHL-G6-T2-04-02-Q3, AFRHL-G6-T2-04-01-Q10, AFRHL-G6-T2-04-01-Q9 … and 13 more               |
| AFRHL Grade 7, Afrikaans    | second way | 41       | AFRHL-G7-T1-02-01-Q4, AFRHL-G7-T1-04-01-Q2, AFRHL-G7-T1-04-01-Q8, AFRHL-G7-T1-04-02-Q1, AFRHL-G7-T1-04-03-Q6 … and 36 more                |
| AFRHL Grade 7, Afrikaans    | second way | 1        | AFRHL-G7-T3-04-02-Q1                                                                                                                      |
| AFRHL Grade 7, Afrikaans    | teaching   | 25       | AFRHL-G7-T1-04-02-Q1, AFRHL-G7-T2-04-01-Q6, AFRHL-G7-T2-04-03-Q4, AFRHL-G7-T3-04-05-Q3, AFRHL-G7-T4-02-01-Q4 … and 20 more                |
| AFRHL Grade 7, Afrikaans    | teaching   | 1        | AFRHL-G7-T3-04-02-Q1                                                                                                                      |
| CAMUSIC Grade 7, Afrikaans  | second way | 19       | CAMUSIC-G7-T1-01-01-Q1, CAMUSIC-G7-T1-01-01-Q2, CAMUSIC-G7-T1-01-01-Q6, CAMUSIC-G7-T2-01-01-Q2, CAMUSIC-G7-T2-01-01-Q3 … and 14 more      |
| CAMUSIC Grade 7, Afrikaans  | teaching   | 19       | CAMUSIC-G7-T1-01-01-Q1, CAMUSIC-G7-T1-01-01-Q2, CAMUSIC-G7-T1-01-01-Q6, CAMUSIC-G7-T2-01-01-Q2, CAMUSIC-G7-T2-01-01-Q3 … and 14 more      |
| CAMUSIC Grade 7, English    | second way | 19       | CAMUSIC-G7-T1-01-01-Q1, CAMUSIC-G7-T1-01-01-Q2, CAMUSIC-G7-T1-01-01-Q6, CAMUSIC-G7-T2-01-01-Q2, CAMUSIC-G7-T2-01-01-Q3 … and 14 more      |
| CAMUSIC Grade 7, English    | teaching   | 19       | CAMUSIC-G7-T1-01-01-Q1, CAMUSIC-G7-T1-01-01-Q2, CAMUSIC-G7-T1-01-01-Q6, CAMUSIC-G7-T2-01-01-Q2, CAMUSIC-G7-T2-01-01-Q3 … and 14 more      |
| CAVISUAL Grade 7, Afrikaans | second way | 27       | CAVISUAL-G7-T1-01-02-Q2, CAVISUAL-G7-T1-01-02-Q3, CAVISUAL-G7-T1-01-02-Q6, CAVISUAL-G7-T1-01-02-Q8, CAVISUAL-G7-T1-04-01-Q1 … and 22 more |
| CAVISUAL Grade 7, Afrikaans | teaching   | 27       | CAVISUAL-G7-T1-01-02-Q2, CAVISUAL-G7-T1-01-02-Q3, CAVISUAL-G7-T1-01-02-Q6, CAVISUAL-G7-T1-01-02-Q8, CAVISUAL-G7-T1-04-01-Q1 … and 22 more |
| CAVISUAL Grade 7, English   | second way | 26       | CAVISUAL-G7-T1-01-02-Q2, CAVISUAL-G7-T1-01-02-Q3, CAVISUAL-G7-T1-01-02-Q6, CAVISUAL-G7-T1-01-02-Q8, CAVISUAL-G7-T1-04-01-Q1 … and 21 more |
| CAVISUAL Grade 7, English   | teaching   | 26       | CAVISUAL-G7-T1-01-02-Q2, CAVISUAL-G7-T1-01-02-Q3, CAVISUAL-G7-T1-01-02-Q6, CAVISUAL-G7-T1-01-02-Q8, CAVISUAL-G7-T1-04-01-Q1 … and 21 more |
| EMS Grade 7, Afrikaans      | second way | 38       | EMS-G7-T1-03-01-Q1, EMS-G7-T1-03-01-Q3, EMS-G7-T1-03-01-Q4, EMS-G7-T1-03-01-Q5, EMS-G7-T1-03-01-Q6 … and 33 more                          |
| EMS Grade 7, Afrikaans      | teaching   | 35       | EMS-G7-T1-03-01-Q3, EMS-G7-T1-03-01-Q4, EMS-G7-T1-03-01-Q5, EMS-G7-T1-03-01-Q6, EMS-G7-T1-03-01-Q7 … and 30 more                          |
| EMS Grade 7, English        | second way | 38       | EMS-G7-T1-03-01-Q1, EMS-G7-T1-03-01-Q3, EMS-G7-T1-03-01-Q4, EMS-G7-T1-03-01-Q5, EMS-G7-T1-03-01-Q6 … and 33 more                          |
| EMS Grade 7, English        | teaching   | 35       | EMS-G7-T1-03-01-Q3, EMS-G7-T1-03-01-Q4, EMS-G7-T1-03-01-Q5, EMS-G7-T1-03-01-Q6, EMS-G7-T1-03-01-Q7 … and 30 more                          |
| ENGFAL Grade 1, English     | second way | 139      | ENGFAL-G1-T1-02-30-Q4, ENGFAL-G1-T1-02-30-Q5, ENGFAL-G1-T1-02-31-Q5, ENGFAL-G1-T1-02-31-Q6, ENGFAL-G1-T1-02-31-Q8 … and 134 more          |
| ENGFAL Grade 1, English     | second way | 1        | ENGFAL-G1-T2-02-42-Q1                                                                                                                     |
| ENGFAL Grade 1, English     | teaching   | 140      | ENGFAL-G1-T1-02-30-Q4, ENGFAL-G1-T1-02-30-Q5, ENGFAL-G1-T1-02-31-Q5, ENGFAL-G1-T1-02-31-Q6, ENGFAL-G1-T1-02-31-Q8 … and 135 more          |
| ENGFAL Grade 1, English     | teaching   | 1        | ENGFAL-G1-T2-02-42-Q1                                                                                                                     |
| ENGFAL Grade 2, English     | second way | 149      | ENGFAL-G2-T1-02-33-Q5, ENGFAL-G2-T1-02-33-Q6, ENGFAL-G2-T1-02-33-Q7, ENGFAL-G2-T1-05-02-Q6, ENGFAL-G2-T1-05-03-Q7 … and 144 more          |
| ENGFAL Grade 2, English     | second way | 1        | ENGFAL-G2-T1-02-33-Q2                                                                                                                     |
| ENGFAL Grade 2, English     | teaching   | 150      | ENGFAL-G2-T1-02-33-Q5, ENGFAL-G2-T1-02-33-Q6, ENGFAL-G2-T1-02-33-Q7, ENGFAL-G2-T1-05-02-Q6, ENGFAL-G2-T1-05-03-Q7 … and 145 more          |
| ENGFAL Grade 2, English     | teaching   | 1        | ENGFAL-G2-T1-02-33-Q2                                                                                                                     |
| ENGFAL Grade 3, English     | second way | 350      | ENGFAL-G3-T1-02-37-Q1, ENGFAL-G3-T1-02-37-Q2, ENGFAL-G3-T1-02-37-Q7, ENGFAL-G3-T1-02-37-Q8, ENGFAL-G3-T1-02-38-Q6 … and 345 more          |
| ENGFAL Grade 3, English     | second way | 1        | ENGFAL-G3-T1-07-02-Q6                                                                                                                     |
| ENGFAL Grade 3, English     | second way | 1        | ENGFAL-G3-T1-07-02-Q7                                                                                                                     |
| ENGFAL Grade 3, English     | teaching   | 352      | ENGFAL-G3-T1-02-37-Q1, ENGFAL-G3-T1-02-37-Q2, ENGFAL-G3-T1-02-37-Q7, ENGFAL-G3-T1-02-37-Q8, ENGFAL-G3-T1-02-38-Q6 … and 347 more          |
| ENGFAL Grade 3, English     | teaching   | 1        | ENGFAL-G3-T1-07-02-Q6                                                                                                                     |
| ENGFAL Grade 3, English     | teaching   | 1        | ENGFAL-G3-T1-07-02-Q7                                                                                                                     |
| ENGFAL Grade 4, English     | second way | 37       | ENGFAL-G4-T1-02-01-Q6, ENGFAL-G4-T1-02-01-Q8, ENGFAL-G4-T1-02-02-Q6, ENGFAL-G4-T1-02-03-Q5, ENGFAL-G4-T1-02-03-Q8 … and 32 more           |
| ENGFAL Grade 4, English     | teaching   | 11       | ENGFAL-G4-T4-04-03-Q7, ENGFAL-G4-T1-02-02-Q9, ENGFAL-G4-T2-02-01-Q9, ENGFAL-G4-T2-02-02-Q9, ENGFAL-G4-T2-02-03-Q9 … and 6 more            |
| ENGFAL Grade 5, English     | second way | 39       | ENGFAL-G5-T1-02-01-Q3, ENGFAL-G5-T1-02-01-Q5, ENGFAL-G5-T1-02-02-Q8, ENGFAL-G5-T1-02-03-Q3, ENGFAL-G5-T1-02-04-Q4 … and 34 more           |
| ENGFAL Grade 5, English     | teaching   | 14       | ENGFAL-G5-T1-02-02-Q9, ENGFAL-G5-T1-02-03-Q10, ENGFAL-G5-T1-02-03-Q9, ENGFAL-G5-T1-02-04-Q10, ENGFAL-G5-T1-02-04-Q9 … and 9 more          |
| ENGFAL Grade 6, English     | second way | 37       | ENGFAL-G6-T1-02-01-Q5, ENGFAL-G6-T1-02-02-Q8, ENGFAL-G6-T1-02-03-Q7, ENGFAL-G6-T1-02-04-Q2, ENGFAL-G6-T1-02-05-Q2 … and 32 more           |
| ENGFAL Grade 6, English     | second way | 1        | ENGFAL-G6-T2-04-01-Q1                                                                                                                     |
| ENGFAL Grade 6, English     | teaching   | 20       | ENGFAL-G6-T1-02-02-Q9, ENGFAL-G6-T1-02-03-Q9, ENGFAL-G6-T1-02-04-Q10, ENGFAL-G6-T1-02-04-Q9, ENGFAL-G6-T1-02-05-Q9 … and 15 more          |
| ENGFAL Grade 7, English     | second way | 28       | ENGFAL-G7-T1-02-01-Q8, ENGFAL-G7-T1-04-02-Q6, ENGFAL-G7-T1-04-04-Q5, ENGFAL-G7-T1-04-05-Q2, ENGFAL-G7-T2-02-01-Q1 … and 23 more           |
| ENGFAL Grade 7, English     | second way | 1        | ENGFAL-G7-T4-04-04-Q1                                                                                                                     |
| ENGFAL Grade 7, English     | teaching   | 9        | ENGFAL-G7-T1-02-03-Q9, ENGFAL-G7-T1-02-04-Q9, ENGFAL-G7-T1-02-05-Q9, ENGFAL-G7-T2-02-03-Q10, ENGFAL-G7-T2-02-03-Q11 … and 4 more          |
| ENGHL Grade 1, English      | second way | 73       | ENGHL-G1-T1-02-02-Q7, ENGHL-G1-T1-02-03-Q7, ENGHL-G1-T1-02-04-Q8, ENGHL-G1-T1-02-06-Q4, ENGHL-G1-T1-02-06-Q5 … and 68 more                |
| ENGHL Grade 1, English      | second way | 1        | ENGHL-G1-T3-04-06-Q1                                                                                                                      |
| ENGHL Grade 1, English      | second way | 1        | ENGHL-G1-T3-04-06-Q2                                                                                                                      |
| ENGHL Grade 1, English      | second way | 1        | ENGHL-G1-T4-04-02-Q1                                                                                                                      |
| ENGHL Grade 1, English      | second way | 1        | ENGHL-G1-T4-04-05-Q2                                                                                                                      |
| ENGHL Grade 1, English      | second way | 1        | ENGHL-G1-T4-04-06-Q7                                                                                                                      |
| ENGHL Grade 1, English      | teaching   | 74       | ENGHL-G1-T1-02-02-Q7, ENGHL-G1-T1-02-03-Q7, ENGHL-G1-T1-02-04-Q8, ENGHL-G1-T1-02-06-Q4, ENGHL-G1-T1-02-06-Q5 … and 69 more                |
| ENGHL Grade 1, English      | teaching   | 1        | ENGHL-G1-T3-04-06-Q1                                                                                                                      |
| ENGHL Grade 1, English      | teaching   | 1        | ENGHL-G1-T3-04-06-Q2                                                                                                                      |
| ENGHL Grade 1, English      | teaching   | 1        | ENGHL-G1-T4-04-02-Q1                                                                                                                      |
| ENGHL Grade 1, English      | teaching   | 1        | ENGHL-G1-T4-04-05-Q2                                                                                                                      |
| ENGHL Grade 1, English      | teaching   | 1        | ENGHL-G1-T4-04-06-Q7                                                                                                                      |
| ENGHL Grade 2, English      | second way | 101      | ENGHL-G2-T1-02-01-Q7, ENGHL-G2-T1-02-03-Q7, ENGHL-G2-T1-02-03-Q8, ENGHL-G2-T1-02-04-Q7, ENGHL-G2-T1-02-05-Q1 … and 96 more                |
| ENGHL Grade 2, English      | second way | 1        | ENGHL-G2-T3-04-09-Q1                                                                                                                      |
| ENGHL Grade 2, English      | second way | 1        | ENGHL-G2-T3-04-09-Q2                                                                                                                      |
| ENGHL Grade 2, English      | teaching   | 102      | ENGHL-G2-T1-02-01-Q7, ENGHL-G2-T1-02-03-Q7, ENGHL-G2-T1-02-03-Q8, ENGHL-G2-T1-02-04-Q7, ENGHL-G2-T1-02-05-Q1 … and 97 more                |
| ENGHL Grade 2, English      | teaching   | 1        | ENGHL-G2-T3-04-09-Q1                                                                                                                      |
| ENGHL Grade 2, English      | teaching   | 1        | ENGHL-G2-T3-04-09-Q2                                                                                                                      |
| ENGHL Grade 3, English      | second way | 88       | ENGHL-G3-T1-02-01-Q8, ENGHL-G3-T1-02-03-Q8, ENGHL-G3-T1-02-04-Q1, ENGHL-G3-T1-02-04-Q2, ENGHL-G3-T1-02-04-Q6 … and 83 more                |
| ENGHL Grade 3, English      | second way | 1        | ENGHL-G3-T1-04-06-Q3                                                                                                                      |
| ENGHL Grade 3, English      | second way | 1        | ENGHL-G3-T3-04-04-Q6                                                                                                                      |
| ENGHL Grade 3, English      | teaching   | 88       | ENGHL-G3-T1-02-01-Q8, ENGHL-G3-T1-02-03-Q8, ENGHL-G3-T1-02-04-Q1, ENGHL-G3-T1-02-04-Q2, ENGHL-G3-T1-02-04-Q6 … and 83 more                |
| ENGHL Grade 3, English      | teaching   | 1        | ENGHL-G3-T1-04-06-Q3                                                                                                                      |
| ENGHL Grade 3, English      | teaching   | 1        | ENGHL-G3-T3-04-04-Q6                                                                                                                      |
| ENGHL Grade 4, English      | second way | 40       | ENGHL-G4-T1-02-01-Q8, ENGHL-G4-T1-02-02-Q6, ENGHL-G4-T1-02-03-Q4, ENGHL-G4-T1-02-05-Q1, ENGHL-G4-T1-02-05-Q7 … and 35 more                |
| ENGHL Grade 4, English      | teaching   | 17       | ENGHL-G4-T1-02-03-Q9, ENGHL-G4-T1-02-04-Q9, ENGHL-G4-T1-02-05-Q9, ENGHL-G4-T2-02-02-Q9, ENGHL-G4-T2-02-03-Q9 … and 12 more                |
| ENGHL Grade 5, English      | second way | 31       | ENGHL-G5-T1-02-01-Q3, ENGHL-G5-T1-02-02-Q6, ENGHL-G5-T1-04-02-Q4, ENGHL-G5-T1-04-02-Q7, ENGHL-G5-T1-04-05-Q2 … and 26 more                |
| ENGHL Grade 5, English      | teaching   | 12       | ENGHL-G5-T1-02-02-Q9, ENGHL-G5-T1-02-03-Q9, ENGHL-G5-T1-02-04-Q9, ENGHL-G5-T1-02-05-Q9, ENGHL-G5-T1-04-01-Q10 … and 7 more                |
| ENGHL Grade 6, English      | second way | 17       | ENGHL-G6-T1-02-01-Q4, ENGHL-G6-T1-02-03-Q1, ENGHL-G6-T1-02-03-Q4, ENGHL-G6-T1-02-03-Q7, ENGHL-G6-T1-02-05-Q3 … and 12 more                |
| ENGHL Grade 6, English      | second way | 1        | ENGHL-G6-T2-04-01-Q2                                                                                                                      |
| ENGHL Grade 6, English      | teaching   | 4        | ENGHL-G6-T3-04-01-Q9, ENGHL-G6-T3-04-04-Q9, ENGHL-G6-T3-04-05-Q10, ENGHL-G6-T3-04-05-Q9                                                   |
| ENGHL Grade 7, English      | second way | 25       | ENGHL-G7-T1-02-01-Q2, ENGHL-G7-T1-02-01-Q7, ENGHL-G7-T1-04-02-Q1, ENGHL-G7-T1-04-04-Q3, ENGHL-G7-T1-04-05-Q5 … and 20 more                |
| ENGHL Grade 7, English      | teaching   | 3        | ENGHL-G7-T3-04-02-Q10, ENGHL-G7-T3-04-02-Q11, ENGHL-G7-T3-04-02-Q9                                                                        |
| LS Grade 1, Afrikaans       | second way | 52       | LS-G1-T1-03-03-Q3, LS-G1-T1-03-03-Q6, LS-G1-T1-03-04-Q1, LS-G1-T1-03-04-Q2, LS-G1-T1-03-04-Q3 … and 47 more                               |
| LS Grade 1, Afrikaans       | teaching   | 53       | LS-G1-T1-03-03-Q3, LS-G1-T1-03-03-Q6, LS-G1-T1-03-04-Q1, LS-G1-T1-03-04-Q2, LS-G1-T1-03-04-Q3 … and 48 more                               |
| LS Grade 1, English         | second way | 52       | LS-G1-T1-03-03-Q3, LS-G1-T1-03-03-Q6, LS-G1-T1-03-04-Q1, LS-G1-T1-03-04-Q2, LS-G1-T1-03-04-Q3 … and 47 more                               |
| LS Grade 1, English         | teaching   | 53       | LS-G1-T1-03-03-Q3, LS-G1-T1-03-03-Q6, LS-G1-T1-03-04-Q1, LS-G1-T1-03-04-Q2, LS-G1-T1-03-04-Q3 … and 48 more                               |
| LS Grade 2, Afrikaans       | second way | 20       | LS-G2-T1-01-01-Q1, LS-G2-T1-01-01-Q4, LS-G2-T1-01-01-Q5, LS-G2-T1-01-01-Q6, LS-G2-T1-01-01-Q7 … and 15 more                               |
| LS Grade 2, Afrikaans       | teaching   | 19       | LS-G2-T1-01-01-Q1, LS-G2-T1-01-01-Q4, LS-G2-T1-01-01-Q6, LS-G2-T1-01-01-Q7, LS-G2-T1-01-01-Q8 … and 14 more                               |
| LS Grade 2, English         | second way | 20       | LS-G2-T1-01-01-Q1, LS-G2-T1-01-01-Q4, LS-G2-T1-01-01-Q5, LS-G2-T1-01-01-Q6, LS-G2-T1-01-01-Q7 … and 15 more                               |
| LS Grade 2, English         | teaching   | 20       | LS-G2-T1-01-01-Q1, LS-G2-T1-01-01-Q4, LS-G2-T1-01-01-Q5, LS-G2-T1-01-01-Q6, LS-G2-T1-01-01-Q7 … and 15 more                               |
| LS Grade 3, Afrikaans       | second way | 74       | LS-G3-T2-01-01-Q1, LS-G3-T2-01-01-Q2, LS-G3-T2-01-01-Q3, LS-G3-T2-01-01-Q4, LS-G3-T2-01-01-Q5 … and 69 more                               |
| LS Grade 3, Afrikaans       | teaching   | 70       | LS-G3-T2-01-01-Q1, LS-G3-T2-01-01-Q3, LS-G3-T2-01-01-Q4, LS-G3-T2-01-01-Q5, LS-G3-T2-01-01-Q6 … and 65 more                               |
| LS Grade 3, English         | second way | 72       | LS-G3-T2-01-01-Q1, LS-G3-T2-01-01-Q2, LS-G3-T2-01-01-Q3, LS-G3-T2-01-01-Q4, LS-G3-T2-01-01-Q5 … and 67 more                               |
| LS Grade 3, English         | teaching   | 67       | LS-G3-T2-01-01-Q1, LS-G3-T2-01-01-Q3, LS-G3-T2-01-01-Q4, LS-G3-T2-01-01-Q5, LS-G3-T2-01-01-Q6 … and 62 more                               |
| LS Grade 4, Afrikaans       | second way | 24       | LS-G4-T1-07-01-Q3, LS-G4-T1-07-01-Q5, LS-G4-T1-07-01-Q7, LS-G4-T1-07-01-Q8, LS-G4-T1-07-02-Q3 … and 19 more                               |
| LS Grade 4, Afrikaans       | teaching   | 23       | LS-G4-T1-07-01-Q3, LS-G4-T1-07-01-Q5, LS-G4-T1-07-01-Q7, LS-G4-T1-07-02-Q3, LS-G4-T1-07-02-Q4 … and 18 more                               |
| LS Grade 4, English         | second way | 24       | LS-G4-T1-07-01-Q3, LS-G4-T1-07-01-Q5, LS-G4-T1-07-01-Q7, LS-G4-T1-07-01-Q8, LS-G4-T1-07-02-Q3 … and 19 more                               |
| LS Grade 4, English         | teaching   | 23       | LS-G4-T1-07-01-Q3, LS-G4-T1-07-01-Q5, LS-G4-T1-07-01-Q7, LS-G4-T1-07-02-Q3, LS-G4-T1-07-02-Q4 … and 18 more                               |
| LS Grade 5, Afrikaans       | second way | 26       | LS-G5-T1-07-01-Q3, LS-G5-T1-07-01-Q4, LS-G5-T1-07-01-Q5, LS-G5-T1-07-01-Q6, LS-G5-T1-07-01-Q7 … and 21 more                               |
| LS Grade 5, Afrikaans       | teaching   | 24       | LS-G5-T1-07-01-Q3, LS-G5-T1-07-01-Q4, LS-G5-T1-07-01-Q5, LS-G5-T1-07-01-Q6, LS-G5-T1-07-01-Q8 … and 19 more                               |
| LS Grade 5, English         | second way | 25       | LS-G5-T1-07-01-Q3, LS-G5-T1-07-01-Q4, LS-G5-T1-07-01-Q5, LS-G5-T1-07-01-Q6, LS-G5-T1-07-01-Q7 … and 20 more                               |
| LS Grade 5, English         | teaching   | 24       | LS-G5-T1-07-01-Q3, LS-G5-T1-07-01-Q4, LS-G5-T1-07-01-Q5, LS-G5-T1-07-01-Q6, LS-G5-T1-07-01-Q8 … and 19 more                               |
| LS Grade 6, Afrikaans       | second way | 29       | LS-G6-T1-08-01-Q3, LS-G6-T1-08-01-Q5, LS-G6-T1-08-01-Q7, LS-G6-T1-08-01-Q8, LS-G6-T1-08-02-Q2 … and 24 more                               |
| LS Grade 6, Afrikaans       | teaching   | 29       | LS-G6-T1-08-01-Q3, LS-G6-T1-08-01-Q5, LS-G6-T1-08-01-Q7, LS-G6-T1-08-01-Q8, LS-G6-T1-08-02-Q2 … and 24 more                               |
| LS Grade 6, English         | second way | 28       | LS-G6-T1-08-01-Q3, LS-G6-T1-08-01-Q5, LS-G6-T1-08-01-Q8, LS-G6-T1-08-02-Q2, LS-G6-T1-08-02-Q3 … and 23 more                               |
| LS Grade 6, English         | teaching   | 28       | LS-G6-T1-08-01-Q3, LS-G6-T1-08-01-Q5, LS-G6-T1-08-01-Q8, LS-G6-T1-08-02-Q2, LS-G6-T1-08-02-Q3 … and 23 more                               |
| NS Grade 7, Afrikaans       | second way | 149      | NS-G7-T1-02-08-Q1, NS-G7-T1-02-08-Q4, NS-G7-T1-02-08-Q8, NS-G7-T1-02-09-Q2, NS-G7-T1-02-09-Q3 … and 144 more                              |
| NS Grade 7, Afrikaans       | teaching   | 150      | NS-G7-T1-01-02-Q1, NS-G7-T1-01-03-Q1, NS-G7-T1-01-03-Q4, NS-G7-T1-01-06-Q1, NS-G7-T1-01-06-Q2 … and 145 more                              |
| NS Grade 7, English         | second way | 150      | NS-G7-T1-02-08-Q1, NS-G7-T1-02-08-Q4, NS-G7-T1-02-08-Q8, NS-G7-T1-02-09-Q2, NS-G7-T1-02-09-Q3 … and 145 more                              |
| NS Grade 7, English         | teaching   | 150      | NS-G7-T1-01-02-Q1, NS-G7-T1-01-03-Q1, NS-G7-T1-01-03-Q4, NS-G7-T1-01-06-Q1, NS-G7-T1-01-06-Q2 … and 145 more                              |
| NST Grade 4, Afrikaans      | second way | 102      | NST-G4-T1-01-03-Q1, NST-G4-T1-01-03-Q2, NST-G4-T1-01-03-Q4, NST-G4-T1-01-03-Q5, NST-G4-T1-01-03-Q7 … and 97 more                          |
| NST Grade 4, Afrikaans      | teaching   | 77       | NST-G4-T1-01-03-Q2, NST-G4-T1-01-03-Q8, NST-G4-T1-01-04-Q4, NST-G4-T1-01-05-Q3, NST-G4-T1-01-05-Q4 … and 72 more                          |
| NST Grade 4, English        | second way | 102      | NST-G4-T1-01-03-Q1, NST-G4-T1-01-03-Q2, NST-G4-T1-01-03-Q4, NST-G4-T1-01-03-Q5, NST-G4-T1-01-03-Q7 … and 97 more                          |
| NST Grade 4, English        | teaching   | 78       | NST-G4-T1-01-03-Q2, NST-G4-T1-01-03-Q8, NST-G4-T1-01-04-Q4, NST-G4-T1-01-05-Q3, NST-G4-T1-01-05-Q4 … and 73 more                          |
| NST Grade 5, Afrikaans      | second way | 55       | NST-G5-T1-01-01-Q3, NST-G5-T1-01-01-Q5, NST-G5-T1-01-03-Q4, NST-G5-T1-01-03-Q6, NST-G5-T1-01-03-Q8 … and 50 more                          |
| NST Grade 5, Afrikaans      | teaching   | 86       | NST-G5-T1-01-01-Q3, NST-G5-T1-01-01-Q5, NST-G5-T1-01-02-Q2, NST-G5-T1-01-02-Q4, NST-G5-T1-01-02-Q8 … and 81 more                          |
| NST Grade 5, English        | second way | 54       | NST-G5-T1-01-01-Q3, NST-G5-T1-01-01-Q5, NST-G5-T1-01-03-Q4, NST-G5-T1-01-03-Q6, NST-G5-T1-01-03-Q8 … and 49 more                          |
| NST Grade 5, English        | teaching   | 89       | NST-G5-T1-01-01-Q3, NST-G5-T1-01-01-Q5, NST-G5-T1-01-02-Q2, NST-G5-T1-01-02-Q4, NST-G5-T1-01-02-Q8 … and 84 more                          |
| NST Grade 6, Afrikaans      | second way | 80       | NST-G6-T1-01-01-Q6, NST-G6-T1-01-01-Q8, NST-G6-T1-01-02-Q4, NST-G6-T1-01-02-Q6, NST-G6-T1-01-04-Q1 … and 75 more                          |
| NST Grade 6, Afrikaans      | teaching   | 90       | NST-G6-T1-01-01-Q6, NST-G6-T1-01-01-Q8, NST-G6-T1-01-02-Q4, NST-G6-T1-01-02-Q6, NST-G6-T1-01-05-Q8 … and 85 more                          |
| NST Grade 6, English        | second way | 82       | NST-G6-T1-01-01-Q6, NST-G6-T1-01-01-Q8, NST-G6-T1-01-02-Q4, NST-G6-T1-01-02-Q6, NST-G6-T1-01-04-Q1 … and 77 more                          |
| NST Grade 6, English        | teaching   | 94       | NST-G6-T1-01-01-Q6, NST-G6-T1-01-01-Q8, NST-G6-T1-01-02-Q4, NST-G6-T1-01-02-Q6, NST-G6-T1-01-04-Q6 … and 89 more                          |
| SSG Grade 4, Afrikaans      | second way | 32       | SSG-G4-T2-01-02-Q4, SSG-G4-T2-01-02-Q5, SSG-G4-T2-01-02-Q6, SSG-G4-T2-01-02-Q7, SSG-G4-T2-01-02-Q8 … and 27 more                          |
| SSG Grade 4, Afrikaans      | teaching   | 32       | SSG-G4-T2-01-02-Q4, SSG-G4-T2-01-02-Q5, SSG-G4-T2-01-02-Q6, SSG-G4-T2-01-02-Q7, SSG-G4-T2-01-02-Q8 … and 27 more                          |
| SSG Grade 4, English        | second way | 32       | SSG-G4-T2-01-02-Q4, SSG-G4-T2-01-02-Q5, SSG-G4-T2-01-02-Q6, SSG-G4-T2-01-02-Q7, SSG-G4-T2-01-02-Q8 … and 27 more                          |
| SSG Grade 4, English        | teaching   | 32       | SSG-G4-T2-01-02-Q4, SSG-G4-T2-01-02-Q5, SSG-G4-T2-01-02-Q6, SSG-G4-T2-01-02-Q7, SSG-G4-T2-01-02-Q8 … and 27 more                          |
| SSG Grade 5, Afrikaans      | second way | 16       | SSG-G5-T1-01-04-Q1, SSG-G5-T1-01-04-Q3, SSG-G5-T1-01-04-Q6, SSG-G5-T1-01-04-Q7, SSG-G5-T1-01-04-Q8 … and 11 more                          |
| SSG Grade 5, Afrikaans      | teaching   | 15       | SSG-G5-T1-01-04-Q1, SSG-G5-T1-01-04-Q3, SSG-G5-T1-01-04-Q6, SSG-G5-T1-01-04-Q7, SSG-G5-T2-01-05-Q1 … and 10 more                          |
| SSG Grade 5, English        | second way | 16       | SSG-G5-T1-01-04-Q1, SSG-G5-T1-01-04-Q3, SSG-G5-T1-01-04-Q6, SSG-G5-T1-01-04-Q7, SSG-G5-T1-01-04-Q8 … and 11 more                          |
| SSG Grade 5, English        | teaching   | 15       | SSG-G5-T1-01-04-Q1, SSG-G5-T1-01-04-Q3, SSG-G5-T1-01-04-Q6, SSG-G5-T1-01-04-Q7, SSG-G5-T2-01-05-Q1 … and 10 more                          |
| SSG Grade 6, Afrikaans      | second way | 53       | SSG-G6-T1-01-03-Q2, SSG-G6-T1-01-04-Q1, SSG-G6-T1-01-04-Q3, SSG-G6-T1-01-04-Q4, SSG-G6-T1-01-04-Q5 … and 48 more                          |
| SSG Grade 6, Afrikaans      | teaching   | 53       | SSG-G6-T1-01-03-Q2, SSG-G6-T1-01-04-Q1, SSG-G6-T1-01-04-Q3, SSG-G6-T1-01-04-Q4, SSG-G6-T1-01-04-Q5 … and 48 more                          |
| SSG Grade 6, English        | second way | 53       | SSG-G6-T1-01-03-Q2, SSG-G6-T1-01-04-Q1, SSG-G6-T1-01-04-Q3, SSG-G6-T1-01-04-Q4, SSG-G6-T1-01-04-Q5 … and 48 more                          |
| SSG Grade 6, English        | teaching   | 53       | SSG-G6-T1-01-03-Q2, SSG-G6-T1-01-04-Q1, SSG-G6-T1-01-04-Q3, SSG-G6-T1-01-04-Q4, SSG-G6-T1-01-04-Q5 … and 48 more                          |
| SSG Grade 7, Afrikaans      | second way | 46       | SSG-G7-T1-01-02-Q1, SSG-G7-T1-01-02-Q4, SSG-G7-T1-01-02-Q5, SSG-G7-T2-01-04-Q1, SSG-G7-T2-01-04-Q6 … and 41 more                          |
| SSG Grade 7, Afrikaans      | teaching   | 46       | SSG-G7-T1-01-02-Q1, SSG-G7-T1-01-02-Q4, SSG-G7-T1-01-02-Q5, SSG-G7-T2-01-04-Q1, SSG-G7-T2-01-04-Q6 … and 41 more                          |
| SSG Grade 7, English        | second way | 46       | SSG-G7-T1-01-02-Q1, SSG-G7-T1-01-02-Q4, SSG-G7-T1-01-02-Q5, SSG-G7-T2-01-04-Q1, SSG-G7-T2-01-04-Q6 … and 41 more                          |
| SSG Grade 7, English        | teaching   | 46       | SSG-G7-T1-01-02-Q1, SSG-G7-T1-01-02-Q4, SSG-G7-T1-01-02-Q5, SSG-G7-T2-01-04-Q1, SSG-G7-T2-01-04-Q6 … and 41 more                          |
| SSH Grade 4, Afrikaans      | second way | 10       | SSH-G4-T1-01-02-Q1, SSH-G4-T1-01-02-Q2, SSH-G4-T1-01-02-Q5, SSH-G4-T1-01-03-Q3, SSH-G4-T1-01-03-Q5 … and 5 more                           |
| SSH Grade 4, Afrikaans      | teaching   | 10       | SSH-G4-T1-01-02-Q1, SSH-G4-T1-01-02-Q2, SSH-G4-T1-01-02-Q5, SSH-G4-T1-01-03-Q3, SSH-G4-T1-01-03-Q5 … and 5 more                           |
| SSH Grade 4, English        | second way | 10       | SSH-G4-T1-01-02-Q1, SSH-G4-T1-01-02-Q2, SSH-G4-T1-01-02-Q5, SSH-G4-T1-01-03-Q3, SSH-G4-T1-01-03-Q5 … and 5 more                           |
| SSH Grade 4, English        | teaching   | 10       | SSH-G4-T1-01-02-Q1, SSH-G4-T1-01-02-Q2, SSH-G4-T1-01-02-Q5, SSH-G4-T1-01-03-Q3, SSH-G4-T1-01-03-Q5 … and 5 more                           |
| SSH Grade 5, Afrikaans      | second way | 10       | SSH-G5-T1-01-02-Q8, SSH-G5-T3-01-08-Q5, SSH-G5-T3-01-08-Q7, SSH-G5-T4-01-03-Q6, SSH-G5-T3-01-02-Q10 … and 5 more                          |
| SSH Grade 5, Afrikaans      | teaching   | 10       | SSH-G5-T1-01-02-Q8, SSH-G5-T3-01-08-Q5, SSH-G5-T3-01-08-Q7, SSH-G5-T4-01-03-Q6, SSH-G5-T3-01-02-Q10 … and 5 more                          |
| SSH Grade 5, English        | second way | 10       | SSH-G5-T1-01-02-Q8, SSH-G5-T3-01-08-Q5, SSH-G5-T3-01-08-Q7, SSH-G5-T4-01-03-Q6, SSH-G5-T3-01-02-Q10 … and 5 more                          |
| SSH Grade 5, English        | teaching   | 10       | SSH-G5-T1-01-02-Q8, SSH-G5-T3-01-08-Q5, SSH-G5-T3-01-08-Q7, SSH-G5-T4-01-03-Q6, SSH-G5-T3-01-02-Q10 … and 5 more                          |
| SSH Grade 6, Afrikaans      | second way | 3        | SSH-G6-T1-01-03-Q3, SSH-G6-T1-01-03-Q8, SSH-G6-T1-01-05-Q6                                                                                |
| SSH Grade 6, Afrikaans      | teaching   | 3        | SSH-G6-T1-01-03-Q3, SSH-G6-T1-01-03-Q8, SSH-G6-T1-01-05-Q6                                                                                |
| SSH Grade 6, English        | second way | 3        | SSH-G6-T1-01-03-Q3, SSH-G6-T1-01-03-Q8, SSH-G6-T1-01-05-Q6                                                                                |
| SSH Grade 6, English        | teaching   | 3        | SSH-G6-T1-01-03-Q3, SSH-G6-T1-01-03-Q8, SSH-G6-T1-01-05-Q6                                                                                |
| SSH Grade 7, Afrikaans      | second way | 3        | SSH-G7-T1-01-03-Q6, SSH-G7-T1-01-05-Q4, SSH-G7-T2-01-05-Q7                                                                                |
| SSH Grade 7, Afrikaans      | teaching   | 3        | SSH-G7-T1-01-03-Q6, SSH-G7-T1-01-05-Q4, SSH-G7-T2-01-05-Q7                                                                                |
| SSH Grade 7, English        | second way | 3        | SSH-G7-T1-01-03-Q6, SSH-G7-T1-01-05-Q4, SSH-G7-T2-01-05-Q7                                                                                |
| SSH Grade 7, English        | teaching   | 3        | SSH-G7-T1-01-03-Q6, SSH-G7-T1-01-05-Q4, SSH-G7-T2-01-05-Q7                                                                                |
| TECH Grade 7, Afrikaans     | second way | 18       | TECH-G7-T2-02-01-Q2, TECH-G7-T2-02-01-Q4, TECH-G7-T2-02-01-Q5, TECH-G7-T2-02-01-Q7, TECH-G7-T2-02-01-Q8 … and 13 more                     |
| TECH Grade 7, Afrikaans     | teaching   | 18       | TECH-G7-T2-02-01-Q2, TECH-G7-T2-02-01-Q4, TECH-G7-T2-02-01-Q5, TECH-G7-T2-02-01-Q7, TECH-G7-T2-02-01-Q8 … and 13 more                     |
| TECH Grade 7, English       | second way | 18       | TECH-G7-T2-02-01-Q2, TECH-G7-T2-02-01-Q4, TECH-G7-T2-02-01-Q5, TECH-G7-T2-02-01-Q7, TECH-G7-T2-02-01-Q8 … and 13 more                     |
| TECH Grade 7, English       | teaching   | 18       | TECH-G7-T2-02-01-Q2, TECH-G7-T2-02-01-Q4, TECH-G7-T2-02-01-Q5, TECH-G7-T2-02-01-Q7, TECH-G7-T2-02-01-Q8 … and 13 more                     |

</details>

### Still a lesson, but another one: 65

Not a loss by count. Somebody should read whether the new lesson fits.

<details><summary>Every id</summary>

| From → to                            | How many | Ids                                                       |
| ------------------------------------ | -------- | --------------------------------------------------------- |
| agree → time-verb (English)          | 2        | ENGHL-G5-T3-04-02-Q6v2, ENGHL-G7-T1-04-01-Q6v2            |
| clue → idea-bones-inside (Afrikaans) | 1        | NST-G5-T1-01-05-Q2                                        |
| clue → idea-circuit-loop (Afrikaans) | 1        | NST-G6-T3-01-04-Q2                                        |
| clue → idea-fossil-type (Afrikaans)  | 1        | NST-G5-T4-04-04-Q1                                        |
| clue → idea-gas-swap (Afrikaans)     | 1        | NST-G6-T1-01-04-Q6                                        |
| clue → idea-mixture (Afrikaans)      | 2        | NST-G6-T2-02-01-Q3, NST-G6-T2-02-02-Q4                    |
| clue → idea-mixture (English)        | 1        | NST-G6-T2-02-02-Q4                                        |
| clue → idea-shelter (Afrikaans)      | 1        | NST-G4-T1-05-01-Q8                                        |
| clue → idea-soluble (Afrikaans)      | 1        | NST-G6-T2-05-02-Q4                                        |
| clue → idea-spring-store (Afrikaans) | 1        | NST-G5-T3-03-03-Q6                                        |
| clue → sub-art-element (Afrikaans)   | 2        | LS-G4-T1-07-01-Q8, LS-G5-T1-07-01-Q7                      |
| clue → sub-art-element (English)     | 3        | LS-G4-T1-07-01-Q8, LS-G5-T1-07-01-Q7, LS-G6-T1-08-01-Q7   |
| clue → sub-careful-use (Afrikaans)   | 1        | EMS-G7-T4-01-02-Q3                                        |
| clue → sub-colour-mix (Afrikaans)    | 2        | LS-G4-T4-05-01-Q1, LS-G4-T4-05-01-Q2                      |
| clue → sub-colour-mix (English)      | 2        | LS-G4-T4-05-01-Q1, LS-G4-T4-05-01-Q2                      |
| clue → sub-dirty-what (Afrikaans)    | 2        | LS-G3-T3-02-01-Q3, LS-G3-T3-02-01-Q4                      |
| clue → sub-dirty-what (English)      | 2        | LS-G3-T3-02-01-Q3, LS-G3-T3-02-01-Q4                      |
| clue → sub-eye-art (Afrikaans)       | 1        | LS-G5-T2-04-01-Q2                                         |
| clue → sub-eye-art (English)         | 1        | CAVISUAL-G7-T1-09-01-Q2                                   |
| clue → sub-food-job (Afrikaans)      | 3        | LS-G2-T1-01-01-Q2v2, LS-G2-T1-01-01-Q5, LS-G3-T2-01-01-Q2 |
| clue → sub-food-job (English)        | 2        | LS-G2-T1-01-01-Q2v2, LS-G3-T2-01-01-Q2                    |
| clue → sub-germ-road (Afrikaans)     | 1        | LS-G1-T2-04-04-Q4                                         |
| clue → sub-germ-road (English)       | 2        | LS-G1-T2-04-04-Q4, LS-G5-T4-01-02-Q1                      |
| clue → sub-made-stage (Afrikaans)    | 1        | EMS-G7-T3-01-04-Q4                                        |
| clue → sub-made-stage (English)      | 1        | EMS-G7-T3-01-04-Q4                                        |
| clue → sub-map-height (Afrikaans)    | 2        | SSG-G5-T1-01-04-Q5, SSG-G5-T1-01-04-Q8                    |
| clue → sub-map-height (English)      | 2        | SSG-G5-T1-01-04-Q5, SSG-G5-T1-01-04-Q8                    |
| clue → sub-money-way (English)       | 1        | EMS-G7-T2-03-01-Q2                                        |
| clue → sub-need-want (Afrikaans)     | 2        | EMS-G7-T1-03-01-Q1, EMS-G7-T1-03-02-Q1                    |
| clue → sub-need-want (English)       | 2        | EMS-G7-T1-03-01-Q1, EMS-G7-T1-03-02-Q1                    |
| clue → sub-note-beats (Afrikaans)    | 1        | CAMUSIC-G7-T4-01-03-Q5                                    |
| clue → sub-note-beats (English)      | 1        | CAMUSIC-G7-T4-01-03-Q1                                    |
| clue → sub-plant-doctor (Afrikaans)  | 2        | LS-G1-T3-04-06-Q2, LS-G2-T1-01-02-Q7                      |
| clue → sub-plant-doctor (English)    | 1        | LS-G2-T1-01-02-Q7                                         |
| clue → sub-reuse (Afrikaans)         | 1        | LS-G3-T2-04-03-Q7                                         |
| clue → sub-reuse (English)           | 3        | LS-G3-T2-04-02-Q4, LS-G3-T2-04-03-Q4, LS-G3-T2-04-03-Q7   |
| clue → sub-water-care (English)      | 1        | LS-G3-T2-04-08-Q4                                         |
| clue → sub-where-from (Afrikaans)    | 2        | LS-G1-T3-04-01-Q3, LS-G1-T3-05-02-Q3                      |
| clue → sub-where-from (English)      | 3        | LS-G1-T3-04-01-Q3, LS-G1-T3-05-02-Q1, LS-G1-T3-05-02-Q3   |
| clue → sub-which-bin (Afrikaans)     | 1        | LS-G3-T2-04-07-Q7                                         |
| clue → sub-which-bin (English)       | 1        | LS-G3-T2-04-07-Q7                                         |
| read-find → opposite (Afrikaans)     | 1        | AFRHL-G2-T3-04-09-Q3                                      |

</details>

## 5. Coverage per subject and grade

▼ marks a place that went down or lost something. "Share": of the practice questions (not written answers or check-ups), how many have a lesson in the newer version.

| Where            | Language  | Questions         | With a lesson    | Share | Two ways         | Objectives asked about | Objectives with any lesson |
| ---------------- | --------- | ----------------- | ---------------- | ----- | ---------------- | ---------------------- | -------------------------- |
| AFRFAL Grade 1   | Afrikaans | 733               | 399 → 468 (+69)  | 64%   | 396 → 465 (+69)  | 90                     | 87                         |
| AFRFAL Grade 2   | Afrikaans | 776               | 459 → 579 (+120) | 75%   | 456 → 576 (+120) | 97                     | 93 → 97 (+4)               |
| AFRFAL Grade 3   | Afrikaans | 1160              | 566 → 892 (+326) | 77%   | 562 → 887 (+325) | 136                    | 125 → 134 (+9)             |
| AFRFAL Grade 4   | Afrikaans | 265 → 294 (+29)   | 178 → 216 (+38)  | 74%   | 119 → 184 (+65)  | 34                     | 33                         |
| AFRFAL Grade 5   | Afrikaans | 266 → 290 (+24)   | 186 → 216 (+30)  | 75%   | 119 → 178 (+59)  | 33                     | 33                         |
| AFRFAL Grade 6   | Afrikaans | 304 → 328 (+24)   | 175 → 205 (+30)  | 71%   | 109 → 168 (+59)  | 34                     | 33                         |
| AFRFAL Grade 7   | Afrikaans | 320 → 337 (+17)   | 169 → 192 (+23)  | 65%   | 93 → 146 (+53)   | 35                     | 35                         |
| AFRHL Grade 1    | Afrikaans | 960               | 436 → 677 (+241) | 71%   | 434 → 675 (+241) | 120                    | 114 → 116 (+2)             |
| AFRHL Grade 2    | Afrikaans | 968               | 538 → 740 (+202) | 76%   | 537 → 738 (+201) | 121                    | 121                        |
| AFRHL Grade 3    | Afrikaans | 690 → 693 (+3)    | 224 → 382 (+158) | 55%   | 189 → 379 (+190) | 86                     | 63 → 77 (+14)              |
| AFRHL Grade 4    | Afrikaans | 263 → 294 (+31)   | 187 → 225 (+38)  | 77%   | 111 → 185 (+74)  | 33                     | 33                         |
| AFRHL Grade 5    | Afrikaans | 264 → 279 (+15)   | 179 → 197 (+18)  | 71%   | 106 → 159 (+53)  | 33                     | 33                         |
| AFRHL Grade 6    | Afrikaans | 296 → 311 (+15)   | 157 → 175 (+18)  | 65%   | 96 → 135 (+39)   | 33                     | 31 → 32 (+1)               |
| AFRHL Grade 7    | Afrikaans | 327 → 345 (+18)   | 156 → 182 (+26)  | 61%   | 94 → 136 (+42)   | 35                     | 35                         |
| CADANCE Grade 7  | English   | 96                | 12               | 13%   | 10               | 12                     | 8                          |
| CADANCE Grade 7  | Afrikaans | 96                | 12               | 13%   | 10               | 12                     | 9                          |
| CADRAMA Grade 7  | English   | 136               | 10               | 7%    | 10               | 17                     | 7                          |
| CADRAMA Grade 7  | Afrikaans | 136               | 8                | 6%    | 8                | 17                     | 6                          |
| CAMUSIC Grade 7  | English   | 96                | 5 → 24 (+19)     | 25%   | 4 → 23 (+19)     | 12                     | 3 → 6 (+3)                 |
| CAMUSIC Grade 7  | Afrikaans | 96                | 7 → 26 (+19)     | 27%   | 6 → 25 (+19)     | 12                     | 5 → 8 (+3)                 |
| CAVISUAL Grade 7 | English   | 104               | 11 → 37 (+26)    | 36%   | 6 → 32 (+26)     | 13                     | 9 → 11 (+2)                |
| CAVISUAL Grade 7 | Afrikaans | 104               | 11 → 38 (+27)    | 37%   | 7 → 34 (+27)     | 13                     | 8 → 12 (+4)                |
| EMS Grade 7      | English   | 307               | 57 → 92 (+35)    | 35%   | 47 → 85 (+38)    | 32                     | 27 → 28 (+1)               |
| EMS Grade 7      | Afrikaans | 307               | 58 → 93 (+35)    | 35%   | 49 → 87 (+38)    | 32                     | 27 → 28 (+1)               |
| ENGFAL Grade 1   | English   | 856               | 510 → 651 (+141) | 76%   | 504 → 644 (+140) | 107                    | 107                        |
| ENGFAL Grade 2   | English   | 872               | 496 → 647 (+151) | 74%   | 493 → 643 (+150) | 109                    | 105 → 108 (+3)             |
| ENGFAL Grade 3   | English   | 1160 → 1165 (+5)  | 639 → 993 (+354) | 85%   | 617 → 969 (+352) | 145                    | 127 → 141 (+14)            |
| ENGFAL Grade 4   | English   | 264 → 274 (+10)   | 186 → 197 (+11)  | 72%   | 122 → 159 (+37)  | 33                     | 33                         |
| ENGFAL Grade 5   | English   | 264 → 278 (+14)   | 197 → 211 (+14)  | 76%   | 132 → 171 (+39)  | 33                     | 33                         |
| ENGFAL Grade 6   | English   | 305 → 325 (+20)   | 182 → 202 (+20)  | 71%   | 130 → 168 (+38)  | 35                     | 33                         |
| ENGFAL Grade 7   | English   | 334 → 343 (+9)    | 171 → 180 (+9)   | 61%   | 111 → 140 (+29)  | 36                     | 36                         |
| ENGHL Grade 1    | English   | 488               | 283 → 362 (+79)  | 74%   | 274 → 352 (+78)  | 61                     | 59 → 60 (+1)               |
| ENGHL Grade 2    | English   | 576               | 297 → 401 (+104) | 70%   | 294 → 397 (+103) | 72                     | 67 → 70 (+3)               |
| ENGHL Grade 3    | English   | 576               | 179 → 269 (+90)  | 47%   | 166 → 256 (+90)  | 72                     | 58 → 68 (+10)              |
| ENGHL Grade 4    | English   | 264 → 281 (+17)   | 190 → 207 (+17)  | 74%   | 126 → 166 (+40)  | 33                     | 33                         |
| ENGHL Grade 5    | English   | 264 → 276 (+12)   | 175 → 187 (+12)  | 68%   | 123 → 154 (+31)  | 33                     | 33                         |
| ENGHL Grade 6    | English   | 309 → 313 (+4)    | 162 → 166 (+4)   | 62%   | 113 → 131 (+18)  | 35                     | 33                         |
| ENGHL Grade 7    | English   | 346 → 349 (+3)    | 170 → 173 (+3)   | 59%   | 104 → 129 (+25)  | 36                     | 36                         |
| LO Grade 7       | English   | 95                | 8                | 13%   | 7                | 14                     | 7                          |
| LO Grade 7       | Afrikaans | 95                | 9                | 14%   | 8                | 14                     | 7                          |
| LS Grade 1       | English   | 448               | 63 → 116 (+53)   | 26%   | 57 → 109 (+52)   | 56                     | 37 → 40 (+3)               |
| LS Grade 1       | Afrikaans | 448               | 62 → 115 (+53)   | 26%   | 55 → 107 (+52)   | 56                     | 39 → 42 (+3)               |
| LS Grade 2       | English   | 384               | 108 → 128 (+20)  | 33%   | 89 → 109 (+20)   | 48                     | 44                         |
| LS Grade 2       | Afrikaans | 384               | 109 → 128 (+19)  | 33%   | 92 → 112 (+20)   | 48                     | 44 → 46 (+2)               |
| LS Grade 3       | English   | 360               | 72 → 139 (+67)   | 39%   | 62 → 134 (+72)   | 45                     | 37 → 40 (+3)               |
| LS Grade 3       | Afrikaans | 360               | 69 → 139 (+70)   | 39%   | 59 → 133 (+74)   | 45                     | 38 → 41 (+3)               |
| LS Grade 4       | English   | 312               | 47 → 70 (+23)    | 22%   | 38 → 62 (+24)    | 39                     | 29 → 30 (+1)               |
| LS Grade 4       | Afrikaans | 312               | 47 → 70 (+23)    | 22%   | 38 → 62 (+24)    | 39                     | 29 → 30 (+1)               |
| LS Grade 5       | English   | 272               | 37 → 61 (+24)    | 22%   | 32 → 57 (+25)    | 34                     | 26 → 29 (+3)               |
| LS Grade 5       | Afrikaans | 272               | 36 → 60 (+24)    | 22%   | 32 → 58 (+26)    | 34                     | 25 → 27 (+2)               |
| LS Grade 6       | English   | 280               | 37 → 65 (+28)    | 23%   | 31 → 59 (+28)    | 35                     | 24 → 28 (+4)               |
| LS Grade 6       | Afrikaans | 280               | 33 → 62 (+29)    | 22%   | 28 → 57 (+29)    | 35                     | 23 → 27 (+4)               |
| MATH Grade 1     | English   | 258               | 205              | 83%   | 204              | 210                    | 200                        |
| MATH Grade 1     | Afrikaans | 258               | 205              | 83%   | 204              | 210                    | 200                        |
| MATH Grade 2     | English   | 261               | 190              | 81%   | 184              | 210                    | 203                        |
| MATH Grade 2     | Afrikaans | 261               | 190              | 81%   | 184              | 210                    | 203                        |
| MATH Grade 3     | English   | 265               | 228              | 92%   | 221              | 216                    | 215                        |
| MATH Grade 3     | Afrikaans | 265               | 228              | 92%   | 221              | 216                    | 215                        |
| MATH Grade 4     | English   | 114               | 65               | 86%   | 64               | 63                     | 62                         |
| MATH Grade 4     | Afrikaans | 114               | 65               | 86%   | 64               | 63                     | 62                         |
| MATH Grade 5     | English   | 96                | 60               | 82%   | 59               | 61                     | 60                         |
| MATH Grade 5     | Afrikaans | 96                | 60               | 82%   | 59               | 61                     | 60                         |
| MATH Grade 6     | English   | 165 → 168 (+3) ▼  | 94               | 92%   | 93               | 83                     | 83                         |
| MATH Grade 6     | Afrikaans | 165 → 168 (+3) ▼  | 94               | 92%   | 93               | 83                     | 83                         |
| MATH Grade 7     | English   | 97                | 65               | 90%   | 65               | 56                     | 55                         |
| MATH Grade 7     | Afrikaans | 97                | 65               | 90%   | 65               | 56                     | 55                         |
| NS Grade 7       | English   | 1083 → 1095 (+12) | 533 → 683 (+150) | 65%   | 405 → 555 (+150) | 129                    | 128                        |
| NS Grade 7       | Afrikaans | 1083 → 1095 (+12) | 524 → 674 (+150) | 65%   | 401 → 550 (+149) | 129                    | 127                        |
| NST Grade 4      | English   | 480               | 280 → 358 (+78)  | 75%   | 126 → 228 (+102) | 60                     | 60                         |
| NST Grade 4      | Afrikaans | 480               | 280 → 357 (+77)  | 74%   | 125 → 227 (+102) | 60                     | 60                         |
| NST Grade 5      | English   | 592               | 327 → 416 (+89)  | 70%   | 201 → 255 (+54)  | 74                     | 73                         |
| NST Grade 5      | Afrikaans | 592               | 326 → 412 (+86)  | 70%   | 197 → 252 (+55)  | 74                     | 74                         |
| NST Grade 6      | English   | 667               | 295 → 389 (+94)  | 62%   | 186 → 268 (+82)  | 78                     | 78                         |
| NST Grade 6      | Afrikaans | 667               | 292 → 382 (+90)  | 61%   | 186 → 266 (+80)  | 78                     | 78                         |
| SSG Grade 4      | English   | 248               | 55 → 87 (+32)    | 35%   | 47 → 79 (+32)    | 31                     | 25 → 26 (+1)               |
| SSG Grade 4      | Afrikaans | 248               | 55 → 87 (+32)    | 35%   | 47 → 79 (+32)    | 31                     | 25 → 27 (+2)               |
| SSG Grade 5      | English   | 208               | 39 → 54 (+15)    | 26%   | 32 → 48 (+16)    | 26                     | 23 → 24 (+1)               |
| SSG Grade 5      | Afrikaans | 208               | 36 → 51 (+15)    | 25%   | 31 → 47 (+16)    | 26                     | 23 → 24 (+1)               |
| SSG Grade 6      | English   | 250               | 38 → 91 (+53)    | 42%   | 34 → 87 (+53)    | 27                     | 22 → 24 (+2)               |
| SSG Grade 6      | Afrikaans | 250               | 40 → 93 (+53)    | 43%   | 36 → 89 (+53)    | 27                     | 23 → 25 (+2)               |
| SSG Grade 7      | English   | 278               | 59 → 105 (+46)   | 44%   | 58 → 104 (+46)   | 31                     | 29                         |
| SSG Grade 7      | Afrikaans | 278               | 60 → 106 (+46)   | 44%   | 58 → 104 (+46)   | 31                     | 29                         |
| SSH Grade 4      | English   | 152               | 40 → 50 (+10)    | 33%   | 29 → 39 (+10)    | 19                     | 18                         |
| SSH Grade 4      | Afrikaans | 152               | 40 → 50 (+10)    | 33%   | 28 → 38 (+10)    | 19                     | 19                         |
| SSH Grade 5      | English   | 216 → 222 (+6)    | 42 → 52 (+10)    | 23%   | 38 → 48 (+10)    | 27                     | 25                         |
| SSH Grade 5      | Afrikaans | 216 → 222 (+6)    | 43 → 53 (+10)    | 24%   | 39 → 49 (+10)    | 27                     | 25                         |
| SSH Grade 6      | English   | 260               | 52 → 55 (+3)     | 25%   | 47 → 50 (+3)     | 28                     | 26                         |
| SSH Grade 6      | Afrikaans | 260               | 47 → 50 (+3)     | 22%   | 41 → 44 (+3)     | 28                     | 25                         |
| SSH Grade 7      | English   | 265               | 55 → 58 (+3)     | 26%   | 54 → 57 (+3)     | 29                     | 26                         |
| SSH Grade 7      | Afrikaans | 265               | 57 → 60 (+3)     | 27%   | 53 → 56 (+3)     | 29                     | 26                         |
| TECH Grade 7     | English   | 290               | 55 → 73 (+18)    | 29%   | 53 → 71 (+18)    | 32                     | 29                         |
| TECH Grade 7     | Afrikaans | 290               | 54 → 72 (+18)    | 28%   | 52 → 70 (+18)    | 32                     | 29 → 30 (+1)               |

## 6. Objectives with enough questions to check alone, and again later

"Enough" is 8 different questions of one kind: 5 alone and 3 later (`RULES` in `src/diagnosis/evidence.ts`). With the 3 that a lesson itself uses it is 11 (`docs/specs/uei-scale-plan.md`, section 2). Both versions are measured by the rule of the newer one.

"Own" looks at the objective's own questions. "Topic" also takes the same kind from the rest of its topic, which the planned step may do; the later questions may only come from objectives already seen alone, so "topic" is an upper limit. Left out: questions held back or retired, puzzles, written answers, check-ups, and two kinds that are not one skill (the lesson made from the hint of a question, and true or false). Broad kinds such as "fill the gap" are counted until a teacher has said whether they are one skill. It says nothing about whether the questions are good enough.

| Where            | Language  | In the plan | Own, 8          | Own, 11        | Topic, 8           | Topic, 11          |
| ---------------- | --------- | ----------- | --------------- | -------------- | ------------------ | ------------------ |
| **All**          | English   | 7276        | 876 → 904 (+28) | 840 → 842 (+2) | 1558 → 1738 (+180) | 1324 → 1443 (+119) |
| **All**          | Afrikaans | 7276        | 881 → 909 (+28) | 843 → 844 (+1) | 1654 → 1897 (+243) | 1439 → 1603 (+164) |
| AFRFAL Grade 1   | Afrikaans | 337         | 3 → 5 (+2)      | 0              | 83 → 85 (+2)       | 78                 |
| AFRFAL Grade 2   | Afrikaans | 317         | 0 → 2 (+2)      | 0              | 90 → 92 (+2)       | 87 → 91 (+4)       |
| AFRFAL Grade 3   | Afrikaans | 359         | 3 → 4 (+1)      | 3              | 106 → 124 (+18)    | 81 → 120 (+39)     |
| AFRFAL Grade 4   | Afrikaans | 72          | 0               | 0              | 0 → 17 (+17)       | 0                  |
| AFRFAL Grade 5   | Afrikaans | 72          | 0               | 0              | 0 → 16 (+16)       | 0                  |
| AFRFAL Grade 6   | Afrikaans | 68          | 0               | 0              | 0 → 12 (+12)       | 0                  |
| AFRFAL Grade 7   | Afrikaans | 72          | 0               | 0              | 0 → 9 (+9)         | 0                  |
| AFRHL Grade 1    | Afrikaans | 321         | 0               | 0              | 94 → 109 (+15)     | 75 → 87 (+12)      |
| AFRHL Grade 2    | Afrikaans | 316         | 0               | 0              | 121                | 115 → 116 (+1)     |
| AFRHL Grade 3    | Afrikaans | 215         | 2 → 3 (+1)      | 0              | 27 → 41 (+14)      | 20 → 29 (+9)       |
| AFRHL Grade 4    | Afrikaans | 72          | 0               | 0              | 0 → 15 (+15)       | 0                  |
| AFRHL Grade 5    | Afrikaans | 72          | 0               | 0              | 0 → 13 (+13)       | 0                  |
| AFRHL Grade 6    | Afrikaans | 71          | 0               | 0              | 0 → 7 (+7)         | 0                  |
| AFRHL Grade 7    | Afrikaans | 72          | 0               | 0              | 0 → 9 (+9)         | 0 → 4 (+4)         |
| CADANCE Grade 7  | English   | 25          | 0               | 0              | 0                  | 0                  |
| CADANCE Grade 7  | Afrikaans | 25          | 0               | 0              | 0                  | 0                  |
| CADRAMA Grade 7  | English   | 34          | 0               | 0              | 0                  | 0                  |
| CADRAMA Grade 7  | Afrikaans | 34          | 0               | 0              | 0                  | 0                  |
| CAMUSIC Grade 7  | English   | 31          | 0               | 0              | 0 → 2 (+2)         | 0                  |
| CAMUSIC Grade 7  | Afrikaans | 31          | 0               | 0              | 0 → 2 (+2)         | 0                  |
| CAVISUAL Grade 7 | English   | 44          | 0               | 0              | 0                  | 0                  |
| CAVISUAL Grade 7 | Afrikaans | 44          | 0               | 0              | 0                  | 0                  |
| EMS Grade 7      | English   | 35          | 7               | 7              | 7 → 9 (+2)         | 7 → 9 (+2)         |
| EMS Grade 7      | Afrikaans | 35          | 7               | 7              | 7 → 9 (+2)         | 7 → 9 (+2)         |
| ENGFAL Grade 1   | English   | 342         | 0               | 0              | 106                | 101                |
| ENGFAL Grade 2   | English   | 327         | 0               | 0              | 95 → 99 (+4)       | 86 → 92 (+6)       |
| ENGFAL Grade 3   | English   | 345         | 2 → 5 (+3)      | 0 → 1 (+1)     | 113 → 121 (+8)     | 111 → 117 (+6)     |
| ENGFAL Grade 4   | English   | 68          | 0               | 0              | 5 → 12 (+7)        | 0 → 5 (+5)         |
| ENGFAL Grade 5   | English   | 68          | 0               | 0              | 0 → 9 (+9)         | 0                  |
| ENGFAL Grade 6   | English   | 68          | 0 → 1 (+1)      | 0              | 0 → 13 (+13)       | 0                  |
| ENGFAL Grade 7   | English   | 72          | 0 → 1 (+1)      | 0              | 0 → 7 (+7)         | 0                  |
| ENGHL Grade 1    | English   | 187         | 0               | 0              | 35 → 39 (+4)       | 20 → 22 (+2)       |
| ENGHL Grade 2    | English   | 192         | 1               | 0              | 46 → 47 (+1)       | 19 → 24 (+5)       |
| ENGHL Grade 3    | English   | 178         | 0               | 0              | 25 → 27 (+2)       | 4                  |
| ENGHL Grade 4    | English   | 68          | 0               | 0              | 0 → 16 (+16)       | 0                  |
| ENGHL Grade 5    | English   | 68          | 0               | 0              | 0 → 11 (+11)       | 0                  |
| ENGHL Grade 6    | English   | 68          | 0               | 0              | 0 → 3 (+3)         | 0                  |
| ENGHL Grade 7    | English   | 72          | 0 → 1 (+1)      | 0              | 0 → 1 (+1)         | 0                  |
| LO Grade 7       | English   | 34          | 0               | 0              | 0                  | 0                  |
| LO Grade 7       | Afrikaans | 34          | 0               | 0              | 0                  | 0                  |
| LS Grade 1       | English   | 201         | 0 → 2 (+2)      | 0              | 0 → 9 (+9)         | 0 → 5 (+5)         |
| LS Grade 1       | Afrikaans | 201         | 0 → 2 (+2)      | 0              | 0 → 9 (+9)         | 0 → 5 (+5)         |
| LS Grade 2       | English   | 185         | 0               | 0              | 0                  | 0                  |
| LS Grade 2       | Afrikaans | 185         | 0               | 0              | 0                  | 0                  |
| LS Grade 3       | English   | 210         | 0 → 1 (+1)      | 0              | 0 → 11 (+11)       | 0 → 11 (+11)       |
| LS Grade 3       | Afrikaans | 210         | 0 → 1 (+1)      | 0              | 0 → 11 (+11)       | 0 → 11 (+11)       |
| LS Grade 4       | English   | 75          | 0               | 0              | 0                  | 0                  |
| LS Grade 4       | Afrikaans | 75          | 0               | 0              | 0                  | 0                  |
| LS Grade 5       | English   | 88          | 0               | 0              | 5 → 9 (+4)         | 0                  |
| LS Grade 5       | Afrikaans | 88          | 0               | 0              | 5 → 9 (+4)         | 0                  |
| LS Grade 6       | English   | 85          | 0 → 1 (+1)      | 0              | 0 → 5 (+5)         | 0 → 4 (+4)         |
| LS Grade 6       | Afrikaans | 85          | 0 → 1 (+1)      | 0              | 0 → 5 (+5)         | 0 → 4 (+4)         |
| MATH Grade 1     | English   | 238         | 207             | 196            | 209                | 206                |
| MATH Grade 1     | Afrikaans | 238         | 207             | 196            | 209                | 206                |
| MATH Grade 2     | English   | 230         | 205             | 200            | 209                | 206                |
| MATH Grade 2     | Afrikaans | 230         | 205             | 200            | 209                | 206                |
| MATH Grade 3     | English   | 237         | 208             | 207            | 211                | 207                |
| MATH Grade 3     | Afrikaans | 237         | 208             | 207            | 211                | 207                |
| MATH Grade 4     | English   | 77          | 57              | 54             | 58                 | 56                 |
| MATH Grade 4     | Afrikaans | 77          | 57              | 54             | 58                 | 56                 |
| MATH Grade 5     | English   | 77          | 56              | 52             | 57                 | 54                 |
| MATH Grade 5     | Afrikaans | 77          | 56              | 52             | 57                 | 54                 |
| MATH Grade 6     | English   | 100         | 78              | 73             | 79                 | 76                 |
| MATH Grade 6     | Afrikaans | 100         | 78              | 73             | 79                 | 76                 |
| MATH Grade 7     | English   | 78          | 55              | 51             | 55                 | 53                 |
| MATH Grade 7     | Afrikaans | 78          | 55              | 51             | 55                 | 53                 |
| NS Grade 7       | English   | 140         | 0 → 8 (+8)      | 0 → 1 (+1)     | 86 → 94 (+8)       | 73 → 89 (+16)      |
| NS Grade 7       | Afrikaans | 140         | 0 → 8 (+8)      | 0 → 1 (+1)     | 86 → 94 (+8)       | 73 → 89 (+16)      |
| NST Grade 4      | English   | 61          | 0 → 3 (+3)      | 0              | 24 → 37 (+13)      | 10 → 25 (+15)      |
| NST Grade 4      | Afrikaans | 61          | 0 → 3 (+3)      | 0              | 24 → 37 (+13)      | 10 → 25 (+15)      |
| NST Grade 5      | English   | 74          | 0 → 5 (+5)      | 0              | 26 → 39 (+13)      | 16 → 21 (+5)       |
| NST Grade 5      | Afrikaans | 74          | 0 → 5 (+5)      | 0              | 26 → 39 (+13)      | 16 → 21 (+5)       |
| NST Grade 6      | English   | 78          | 0 → 2 (+2)      | 0              | 20 → 33 (+13)      | 3 → 12 (+9)        |
| NST Grade 6      | Afrikaans | 78          | 0 → 2 (+2)      | 0              | 20 → 33 (+13)      | 3 → 12 (+9)        |
| SSG Grade 4      | English   | 32          | 0               | 0              | 7 → 11 (+4)        | 0 → 2 (+2)         |
| SSG Grade 4      | Afrikaans | 32          | 0               | 0              | 7 → 11 (+4)        | 0 → 2 (+2)         |
| SSG Grade 5      | English   | 31          | 0               | 0              | 6                  | 0                  |
| SSG Grade 5      | Afrikaans | 31          | 0               | 0              | 6                  | 0                  |
| SSG Grade 6      | English   | 31          | 0               | 0              | 6 → 13 (+7)        | 0 → 11 (+11)       |
| SSG Grade 6      | Afrikaans | 31          | 0               | 0              | 6 → 13 (+7)        | 0 → 11 (+11)       |
| SSG Grade 7      | English   | 32          | 0               | 0              | 25                 | 8 → 17 (+9)        |
| SSG Grade 7      | Afrikaans | 32          | 0               | 0              | 25                 | 8 → 17 (+9)        |
| SSH Grade 4      | English   | 24          | 0               | 0              | 0 → 3 (+3)         | 0                  |
| SSH Grade 4      | Afrikaans | 24          | 0               | 0              | 0 → 3 (+3)         | 0                  |
| SSH Grade 5      | English   | 31          | 0               | 0              | 11                 | 0 → 6 (+6)         |
| SSH Grade 5      | Afrikaans | 31          | 0               | 0              | 11                 | 0 → 6 (+6)         |
| SSH Grade 6      | English   | 32          | 0               | 0              | 8                  | 8                  |
| SSH Grade 6      | Afrikaans | 32          | 0               | 0              | 8                  | 8                  |
| SSH Grade 7      | English   | 30          | 0               | 0              | 24                 | 0                  |
| SSH Grade 7      | Afrikaans | 30          | 0               | 0              | 24                 | 0                  |
| TECH Grade 7     | English   | 37          | 0               | 0              | 0                  | 0                  |
| TECH Grade 7     | Afrikaans | 37          | 0               | 0              | 0                  | 0                  |

## 7. Four different things: draft, read, validated, open to children

|                             | Draft                 | Independently read (AI only, not a teacher) | Teacher-validated     | Open to children: preview | Open to children: production |
| --------------------------- | --------------------- | ------------------------------------------- | --------------------- | ------------------------- | ---------------------------- |
| **Questions**               | 23613 → 23904 (+291)  | 7                                           | not recorded in files | 23605 → 23896 (+291)      | 0                            |
| **Questions with a lesson** | 11301 → 14530 (+3229) | no record per lesson                        | not recorded in files | 11301 → 14530 (+3229)     | 0                            |
| AFRFAL Grade 1              | 733                   | 0                                           | not recorded in files | 733                       | 0                            |
| AFRFAL Grade 2              | 776                   | 0                                           | not recorded in files | 776                       | 0                            |
| AFRFAL Grade 3              | 1160                  | 0                                           | not recorded in files | 1160                      | 0                            |
| AFRFAL Grade 4              | 265 → 294 (+29)       | 0                                           | not recorded in files | 265 → 294 (+29)           | 0                            |
| AFRFAL Grade 5              | 266 → 290 (+24)       | 0                                           | not recorded in files | 266 → 290 (+24)           | 0                            |
| AFRFAL Grade 6              | 304 → 328 (+24)       | 0                                           | not recorded in files | 304 → 328 (+24)           | 0                            |
| AFRFAL Grade 7              | 323 → 340 (+17)       | 0                                           | not recorded in files | 320 → 337 (+17)           | 0                            |
| AFRHL Grade 1               | 960                   | 0                                           | not recorded in files | 960                       | 0                            |
| AFRHL Grade 2               | 968                   | 0                                           | not recorded in files | 968                       | 0                            |
| AFRHL Grade 3               | 690 → 693 (+3)        | 0                                           | not recorded in files | 690 → 693 (+3)            | 0                            |
| AFRHL Grade 4               | 264 → 295 (+31)       | 0                                           | not recorded in files | 263 → 294 (+31)           | 0                            |
| AFRHL Grade 5               | 264 → 279 (+15)       | 0                                           | not recorded in files | 264 → 279 (+15)           | 0                            |
| AFRHL Grade 6               | 296 → 311 (+15)       | 0                                           | not recorded in files | 296 → 311 (+15)           | 0                            |
| AFRHL Grade 7               | 328 → 346 (+18)       | 0                                           | not recorded in files | 327 → 345 (+18)           | 0                            |
| CADANCE Grade 7             | 96                    | 0                                           | not recorded in files | 96                        | 0                            |
| CADRAMA Grade 7             | 136                   | 0                                           | not recorded in files | 136                       | 0                            |
| CAMUSIC Grade 7             | 96                    | 0                                           | not recorded in files | 96                        | 0                            |
| CAVISUAL Grade 7            | 104                   | 0                                           | not recorded in files | 104                       | 0                            |
| EMS Grade 7                 | 307                   | 0                                           | not recorded in files | 307                       | 0                            |
| ENGFAL Grade 1              | 856                   | 0                                           | not recorded in files | 856                       | 0                            |
| ENGFAL Grade 2              | 872                   | 0                                           | not recorded in files | 872                       | 0                            |
| ENGFAL Grade 3              | 1160 → 1165 (+5)      | 0                                           | not recorded in files | 1160 → 1165 (+5)          | 0                            |
| ENGFAL Grade 4              | 264 → 274 (+10)       | 0                                           | not recorded in files | 264 → 274 (+10)           | 0                            |
| ENGFAL Grade 5              | 264 → 278 (+14)       | 0                                           | not recorded in files | 264 → 278 (+14)           | 0                            |
| ENGFAL Grade 6              | 305 → 325 (+20)       | 0                                           | not recorded in files | 305 → 325 (+20)           | 0                            |
| ENGFAL Grade 7              | 334 → 343 (+9)        | 0                                           | not recorded in files | 334 → 343 (+9)            | 0                            |
| ENGHL Grade 1               | 488                   | 0                                           | not recorded in files | 488                       | 0                            |
| ENGHL Grade 2               | 576                   | 0                                           | not recorded in files | 576                       | 0                            |
| ENGHL Grade 3               | 576                   | 0                                           | not recorded in files | 576                       | 0                            |
| ENGHL Grade 4               | 264 → 281 (+17)       | 0                                           | not recorded in files | 264 → 281 (+17)           | 0                            |
| ENGHL Grade 5               | 264 → 276 (+12)       | 0                                           | not recorded in files | 264 → 276 (+12)           | 0                            |
| ENGHL Grade 6               | 309 → 313 (+4)        | 0                                           | not recorded in files | 309 → 313 (+4)            | 0                            |
| ENGHL Grade 7               | 346 → 349 (+3)        | 0                                           | not recorded in files | 346 → 349 (+3)            | 0                            |
| LO Grade 7                  | 95                    | 0                                           | not recorded in files | 95                        | 0                            |
| LS Grade 1                  | 448                   | 3                                           | not recorded in files | 448                       | 0                            |
| LS Grade 2                  | 384                   | 3                                           | not recorded in files | 384                       | 0                            |
| LS Grade 3                  | 360                   | 1                                           | not recorded in files | 360                       | 0                            |
| LS Grade 4                  | 312                   | 0                                           | not recorded in files | 312                       | 0                            |
| LS Grade 5                  | 272                   | 0                                           | not recorded in files | 272                       | 0                            |
| LS Grade 6                  | 280                   | 0                                           | not recorded in files | 280                       | 0                            |
| MATH Grade 1                | 258                   | 0                                           | not recorded in files | 258                       | 0                            |
| MATH Grade 2                | 261                   | 0                                           | not recorded in files | 261                       | 0                            |
| MATH Grade 3                | 265                   | 0                                           | not recorded in files | 265                       | 0                            |
| MATH Grade 4                | 114                   | 0                                           | not recorded in files | 114                       | 0                            |
| MATH Grade 5                | 96                    | 0                                           | not recorded in files | 96                        | 0                            |
| MATH Grade 6                | 168 → 171 (+3)        | 0                                           | not recorded in files | 165 → 168 (+3)            | 0                            |
| MATH Grade 7                | 97                    | 0                                           | not recorded in files | 97                        | 0                            |
| NS Grade 7                  | 1083 → 1095 (+12)     | 0                                           | not recorded in files | 1083 → 1095 (+12)         | 0                            |
| NST Grade 4                 | 480                   | 0                                           | not recorded in files | 480                       | 0                            |
| NST Grade 5                 | 592                   | 0                                           | not recorded in files | 592                       | 0                            |
| NST Grade 6                 | 667                   | 0                                           | not recorded in files | 667                       | 0                            |
| SSG Grade 4                 | 248                   | 0                                           | not recorded in files | 248                       | 0                            |
| SSG Grade 5                 | 208                   | 0                                           | not recorded in files | 208                       | 0                            |
| SSG Grade 6                 | 250                   | 0                                           | not recorded in files | 250                       | 0                            |
| SSG Grade 7                 | 278                   | 0                                           | not recorded in files | 278                       | 0                            |
| SSH Grade 4                 | 152                   | 0                                           | not recorded in files | 152                       | 0                            |
| SSH Grade 5                 | 216 → 222 (+6)        | 0                                           | not recorded in files | 216 → 222 (+6)            | 0                            |
| SSH Grade 6                 | 260                   | 0                                           | not recorded in files | 260                       | 0                            |
| SSH Grade 7                 | 265                   | 0                                           | not recorded in files | 265                       | 0                            |
| TECH Grade 7                | 290                   | 0                                           | not recorded in files | 290                       | 0                            |

- **Draft:** every question in the files enters a database as a draft. A database may say more; files cannot.
- **Independently read:** questions named as passed in a written record (`docs/review/holds/life-skills-recheck-2026-12-22.md`). For all others, and for lessons, the files have no record per item.
- **Teacher-validated:** lives only in the database (`ContentApproval`, basis `teacher`). Nothing in the files says that a teacher validated a question or a lesson. Founder approval is another record (basis `founder`) and is not this.
- **Preview:** it may show drafts (`ALLOW_DRAFT_CONTENT`), so a child there can get every question that is not held back, once the database holds this version. Version allowed for the preview: `263e9fef`. An upper limit: a few questions lie outside every round.
- **Production:** drafts are off there. Version allowed for production: none. So nothing from these files may be put in it. The lessons counted here are drafts and open only where drafts are allowed.

## 8. The register of explained losses

| State | What is lost | Why                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Plan                                                                                                                                                                                           | Seen in this update | Ids                            |
| ----- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------ |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. It could not show a child who thinks 0,50 is more than 0,5.                                                                                                                                                                                                                                                                                                                                         | Replaced in this update by dec-sign, where the two numbers can also be the same.                                                                                                               | yes                 | DEC6-COMPARE/dec-compare-pair  |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. A child who looks only at the tenths always got it right.                                                                                                                                                                                                                                                                                                                                           | Replaced in this update by dec-four-in-order.                                                                                                                                                  | yes                 | DEC6-COMPARE/dec-order         |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. Only 1 pair in 11 shared its tenths, and none had a zero at the end.                                                                                                                                                                                                                                                                                                                                | Replaced in this update by dec-pair-story.                                                                                                                                                     | yes                 | DEC6-COMPARE/dec-compare-story |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. It did not show a child who always picks the smaller number.                                                                                                                                                                                                                                                                                                                                        | Replaced in this update by dec-right-less, dec-right-more and dec-right-two.                                                                                                                   | yes                 | DEC6-COMPARE/dec-between       |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. As a later check one lucky answer was enough to pass.                                                                                                                                                                                                                                                                                                                                               | The same question is asked in practice as dec-digit-place.                                                                                                                                     | yes                 | DEC6-COMPARE/dec-digit-value   |
| open  | question     | Not wrong, and its marking and every answer given to it stay as they are. It asks which decimal a shaded grid shows. Nothing is compared, so as a later check it let a child pass who cannot compare decimals. NOT replaced: no question in this check-up asks a child to read a decimal from a picture now, and objective G6-T2-06-03 has 3 of these question makers where it had 4. The grid is still in the lessons, and the objective keeps its other practice questions. | Bring it back as a practice question, never as a later check, in the next decimals revision, once a maths teacher has answered the place-value question in data/journeys/grade6-decimals.json. | yes                 | DEC6-COMPARE/dec-grid-decimal  |

6 open. An open entry that is not seen in this update is an older loss that is still there.

## 9. What these files cannot tell

- Which questions were approved by the founder or read by a teacher in a database: those records are in the table `ContentApproval`.
- Whether a database holds this version, or what children answered. Learning histories are not touched or read here.
- For sums made by code, a lesson was looked for in 24 sums in each language, not in every possible sum.
- The website can draw a few lessons about maps that the phone app does not show. They are counted as lessons.
