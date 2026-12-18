# Wraggies Smart Teaching Board (STB)

Status: **founder-approved development brief (17 December 2026). STB1 built. First functional
slice (STB2+3+4 for two families, mobile only) built 17 December 2026, awaiting founder and
ChatGPT review.** Release-candidate target: 31 December 2026.

This document is the reference for all Smart Teaching Board work. Read it with
[Stage 49: the Learning Brain](stage-49-learning-brain.md), the
[universal design standard](../standards/wraggies-universal-design-standard.md) and
`docs/standards/educational-standards.md`.

## 1. What it is

The Smart Teaching Board is the chalkboard inside the existing practice desk (`mobile/PracticeDesk.js`).
It helps a child do six things with a word problem:

1. read it
2. pick out the information
3. mark it
4. understand how the pieces relate
5. work it out
6. do the next one on their own

It is part of the Educational Brain. It has no intelligence or marking of its own.

It keeps Astra's graphics as they are: the Cape scenery, the wooden ledge, the chalkboard, all ten
mascots and their animations, the typography, the highlighting, the keypad and the screen
arrangements. **The practice screen is not redesigned.**

## 2. Rules that do not change

- **No guessing an operation from keywords or from the order of numbers.** The disabled automatic
  operation inference stays off (founder decision, 17 December 2026). `mobile/practiceDesk.cjs`
  keeps `const auto = maths ? chalkExpression` and the activity gate, and
  `scripts/review/mtl-boundary.test.ts` enforces this.
- **Every step comes from trusted data:**
  - generated questions: from the generator's own numbers;
  - authored questions: only from checked annotations.
- **No AI while the app runs, and no paid service.**
- **Exact arithmetic:**
  - money in whole cents;
  - fractions as whole-number pairs reduced by their greatest common divisor;
  - no floating point in any step a child sees.
- **The board's last step must equal the marking answer.** The check runs on the server when the
  question is made. If they differ, the board is not offered for that question and the
  disagreement is written to the server log for review. A wrong board is never shown.
- **No second evidence or marking system.** Assistance is recorded through the existing
  `independence()` rule (`src/learning/independence.ts`) and the attempt record.
- **Private answers never reach the device early.**
  - Before the child answers, the device gets only where the information sits in the question
    (the text positions of numbers, money amounts and fractions).
  - It gets a relationship or result only when the child asks for it. That request goes to the
    server, which records it.
  - The MTL isolation guard stays as it is.
- **Highlighting on its own is not help and not a misconception.** A child marking numbers is
  their own work. Only the board revealing an operation, a part-result or the answer counts as
  assistance.

## 3. Chalkboard states

| State                    | Shows                                                                               | Counts as assistance?                |
| ------------------------ | ----------------------------------------------------------------------------------- | ------------------------------------ |
| A Ready                  | "Tap to work it out" / "Tik om dit uit te werk"                                     | No                                   |
| B Information            | The child's marked quantities in chalk (e.g. `4 pens`, `R116`)                      | No (it echoes the child's own marks) |
| C Relationship           | First step from trusted data: `116 ÷ 4 = 29`                                        | **Yes**: it reveals an operation     |
| D Explanation            | The step in words: "First find the price of one."                                   | Yes (together with C)                |
| E Next step              | `29 × 7 = 203` once the next quantity is marked                                     | Yes                                  |
| F Understanding          | The question again, the child types the answer                                      | Answer is recorded as assisted       |
| G Not enough information | Neutral prompt: "Mark the numbers you need." / "Merk die getalle wat jy nodig het." | No                                   |

State G is used whenever the marks do not match the inputs of the next trusted step. **The board
never guesses which step the child might mean.**

## 4. Findings from the existing code (17 December 2026 survey)

- **Unit price already exists**, worded exactly as in the brief.
  - Template: `ratio-rate`, kind `rate`, in `src/practice/maths/algebra.ts`.
  - English: "4 pens cost R116. How many rand do 7 pens cost?"
  - Afrikaans: `src/i18n/maths-af.ts`.
  - Used for objectives in Grades 4 to 7.
- **Fraction of an amount already exists.** Template: `fraction-of` in
  `src/practice/maths/fractions.ts`, e.g. "3/4 of 20".
- **What the stored data holds:**
  - Both templates keep their steps only as display text (`facts.kind = "steps"`, e.g.
    `"R116 ÷ 4 = R29"`). The numbers themselves are not kept with their roles.
  - `PracticeSession.plan` keeps each question's facts on the server. `Attempt.shown` does not.
- **There are no authored maths questions** (`data/questions` has no maths folder). Maths is
  generated by code. Validated annotations for authored problems are therefore a later step
  (EMS Grade 7 only for now).
- **Web has no learner highlighter or chalkboard.** Only the mobile desk has one.
- **No difficulty code exists for unit price, or for mixing up multiplication and division with
  whole numbers.**
  - `WRONG_OPERATION` exists but is scoped to fractions.
  - No new code will be invented; this is an open question for the founder.

## 5. Design: one semantic layer on the server

1. **Board model.** A new optional `board` field is added next to the existing facts. The generator
   fills it when it makes the question, from its own numbers:
   - quantities: `{ id, role, value, unit, text }`, for example
     `{ id: "count", role: "known_count", value: 4, unit: "pens" }` and
     `{ id: "cost", role: "known_total", value: 11600 cents }`;
   - steps: `{ inputs: [ids], op, result }`.

   The existing `steps` text, worked step and tutor are left unchanged.

2. **Self-check at generation.**
   - The steps are recomputed with exact arithmetic.
   - If the last result does not equal the marking answer, `board` is dropped and the mismatch is
     logged for review.
   - A unit test runs every board template across all levels and seeds.
3. **Text positions.**
   - The server finds each quantity's text in the prompt and sends only its position: start, end
     and a quantity id.
   - `R116` is one quantity even though the desk splits it into `R` and `116`.
   - No value, role or step is sent.
4. **Asking for a step.**
   - The child marks quantities and taps the board. The device sends the marked quantity ids to a
     new server action:
     - web: practice actions;
     - mobile: `/api/mobile/v1/practice/[sessionId]/board`.
   - If the marks are the inputs of the next step, the server records the request and returns that
     step: expression, result and explanation, in the child's language.
   - Otherwise it returns state G.
5. **Recording assistance (decision needed, see section 8).** The request is stored in the session
   plan, the same way `plan.exampleBefore` stores a worked example. When the child then answers, the
   attempt is recorded as supported. This survives a refresh or a switch to another device because
   it lives on the server.
6. **Where the board is allowed.** Only where practice help is already allowed:
   - `allowsPracticeHelp`, with `noHints` false;
   - activities round, quick and puzzle;
   - session kind practice;
   - subject maths.

   The server checks the same rule again. The board is off in formal tests, independent checks,
   check-ups, memory and mastery checks, and re-checks.

7. **Fresh question afterwards.** After a board-assisted answer, the next item is a fresh question
   from the same template with new numbers. It uses the existing help ladder's "twin" path
   (`src/practice/help.ts`), so the child shows they can do it alone. A supported answer still
   leaves the difficulty level unchanged.
8. **Same on web and mobile.** Both use the same server layer. The device only draws.

## 6. Milestones

| Milestone    | Scope                                                                                                                          | Status                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| STB1         | All ten mascots stand behind the ledge in every format                                                                         | **Built** (commit 0c9e9bc)                                |
| STB2+3 slice | Board model and self-check for `ratio-rate` (rate) and `fraction-of`; text positions; server step action; states A to G; EN/AF | **Built**, mobile (section 9)                             |
| STB4 slice   | Assistance recorded, gating, fresh question, tests across refresh and devices                                                  | **Built** (decision 1 as approved)                        |
| STB5         | Chalk text, gold emphasis, stacked fractions, one step at a time, reduced motion, using Astra's existing chalk styles          | Any substantial new visual needs founder/ChatGPT approval |
| STB6         | Priority A families, then B to D, with an honest coverage report                                                               | Planned                                                   |
| STB7         | Web board using the same layer                                                                                                 | Planned, needs decision 2                                 |
| STB8         | The 22 tests in the brief, plus coverage per family, grade and language                                                        | Ongoing with each slice                                   |

**First demonstration:** "4 pens cost R116. How many rand do 7 pens cost?"

1. The mascot stands behind the ledge and the board shows Ready.
2. The child marks 4 and R116, and the board shows `116 ÷ 4 = 29` with "We divide R116 by 4 to
   find the cost of one pen."
3. The child marks 7, and the board shows `29 × 7 = 203`.
4. The answer is recorded as assisted, and a fresh independent question follows.
5. The same in Afrikaans, on mobile and on the web.

**Fractions demonstration:** "What is 3/4 of 20?" gives `20 ÷ 4 = 5`, then `5 × 3 = 15`.

## 7. Coverage today

Measured 17 December 2026 over all 108 maths templates (every parameter set in the local demo
database, 25 seeds, English and Afrikaans). "Facts" means the structured numbers a generator
already keeps for the tutor.

| Group                                                    | Families | Board today         | What a board needs                                                                     |
| -------------------------------------------------------- | -------- | ------------------- | -------------------------------------------------------------------------------------- |
| `ratio-rate` (rate questions), `fraction-of`             | 2        | **Yes** (EN and AF) | Done. Share-in-a-ratio questions from `ratio-rate` have no board yet                   |
| Single-operation families with structured facts          | 13       | No                  | A generator-side model from facts already kept (`add`, `subtract`, `add-fractions`, …) |
| Step-text-only families, several numbers in the prompt   | 48       | No                  | A generator-side model (as for the two above); these are the priority for STB6         |
| Step-text-only families, one number or picture questions | 41       | No                  | Usually no relationship to reveal; neutral highlighting only                           |
| No parameter set in the database                         | 4        | No                  | Not in use (`scientific-notation`, `solve-equation`, `unknown-angle`, `chance`)        |

The 48 priority families include `word-problem`, `share-equally`, `percent-of`, `simple-interest`,
`time-interval`, `convert-units`, `money`, `area-formula`, `volume`, the five `ems.*` money
families and the four number puzzles. None of the 90 step-text families can be read safely from
their display explanations (requirement 2), so each needs its relationships written in its
generator from its own numbers. There is no authored maths metadata to reuse.

## 8. Decisions (founder, 17 December 2026)

1. **Recording:** reuse the existing hint-shown flag; no new column or migration. Once the board
   identifies a relationship, reveals an operation, gives an intermediate calculation or shows a
   solution, the attempt is recorded as assisted **before** the guidance is delivered. Clearing the
   board, removing highlights, restarting or switching devices does not erase it. Interpretive and
   answer-revealing guidance is off in formal assessments, independent verification, diagnostic
   evidence collection and memory checks.
2. **Platform:** mobile first, on Astra's Practice Desk, without redesigning it; the website follows
   after founder and ChatGPT review, using the same server layer (one interpretation, not two
   engines).
3. **Difficulty codes:** no new mistake codes. Asking for help or highlighting a number is not
   evidence of a misconception. Existing identifiers only where genuinely applicable.

The proposals these decisions answered are kept below for history.

1. **How board help is recorded.**
   - **Recommended:** reuse the existing "hint shown" mark on the attempt, and note which board
     steps were revealed inside the stored record of what was shown. The independence rule already
     treats a hint as support, and no database migration is needed.
   - Alternative: a separate database column for board help, which needs a migration.
2. **Web board.** The web practice screen has no desk or chalkboard today. Building one means new
   web screens copied from Astra's mobile desk.
   - **Recommended:** mobile first in the slice, then the web board as STB7 with a visual
     comparison against the mobile desk before approval.
3. **Difficulty codes.** There is no code for unit-price or whole-number operation mix-ups. Until
   the founder approves one, board use records no misconception.

## 9. What the first slice does (17 December 2026)

- **One trusted layer** (`src/practice/board.ts`). A generator builds a board model from its own
  numbers: quantities (where they sit in the prompt, their exact values) and steps (which marks a
  step needs, the operation, the exact result, an explanation). Nothing is read from display text
  or keywords. `trustedBoard` recomputes every step with exact fractions and refuses the board
  (neutral highlighting only, plus a server warning) unless the last step equals the marked
  answer and every step follows from the previous one.
- **Server only.** The full model stays in the session plan. The phone receives only the quantity
  places and labels (`board` in the question view). Steps come one request at a time from
  `POST /api/mobile/v1/practice/{sessionId}/board` with the marked quantity ids.
- **Order-independent.** A step unlocks when all the quantities it needs are marked, whatever
  order they were tapped in. Two or more marks that unlock nothing give the neutral "Mark the
  numbers you need." A step that needs no new mark (the numerator step) waits for "Next step".
  Removing a mark takes the steps that needed it away; the record stays.
- **Recorded first.** The server writes the number of steps given (`plan.board`) before it
  returns them. The answer then sets `hintShown` (supported) and `shown.boardSteps`; the level
  does not rise, and the run of right answers starts again, so the fresh check alone cannot make
  the child climb. A fresh question of the same kind (same generator family, checked) with a
  different answer follows at the same level with the board off, so the child's own work is
  still checked.
- **Gating.** The board is available only in maths practice rounds, quick practice and puzzles,
  before the first answer, when help is allowed. It is off in check-ups, memory checks, practice
  tests, independent fresh questions and after a round ends.
- **Phone.** Astra's desk is unchanged in layout: marked quantities show their labels on the
  chalkboard, steps show in chalk, and the explanation shows under the question. The keypad and
  the child's own working are unchanged; when no board exists, marking works as before.
- **Neutral ids.** The device sees quantities as `q1`, `q2`, … in prompt order; the model's own
  names (which would hint at the method) stay on the server.
- **Open question for the founder (independent review, 17 December 2026).** Existing mastery and
  "improved" rules count every right answer, including answers after a tap hint. Board-assisted
  answers are counted the same way today. Because the board can show the whole calculation,
  should mastery, "improved" and weak-topic XP count only independent answers? This changes a
  protected educational rule, so it is not changed here.
- **Known limits.** Stacked fractions and the visual fraction models are not on the board yet
  (STB5, needs visual approval). The board is not offered during the help "try again" step. The
  fresh question makes the round one question longer. The topic heading on demo rounds is the
  demo topic's English name. Afrikaans wording needs a fluent reviewer.

## 10. Founder decisions, 18 December 2026

The first slice is approved for continued development, subject to a physical-device and final
educational review.

### Decision 1: independent mastery (built 18 December 2026)

Only the child's own answers are evidence for mastery, "needs practice", "improved", difficulty
levels and the weak-topic XP. Answers after a hint, "Show me how" or board help stay in the
history as learning activity.

What the inspection found:

- Check-ups (`src/diagnosis/evidence.ts`) already leave out "practise with hints" and lessons.
  Teaching journeys (`src/learning/engine`) already track helped answers per decision. Tries
  after help live in `help_tries` and were never counted. Difficulty levels already ignored
  helped answers.
- The gap: everyday practice's `mastery` record counted every first answer, helped or not. Every
  reader of progress uses that one record: the parent dashboard and its suggestions, missions,
  the study plan, "Ready for Friday", activities, the data download, and the weak-topic
  "improved" XP.

The fix, in one place: `independentAnswer` in `src/learning/independence.ts` (the one rule) is
now also a database filter, and the mastery calculation in `src/practice/session.ts` uses it.
"Improved" is also only recorded after an independent answer. Thresholds, minimum evidence and
memory schedules are unchanged. Participation rewards (round XP, stars, missions) are unchanged.

How the five kinds of learning are kept apart today:

| Kind                      | Where it is recorded                                                |
| ------------------------- | ------------------------------------------------------------------- |
| Participation and effort  | practice sessions (answered, right), XP, stars, missions            |
| Assisted learning         | attempts with hint, example or board help; `help_tries`             |
| Independent understanding | `mastery` (everyday practice), check-up evidence, journey decisions |
| Retention                 | week-later re-checks in practice; journey milestone checks          |
| Transfer                  | teaching journeys only (the Learning Brain)                         |

Not yet done: parents do not see assisted practice as its own line in everyday practice. A
"practised with help" count per topic can be read from attempts without a schema change; it is
proposed for the parent pages milestone.

**Historical values (proposal, needs a decision).** Existing `mastery` rows were worked out with
helped answers included. Attempts are never changed. Each row is worked out again, from the
child's own answers only, the next time the child answers on that objective, so labels correct
themselves; "improved" cannot be triggered by that recalculation alone. No real family data
exists yet (made-up data only), so recommended: rely on this, and add no recalculation script.
If wanted, a one-off script can list the rows that would change (dry run) before writing
anything, run only with approval.

### Decisions 2 to 7: order of work

1. **STB-2:** the 13 families that already carry structured numbers, through the existing
   trusted board layer (generator parameters, no per-question code), each with EN and AF steps,
   exact arithmetic, answer validation, assistance recording, the fresh independent question,
   a safe fallback and coverage tests. Question wording and marking unchanged.
2. **STB-3:** stacked fractions (numerator, bar, denominator) on the chalkboard, inside Astra's
   board; Master Teaching Library models where they apply, no second visual engine.
3. **STB-4:** board help after a wrong answer in ordinary practice, inside the existing help
   ladder, then a fresh independent question. Never in tests, memory checks, check-ups or
   independent follow-ups.
4. **STB-5:** website board on Astra's Practice Desk, same server layer.
5. **STB-6:** the 48 multi-step families, in the listed priority order, with coverage reported
   per family, variant, grade and language. Unsupported variants keep the plain question.
6. **Decision 7:** the board teaches the question in front of the child; the Master Teaching
   Library teaches recurring difficulties through the existing evidence system. No new mistake
   codes; asking for help is never a misconception.
