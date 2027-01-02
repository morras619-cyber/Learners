# Phase 3, priority 1: percentage diagnostic questions (simulation only)

Founder approval, 10 December 2026 (Grade 6 fractions milestone, phase 3, revised priorities). Nothing here is in the app. The frozen system (DX v2), S1, DX and hidden set 1 are unchanged; the freeze guard and the seal tests still pass.

Labels: **[Simulation result]**, **[Technical fact]**, **[Design assumption]**, **[Needs real-world validation]**, **[Curriculum, AI-checked]**.

## 1. Why the frozen system could never confirm the percentage mix-up

**[Technical fact]** In the simulation, a learner who treats a percentage as a plain number gives these answers:

- the percentage number itself (25% of 80 → 25): the same as copying a number;
- the part plus the percentage (20% of a number is 16 → 36): the same as adding the two numbers;
- the price minus the percentage (R120, 25% off → 95): the same as subtracting.

The frozen rules judge each question on its own. Any predicted answer that a simple guess could give counts only as support, never as confirmation. So every percentage investigation ended at "insufficient evidence". On hidden set 1 the system never once identified the mix-up.

## 2. Curriculum check: two of the three frozen questions are beyond Grade 6

**[Curriculum, AI-checked, not teacher-reviewed]** The curriculum-researcher agent checked CAPS Intermediate Phase Mathematics (2011) and the Grade 5, 6 and 7 ATPs.

Grade 6 requires:

- "Find percentages of whole numbers" (2023-24 ATP Grade 6, Term 2, p.2; CAPS printed p.267);
- "Recognise equivalence between common fraction and percentage forms of the same number" (same pages). CAPS limits this to tenths, hundredths and denominators that are factors of 10 or 100: "Learners are not expected to be able to convert any common fraction into its percentage form" (CAPS printed p.267).

Two kinds of question are not Grade 6:

- **Finding the whole from a part** ("20% of a number is 16"): not found in any Grade 6 document.
- **Discount** ("The shop takes 25% off"): appears only in Grade 7 (2023-24 ATP Grade 7, Term 1, p.1: "profit, loss and discount").

So the frozen system's percentage confirmation questions were partly out of grade. The new questions keep to Grade 6.

**Flagged for the founder: where CAPS and the ATP disagree (open questions, not decided here):**

- D1. **Term placement.** The ATP puts Grade 6 percentages in Term 2 (inside Common Fractions). CAPS puts them in Term 3, with Term 4 consolidation.
- D2. **Decimals.** The ATP's Term 2 decimal topic adds fraction–decimal–percentage equivalence. CAPS Term 2 decimals does not.
- D3. **Common fractions.** The ATP has them only in Term 2 (15 hours). CAPS has them in Term 1 (10 hours) and Term 4 (5 hours).
- D4. **CAPS contradicts itself.** Term 1 says "Percentages are introduced". Term 3 calls percentages "a new topic for Grade 6".
- D5. **Pie charts.** CAPS asks for pie charts with percentages. The ATP's data handling does not mention percentages.
- **A likely typo in CAPS.** The worked example prints "25% of R30" where the question asks about R300 (printed p.267). It should not be copied into content.
- **No 2026 ATP for Grade 6 in the project.** The topic map cites the 2023-24 ATP.

## 3. The new percentage questions, each with its purpose

**[Design assumption]** These are draft questions. Their wording has not been reviewed by a teacher or by the language reviewer. The code is in `src/simulation/dx3/system/questions.ts`; every question carries its purpose there, and a test checks that each one has it.

| Question                                                                               | Purpose                                             | The mix-up answers                | Understanding answers  | A guess could give                                                                              | Cannot justify on its own                                                  |
| -------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **What is 25% of 80?**                                                                 | A percentage of a whole number, almost no words     | 25                                | 20                     | 25 by copying a number                                                                          | The mix-up: copying gives the same answer                                  |
| **3/4 is the same as what percentage?** (typed)                                        | Fraction–percentage equivalence (denominators 2–50) | 4 (reads a digit)                 | 75                     | 4 by taking the biggest number                                                                  | The mix-up: taking the biggest number gives the same answer                |
| **Write these amounts in order: 25% of 400, 10% of 60, 50% of 300, 75% of 20** (typed) | Compares what the child thinks the amounts are      | Ordered by the percentage numbers | Ordered by the amounts | About 1 time in 24; the order shown, its reverse and "biggest number first" are built to differ | Reading difficulty; one slip in four calculations changes the order        |
| **What is 50% of 100?** (control)                                                      | The mix-up gets this right                          | 50 (right)                        | 50                     | 50 by copying                                                                                   | Understanding. A wrong answer here means the mix-up is not the whole story |

Ordering amounts is not itself named in the curriculum. It is built from the Grade 6 skill, and whether it is fair for Grade 6 is a **teacher question**.

## 4. Reading the answers: guessing as a pattern, not question by question

**[Design assumption]** The pattern judge (`src/simulation/dx3/system/guessing.ts` and `model3.ts`) asks how likely it is that guessing explains all the predicted answers together. It uses whichever of two models gives the larger chance:

- **A consistent habit:** the child always copies, always takes the biggest number, always adds, and so on.
- **Mixed habits:** on each question the child picks one habit at random.

A copied 25 and a biggest-number 4 need two different habits, so a child guessing consistently cannot produce both.

The bar is the frozen rules' own effective strictness: two independent confirmations, each a guess gives at most 1 time in 20, which is **1 in 400**.

**[Simulation result]** A first try with a bar of 1 in 20 produced a false diagnosis. A guesser copied one number and was lucky (1 in 24) on the ordering. The bar was tightened, and that false diagnosis disappeared. The tests now check this.

**[Needs real-world validation]** How real children guess, and whether they stick to one habit, is unknown. The whole pattern judge rests on this assumption.

## 5. Results

**[Simulation result]** The full tables are in `phase3/p3-results.md` (`npx tsx --tsconfig tsconfig.json scripts/review/p3-report.ts`). The units are the same as in the hidden-set report.

| Variant                                                        | False-diagnosis learner-days (all populations) | Percentage mix-up-days identified / unresolved / missed | Other mix-ups         |
| -------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- | --------------------- |
| A. Frozen                                                      | 0                                              | 0% / 92.6% / 7.4%                                       | unchanged             |
| B. New questions, frozen judge                                 | 0                                              | 43.7% / 48.9% / 7.4%                                    | unchanged             |
| **C. New questions, pattern judge for percentages (proposed)** | **0**                                          | **34.1% / 58.5% / 7.4%**                                | unchanged             |
| D. Pattern judge for every mix-up                              | 0                                              | 34.1% / 58.5% / 7.4%                                    | much worse (rejected) |

- **B identifies more, but only because of a gap in the frozen check.** The frozen per-question check does not consider "type the biggest number shown", so it treats "3/4 → 4" as strong evidence. Our simulated guessers never type the biggest number, so B shows no false diagnoses here. Real children might. **C is the honest version, and I recommend it.**
- **D is rejected.** The pattern judge applied to every mix-up is stricter than the frozen judge on the other mix-ups. For example, whole-number thinking falls from 49.8% to 0%, and mixed numbers from 47.9% to 0%.
- **Hidden set 1 (seen, now a development set), variant C:**
  - identified 68.6% of held mix-up-days (frozen 59.0%);
  - "found in time" expectations met 61 of 78 (frozen 48);
  - no false diagnoses.
- **Question burden went up.** Confirmation questions per run averaged 17.4 (frozen 13.5), with a maximum of 92. The percentage round now asks 4 questions, and percentages are investigated more often. This is priority 2.

## 6. What still limits percentages

**[Simulation result]** Across all learners who hold the percentage mix-up (variant C):

- **The ordering question is noisy.** It needs four separate calculations. Mix-up holders gave a different wrong order 95 times and the predicted order 52 times.
- **The fraction-to-percentage question gave other wrong answers 96 times,** mostly from learners with low symbol fluency.
- **The control question was answered wrongly or "not sure" 71 times,** which blocks a conclusion, as it should.
- **Each round is judged on its own.** A match in one round is never combined with a match in the next. This is the main reason so many cases stay "insufficient". Combining evidence across rounds is part of priorities 2–4 (adaptive questions and consistency).

## 7. Next

- **Priority 2:** choose the most useful next question and stop early, with a burden target. Combine evidence across rounds, which should also help consistency.
- **Priority 3:** several mix-ups in one learner.
- **Priority 4:** consistency across numbers and days.
- **Priority 5:** more realistic simulated learners, including a "type the biggest number" guess habit, which would test variant B's gap directly.
