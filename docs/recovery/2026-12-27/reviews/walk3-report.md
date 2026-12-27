# Third walk, build of 0bb7a48 on :3140. AI-checked, made-up families, real taps 390x664 (some 375x553). NOT real children.
Agent: Product Experience and UX Reviewer. Pictures: p/<name>.png. The worktree moved on while I walked (HEAD 89442f8, a merge in progress); code quoted with `git show 0bb7a48:`.

## Blockers
No wrong marking or wrong arithmetic found, no crash, no 5xx, no dead end, no private data (another family's child, another child's check-up and test: "We can't find that page").
Fix before the founder looks (would be noticed in minutes, small):
- B1 HIGH the SAME question 4 times in one round of 10: Grade 7 Functions, table 3 6 9 12 ?, answer 15 at q1, q4, q7, q10 (Naledi-mA-q01/q04/q07/q10-ask). Grade 2 also twice: 4+4, 4x2 (Thabo-mA), 1x2 (Thabo-mB). Cause: session.ts ~372-390 fills the round without comparing prompt+picture. Fix: redraw when prompt+visual was already used in the round. Test: no equal prompt+visual in 200 rounds per topic where the template has enough values.
- B2 HIGH the "new one" after help is a different kind of sum, then "Well done! You did that one on your own":
  2+5 -> 4-1 (Thabo-mA-q02-twinres); 13+10 -> 8-5 (Thabo-mB-q07-twin); 5:5 -> 5x4 (Elna-mB-q02-twin); 2/3-1/3 -> 3/5+4/5 (Naledi-mF-q02-twin); LCM 18,30 -> HCF 18,6 (Naledi-mW-q09-twin); -11-10 -> -9+7 (Naledi-mI2-q02-twin); 10+(-11) -> 6-(-5) (Naledi-mI2-q08-twin); total mass -> sharing 84 kg (Mia-mM-q02-twin). Languages: homophones -> polysemy (Elna-af-q02-twin), synonyms -> polysemy (Elna-af2-q08-twin).
  Cause: practice/help.ts isFairTwin compares only prompt and answer; fair-twin.ts comment "they are the same sum with new numbers" is untrue. It also makes the learning evidence unsound. Fix: use the same-task key the examples already use (why/like.ts); authored: shared mix-up code is too wide. Test: twin has same operation/ask, 200 draws per template.
- B3 MED Afrikaans child's My vordering reads "Ek het geoefen: Whole numbers: multiplication" (Elna-d-progress). Cause what-i-did.ts selects topic.title, not the translation. Test: no English title for an af child.

## Walk 2 findings
HIGH
- wrong sum explained after the twin: FIXED (Naledi-mW-q09-twinres, Naledi-mF-q09-twinres)
- decimal lesson that does not fit: the decimal lessons I met fit (Naledi-mD-q02-L05, -L11). 13,5 x 100 did not come up again: not re-seen
- 0,75 as a fraction passive: not re-seen; fraction to percent is now hands-on (Naledi-mF-q08)
- HCF gets LCM lesson: LCM now gets LCM (Naledi-mW-q09-L00), HCF not re-seen. But the second question swaps them (B2)
- Grade 7 passive leftovers: PARTLY. Fraction of amount, percent, simplest form hands-on (Naledi-mF-q04, q05, q07-L00). Still [I show you], picture = question repeated: LCM (Naledi-mW-q09-L00, -L02), 0 rule (Naledi-mW-q08-L00), interest (Naledi-mW-q02-L00); also function tables (Naledi-mA-q01-L00), g to kg (Mia-mM-q01-L01), adding across zero (Naledi-mI2-q08-L02), Gr6 1/3+2/3 (ME-les3-L00), Gr5 remainder in the Homework Helper (Elna-hx2-les-L00)
- Homework Helper locked by an open check-up: PARTLY. Says which one and gives "Finish it now" (Naledi-hwo-res); still no help until finished, also for an unrelated sum. Two equal green buttons.
- main path only tests: PARTLY. End now leads to practice in the topic or a lesson (TE-end, NE-end, ME-end). Home still starts with a check-up each time, also after 2 rounds in that topic (Naledi-h2-home).
- Homework Helper old recipes: FIXED (Naledi-hx0-les-L01, Thabo 5x3, 1/2+1/3, -3+7, 15% of 240, 2 1/4 - 1 1/2, 3 456+789) except remainders (Elna-hx2-les-L00) and the second hint "Work without the comma, then put back 1 decimal place." (Naledi-hx0-w2)
MED
- no hint / box returns after lesson: box FIXED (Thabo-mA-q02-return); generic "Have another look." with no clue remains where there is no tip (Thabo-mA-q01-wrong1, Elna-mB-q03)
- "This one is tricky" for 1 + ? = 2: NOT fixed (Thabo-mA-q04-twinres)
- factor lesson: FIXED, divides exactly (Elna-mB-q04-L03, -q08-L00)
- Life Skills clue gone after lesson: FIXED (Thabo-ls-q02-return)
- twins repeat in a round: not seen again for the twin; the round itself repeats (B1)
- "1 year(s)": FIXED (Naledi-mW-q02). New: "Check-up: 1 questions", "1 vrae" (PA-home, PF-home)
- check-up fraction pad: FIXED, three boxes and all keys visible (Z-pad, M-04f, Z-pad3chk)
- H1 check-up end: FIXED for wrong answers; a child with 12 of 12 right gets the same "Let's look at one together" on adding fractions and then "2/3 or 1/3?" (ZE-end, ZE-les1-L00, ZE-n2): NOT fixed
- reason card: FIXED, fits one screen (Z-03)
- My Progress only "don't know": FIXED (Thabo-d-progress) but B3
- Wraggies World: FIXED (Elna-d-world-fold)
- parent today line, "context-free", lessons: Today line FIXED; plan name only as "In the school plan"; lessons counted ("Show me how" on 16 questions), but "No lessons this week" for Mia who did a check-up lesson (PA-3-week)
- twin about another idea: NOT fixed (B2)
- non-maths help Gr5/7: NOT fixed. Afrikaans Gr5 and English Gr7: one-line hint, no "Show me how" in any of 30 questions (Elna-af-q02-wrong1-full)

## New
- HIGH parent value: after 21-37 questions every child reads the same: "We don't know yet ... You do not need to do anything now". Mia: 11 of 16 fraction answers wrong, test 2/20, and the parent reads "nothing to do; next: Whole numbers" (PA-home, PA-3-child). Never says what was hard or what was taught. Facts only, no diagnosis: "Today: Show me how on adding fractions, 3 times. Still tricky today: ...". Needs founder/open question on wording.
- MED Grade 2 example much harder than the question: 3x2 and 1x2 get 4x10, up to 19 screens, "count in 4s: 4 ... 40" (Thabo-mA-q08-L05, -L14)
- MED Life Skills "Show me how": one screen "What does the clue tell you to look for?" about the RIGHT answer; teaches nothing (Thabo-ls-q02-L00). Others are good (Thabo-ls2-q03-L00).
- MED two-choice questions (which is bigger, which is heavier, some true/false): a mistake gives the answer at once with "Show me the steps", but no new try (Naledi-mI2-q01-wrong1, Mia-mM-q03)
- MED Grade 6 Time practice test: days/months 3 times in 20, "Which day comes after Tuesday?" twice; end screen 605 words, 8,3 screens, next step is Whole numbers, not Time (Mia-ex-end). Teacher-review: is day-after fit for "Reading calendars" in Grade 6?
- LOW Lion teaches whatever helper the child chose (Elna-mB-q01-L01); "Start on the bigger number, 4" for 4+4 (Thabo-mB-q10); "There were 1 coloured parts" (Naledi-mF-q01-gotit); Grade 5's first ever question is 429 x 58 (Elna-06-homestart)

## Words on screen
child home 43 (Gr2) / 61-68 | question 25 median (max 43) | after mistake 41-48 | lesson step 35 (max 62) | check-up end 26-29 | round end 47 | Homework Helper 30-37 | My Progress 51-56 | test end 605 | parent home 403 for 5 children | one child 160 | progress 146 | week 104
All lesson steps fit 390x664 and 375x553 without scrolling. Life Skills/Afrikaans questions with a mistake still need a little scrolling.

## Verdicts
1 Gr2 PASS WITH CHANGES | 2 Gr5 PASS WITH CHANGES | 3 Gr7 PASS WITH CHANGES (B1, B2) | 4 Gr6 check-up PASS WITH CHANGES | 5 Homework Helper PASS WITH CHANGES | 6 Parent FAIL on "real educational value", PASS on calm and clear | 7 Test PASS WITH CHANGES, word lesson PASS, Exam Centre PASS, calendar PASS, My Progress PASS WITH CHANGES (B3), Wraggies World PASS

## Not checked
Real children, spoken sound, real phones, slow data. All Afrikaans unreviewed by a first-language speaker. June/year-end exams, Study plan, class tile, Afrikaans test, Grade 5 fractions, Grades 1, 3, 4. Some runs timed out because the shared machine was busy (load 12-18) and its disk briefly full; not counted against the app. Thabo-en stopped at q3, Thabo-ls2 at q9.
Before/after pairs: pairs/*.png (first walk left, now right).
