# Wraggies Smart Teaching Board (STB)

Status: **founder-approved development brief (17 December 2026). STB1 built. STB2 onwards
planned, not built.** Release-candidate target: 31 December 2026.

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
| STB2+3 slice | Board model and self-check for `ratio-rate` (rate) and `fraction-of`; text positions; server step action; states A to G; EN/AF | Planned                                                   |
| STB4 slice   | Assistance recorded, gating, fresh question, tests across refresh and devices                                                  | Planned, needs decision 1                                 |
| STB5         | Chalk text, gold emphasis, stacked fractions, one step at a time, reduced motion, using Astra's existing chalk styles          | Any substantial new visual needs founder/ChatGPT approval |
| STB6         | Priority A families, then B to D, with an honest coverage report                                                               | Planned                                                   |
| STB7         | Web board using the same layer                                                                                                 | Planned, needs decision 2                                 |
| STB8         | The 22 tests in the brief, plus coverage per family, grade and language                                                        | Ongoing with each slice                                   |

**First demonstration:** "4 pens cost R116. How many rand do 7 pens cost?"

1. The mascot stands behind the ledge and the board shows Ready.
2. The child marks 4 and R116, and the board shows `116 ÷ 4 = 29` with "First find the price of one."
3. The child marks 7, and the board shows `29 × 7 = 203`.
4. The answer is recorded as assisted, and a fresh independent question follows.
5. The same in Afrikaans, on mobile and on the web.

**Fractions demonstration:** "What is 3/4 of 20?" gives `20 ÷ 4 = 5`, then `5 × 3 = 15`.

## 7. Coverage today

| Family                             | Board model   | Note                              |
| ---------------------------------- | ------------- | --------------------------------- |
| All maths families                 | 0 of about 70 | Not started                       |
| `ratio-rate` (rate), `fraction-of` | Planned first | Only two-step text exists today   |
| `add-fractions` (Grade 4)          | Next          | Already keeps numbers `{a, b, d}` |

Coverage will be reported per family, grade and language as each one is added.

## 8. Decisions for the founder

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
