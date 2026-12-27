Agent: Subject Specialist (Mathematics). AI-checked only; I am not a qualified teacher, and this is not teacher approval.

**Task:** round 2 review of the "Show me how" drafts and the ordering second-mistake steps, commit 881a952.

**Inputs read**
- The standards, the philosophy, all of `src/practice/how-to`, both word files and `docs/review/practice-help-audit.md`.
- CAPS and KABV text, the 2026 Grade 5 ATP and the 2023-24 Grade 6 ATP.
- 9 of the 13 screenshot sets, as composed sheets. I did not open d1-order-en, d1-order-gr3-en, d2-between-gr1-en or d3-across-zero-gr3-af.

**Method**
- About 5 000 lessons per language, all five kinds, every grade and level that uses them.
- I read about 110 whole in English and about 15 in Afrikaans, plus `how-to-af.ts` in full.
- An independent script recomputed 8 434 written sums (English run). None was false.
- `how-to` and `scene-words` tests: 58 passed.
- `git status` was clean before and after; HEAD is still 881a952.

## Verdict: ACCEPT WITH CHANGES
The numbers are right. Fix H1 to H6 before the founder sees it again.

| Kind | Verdict | Main reason |
|---|---|---|
| order-numbers and own-number steps | PASS with changes | M1, M2 |
| number-neighbours | PASS with changes | M3, M4 |
| add-subtract-within | FAIL until fixed | H1 to H4 |
| add-subtract-fractions | FAIL until fixed | H5, M5 |
| word-problem | FAIL until fixed | H6, M6 to M9 |
| All Afrikaans | HUMAN REVIEW REQUIRED | Needs a first-language reader |

## HIGH

**H1. Up to 20, the example misses the child's difficulty** (`add-subtract.ts:56-63`, `:97-107`). Outcome: fix + test.
- `pickSmall` ignores making or crossing ten. Own 6 + 8 gets 6 + 2; 7 + 8 gets 13 + 1; 11 − 9 gets 9 − 4. This hit 70 of about 1 200 sums.
- It always puts the bigger number first. "Start on the bigger number" is then said, but never shown as a swap (136 own sums had the bigger number second, such as 1 + 4). The last step never mentions it.
- CAPS Foundation Phase shows going through ten: "Change a number to ten and then subtract or add ones", 17 − 7 → 10 − 2 (text pages 172-173, 199-200, 234-235).
- Fix: if the child's sum crosses ten, pick one that does, and use `splitJumps` in Grades 2 and 3. If the child's second number is bigger, show for example 3 + 9.
- Add, first step for a swap: EN "9 is bigger than 3. Start on 9. The answer stays the same." AF "9 is groter as 3. Begin by 9. Die antwoord bly dieselfde."
- Add, last step: EN "Now you try. Which number is bigger? Start there. Then count the jumps." AF "Probeer nou self. Watter getal is groter? Begin daar. Tel dan die spronge."

**H2. Numbers close together: taking away is the wrong first way** (`add-subtract.ts:328-339`). Outcome: fix + test.
- 403 − 398 gets a nine-step lesson on opening a hundred. 41 − 37 and 10 − 9 count all the way back.
- CAPS explains 17 − 13 = 4 by counting up from 13 to 17 (text page 478; same idea on 367).
- Fix: if the difference is under 10 and the second number is at least 7, count up first.
- EN "These numbers are close together. Start on 398. How far is it to 403?" Last step: "Now you try. Start on the smaller number. Jump up to the bigger one."
- AF "Hierdie getalle is naby mekaar. Begin by 398. Hoe ver is dit tot by 403?" / "Probeer nou self. Begin by die kleiner getal. Spring tot by die groter een."

**H3. Grade 3, three digits: jumps should come first, not only for 101 − 3** (`add-subtract.ts:334`). Outcome: fix; teacher-review for the choice.
- For Grade 3 subtraction CAPS shows 389 − 100 → 289 − 30 → 259 − 7 (text page 395). It breaks up both numbers only where nothing has to be opened. I found no Grade 3 example that opens a hundred; that appears in the Grade 4 notes ("743 into 600 + 130 + 13").
- Fix: `const jumpsFirst = Math.max(x, y, answer) < 100 || y < 10 || s.grade <= 3;` This also covers 101 − 3 and 98 + 7.
- The first jump also needs its reason before it is made. For 101 − 3 the order is now "Next, 1 gets you to 100", then "3 is 1 and 2".
  - EN "3 is 1 and 2. Jump 1 first: 101 − 1 = 100." then "Now jump the other 2: 100 − 2 = 98."
  - AF "3 is 1 en 2. Spring eers 1: 101 − 1 = 100." / "Spring nou die ander 2: 100 − 2 = 98."

**H4. "Look where you landed" with sticks, where nobody jumped** (`add-subtract.ts:261`, used when the answer has one part). Outcome: fix + test.
- Example: d3-subtract-gr3-en, second way, step 7 (52 − 43 = 9). It happened in 50 of 1 211 lessons.
- EN "Count what is left: 9. So 52 − 43 = 9." AF "Tel wat oorbly: 9. Dus is 52 − 43 = 9."

**H5. Fraction number lines do not show what the words say** (`fractions.ts:106-111, 131-136`; `fractions-wholes.ts:48-65`). Outcome: fix + test.
- "Make 5 equal jumps in every whole" is shown on a line with no marks between 0, 1 and 2 (d4-wholes, second way). The child cannot see why 4/5 sits where it does or count 3 fifths.
- With equal bottom numbers, the start also disappears: "Go 1 tenth back" shows only 3/10.
- Fix: draw a small tick for every piece. In `fractions.ts:135` use `ruler(mark(a.n, "units"), mark(answer.n, "answer"))`.

**H6. The "?" hides a number the child already knows** (`story.ts:114-115` and `:187-188`; `kit.ts` `hideLast`). Outcome: fix + test.
- "How far is it to 15?" points at a line from 7 to **?**. "Jump until you reach 15" does the same. The unknown is the jump, not 15.
- Fix: `hideLast: false` for these two (subtract and share). Keep the "?" for adding.

## MEDIUM

**M1. Ordering: the step from two numbers to three or four is missing** (`order.ts:92`). Fix.
- About half of the children's lists above 20 have numbers of equal length (176 of 340), and some have four numbers. The example only ever compares two such numbers.
- Upwards: EN "Now your numbers. Find the smallest first. Then find the smallest of the ones that are left." AF "Nou jou getalle. Soek eers die kleinste. Soek dan die kleinste van dié wat oorbly." Use biggest/grootste for downwards.

**M2. Ordering, second way: why start at 4 500?** (`order.ts:119`). Fix.
- EN "Both longer numbers are between 4 500 and 4 600. Draw that piece of the number line." AF "Albei die langer getalle lê tussen 4 500 en 4 600. Teken daardie stuk van die getallelyn."

**M3. Grade 3 sticks past 100** (`neighbours.ts:29-55, 65`). Fix + test.
- "Make 360 with sticks: 36 tens" is a pile of 36 bundles, and it is the **first** way for "10 less". It came up 119 times.
- Fix: keep the stick example at 99 or less, or use the number line. For own numbers above 99, last step: EN "Now you try. Think of your number as hundreds, tens and ones. Which part changes?" AF "Probeer nou self. Dink aan jou getal as honderde, tiene en ene. Watter deel verander?"
- "Which part changes?" is not enough where 10 more or less crosses a hundred (96 + 10, 903 − 10). Give those a crossing example.

**M4. Neighbours: the example should cross ten when the child's does** (`neighbours.ts:66-77`). Fix + test.
- "2 more than 9" got "2 more than 7". This happened in about 120 of 1 581.

**M5. Fractions**
- *Mixed numbers.* Own "4 2/5 − 1 1/5" gets "2/3 − 1/3" (55 of 171). The only bridge is "Keep the wholes and the pieces apart". Fix: show one mixed example. Until then: EN "Yours has whole numbers too. Do the pieces first. Then do the wholes." AF "Joune het ook heelgetalle. Doen eers die stukke. Doen dan die heelgetalle."
- *A rule with no reason* (`times`). EN "2 × 5 = 10. Each piece is cut into 5, so there are 5 times as many. Do × 5 on top too." AF "2 × 5 = 10. Elke stuk word in 5 gesny, so daar is 5 keer soveel. Doen ook bo × 5."

**M6. The round-number advice is sometimes impossible** (`story.ts:92, 120`). Fix.
- "Jump to a round number first" is said for 5 − 4 or 3 + 1 (242 of 601 stories). Grade 1 does not know the words "round number".
- If there is a ten in between: EN "Now your story. Draw a line. Jump to the next ten first." AF "Nou jou storie. Teken 'n lyn. Spring eers tot by die volgende tien."
- If not: EN "Now your story. Draw a line. Where do you start? How far must you go?" AF "Nou jou storie. Teken 'n lyn. Waar begin jy? Hoe ver moet jy gaan?"

**M7. Story, second way: leaps and loose endings** (`story.ts:67-69, 88-91, 116-119, 148-151, 186-191`). Fix.
- 9 + 6: "Jump 1", then "Jump 5", but never where the 5 comes from. EN "6 is 1 and 5. Jump the other 5. You land on 15." AF "6 is 1 en 5. Spring die ander 5. Jy land op 15."
- "Put the jumps together: 2." when there was one jump. EN "The jump is 2. So 2 are left." AF "Die sprong is 2. Daar bly dus 2 oor."
- After 3 + 5 = 8, add EN "So 8 are left." AF "Daar bly dus 8 oor."
- Multiplication never says the total. Add EN "You landed on 8. So there are 8 altogether." AF "Jy het op 8 geland. Daar is dus altesaam 8."
- The left-over advice is missing from the second way, although 11 ÷ 3 never lands on 11. Add EN "Will the next jump go past your number? Stop. What is left is left over." AF "Gaan die volgende sprong verby jou getal? Stop. Wat oorbly, is die res."

**M8. Sharing and grouping: true, but easy to misread** (`story.ts:128-132, 159-163, 142, 169, 177-180`). Fix + test.
- The sharing method is true to the story, but each blue box is a round and looks like one child's share. Add EN "Each box is one round." AF "Elke blokkie is een rondte."
- Equal numbers blur the meaning: 9 shared by 3 ("3 rounds means 3 each"), or 3 bags of 3. This was 125 of 444 shares and 79 of 298 times stories. Pick unequal numbers.
- Money: "4 groups, and R2 in each group" is not the story. EN "We know two things: 4 pens, and each pen costs R2." / "Draw a row for each pen. Put 2 in every row, one for each rand." / "Give each friend R1. That round uses R4." AF "Ons weet twee dinge: 4 penne, en elke pen kos R2." / "Teken 'n ry vir elke pen. Sit 2 in elke ry, een vir elke rand." / "Gee vir elke maat R1. Daardie rondte gebruik R4."

**M9. The first story picture reads as one number** (`story.ts:81, 106, 142, 177`). Fix.
- The spaces collapse, so the child sees "15 5" and "12 4", like a South African thousands gap. Put the two numbers on two lines, or label them.

**M10. Adding with sticks: the tens vanish** (`add-subtract.ts:272-299`). Fix.
- 43 + 14: 43 is made, 14 never is, then only 7 loose sticks are shown. The full 57 never appears.
- EN "Make 43 and 14 with sticks. Keep tens with tens, and ones with ones." AF "Maak 43 en 14 met stokkies. Sit tiene by tiene en ene by ene." Show both numbers, and end on `sticks(answer)`.

**M11. "Break up the second number" when it cannot be broken** (`add-subtract.ts:164`). Fix + test.
- Own 28 − 10, 46 − 40 and 16 + 30 (27 cases). EN "Now you try. The second number is only tens. Jump back in tens." AF "Probeer nou self. Die tweede getal is net tiene. Spring in tiene terug." For adding: "Jump on in tens." / "Spring in tiene vorentoe."

**M12. Which place is "next"?** (`yoursBig`, `addBig`). Fix.
- The child has just been told to start at the right. EN "Not enough in one place? Open one from the place on its left. Is that a 0? Go one more place left." AF "Nie genoeg op een plek nie? Maak een los van die plek links daarvan. Is dit 'n 0? Gaan nog 'n plek na links."
- For adding: EN "Swap them for one in the place on the left." AF "Ruil dit vir een op die plek links daarvan."

**M13. Column method, Grades 5 and 6.** Open question.
- CAPS lists adding and subtracting in columns from Grade 5 (CAPS IP text page 19). So do the 2026 Grade 5 ATP p.1 and the 2023-24 Grade 6 ATP p.1. The drafts never show it, and the three-digit example leaves a big step to 931 676 − 808 693. Put it to the founder before rollout.

## LOW

**L1. Afrikaans.** Fix the wording, then teacher-review.
- "reg voor" (`how-to-af.ts` `isBefore`, `yoursBefore`) means "right in front of". Use "Wat het jy net voor 15 gesê?" and "Wat het jy net daarvoor gesê?"
- "Na 9 sê jy 10" can read as "to 9". Use "Ná 9 sê jy 10", and "net ná" in `after` and `isAfter`.
- "Tel in 2'e": KABV writes "2's, 3'e, 5'e, 10'e". Use "2's".
- "Dus is 4 rondtes 4 elk": use "4 rondtes beteken dus 4 vir elke kind."
- "Daar is niks." (`notEnough`): use "Daar is geen ene nie."
- "Moet jy die geheel kry, of 'n deel?": use "Moet jy die geheel vind, of 'n deel?"

**L2. Jump pictures are not to scale:** −40, −2 and −1 are drawn equally long. Teacher-review: acceptable as an empty number line, or should the big jump be longer?

**L3. Labels touch:** "9 580" and "9 600" (d1-order-af, second way, step 3). Hide the round-number label when it is close to the end.

## What works
- Ordering names the right deciding place every time I looked, and the own-number steps give a true reason for each pair.
- Taking away with opening is correct, including across a zero.
- Same-size pieces and cutting pieces explain why, not only what.
- No last step I read gave the child's own answer.
- The second way is a genuinely different method in all five kinds.

## Accepted answers and misconceptions
- These lessons mark nothing, so no child answer can be rejected here. Any correct method stays valid.
- One wrong answer is not proof of the mistakes these lessons target (counting the start, small digit from big digit, adding the bottom numbers). A slip, a guess, misreading, language or untaught work can look the same.

## Not checked / limits
- No teacher, first-language Afrikaans reader or child has judged this.
- Page numbers marked "text page" are pages in the extracted text, not printed page numbers. Confirm them before quoting.
- I did not run the full `npm run ci`, the database tests or a real device.
- Counts come from random questions, not from real use.