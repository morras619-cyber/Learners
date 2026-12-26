# Seven outcomes, kept apart (LE9.35)

**DRAFT for the founder, 26 December 2026.** Written by Claude, who also built the software. Nothing here is decided, and it changes nothing in the app.

**Why this page.** A child can enjoy Wraggies without learning, learn without enjoying it, or do well here and not at school. So each outcome has its own evidence. **One must never be used to prove another.**

**Today:** all evidence comes from software tests and made-up children. There is **no evidence yet that a real child learns more**, on any row.

| Outcome                        | What the app records today                                                                                                                                                                               | What a parent may be told                                                                    | Never claim                                                                                               | Evidence still missing                                                                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Enjoyment and use**       | Which activities were started and finished, and when (`practice_sessions`, `game_sessions`). Subjects the child tapped as enjoyed, once, in the welcome (`saysEnjoys`). Enjoyment itself is not measured | "Amahle did three activities this week."                                                     | That use means learning. That a child who comes back often enjoys it, or is doing well                    | Whether children enjoy it. The lawyer and founder must first say whether use may be measured at all (LE2.18)                           |
| **2. Taking part in teaching** | Answers and choices made inside a lesson. Opening or watching is kept apart from taking part (`src/learning/engine/b51/delivery.ts`; Grade 6 fractions, switched off by default)                         | "Amahle worked through a lesson on equivalent fractions."                                    | That the lesson worked. That opening or watching it is taking part                                        | Taking part in other subjects and grades                                                                                               |
| **3. Right with help**         | The answer, and the help that was given (`attempts`, `help_tries`). Rule: `src/learning/independence.ts`                                                                                                 | "4 of 5 right, with help."                                                                   | That the child can do it alone                                                                            | Which kind of help leads real children to work alone                                                                                   |
| **4. Right alone**             | First tries, without help, on questions new to the child, not straight after teaching (`src/learning/brain.ts`; shown by `src/dashboard/parent-progress.ts`). Skill by skill in Grade 6 fractions only   | "Amahle has now shown this alone." Or: "We don't know yet."                                  | "Mastered" or "proven". That it will last. That Wraggies caused it. Any percentage of the subject         | A teacher's check of the numbers behind it. The same detail in other topics                                                            |
| **5. Remembered later**        | A later check, with no teaching of that skill in between (`remembers_it` in `src/learning/brain.ts`; `learning_decisions`). Grade 6 fractions only                                                       | "Amahle still remembered it at a later check." If not: "Not all right yet at a later check." | That it is remembered for good                                                                            | Later checks in other topics. How long real children remember                                                                          |
| **6. Used elsewhere**          | A check with unfamiliar questions is built, but switched off (`B51_TRANSFER`, `src/learning/engine/b51/rules.ts`; Grade 6 fractions)                                                                     | **Nothing yet**                                                                              | That a child can use an idea in new situations, at home or in class                                       | A teacher must first check that the questions are truly unfamiliar (question 357). Then real children                                  |
| **7. Real school results**     | **Nothing.** There is no field for school marks. Practice test marks are Wraggies' own (`practice_tests`)                                                                                                | "This is a practice test result. It is not a school mark."                                   | Better school marks, a guarantee, or a forecast. Moving from 50% to 80% is a hope, not a result (FD-0068) | Everything: a lawyer's answer, the founder's approval, a parent's consent and a reviewed study (`le9-evaluation-protocols.md`, part D) |

## Two outcomes about adults, also kept apart

LE9.35 also names parents and the business. Neither says anything about learning.

- **Parents** (do they understand the page, trust it, find it useful?): nothing is measured. It needs real parents and separate permission.
- **The business** (do families choose to stay?): nothing is measured. A family that stays is **not** proof that a child learned.

## Rules for every sentence we write

1. Name the outcome. "Improved" alone is not enough: improved at what, alone or with help, and when?
2. Say "after the lesson", never "because of the lesson".
3. Compare two results only when a reviewed rule says that they may be compared. There is no such rule yet (question 370).
4. "We don't know yet" is a good answer.
5. Never add the outcomes together into one score.

## For the founder to decide

1. Do you agree to these seven outcomes, and to the "Never claim" column?
2. May row 6 stay empty for parents until a teacher has checked the unfamiliar questions? Our advice: yes.
3. Should the same rules cover the store page, adverts and emails? Our advice: yes.

**Sources:** LE9 sections 3, 9 and 10, LE9-AC14; `docs/standards/educational-standards.md` sections 1.3 and 5; `docs/data-inventory.md`; `docs/open-questions.md` 357, 361, 370 and 371.
