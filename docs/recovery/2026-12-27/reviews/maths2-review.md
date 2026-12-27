**Agent:** Subject Specialist (Mathematics). AI-checked only; no teacher has seen this and nothing is approved.
**Task:** 16 new "Show me how" kinds, aa8905d against 881a952.
**Read:** the standards, philosophy, audit, all new lesson and word files, all 33 pictures.
**Method:** 62 556 questions (EN and AF, all grades and levels). My own code recomputed 123 938 sums, and about 30 000 answers and picture checks. **None was false.** I read about 110 lessons whole. `git status` is clean.

## Verdict: ACCEPT WITH CHANGES
| Kind | Verdict |
|---|---|
| read-clock | **FAIL until fixed** (H1, H2, H3) |
| puzzle.number-chain | **FAIL until fixed** (H4) |
| measure-story, money | PASS WITH CHANGES (H5, M4, M5) |
| bar, double bar, pictograph | PASS WITH CHANGES (H1, M1, M2) |
| table-rule | PASS WITH CHANGES (H1) |
| compare-symbol | PASS WITH CHANGES (M3) |
| missing-number | PASS WITH CHANGES (M6) |
| number-names | PASS WITH CHANGES (M7) |
| expand-number | PASS WITH CHANGES (M8) |
| percent-of | PASS WITH CHANGES (M9) |
| time-passed, time-interval, number-pattern | PASS (LOW only) |
| All Afrikaans | HUMAN REVIEW REQUIRED |

## HIGH (fix + test)

**H1. The child's own picture is missing at the last step (confirmed).**
- `kit-2.ts:50`; `show-me-how.ts:65` never passes it on. The table question shows only "Find the rule. What number goes in the empty space?", with no table.
- Fix: add `visual` to `Own`. Use it as the last scene for clock, graph, pictograph and table, with the question small above it. It contains no answer.

**H2. The clock picture does not show what is said (confirmed).** `clock.ts:19`
- The hands also cover the numeral being spoken about (12, 6, 7).
- Fix: add `focus: "short" | "long"` and fade the other hand. Shorten the long hand to stop inside the numerals. In the `fives` step, print 5, 10, 15… outside the rim, lit up to the hand.
- EN "Now the long red hand. Count in 5s from 12: 5, 10, 15." AF "Nou die lang rooi wyser. Tel in 5'e van 12 af: 5, 10, 15."

**H3. Untrue or unusable clock words.**
- `clock.ts:99`: at 10:35 the short hand is "close to 11". It is just past halfway (220 examples, minutes 35 to 44). Use for every time from :35:
  - EN "Short hand first. It is past 10 and on its way to 11. So the hour is still 10."
  - AF "Eers die kort wyser. Dit is verby 10 en op pad na 11. Die uur is dus nog 10."
- `clock.ts:142`: "close to: 3, 6 or 9?" fails for :05 and :55, which are closest to 12 (177 questions). Allow such examples, and say:
  - EN "Know four places: 12 is 0, 3 is 15, 6 is 30 and 9 is 45 minutes." / "Which place is the long hand close to: 12, 3, 6 or 9?"
  - AF "Ken vier plekke: 12 is 0, 3 is 15, 6 is 30 en 9 is 45 minute." / "Naby watter plek is die lang wyser: 12, 3, 6 of 9?"

**H4. "Find the middle" can teach a wrong rule.** `patterns.ts:299`
- No reason is given. Grades 4 to 7 also get × chains: in 2, □, 8 the middle gives 5, not 4.
- First step: EN "Every jump is the same size. So the box is in the middle between 20 and 40." AF "Elke sprong is ewe groot. Die blokkie is dus in die middel tussen 20 en 40."
- Last step: EN "Now you try. Are all the jumps the same size? Then find the middle." AF "Probeer nou self. Is al die spronge ewe groot? Soek dan die middel."

**H5. The "?" sits on a number the child knows.** `measure.ts:121`, `money.ts:75`
- "The answer is 62 ℓ" shows 62 | 32 | **?**, but the ? is 30, given in the story. This happens in every adding story and total.
- After "So 329 cm is left" (`measure.ts:156`) the ? is still there.
- Fix: let `barModel` print the second part.

## MEDIUM

**M1. The graph scale does not match the child's.** Fix + test. `graphs.ts:175`, `:336`
- It uses the grade's maximum, not the child's graph. 1 005 of 2 700 examples have bigger steps; own steps of 1 got steps of 5.
- Use the step of the child's own graph (H1).

**M2. "10, 15, 20, 25, 30, 35. That is 30 more."** Fix. `graphs.ts:131`, `:386`. The run ends on 35, so why 30?
- EN "Count the lines from the low bar up: 6. Each line is 5. So 6 × 5 = 30 more."
- AF "Tel die lyne van die lae staaf af op: 6. Elke lyn is 5. Dus 6 × 5 = 30 meer."
- Draw it on the graph, not on a flat line.

**M3. Equal numbers: "find where they differ" never ends** (340 questions). Fix. `how-to-2-en.ts:49`, `-af.ts:44`
- EN "Now your numbers. Start at the left. Where do they differ? Nowhere? Then they are equal."
- AF "Nou jou getalle. Begin links. Waar verskil hulle? Nêrens nie? Dan is hulle gelyk."

**M4. Money, second way: 100 − 43 = 57 in one leap.** Fix. `money.ts:107`
- EN "Pay R43 in parts: 100 − 40 = 60. Then 60 − 3 = 57."
- AF "Betaal R43 in dele: 100 − 40 = 60. Dan 60 − 3 = 57."

**M5. Measuring stories.** Fix.
- Two ribbons: nothing is "put on". EN "Now your story. Draw it. Do two amounts come together, or does a part go away?" AF "Nou jou storie. Teken dit. Kom twee hoeveelhede bymekaar, of gaan 'n deel weg?"
- "8 further. That is 8." (118 lessons, also money): drop the second sentence when there is one part.

**M6. Doubling: how do you know which groups?** Fix. `missing.ts:225`. It also says "1 groups".
- EN "We need 85. 16 groups make 80. 5 more is 1 group."
- AF "Ons soek 85. 16 groepe maak 80. Nog 5 is 1 groep."

**M7. Number names.** Fix.
- `names.ts:98`: "five, then teen: fifteen" is not what a child hears. For 13 and 15 (AF 13, 14, 17, 19): EN "Say the ones first. Five changes a little: fifteen." AF "Sê eers die ene. Drie verander 'n bietjie: dertien."
- `names.ts:193`: own 415 gets 414 (96 examples share the hundred). Pick another hundred.

**M8. Large numbers: the example never says how a digit gets its value.** Fix. `how-to-2-en.ts:155`, `-af.ts:148`
- EN "Now your number. Which digit has no part? Write it. Then write a 0 for every place after it."
- AF "Nou jou getal. Watter syfer het nie 'n deel nie? Skryf dit. Skryf dan 'n 0 vir elke plek daarna."

**M9. Price: the last step forgets the last move.** Fix. `how-to-2-en.ts:523`, `-af.ts:503`
- EN add: "Then ask: does the price go up or down?" AF: "Vra dan: styg of daal die prys?"

## LOW (fix)
- Clock on the hour, second way: "How much of the bar?" could be 0 or 4. Use only the first way there.
- "leaves 1 parts": EN "1 less leaves 1 part." AF "1 minder laat 1 deel oor."
- Own number 1: "How does the word start?" *One* sounds like w. Skip that way.
- Party line: "end" replaces the hour 4. Show both.
- Time interval: the line says 0, 30, 90 while the words say 09:30, 10:00. Print the times too.
- Compare line: add small ticks, so that 236 has a reason for its place.
- Growing patterns and pictographs of 1: the second way is nearly the first. Teacher-review.
- AF: "verlig" → "Die patroon se getalle word gemerk." "eindig met" → "eindig op".
- The pictures are older than this commit ("15 more than 5"). In `wt-do-it`, `act.ts:517` still turns a known end into "?". Fix there.

## What works
- Crossing a ten or the hour, box position and different-digit place match the child's question.
- No own bar stood between lines and no own pictograph had half symbols, so none is needed.
- No last step gave the answer away.

## Marking
These lessons mark nothing, so no answer is rejected. One wrong answer may also be a slip, a guess, misreading or untaught work.

## Not checked
- Only CAPS IP pages 21, 32, 35 and 60 were looked up; Foundation and Senior Phase pages were not.
- No full `npm run ci`, device test or screen reader.