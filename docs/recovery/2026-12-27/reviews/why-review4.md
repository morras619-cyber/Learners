# Maths worked examples, round 4 (81caf05, branch help-maths-2)

Agent: Subject Specialist (Mathematics). AI-checked evidence only; I am not a teacher. Bands: Foundation (1-3), Intermediate (4-6), Senior (7).
Inputs: like.ts, example.ts, index.ts, gives-away.ts, kinds.ts, why/begin/how-to texts; reviews why-maths-review3.md and why-language-review3.md.
Method: own scripts and seeds in night3/rev4 (the author's survey was not used). Run A: `gen.ts 918273000 90 45 a.json` (13 365 questions). Run B: `gen.ts 640200000 90 60 b.json` (14 850). Every one of the 99 kinds: at least 90 EN and 45 AF. Run from the worktree: `npx tsx --tsconfig tsconfig.json <rev4>/gen.ts ...`; then look up the seed in the JSON, or use show.py. s = seed (918… is run A).
Read whole: about 290 EN and 145 AF. Recomputed: 53 459 written sums (0 wrong; the script's 380 "wrong" lines are its own misreading of "2 kg 273 g = 2 273 g", checked another way) and 10 476 example answers solved from the question (0 wrong, except the unclear decimal question in P0).

## Verdicts
| Area | Verdict |
|---|---|
| Numbers right | PASS |
| Same task | PASS WITH CHANGES (N4, N8) |
| As hard | PASS WITH CHANGES (N1, N2, N3) |
| Gives away the own answer | PASS |
| Why and how, not only what | PASS WITH CHANGES (N4-N7) |
| Last line checks the work | PASS WITH CHANGES (N9) |
| Short enough, Grades 1-3 | PASS WITH CHANGES (N10) |
| Afrikaans | HUMAN REVIEW REQUIRED; reads naturally apart from N11 |
| No example found: first steps | FAIL for place value (N2b); the rest PASS |
| decimal-place-value QUESTION (older template, not this layer) | FAIL, P0 |
Overall for this branch: PASS WITH CHANGES. Must be fixed first: N1, N2b, N4. P0 needs its own fix now.

## P0 A right answer is marked wrong (src/practice/maths/fractions.ts, "decimal-place-value")
When the digit stands in the number twice, two choices are true and one is marked wrong. 18 000 own draws: 3 880 repeat the digit, 3 000 (17%) offer both true values.
"What is the value of the 7 in 2,77?" [70 | 0,7 | 0,007 | 0,07], key 0,07 (s918276169). "What is the value of the 6 in 6,6?" [60 | 6 | 0,6 | 0,006], key 0,6 (s918276134).
The examples show such questions too: 22 of 135 in run A ("the 4 in 4,4").
Fix: draw again until the digit asked for stands once in the whole number. The whole-number place-value kind already does this (0 repeats). Test: only one choice is a value of that digit. Rounds already stored hold the old questions: open-question.

## Earlier findings
| | Now | Evidence (own runs) |
|---|---|---|
| E1 only the other of two choices | FIXED | odd-even, prime-composite, two-name lines, shapes and angles always show both; longest-shortest: same letter 65/135 |
| E2 place value | FIXED | column the same 123/123 (run A). New gap: N2b |
| E3 fraction and integer kinds | FIXED | multiply-fractions 135/135, fraction-of 135/135, integers 135/135 |
| E4 no hand-back, no check | HALF | hand-back 100%. A check that can be done: 2 599 of 15 223 (17%). See N9 |
| E5 equivalent fractions | FIXED | "6 ÷ 2 = 3. So every part is cut into 3 small ones." |
| E6 difficulty | MOSTLY | add and subtract: 0 lost; adding and subtracting fractions: 7 of 285 (E6 was 22 of 44). Left: N1, N2, N3 |
| E7 board lines | FIXED | 0 broken lines, R on both sides |
| E8, X4, F4 | NOT JUDGED BY NAME | their text is not in why-maths-review3.md (it stops at E7, X3, F3) |
| Ten weakest | NOT JUDGED BY NAME | that list was only in an earlier reply; the kinds were all read again |
Language review 3, wordings that appear in examples: 1, 2, 5, 8 (mostly), 9, 11, 13, 14, 15, 16, 17, 19, 21, 23 FIXED (old wording gone). 3: one left, how-to-af.ts:219 "net so veel soos" -> "net soveel soos". 8: "the bar of" left in how-to-2-en.ts:510, 511, 634 -> "the bar for". 10: gone from the why texts, still in the lessons (N11). 7 and 27: stored question text, still open.

## New findings, worst first (outcome = fix + test, unless stated)
**N1 HIGH, ordinal, Grades 1-3.** 80 of 240 children whose place is 2nd or later get an example with the FIRST thing circled: nothing is counted.
"Which place is the circled one?" => 3rd. Example, 10 oranges: "Count from the left up to the circled one: 1st." (s918280576)
Fix: like.ts hardOf: `case "ordinal": return { first: v?.kind === "row" && v.marked === 1 };`. In example.ts `empty`, never use 1st, also when not strict; if nothing is left, first steps.
Line: EN `Start at the left. Touch each one and say: 1st, 2nd, 3rd. Stop at the circle. It is 3rd.` AF `Begin links. Raak aan elkeen en sê: 1ste, 2de, 3de. Stop by die sirkel. Dit is 3de.`

**N2 MEDIUM, missing-addend, Grade 4.** The example can be far too small.
45 + □ = 55 -> "1 + □ = 2" (s918278352). 24 + □ = 29 -> "2 + □ = 3" (s918278275). Own total 20 or more and example total 10 or less: 17/285; example adds only 1: 13/285.
Fix in hardOf: add `one: total - a === 1` and `teen: total > 20`.

**N2b HIGH, place value, digit 1.** 31 of 285 get no example, and then only: "Say in your own words what the question asks. What do you already know? Draw it, or do the first small part. Then look at what is still missing." (187, digit 1, s918281336; 16, digit 1, Grade 2-3, s918281300). It teaches nothing. Every chart line says 10 or 100, so the giveaway rule removes them all.
Lines in begin: EN `Look at the chart. Which column is the 1 in?` / `Say what one is worth in that column.` AF `Kyk na die tabel. In watter kolom staan die 1?` / `Sê wat een in daardie kolom werd is.`
The same empty text: 12:00 a.m. to 24-hour time (s918285253) and R1 000 at 10% for 1 year (s918283842).
EN `A new day starts at 00:00. Is 12 a.m. the start of the day or noon?` AF `'n Nuwe dag begin om 00:00. Is 12 vm. die begin van die dag of die middag?`
EN `First find 1%: divide the money by 100. Then take as many of those as the per cent says.` AF `Kry eers 1%: deel die geld deur 100. Neem dan soveel daarvan as wat die persentasie sê.`
Test: no kind may end in the anyKind text.

**N3 MEDIUM, stories.** Same operation and carry, far smaller numbers: 32 of 265 word-problem lessons go from 100 or more to 20 or less.
"Johan has R203 and gets R6 885 more" -> "Ayesha has R8 and gets R6 more", drawn as 14 blocks (s918286266). "173 marbles, gives 26 away" -> "13 stickers, gives 4 away" (s918286251). A Grade 4 child cannot do the same steps with 6 885.
Fix: like.ts hardStory: keep `size: Math.min(3, String(max).length)` for word-problem, or explain a small story first and then one line: EN `Your numbers are bigger. The story is the same: add place by place.` AF `Jou getalle is groter. Die storie is dieselfde: tel plek vir plek bymekaar.` (subtract: `take away place by place` / `trek plek vir plek af`).

**N4 HIGH, factor-of.** The example tests only the right choice. It never says how to find it, and never shows a choice that fails.
"Which is a factor of 9? 3 | 4 | 6 | 7. Can 9 dots go into equal groups of 3? Yes!" (s918277067) Why 3? The child must try all four.
And 68 of 285 questions have the answer 1 ("factor of 17", s918277170); no example says that 1 divides every number.
New first line: EN `Try each choice. Can you share ${n} into groups of that size with nothing left over?` AF `Toets elke keuse. Kan jy ${n} in groepe van daardie grootte verdeel sonder dat iets oorbly?`
Then one that fails: EN `${n} ÷ ${w} leaves ${r} over. So ${w} is not a factor.` AF `${n} ÷ ${w} laat ${r} oor. ${w} is dus nie 'n faktor nie.`
Own answer 1: first steps, not an example: EN `Try each choice: does it divide with nothing left over? Do not skip the smallest one.` AF `Toets elke keuse: deel dit sonder dat iets oorbly? Moenie die kleinste een oorslaan nie.`

**N5 MEDIUM, divide-remainder.** 285 of 285: the answer is never written as the child must choose it. It ends "8 left over. That is too few for another group of 15." The choices read "266 r 7" (s918276399).
Add: EN `So 3 173 ÷ 15 = 211 r 8. The r means: this is left over.` AF `Dus: 3 173 ÷ 15 = 211 res 8. Die "res" beteken: soveel bly oor.`

**N6 MEDIUM, units: the hard step is only stated.**
compare-measures "3 ℓ 71 mℓ = 3 071 mℓ." (s918274755) is exactly where children write 371. Line: EN `1 ℓ is 1 000 mℓ, so 3 ℓ is 3 000 mℓ. 3 000 + 71 = 3 071 mℓ.` AF `1 ℓ is 1 000 mℓ, dus is 3 ℓ gelyk aan 3 000 mℓ. 3 000 + 71 = 3 071 mℓ.`
convert-decimal-units "11 290 ÷ 1 000 = 11,29." (s918275055) does not say how, and gives no unit (285/285). Add: EN `1 000 has three 0s, so every digit moves 3 places to the right. It is 11,29 ℓ.` AF `1 000 het drie nulle, dus skuif elke syfer 3 plekke na regs. Dit is 11,29 ℓ.`

**N7 MEDIUM, one short rule and no way of looking** (Grade 6-7).
- angle-type: own 320° (reflex), example "An acute angle is smaller than a right angle." (s918273736). A 170° child gets a right angle (s918273749). Second line for all: EN `Ask two things. Is it more or less than a square corner? Is it more or less than a straight line?` AF `Vra twee dinge. Is dit meer of minder as 'n regte hoek? Is dit meer of minder as 'n reguit lyn?`
- triangle-type: "Two sides are equal: isosceles." (s918286039) First line: EN `Compare the three sides. How many are equal?` AF `Vergelyk die drie sye. Hoeveel is ewe lank?`
- outcomes: "The spinner can stop on each of its 3 parts." never gives the number (s918280784). Add: EN `That makes 3 outcomes.` AF `Dit gee 3 uitkomste.`
- tally, all children: only "14 + 34 + 36 + 28 + 28 = 140." (s918285120); it does not say where 14 comes from. First: EN `Count every row: bundles of 5 first, then the loose marks.` AF `Tel elke ry: eers die bondels van 5, dan die los strepies.`
- geometric-pattern, one long line: split after "Then each square needs 3 more."

**N8 LOW, the units change.** compare-measures: 64 of 285 use another number (own cm and mm = 10, example km and m = 1 000: s918274642). convert-units: 28 of 259 lose or gain the fraction (1/2 ℓ -> 3 ℓ, s918275167). Add the factor and "has a fraction" to taskOf.

**N9 MEDIUM, last line.** + − × ÷ have a real check: good. 7 045 of 15 223 say "Then ask: can my answer be right?" and do not say how. add-zero, calendar, triangle-type, outcomes, number puzzles and all of Grades 1-3 have none. Lines that can be done:
| Kind | EN | AF |
|---|---|---|
| Grades 1-3, any | `Now your question. Do the same. Then do it once more. Is it the same?` | `Nou jou vraag. Doen dit net so. Doen dit dan weer. Kry jy dieselfde?` |
| missing-addend, number square, code breaker | `Put your number in the box. Is it true now?` (shape: `in the place of the shape`) | `Sit jou getal in die blokkie. Is dit nou waar?` (`in die plek van die vorm`) |
| convert | `The smaller unit needs the bigger number. Does yours?` | `Die kleiner eenheid kry die groter getal. Is dit so by jou?` |
| fractions with the same parts | `Is the bottom number still the same?` | `Is die onderste getal nog dieselfde?` |
| simplify | `Can one number still divide both? Then go on.` | `Kan een getal nog in albei deel? Gaan dan aan.` |
| ratio | `More pens cost more. Is that so in yours?` | `Meer penne kos meer. Is dit so by jou?` |
| pie, tally | `Is your number smaller than the total?` | `Is jou getal kleiner as die totaal?` |
| factor-of | `Multiply back. Do you get the number?` | `Vermenigvuldig terug. Kry jy die getal?` |
Test: a fresh example may use the "can my answer be right" line only for kinds on a named list.

**N10 LOW, length, Grades 1-3.** No EN step is over 25 words; 5 of 5 376 AF steps are. EN over 18 words: 159 of 10 714. Longest: the sharing lesson.
EN `So each child gets 4: 20 ÷ 5 = 4.` for "Each round gives each child 1. So 4 rounds means 4 each. The short way to write that is 20 ÷ 5 = 4." (s918286310); AF `Elke kind kry dus 5: 20 ÷ 4 = 5.` (s918286352).
Hand-back (23 words): EN `Now your story. Give everyone 1, again and again. Stop when there are too few.` AF `Nou jou storie. Gee elkeen 1, oor en oor. Stop as daar te min is.`
"That is the row of Kagiso." -> `That is Kagiso's row.` "Count in 4s, 2 times: 4, 8." + `So 4 + 4 = 8.` / `Dus: 4 + 4 = 8.`

**N11 Afrikaans (HUMAN REVIEW REQUIRED, teacher-review; my wording too).**
- how-to-5-af.ts:59, 65, 88 "Maal dit." -> `Vermenigvuldig.`; :110 "Maal dit dan met die basis" -> `Vermenigvuldig dit dan met die basis`; :295, 325, 344, 345 "maalsom" -> `vermenigvuldigsom`. EN "times sum" (how-to-5-en.ts:305, 335, 354, 355) -> `multiplication`.
- how-to-5-af.ts:374 "En maal hulle tot jou getal?" -> `Vermenigvuldig hulle. Kry jy jou getal?` EN :384 -> `Multiply them. Do you get your number?`
- how-to-4-af.ts:260 "so meer dele is meer" -> `Die dele is ewe groot. Dus is meer dele ook meer: ${big}.`
- why-af.ts:488 "2 en 3 deel nie presies in 13 nie" -> `13 kan nie presies deur 2 of 3 gedeel word nie.`
- "6 nm. is 6 uur ná die middag: 18 − 12 = 6." starts with the answer -> `18 − 12 = 6. Dit is dus 6 uur ná die middag.` EN `18 − 12 = 6. So it is 6 hours after noon.`

## Answers and mix-ups
No unfairly rejected answers found, except P0. For the kinds above: 371 for 3 ℓ 71 mℓ (place value of the unit, or a slip); "2nd" for "3rd" (starts at the wrong end, or not yet taught); 1 not seen as a factor (rule not known, or the choice was missed). One wrong answer proves none of these.

## Not checked
Screens and drawn pictures (data only), the phone app, the full test suite, CAPS pages, stored template steps beyond those read. Ratio in "shared 2 to 3" form, two-thing outcomes, calendar, shapes and lines were checked by reading or by their written sums, not by a second solver.
