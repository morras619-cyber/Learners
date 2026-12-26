# Teacher review T3: the Grade 6 fractions explanations (targeted brief)

For a qualified South African Grade 6 Mathematics teacher (to be appointed). Founder approval,
10 December 2026: "Budget for targeted teacher review: Approve ... The teacher should review the
actual explanations." **Scope only: this brief sets no fee or hours** (the costed plan is
`docs/review/teacher-review-plan.md`; any amount needs the founder's approval).

Nothing here has reached a child. All content is draft.

## What to review

The 8 fraction ideas, each with explanation **A** and a different explanation **B**: 16
explanations of 3 to 5 screens each, with their pictures.

- The actual screens, text and pictures: generate the review sheet with `npm run review:ideas`
  (from `data/diagnostics/grade6_fractions_ideas.json`); pictures are in
  `docs/review/stage-49b-pictures/`.
- Background on the ideas and the mix-ups they address: sections A, B and D of
  `docs/review/stage-49b-teacher-review.md`. Section E onwards is **not** part of this review.

| Idea | What it teaches                                  | Mix-ups it should help with                                               |
| ---- | ------------------------------------------------ | ------------------------------------------------------------------------- |
| I1   | What the top and bottom numbers mean             | adds tops and bottoms, whole-number thinking, fraction upside down        |
| I2   | Same amount, different pieces (equivalence)      | adds the same number to top and bottom, changes only one part             |
| I3   | Only same-size pieces can be added or subtracted | no common bottom number (also: adds tops and bottoms)                     |
| I4   | A mixed number is wholes and parts               | drops the whole, subtracts backwards, mixed-number conversion             |
| I5   | A fraction of an amount                          | divides only, multiplies by the bottom, swaps the numbers                 |
| I6   | Per cent means out of 100                        | per cent from the digits, per cent as a plain number                      |
| I7   | A part of the whole, not part to part            | part to part                                                              |
| I8   | What the story asks (word problems)              | stops after the first step, answers a different question, wrong operation |

## The five questions, for each of the 16 explanations

Please answer each with **yes / partly / no**, and a short reason when not "yes".

1. **Mathematically correct?** Every statement, number and picture.
2. **CAPS-aligned?** Within Grade 6 (CAPS Intermediate Phase Mathematics 2011 and the 2023-24
   ATP), in the terms and methods South African Grade 6 classrooms use. Please flag anything
   that is Grade 7 work or uses unfamiliar terms.
3. **Does it address the actual mix-up?** Would a child holding the listed mix-up see why their
   way does not work, or would they follow the lesson and keep their mix-up?
4. **Grade 6 appropriate?** Examples, numbers, contexts (rands, sweets, pizza and so on) and
   reading level: could a Grade 6 learner follow it without an adult?
5. **Is B genuinely a different way of teaching?** A different method or way of reasoning, not
   only a different picture of the same steps. (Our own note: I7's B may be only a different
   picture.)

A grid to fill in:

| Explanation | 1 Correct | 2 CAPS | 3 Mix-up | 4 Grade 6 | 5 B different | Notes |
| ----------- | --------- | ------ | -------- | --------- | ------------- | ----- |
| I1 A        |           |        |          |           | -             |       |
| I1 B        |           |        |          |           |               |       |
| I2 A        |           |        |          |           | -             |       |
| I2 B        |           |        |          |           |               |       |
| I3 A        |           |        |          |           | -             |       |
| I3 B        |           |        |          |           |               |       |
| I4 A        |           |        |          |           | -             |       |
| I4 B        |           |        |          |           |               |       |
| I5 A        |           |        |          |           | -             |       |
| I5 B        |           |        |          |           |               |       |
| I6 A        |           |        |          |           | -             |       |
| I6 B        |           |        |          |           |               |       |
| I7 A        |           |        |          |           | -             |       |
| I7 B        |           |        |          |           |               |       |
| I8 A        |           |        |          |           | -             |       |
| I8 B        |           |        |          |           |               |       |

## Four short questions from the teaching-engine simulation

The simulated teaching engine (`docs/review/simulation/phase3/t2-teaching.md`) uses these
steps. We would value a teacher's view; one or two sentences each is enough.

1. After explanations A and B, the engine gives guided practice in this order: a worked example,
   then a hint on request, then a hint only after a wrong answer, then no help. Is that a sensible
   order for Grade 6 fractions?
2. To spot a child who copies the worked example without understanding, it asks one question
   like the example and one new question with the example hidden. Is that a fair test?
3. It checks understanding "alone" on new numbers and in an unfamiliar story, then again a week
   later. Is a week a reasonable gap for Grade 6?
4. In your experience, which of these is most common among Grade 6 learners who hold a
   fractions mix-up: understands after one explanation; needs a different explanation; needs
   guided practice; can copy an example but not do a new one; improves slowly; understands then
   forgets; does not improve without a teacher? This helps us weigh the simulation's results.

## What we will do with your answers

Every "no" or "partly" becomes a content fix (re-reviewed by you), a test, or a recorded open
question. Nothing changes status from draft without the founder's decision.
