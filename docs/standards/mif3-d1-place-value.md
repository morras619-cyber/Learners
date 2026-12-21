# MIF3.2 demonstration D1: what does the 4 in 46 stand for?

**Status:** draft for founder review (21 December 2026). Experimental, inactive, not
teacher-reviewed. Nothing here reaches a child, the live app or the database.

## 1. Curriculum placement (checked before building, as the founder required)

Checked by the curriculum-researcher agent, 21 December 2026, result **fits, with a note**.

- Grade 2 place value grows by term: Term 1 to 25, Term 2 to 50, Term 3 to 75, Term 4 to 99
  (CAPS Foundation Phase Mathematics PDF p.62; ATP 2023/24 Grade 2, G2-T2-06, p.4). 46 is a
  **Grade 2 Term 2** number, so every D1 place-value number stays at or below 50 (a test checks
  this, including the wrong answer choices).
- Grouping loose objects into tens is CAPS practice (PDF pp.220–222). CAPS records "48 = 4
  groups of tens and 8 loose ones / 48 = 40 and 8" (p.258) and asks "What number does the 4
  represent in 49?".
- Number lines and jumps of ten are CAPS techniques for calculation (pp.224, 231, 239). **Using
  them to teach place value is our own design** and needs a teacher's review.
- The step back (count, say how many, count out ten) rests on cardinality: CAPS Grade 1 Term 1
  (PDF p.99), ATP G2-T1-03-01. Treating it as the prerequisite for tens is a teaching judgement.
- Open: no 2026 Grade 2 ATP exists yet, so the 2023/24 ATP is the reference.

## 2. The three lessons (revision d1-review-2)

The child discovers the idea by working the board, not by being told. CAPS itself warns against
simply showing a ten and telling the child (printed p.163).

| Lesson                                      | Strategy                                                   | What the child does                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LESSON-PV-001-A: Build 46 with tens         | ST-PV-01 (grouping into tens)                              | "Let's build 46!" Guesses what the 4 means (not marked); taps loose blocks one by one into a ten-tray; then taps the pile to fill more tens **and decides alone when to stop** (too few left: "Only 6: not enough for a ten"); counts the rods on (10, 20, 30, 40) and the cubes (41 to 46); says which digit tells the tens; looks again at the first guess; compares 4 single blocks with 4 tens made of the same cubes; guided 23, "4 ones and 3 tens", and "why". |
| LESSON-PV-001-B: Jumps of ten               | ST-PV-03 (number line), the genuinely different second way | Guesses where 46 is; makes one jump of ten, then chooses big jumps to 40 and small jumps to 46 (going past shows "That is past 46. Tap Back."); counts the big jumps (4) and links them to the 4 in 46; compares landing on 4 with landing on 46; guided jumps to 28 and "4 ones and 2 tens".                                                                                                                                                                         |
| LESSON-CNT-001-A: Count, stop, say how many | ST-CNT-01 (step back)                                      | Touches each of 7 blocks once, says how many without recounting, counts out exactly 10 and says "I have 10" (a wrong count is shown, never marked), sees that the 10 make one ten, then counts three tens: 10, 20, 30.                                                                                                                                                                                                                                                |

Each lesson moves from demonstration to guided participation (a wrong guided answer leads to a
help screen, never a mark) and ends with **later on-your-own questions** for another sitting:
7 for A, 5 for B, 6 for CNT, each with its own question key, including yes/no questions whose
right answer is "no", reversed order ("7 ones and 2 tens") and a transfer to sticks or beads.
Only those later answers can be evidence, and only the Brain decides what they mean.

Board actions the child performs (draft renderer only): `bundle`, `makeTens`, `countOn`, `jump`,
`jumpTo`, `countOut`, `take`. The validator refuses an action the model cannot support (for
example `makeTens` with fewer than 10 loose blocks, or `jumpTo` past the end of the line).

## 3. When Wraggies changes approach (founder decision, 21 December 2026)

A **proposed Wraggies default, not a scientifically established rule**
(`src/teaching/mif3/reteach.ts`, `RETEACH_DEFAULT`, version `mif3-reteach-default-2`):

1. After **one** unsuccessful independent check, **investigate**: give a short probe of the
   earlier skill (counting) before deciding anything else.
2. If the probe shows the earlier skill is missing, step back to it, then return. Only one step
   back; if it has already happened, call in an adult.
3. Otherwise teach the same way once more with a new example.
4. **Two** separate unsuccessful rounds with the same way bring a genuinely different way.
5. Change earlier if the child clearly stays confused (at least 2 guided checks, fewer than half
   right the first time).
6. When every way and the step back have been tried, call in a parent or teacher.
7. A right later check ends teaching: the evidence goes to the Brain, which alone decides the
   level and schedules memory and transfer checks.

Only answers that `independence()` (the frozen rule) calls independent count. Answers after help,
hints or teaching count for nothing; a question the child has already seen counts as familiar,
not independent. At least **2** independent answers are needed; one answer or one slip is not
evidence. Three later checks with no usable evidence call in an adult. All these numbers are
proposals for the founder and an assessment specialist to confirm.

## 4. Four simulated journeys

`src/teaching/mif3/d1-journeys.ts`. The children are **scripted**: every answer is written in
advance, so the journeys test Wraggies' routing, never whether the teaching works. Each scripted
step is checked against the decision Wraggies itself makes, and every question key is a real D1
task used once per journey.

- **J1:** gets the first way right on a later day; the Brain decides.
- **J2:** the first way fails alone; Wraggies investigates (counting is fine), teaches once more
  with a new example, fails again, so changes to the number line, which then goes right.
- **J3:** fails; the probe shows counting is not secure; Wraggies steps back to counting, returns
  to tens, which then goes right.
- **J4:** clearly confused during the guided part (0 of 3); after the probe Wraggies changes to
  the number line straight away.

The preview's "Simulated journeys" screen shows each step and why.

## 5. Where things live, and what keeps them apart

- Lesson source (authoring only): `docs/specs/master-teaching-library/mif3/d1-place-value.cjs`.
- Draft records with the MIF3.2 fields: `data/curriculum/teaching/mif3-records/d1-records.json`.
- Review preview: `review/teaching/D1Review.js` with **draft copies** of the renderer
  (`D1TeachingScene.js`, `D1Models.js`, `d1Envelope.cjs`, `d1Transitions.cjs`) that add the
  ten-tray (`tensOnes`), the jump line (`jumpLine`) and the board actions above. **The approved
  renderer and its byte-identical phone copy (`mobile/teaching`) are unchanged.** Adopting the
  additions needs founder approval and Astra's visual design (the cubes and jumps were drawn by
  Claude in the Wraggies palette).
- The review data (`d1.json`, `journeys.json`) contains routes and expected answers. It is a
  review tool, never part of a learner build (`scripts/review/mtl-boundary.test.ts`).
- Tests: `src/teaching/mif3/d1.test.ts`, `scripts/review/mif3-d1.test.ts`.

## 6. Limits and open points

- Not teacher-reviewed; all citations unverified; human teacher review and website
  teaching-scene parity remain outstanding.
- The Afrikaans was checked by a language reviewer only: the KABV Grondslagfase Wiskunde document
  is not in `docs/sources`.
- No 2026 Grade 2 ATP exists yet; the 2023/24 ATP is the reference.
- Reversed-order answers (72 for 27) are not a mix-up in the r2 taxonomy, so they show "no known
  mix-up".
- After `jumpTo`, the picture shows the tens first, whatever order the child jumped in.
- The journey stories and the reasons on the reviewer screens are in English only.
- No audio narration; Grade 2 children may need words read aloud.
- Open questions 205-213.
