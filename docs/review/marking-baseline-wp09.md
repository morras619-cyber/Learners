# The marking baseline, checked again (work package 09, issues #130 and #133)

31 December 2026, on `integration` 5eec371. **Nothing about marking changed**: no rule, no accepted
answer, no mark, no question, no stored field, no switch.

This checks the audit of 26 December (`written-marking-audit.md`) against the app as it is today, and
turns it into tests, so that a change to a child's marks can no longer slip in unseen.

## What was found

| Question                                      | 26 December          | Today                         |
| --------------------------------------------- | -------------------- | ----------------------------- |
| Written questions (Grades 4 / 5 / 6 / 7)      | 716 (1/2/279/434)    | the same                      |
| One word / short / sentences / on paper       | 93 / 142 / 447 / 34  | the same                      |
| Marks                                         | 1 379                | the same                      |
| Always marked by a parent                     | 481 questions, 1 144 | the same                      |
| 121 invented answers: right ones marked wrong | 18                   | the same 18                   |
| 121 invented answers: wrong ones marked right | 2                    | the same 2                    |
| Right answers the box refused                 | 4                    | 1 (a date written 27/04/1994) |
| Parent told "a spelling slip" when it was not | 5                    | 0                             |

The question files and the marking code are byte for byte those of the audit. The two better lines come
from the corrections of 26 December (signs can be sent, the slip note stands only at a real slip).

**What the numbers are not.** The "right" and "wrong" of the 121 answers is an AI's view of a fair
teacher. The answers were chosen to find faults. So 18 of 121 is not an error rate for real children,
and these answers may not be used as the hidden cases of the benchmark (#139).

## Tests added

| Witness | Test                                     | What it shows                                                                                                                                                                                                                                     |
| ------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W01     | `src/questions/written-baseline.test.ts` | The counts above                                                                                                                                                                                                                                  |
| W02     | the same                                 | Every one of the 121 answers gets the verdict of the audit, but for the three that can now be sent                                                                                                                                                |
| W12     | the same                                 | The known 18 and 2 faults are named one by one: #144 is not decided, so nothing was widened                                                                                                                                                       |
| W13     | the same                                 | A copied question or a wrong form is no longer called a slip                                                                                                                                                                                      |
| W15     | the same                                 | Right words that say the opposite never get the mark from the app                                                                                                                                                                                 |
| W23     | the same                                 | The app never marks a sentence or work on paper itself                                                                                                                                                                                            |
| W24     | `src/exams/marks-stay.db.test.ts`        | After an answer, the question's answer key, memo and wording are changed: evidence, progress, the test report, the list of tests, the child's own result, "Ready for the test?", the parent's page and the download all say what they said before |
| W24     | `src/questions/written-baseline.test.ts` | What the marking lock still allows: see below                                                                                                                                                                                                     |

Already covered before this: W11 and W14 (`written.test.ts`), W25 (`typed-signs.test.ts`), W26 and W27
(`checked-answers.test.ts`, `checked-answers.db.test.ts`), W28 and the family separation
(`written-answers.db.test.ts`).

## The gap that stays open: the lock does not cover the memo (#142)

Four small changes under the same question id were tried on a copy: another accepted answer, an accepted
answer in Afrikaans only, another memo point, and "spelling now counts". **Today's lock lets all four
through.** The rule proposed in `docs/specs/marking-integrity.md` (SM1) would catch all four, and still
allows a pure change of wording. It is written down in the test only. It is not switched on: that is the
founder's decision on #142, and it needs one reviewed new baseline of the lock file.

## What waits, and for what

| Work                                                            | Waits for                                                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| An unknown word is "not sure" instead of "wrong" (40 questions) | The founder's decision #144                                                                        |
| Accepted answers and memo points in the lock                    | The founder's decision #142                                                                        |
| Mathematics marking, short answers, explanations (WMI5 to WMI7) | The exact specification (#134) and the benchmark protocol (#139), then a teacher's reference marks |
| Written questions for Grades 4 and 5                            | #124, paused                                                                                       |
| Corrections to the lists of accepted words                      | A teacher's review                                                                                 |

## Not done

No hosted database was read. No screen was tested here. No teacher has marked these answers. Template
versions (SM6) were not checked.
