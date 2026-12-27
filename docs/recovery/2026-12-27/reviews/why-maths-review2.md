
  **Agent:** Subject Specialist (Mathematics). AI-checked evidence only; I am not a teacher.
  **Commit reviewed:** 26ca0ff, exported to scratch. The worktree was mid-merge, and its uncommitted edits to `why-en.ts` or `why/**` are not covered.
  **Method:** my own seeds. I read 1 188 EN explanations (12 for each of 99 kinds, Grades 1-7, all levels), 313 EN examples, 495 AF explanations (5 per kind) and about 80 AF examples. Script checks covered 18 972 more questions, about 12 500 sums and 9 030 example requests. I changed nothing; `git status` moved only through the author's merge.
  
  ## Verdict: FAIL
  - **Explanations:** PASS WITH CHANGES. No wrong sum; one method miscounts (N2).
  - **Worked examples:** FAIL (N1, N3, N4).
  
  "0 faults" is not a safe claim: the survey cannot see a missing picture, a different task, or a list that counts wrongly.
  
  ## Old findings
  
  | Old | Status |
  |---|---|
  | H1 24-hour | Fixed (5 400 checked, 0 wrong, EN and AF) |
  | H2 zero, H5 "That is", H6 powers | Fixed |
  | H3 shapes | Fixed as asked; see N6. CAPS Grades 7-9 also says "only one pair" for a trapezium |
  | H4 own answer in example | Fixed (0 real leaks in about 9 000) |
  | M1-M12, M15 | Fixed |
  | M13 other task | **Half fixed:** rounding and exponents good; others N3 |
  | M14 no example | **Not really fixed:** examples now appear without their picture (N1) |
  
  ## New findings
  
  **N1. HIGH, fix + test. The example does not show what it talks about.** `freshExample` returns only `prompt` and `steps`; `TutorDo` then prints the question text on the board. This hits about 1 600 of 4 515 EN example requests.
  - Grade 1: "How many are there?" → "Touch each one once: 1, 2, 3." There is nothing to touch.
  - Grade 1: "Which picture is just to the right of 🍊?" → "Put your finger on 🍊." There is no row.
  - "What kind of angle is this?" → "An acute angle is smaller than a right angle." There is no angle.
  - "Which fraction is bigger?" → the two fractions are never shown.
  - **Kinds:** count-objects, compare-collections, position, ordinal, name-shape, name-solid, count-sides, symmetry, angle-type, area-count, perimeter, flow-diagram, geometric-pattern, tally, pie-chart, longest-shortest, circle-part, name-lines, transformation, compare-fractions, compare-measures, decimal-compare, integers (which is bigger).
  - **Fix:** return `visual` and `choices`, and draw them on the first step. Until then, show no example for these kinds.
  
  **N2. HIGH, fix + test. Time passed teaches an off-by-one mistake (Grades 2-3).** `hoursOn`
  - "A party starts at eight o'clock and ends at eleven o'clock." [5 | 3 | 4 | 2 hours] → "Count the hours: eight o'clock, nine o'clock, ten o'clock, eleven o'clock. That makes 3 hours."
  - The child counts four names, and "4 hours" is a wrong choice on offer. The same trap is in 53 of 63 questions.
  - **Fix EN:** "Start at eight o'clock. Count each hour that goes by: nine o'clock 1, ten o'clock 2, eleven o'clock 3."
  - **Fix AF:** "Begin by agt-uur. Tel elke uur wat verbygaan: nege-uur 1, tien-uur 2, elf-uur 3."
  - Three o'clock to half past three says "Count the hours: three o'clock. Then add half an hour more." **Fix:** "No full hour goes by. Only half an hour."
  
  **N3. MEDIUM, fix + test. The example asks for another skill.**
  
  | Kind | Different | Example |
  |---|---|---|
  | geometric-pattern | 198/240 | dot squares → triangles |
  | flow-diagram | 280/420 | + → × |
  | triangle-type | 39/60 | sides → angles |
  | longest-shortest | 133/240 | shortest → longest (Grade 1) |
  | calendar | 463/900 | "before Sunday" → "after August" |
  | multiply-fractions | 31/60 | 8 × 2/3 → 1/3 × 2/3 |
  | compare-fractions | 74/180 | another method |
  | decimal-calc | 105/480 | 47,71 × 10 → 12,41 + 17,33 |
  
  - word-problem also swaps sharing for adding (18 times).
  - **Cause:** `askedFor` turns both + and × into "+". For longest-shortest, calendar and triangle-type, the strict half can almost never match, so the loose half picks.
  - **Fix:** compare the task (sign, picture pattern, before/after, sides/angles) in every try.
  
  **N4. MEDIUM, fix. "Show me how" can do nothing, yet the answer counts as helped.**
  - 143 of 9 030 requests returned nothing. Worst is equivalent-fraction, "One half = □ quarters" (Grade 3). Others: "2 − 1 = □", "How many days are in 1 weeks?".
  - By reading the code: `tutorExample` records the help before `showMeHow` returns null, and the button then does nothing.
  - **Fix:** always give a first move ("Cut each half into equal parts. Count the small parts.") or do not record help.
  
  **N5. MEDIUM, fix. Sharing never comes back to the child (Grades 3-6).** All 125 sharing stories checked.
  - "8 beads are shared equally between 2 children." → "How many groups of 2 fit into 8? … That is 4 groups." Why groups of 2, and what does each child get?
  - **Fix EN:** "Give each child 1: that uses 2. … 4 rounds, so each child gets 4."
  - **Fix AF:** "Gee elke kind 1: dit gebruik 2. … 4 rondtes, dus kry elke kind 4."
  
  **N6. MEDIUM, fix. The shape reason does not rule out the other choice.**
  - Rectangle, with "square" on offer: "4 straight sides and 4 square corners. Opposite sides are equal." This is true of a square too. **Fix:** add "The long and short sides are not equal."
  - The same happens with parallelogram against rhombus, and rectangular prism against cube.
  
  **N7. MEDIUM, fix. The key number is missing.**
  - "Take 10 away once: 10." (R20 − R10). **Fix:** "20 − 10 = 10."
  - 5/6 = □/54: "Cut every part into 9." Why 9? **Fix:** "54 ÷ 6 = 9."
  - 24/80: "Put every 8 small parts together." **Fix:** "8 is the biggest number that divides both."
  
  **N8. MEDIUM, fix. Raw chain in Grade 4.** 3 1/4 kg: "1 kg = 1 000 g, so 1 000 ÷ 4 = 250, 250 × 1 = 250; 3 × 1 000 = 3 000; 3 000 + 250 = 3 250."
  - **Fix:** "3 kg is 3 000 g. A quarter of 1 000 g is 250 g. Together: 3 250 g."
  
  **LOW, fix**
  - 50 + 589: 500 and 9 appear from nowhere.
  - 1 tally mark: "count the bundles of 5 first".
  - (2 + 6)² − 3 says "first" twice.
  - 4² gets the example 1².
  - Old steps say "colour 1 parts" and "2 = 2".
  
  ## Ten weakest as teaching
  1. **time-passed**
  2. **symmetry:** only "There are 3 ways to fold it"; says nothing about where.
  3. **convert-units**
  4. **expand-number:** "Break 12 up: 10 + 2" restates it. Say 1 ten and 2 ones.
  5. **convert-decimal-units:** never says why ÷.
  6. **flow-diagram:** only the sum.
  7. **prime-composite:** "Only 1 and 43 divide into 43", with no way to test it (try 2, 3, 5).
  8. **sharing stories**
  9. **equivalent-fraction and simplify-fraction**
  10. **circle-part and name-lines:** one definition only.
  
  **Good now:** rounding, patterns, table-rule, code-breaker, fractions, percent, ratio, volume, area, clock, time-interval.
  
  **Marking:** these words mark nothing, so no correct answer is rejected. A wrong answer may still be a slip, a guess, misreading or untaught work.
  
  ## Merge warning
  The conflict in `show-me-how.ts` matters. The `le-next` side keeps the old `freshExample` without the own-answer check. Keep the version in `why/example.ts`.
  
  ## A teacher must judge (HUMAN REVIEW REQUIRED)
  - All Afrikaans. I saw no wrong maths; "omvang" matches KABV.
  - "A debt of 9" for subtracting negatives.
  - "The whole and one part", and 35-42 word explanations, in Grades 1-3.
  - Splitting only one number in 4 636 × 416.
  - "Turn the dots" for 278 × 171 in Grade 7.
  
  ## Not checked
  Running screens and phones, the pictures themselves, tests and CI, the drafted lessons, most CAPS/ATP pages, and AF beyond 5 per kind.
