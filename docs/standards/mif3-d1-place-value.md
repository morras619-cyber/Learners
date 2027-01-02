# MIF3.2R demonstration D1: what does the 4 in 46 mean?

**Status:** MIF3.2R child-centred redesign, draft for founder review (21 December 2026). The
first D1 (MIF3.2, commit 392638a) was not approved as the benchmark: too complicated for a
struggling Grade 2 child. Experimental, inactive, not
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

## 2. The three lessons (revision d1-child-2)

Every lesson follows `child-centred-teaching.md`: one idea, one short sentence (six words is a
flexible guideline, founder 21 December 2026) and one picture per screen; one arrow to go on, or two or three big picture answers;
"I show you, we do it together, you try". The founder's order for D1 is kept exactly.

**LESSON-PV-001-A: Tens and ones** (ST-PV-01, 16 screens)

| Part     | Screens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I show   | Wraggies counts 10 blocks (each shows its number). The 10 blocks slide into one ten. Four tens are counted 10, 20, 30, 40 and 40 appears. Six more blocks are counted on: 41 to 46. "That makes 46!" The 4 lights up with the four tens ("The 4 stands for 4 tens: 40."), then the 6 with the six ones, then "40 and 6 make 46."                                                                                                                                                                                                      |
| Together | 23 loose blocks: "Tap the blocks. Make a ten." A dashed outline shows the next ten. If the child pauses for 9 seconds, Wraggies offers help ("Tap the blocks, or tap the hand.") and a hand button appears; Wraggies makes a ten only if the child taps the hand ("Watch. I make one ten."), and that ten is recorded as shown by Wraggies, never as the child's work. "1 ten! Tap again.", "2 tens!", then "3 left. Not enough for a ten." Then "What does the 2 stand for?" (2 tens or 2 ones). Each ten shows 10, 20, 30 under it. |
| You try  | "Which one is 35?" (3 tens and 5 ones, or 8 ones) and "Which one is 40?" (4 ones or 4 tens).                                                                                                                                                                                                                                                                                                                                                                                                                                          |

**LESSON-PV-001-B: Big jumps and small jumps** (ST-PV-03, the genuinely different way, 14
screens): the same order on a number line to 50. One big jump is 10; four big jumps make 40; six
small jumps make 46; the 4 lights up with the big jumps, the 6 with the small jumps. The line is an
to scale (every unit the same length). Because the small jumps are too close to count on a
phone, a separate magnified line of the last ten is drawn underneath, joined to the main line by
dashed guides and marked with a magnifier; nothing on the main line is stretched (founder; open
question 216). "Count in tens with me." / "Tel saam met my in tiene." Together: the jumps to 28 are
shown first, then how many big jumps, then how many small jumps. You try: which line goes to 24; which one
is 30.

**LESSON-CNT-001-A: Count and say how many** (ST-CNT-01, the step back, 8 screens): Wraggies
counts 7 blocks and says the last number says how many. Together: the child touches each of 10
blocks (each shows its number; after a pause Wraggies offers the hand, as in A), the 10 become one ten, and three tens are counted. You try: how
many blocks (9; then 2 tens).

**When the child answers wrongly:** the first time, Wraggies shows a simpler picture with one
sentence (for example the blocks for 35 with "35 is 3 tens and 5 ones.") and the child tries the
same question again. The second time, Wraggies explains **why** the right answer works ("The 2 stands for 2 tens. 10, 20: that is 20."), with a picture that demonstrates it (the blocks or jumps counted
again). The child can tap "watch again" to replay it, or go on. Showing the answer is never taken
as understanding. Never a mark, never a cross. A small back arrow (top left, from the second
screen) lets the child return to a step. Questions during the lesson are never evidence.

**Later questions, on another day:** 7 for A, 5 for B, 6 for CNT, each with its own question key
(unchanged from MIF3.2, so the Brain and the journeys are unchanged). They mix **forms**: what a digit stands for
(picture answers), how many blocks (typed on a number pad), and a new context (typed). Most are
typed, so there is nothing to guess (open question 215). The child gets a neutral
"Thank you!", never right or wrong. Only these answers can be evidence, and only the Brain decides
what they mean. A typed 11 for 3 tens and 8 ones is recorded as the "added" mix-up; picture distractors are
the tens digit alone; reversed numbers (83 for 38) were dropped because they go past 50.

Every right answer is computed from the pictures by `child-script.cjs`, which also refuses a
question with no right answer or with two, an ask without a "why" picture, and later questions of
fewer than two forms or with no typed answer.

**Reteach v3 (`src/teaching/mif3/reteach.ts`, "mif3-reteach-default-3"):** a round succeeds only
when every independent answer is right **and** the right answers cover at least 2 different forms.
One right answer, or right answers of one form only, is "no evidence yet", never success. The
Brain keeps its assessment authority: this rule only decides when Wraggies may stop reteaching.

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

- Lesson script (authoring only): `docs/specs/master-teaching-library/mif3/d1-place-value.cjs`.
- Child-centred rules and answer computing: `docs/specs/master-teaching-library/mif3/child-script.cjs`.
- Draft records: `data/curriculum/teaching/mif3-records/d1-records.json` (version 3).
- Review preview: `review/teaching/D1Review.js` (reviewer screens) and `review/teaching/D1Child.js`
  (what the child sees). The MIF3.2 draft renderer copies were deleted. **The approved renderer
  and its byte-identical phone copy (`mobile/teaching`) are unchanged.** The cubes, rods and
  number line were drawn by Claude in the Wraggies palette; Astra restyles them before any
  adoption (open question 213).
- Read-aloud is mandatory before the Foundation Phase release. The design (recorded clips tied
  to each exact approved line and version) is `docs/standards/read-aloud-audio.md`; the preview
  still uses the browser's voice as a stand-in. Voice and cost: open question 214.
- The review data (`d1.json`, `journeys.json`) contains answers and routes. It is a review tool,
  built by `review/teaching/d1-build.cjs`, never part of a learner build
  (`scripts/review/mtl-boundary.test.ts`).
- Tests: `src/teaching/mif3/d1.test.ts`, `scripts/review/mif3-d1.test.ts`.

## 6. Limits and open points

- Not teacher-reviewed; all citations unverified; human teacher review and website
  teaching-scene parity remain outstanding.
- The Afrikaans was not checked against the KABV Grondslagfase Wiskunde document, which is not in
  `docs/sources`. D1 now says "staan vir" and "Tel saam met my in tiene" (open question 211).
- No 2026 Grade 2 ATP exists yet; the 2023/24 ATP is the reference.
- A teacher should confirm a Grade 2 child reads the magnified number line (open question 216).
- Five Astra commits besides the G2 package are not yet in the candidate (open question 220).
- The journey stories and the reasons on the reviewer screens are in English only.
- Open questions 205-207, 210-218, 220.
