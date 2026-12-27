Agent: product-experience-ux-reviewer. Task: first-time child + parent walk, wt-p4 @ 7f00c7a.
  Method: AI-checked. Made-up family, real taps at 390x664; spot checks at 375, 820 and 1280.
  Pictures: `/tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/night3/walk/p/<name>.png`
  
  **Disclosure**
  - I briefly wrote `mia2.cjs` and `mia2.log` into /home/user/wt-p4 by mistake and moved them out. Your rule may discard this run.
  - `docs/founder/handover-2026-12-26.md` was already modified when I started; I didn't touch it. Status is the same before and after.
  - I also used two existing e2e accounts (`sk3journey-1798273497581…`, `devices-1798264452966…`), advancing their journeys and linking devices.
  
  ## Verdicts
  | Part | Verdict |
  |---|---|
  | Pick child, PIN, home | PASS WITH CHANGES |
  | Questions | PASS WITH CHANGES |
  | Hands-on lessons (add, subtract, share, factors) | PASS: they fit, ask for doing, and wrong taps get a real reason |
  | Older maths lessons | **FAIL** |
  | Return to own question | **FAIL** |
  | End of round | PASS WITH CHANGES |
  | Grade 6 fractions check-up | **FAIL** |
  | Parent home / progress | PASS WITH CHANGES |
  | Parent check-up page | **FAIL** (contradicts progress) |
  
  Calmer now: most question screens are 18-45 words. No page errors or 5xx responses seen, and no targets under 48px on the child screens measured.
  
  ## HIGH
  
  **H1. The fractions check-up is a dead end with a broken promise.** `Mia-cu39`, `Mia3-next`, `Z-next`, `PA-3-checkup`
  - Two children did 16 questions each. One said "not sure" to most; the other repeatedly gave typical wrong answers.
  - "My next steps" opens the ordinary topic page with no steps.
  - The child reads "Your grown-up can see what to practise next". The parent sees "Not enough evidence yet" six times, and next is whole numbers.
  - Fix, `src/diagnosis/step-end.ts:27-29`: if no plan or journey card exists, say "Thank you. We will look a little more another day."
  - Fix, `checkup/[sessionId]/page.tsx` (`dx.nextSteps`): label the button "Back to fractions", or offer one hands-on fractions lesson. A lesson is not a diagnosis, so evidence rules stay untouched.
  - Test: "My next steps" never appears without a step.
  
  **H2. The finish line moves.** `Mia-cu00`, `Mia-cu03`, `Mia-cu07`
  - "1 of 12", "2 of 13", "4 of 15", then 16. Tapping "not sure" makes it longer.
  - Fix, `checkup/[sessionId]/page.tsx:125`: show "Question 4" without a total, as the journey already does.
  
  **H3. Some "Show me how" lessons are still what the founder rejected.** These are passive, with no why, no "Now you" and no other way:
  - Grade 2 `4 × 2`: "Count in 2s." then "So the answer is 8." (`Sipho-mB-q01-auto-L00/L01`; `maths/number.ts:350-356`). It opens automatically as the topic's first screen.
  - Grade 7 decimals: "Count the decimal places… put them back" (`Lerato-mC-q01-L00`; `maths/fractions.ts:766`).
  - Grade 7 fraction × whole number, and fraction of an amount (`V1280-Lerato-L00`, `V820-Lerato-L00`).
  - Fix: `times-table` gets equal groups the child taps in, reusing the factors picture. `decimal-calc` starts with an estimate (19,3 × 9,6 is about 20 × 10 = 200) to place the comma. Fractions reuse the tap-the-bar picture.
  - Until built, don't auto-open these.
  
  **H4. A lesson teaches a different idea from the question.** `Lerato-mB-q02-wrong1`, `-L00`
  - Question: same answer as 39 + 0. Lesson: 9 × 56 = 9 × 50 + 9 × 6.
  - Cause: `number-properties` picks a new law for each example.
  - Fix: pass the question's law to the example (`src/practice/session.ts:1432`, `maths/number.ts:~620-663`). Test: same law.
  
  **H5. Explanations that are untrue or circular.**
  - `36 ÷ 3 = 12`: "Work without the comma, then put back 1 decimal place(s)." There is no comma (`Lerato-mC-q02-wrong2`). Fix `maths/fractions.ts:768-777`: never let the decimal become a whole number, and show the working.
  - `(29 + 9) × 6`: "Then finish: the answer is 228" (`Lerato-mB-q03-wrong2`). Fix `maths-en.ts:221`, `maths-af.ts:215`: "Brackets first: 29 + 9 = 38. Then 38 × 6 = 228."
  - `6 − 3`: "Count in order: 6 − 3 = 3". Fix `maths-en.ts:124`: "Start at 6. Count back 3: 5, 4, 3."
  
  **H6. After the lesson, the child returns to clutter.** `Sipho-mB-q02-return`, `Anke-mB-q02-return`
  - "Not quite", "Show me how" and the tip are stacked. The page grows to 841-901px on a 664px screen, and the question or its top is pushed off.
  - Fix, `QuestionCard.tsx` `help-again` block: when `firstMove` is set, hide that box. Show only the tip, the answers, and a quiet "Show me how" below.
  
  ## MEDIUM
  - **M1. Check button below the fold.** Two-line typed questions are 740-807px tall (`Lerato-mB-q07-ask`, `Anke-mB-q09-ask`). The check-up's four-column pad is shorter (`DxCard.tsx:116`). Use it in `QuestionCard.tsx` `NumberPad`.
  - **M2. Grade 2 picture choices run to 967px**, one per row (`Sipho-lsB-q07-ask`). `TapAnswer.tsx` `ChooseAll`: `grid-cols-2` when options have an emoji.
  - **M3. After a first maths mistake there is no hint**, only "Have another look". Add one short first step per template.
  - **M4. Parent words contradict each other.** Thabo's comparing fractions is "Strong" (check-up), "Getting there" (progress), "Getting it" (learning). The check-up page is 383 words, 4.1 screens (`PD-3-checkup`, `PD-3-progress`). Use the progress words in `src/i18n/parent/checkup.ts:22`, and fold the rest.
  - **M5. Mixed messages to parents.** "You do not need to do anything now" sits above "Let Thabo try…" (`calm-words.ts:19`). Change to "Thabo will try … alone." Lindi "needs more teaching" in division, but next is addition: add one line saying why.
  - **M6. Day one tells parents nothing.** Five cards say "We don't know yet" after dozens of answers (`PA-home`, 299 words). Add a fact: "Today: 30 questions in Maths and Life Skills."
  - **M7. Small phone (375x553).** In the equivalent-fractions lesson Next is off-screen (702px) and the page behind shows through at the bottom (`V375-Lerato-les`, `-L02`). `TutorDo.tsx`: add `h-fit` to the card, shrink the picture, keep buttons sticky.
  - **M8. Curriculum jargon for a 7-year-old:** "Calculations (context-free)" on home, subject and end screens (`Sipho-02-home-full`). Add child-friendly display names; stored CAPS wording unchanged.
  - **M9. Weak examples.** `11 ÷ 11` used to teach `56 ÷ 28`, with "Dis 1 spronge" (`Anke-mC-q06-L03`). Exclude quotient 1. `716 × 69` splits into 710 and 6; use 700, 10 and 6 (`templates.ts:274`).
  - **M10. End screen has four choices** (`Lerato-mB-end`). "Carry on: Whole numbers" and "Practise again" look the same. Drop one.
  
  ## LOW
  - "1 year(s)", "place(s)", "line(s)": `maths-en.ts:331-333, 366-368, 518`.
  - "Almost!" for a wrong two-way guess (`en.ts:113`): remove it.
  - "2 more with help" when no score is shown (`en.ts:520`): drop "more".
  - PIN pad: the 0 is cut at 664px. Reduce the picture.
  - Last check-up question says "Thanks! On to the next one" beside "See my results", but no results follow. Use "Finish".
  - Grade 2 comparing picture is tiny and off-centre (`Sipho-mC-q01-auto-L01`).
  
  ## Three changes the founder would feel most
  1. **H1 + H2:** an honest check-up that ends in something to do.
  2. **H3-H5:** replace the remaining recipe lessons and false explanations, starting with times tables and decimals.
  3. **H6 + M1:** after help, one tip, the question and the answers on one screen.
  
  ## Not checked
  - Parent pages in Afrikaans; wording quality of Afrikaans (teacher-review).
  - A journey's opening lesson: I only saw a journey already under way.
  - Real iPhone, large text, screen reader. No real-child evidence.
  
  Every finding: outcome = fix, plus the tests named in H1 and H4. M8 names: teacher-review.
