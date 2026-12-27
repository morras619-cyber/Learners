
  **Agent:** Subject Specialist (Mathematics). AI-checked only; not a teacher's review.
  **Task:** help-maths-2, 4a83f3b and 7aa20c2.
  **Inputs read:** the standards, `src/practice/why/*`, `times.ts`, `show-me-how.ts`, the word files, your earlier review, and 7 pictures (times-g2, times-divide-g3-af, bars-g3, compare-g1, own-question, clock-g5-en, measure-g2).
  **Method:** own seeds. I read 396 EN explanations (4 for each of 99 kinds). I pattern-scanned 14 850 more EN and 3 960 AF, about 190 AF read. I generated about 40 lessons and about 5 000 same-kind examples. `git status` is clean.
  
  ## Verdict: FAIL until the HIGH items are fixed
  The author's "0 faults" is wrong.
  
  | Group | Verdict |
  |---|---|
  | time-24h, number-names (0), name-shape, divide-remainder, exponents, squares-cubes | **FAIL** |
  | Same-kind examples (`freshExample`) | **FAIL** (H4) |
  | rounding, mode/median, table-rule, patterns, chain, code-breaker, repeated-addition, enlargement, solids, square area, pictograph, money | Changes needed (MEDIUM) |
  | add, subtract, multiply, divide, fractions, decimals, integers, laws, percent, perimeter, volume, surface, ratio, interest, primes, LCM/HCF, stories, clock, bar graphs, tally, the rest | PASS (LOW notes) |
  | Times-table lesson | PASS |
  | Law examples (150 checked) | PASS: always the same law |
  | Clock, graph, measuring, money, chain lessons | PASS |
  | compare-symbol lesson | Change needed (M12) |
  | All Afrikaans | HUMAN REVIEW REQUIRED |
  
  ## HIGH (fix + test)
  
  **H1. False 24-hour reasons.** `why/kinds.ts:437`. 10 of 150 questions, and AF too.
  - "22:05 → 10:05 p.m." says "It is **before noon**, so the hours stay the same".
  - "00:20 → 12:20 a.m." says "12 **p.m. is noon itself**".
  - Cause: the search finds the "10:05" or "12:20" in the answer first.
  - Fix: `const digital = /\b\d\d:\d\d\b/.exec(prompt)?.[0]`. For 00:xx to a.m., say:
    - EN "00 hours is the start of the day. We say 12 a.m.: 12:20 a.m."
    - AF "00 uur is die begin van die dag. Ons sê 12 vm.: 12:20 vm."
  
  **H2. Zero prints "Count to 0 aloud: ."** `kinds.ts:216`
  - EN "0 means nothing at all. We say zero." AF "0 beteken daar is niks. Ons sê nul."
  
  **H3. Quadrilaterals get a wrong reason.** `kinds.ts:298`
  - "Count the straight sides. This is a rhombus. It has 4 straight sides." The wrong choices also have 4 sides. "a octagon" also appears.
  - Parallelogram: "It has 4 sides. Both pairs of opposite sides are parallel. Its corners are not square."
  - Rhombus: "All 4 sides are equal. Its corners are not square."
  - Trapezium: "It has 4 sides. Only one pair of opposite sides is parallel." Check this definition against CAPS.
  - Kite: "It has two pairs of equal sides. The equal sides are next to each other."
  - Others: "Count the sides: 1, 2 … 8. A shape with 8 straight sides is an octagon."
  
  **H4. An example can show the child's own answer.** `show-me-how.ts`, `like()`. It compares only the two answers.
  - Own "edges of a rectangular prism" (12): the example says "6 faces, **12 edges** and 8 vertices". 15 of 150.
  - Own "1/2 as a decimal": the example is "Write 0,5 as a fraction".
  - Own "4³": the example is ∛64, "4 × 4 × 4 = 64".
  - Own "3 × 3 in exponent form": the example is "3² = ?".
  - Fix: reject an example when its prompt or steps contain the child's answer. For solids, say only the property asked and use another solid. Cube and rectangular prism count as the same.
  
  **H5. Untrue link in division with a remainder.** `why-en.ts`, `leftFit`
  - "74 is still left. **That is** 6 × 12 = 72."
  - EN "Into that fit: 6 × 12 = 72." AF already says "Daarin pas:".
  
  **H6. Powers teach a known misconception.**
  - "2 is multiplied 4 times" and "Cubed means times itself three times" are wrong: 2⁴ has three multiplications.
  - Exponents: EN "The small 4 says: write 2 four times and multiply. 2 × 2 × 2 × 2 = 16." AF "Die klein 4 sê: skryf 2 vier keer neer en maal. …"
  - Cubes: EN "4³ means 4 is written three times and multiplied: 4 × 4 × 4 = 64."
  - ∛: "Which number, written three times and multiplied, gives 125?"
  - Also `powersFirst`: roots are not "short for multiplying". Use "Do powers and roots first. √36 = 6, because 6 × 6 = 36."
  
  ## MEDIUM (fix)
  - **M1 Rounding:** only the rule. "Halfway is 909 050. 909 069 is past halfway, so it is closer to 909 100."
  - **M2 Mode and median:** the word is never explained. Add "The mode is the number that is there most often." / "The median is the middle number once they are in order."
  - **M3 table-rule:** the rule appears from nowhere. "The bottom row goes up by 3 each time, so × 3. 3 × 1 = 3, but we need 6. So + 3 as well."
  - **M4 Patterns and chain:** no sum. "Each time, take away 10: 65 − 10 = 55." / "Each jump is 1 bigger. The next jump is 5: 18 + 5 = 23." / "42 × 2 = 84."
  - **M5 Code-breaker:** "Two ★ make 34, so one ★ is 34 ÷ 2 = 17. Then ▲ is 43 − 17 = 26."
  - **M6 repeated-addition:** circular. "Count in 4s: 4, 8, 12, 16. That is 4 groups of 4."
  - **M7 Enlargement:** "(or divided)" leaves the child guessing. "Enlarged: every side gets 2 times as long." / "Reduced by 3: every side is divided by 3."
  - **M8 Square area:** talks about a rectangle and gives no reason. "9 rows of 9 squares of 1 cm² fit in it", then use the rectangle steps.
  - **M9 Pictograph, 1 each, Grades 1-3:** drop "6 × 1 = 6". "Each picture is 1 child. Count the row: 6."
  - **M10 Money, Grades 1-3:** up to 44 words, answer before method. "We add both prices. Start at 10, the bigger one. Count on 5: 11, 12, 13, 14, 15."
  - **M11 Sharing with a remainder, Grades 1-2:** "5 times 8 each uses up 40" gives 8 from nowhere. "One round uses 5. Count the rounds: 5, 10 … 40. That is 8 rounds, so 8 each."
  - **M12 Equal numbers in compare-symbol:** "Which one do you say last?" has no answer for 15 and 15. Add "The same number? Then they are equal." AF "Dieselfde getal? Dan is hulle gelyk."
  - **M13 Example asks another task:** the rounding unit differs in 60 of 150 (12 were already a multiple, so they teach nothing). Exponent direction differs in 81 of 150. Match both.
  - **M14 No fresh example for 14 kinds:** they share one prompt, so `q.prompt === own.prompt` rejects all (compare-fractions, name-shape, perimeter, symmetry and others). The old example stays. Compare choices and picture too.
  - **M15 Solid counts are only stated.** Cube: "Top and bottom: 2. Round the sides: 4. 2 + 4 = 6."
  
  ## LOW (fix)
  - Mixed numbers: 4 1/4 = 51/12 skips 17/4. "43/12 is as much as 3 7/12" needs "36/12 is 3 wholes".
  - fraction-decimal-percent: works back from the answer and can print "32/100 = 32/100". Start from the child's number: "0,16 = 16/100. Divide both by 4: 4/25."
  - compare-measures: add "3 981 is more than 3 652".
  - decimal-compare: say "99,9 = 99,90".
  - "All 1 are taken away" → "1 take away 1 leaves nothing: 0."
  - odd-even gives no pairs reason.
  - Unlike the English, `2 cm = 20 mm`-type answers never say why we × or ÷: teacher-review.
  
  ## Lessons
  - **Times tables:** the sums are right. Groups versus the turned array, and grouping versus "× undoes ÷", are truly different. No own answer appeared.
  - **Time interval:** an own question of exactly 1 hour got no lesson; it falls back to a one-way example (LOW).
  
  ## Earlier HIGH items
  - H1 own picture: **fixed**.
  - H2 hands and minutes: **fixed**.
  - H3 clock words: **fixed**.
  - H4 "find the middle": **fixed**.
  - H5 "?" bar: **fixed** in the adding story (measure-g2). The take-away and money pictures were not opened.
  - M3 is only half fixed (M12 above).
  
  ## Marking
  These words mark nothing, so no answer is rejected. One wrong answer may be a slip, a guess, misreading or untaught work.
  
  ## Not checked
  CAPS pages, a full `npm run ci`, devices, the other 22 pictures, and most Afrikaans.
  
  **Test to add:** the survey cannot see a false reason in words. Assert noon and a.m./p.m. words against the hour, reject empty lists, and reject examples that contain the child's answer.
