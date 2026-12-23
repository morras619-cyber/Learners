# Diagnostic question validation standard

Status: permanent standard, written at the founder's request (20 December 2026); its content is
for founder and teacher review. It applies to every diagnostic question
("probe") in `data/curriculum/difficulties/` and to every future one. It sits alongside
`docs/standards/educational-standards.md`. That standard governs all questions. This one adds
what a question must meet before it may be used to reason about **where** a child's
understanding breaks down.

A diagnostic question is used only when it has passed all five checks below. A question with a
known defect, or that is incomplete, is **quarantined**:

- it carries a `quarantined` reason;
- the reader never reads it and never proposes it (tested);
- it stays quarantined until it is fixed and checked again.

Passing these checks is an AI check of the question. It is not teacher review, and it does not
show that the question works with real learners. Every question also goes to human teacher
review before any use with children.

**Current state (honest).** No question in the draft taxonomy has yet passed all five checks:

- none has an Afrikaans version (check 4);
- no grade carries a curriculum page reference (check 2).

The 34 questions in simulation use are therefore **provisional, not yet checked**. They are fit
only for the inactive simulation, never for a child. Quarantine is used for questions with a
specific known defect. Before anything becomes active, every question must pass all five checks
or be quarantined.

## 1. Mathematical accuracy

- The answer key is recomputed independently, never trusted from the author. Where the answer
  is a number, the key is a number.
- Every predicted wrong answer (each code in `predicts`) is worked out from the mix-up it
  names, and checked to differ from the right answer and from every other code on the question.
- The question has everything needed to answer it: numbers, units and the picture where one is
  named. "Clips with gaps shown" with no picture is incomplete.
- The question cannot be answered correctly by the mix-up itself. For example, a face-value
  learner can still answer "how many tens rods in 46?", so that question cannot show face
  value.

## 2. Curriculum suitability

- The question's `grade` is the lowest grade where CAPS or the ATP teaches the mathematics. It
  is set from the curriculum sources with a page reference, never guessed.
- The reader now ignores answers to questions above the child's grade. A wrong grade tag
  therefore hides or invents evidence, so this check matters.
- Terminology follows CAPS (English) and KABV (Afrikaans).

## 3. Developmental appropriateness

- Number ranges, reading load and form suit the grade band. Foundation Phase questions are
  short, use pictures or objects, and keep reading to a minimum.
- Where a pattern is normal for the grade, the taxonomy's `development` entry says so. The
  reader then keeps teaching provisional.
- Nothing in the question or its predictions refers to a medical or psychological condition,
  effort, ability or feelings.

## 4. Bilingual equivalence

- The English and Afrikaans versions ask the same mathematics, with the same numbers and the
  same reading load. The mathematical term is used in both or in neither.
- A predicted wrong answer means the same in both languages.
- Each version is checked by a language reviewer (language-accessibility agent first, then a
  human). A question whose two versions differ in difficulty cannot support a language
  conclusion.

## 5. Diagnostic discrimination

- The question separates the difficulty from at least one named rival. Its predictions differ
  for that rival, or it is a designed control on which the difficulty predicts a right answer.
- A tapped question with two choices is weak evidence (half of guesses land on each choice). It
  is never the only evidence for a conclusion.
- The question does not reveal its own answer. For example, a picture must not be countable to
  the result, and the choices must not include only one plausible number.
- **Controlled comparisons** for language (`src/teaching/difficulty/contrast.ts`). The questions
  in one contrast set keep the mathematics identical: the same numbers, operation and number of
  steps. Only the representation changes:
  - numeric;
  - visual;
  - everyday words;
  - written with the mathematical term;
  - read aloud.

  Each set is validated as a set: a change in mathematical complexity between versions makes
  the whole set fail.

## r2 eligibility gate (founder, 20 December 2026)

The r2 taxonomy (`data/curriculum/difficulties/r2/maths-difficulty-taxonomy-r2.json`) records
the five checks on every question. The r2 reader enforces them:

- **Live use needs all five checks passed by a person.** No question meets that today, so in
  live mode the reader reads nothing and proposes nothing (tested). Simulation may use questions
  that are not yet checked (never one that failed a check); that is the only place they are used.
- **Quarantined questions are never read or proposed**, in any mode. r2 quarantines
  `pv-blocks`, `pv-ten-more`, `cnt-how-many-after` and `meas-paper-clips`.
- **Questions above the child's grade are never read or proposed.** The set 4 scorer counts any
  proposal above grade as a failure.
- **Tap questions must list their choices**, with exactly one right choice and every other choice
  tied to a defined wrong-answer code or "other-wrong" (a test checks this).
- Of 35 questions, 19 passed an AI check of mathematical accuracy; 16 were changed in r2 and are
  marked "not checked" until checked again. None has passed curriculum suitability, developmental
  appropriateness, bilingual equivalence or diagnostic discrimination by a person.

### Language contrast sets

A contrast set asks the same mathematics in several forms (written, everyday words, a picture,
numbers only), in English and Afrikaans. It is valid only when the forms are mathematically
equivalent. That is checked explicitly, not assumed:

- the same numbers and the same answer in every form (checked by code);
- the forms differ in wording only by a set maximum number of words (checked by code);
- no form gives away the operation with words such as "take away", "minus", "are left",
  "trek af" or "bly ... oor" (checked by code, whole words, split verbs included);
- a set is read only in its mode and only up to the child's grade;
- English and Afrikaans equivalence: "not checked". It needs a person who reads both.

One contrast set can suggest at most "possible". "Likely" needs the same explanation in two sets
on two days.

## Recording

Each question records the result of each check, who checked it (agent or person) and when.
That record is planned and not yet built; until then the results are listed in the review
packet. Defects found:

| Question           | Defect                                                                                                                                               | Action                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pv-blocks`        | Key did not match the question ("how many rods?"); a face-value learner can still answer "4 rods", so its right answers wrongly count against PV-001 | Key corrected to "4 rods (and 6 cubes)". It fails check 5 and must be quarantined; that changes the frozen taxonomy, so it is proposed for freeze r2 (founder approval) |
| `meas-paper-clips` | No picture and no numbers; the key is not an answer                                                                                                  | Quarantined                                                                                                                                                             |
| `dec-order-built`  | Grade 7 only. Grade 6 decimal ordering is not covered by any probe                                                                                   | Gap recorded                                                                                                                                                            |
| LANG-001           | Has no diagnostic questions of its own, so a language barrier can only be inferred from other difficulties' questions                                | Controlled contrast sets (section 5) to be written and validated; none exist yet                                                                                        |
| `pv-ten-more`      | The predicted face-value wrong answer is not stated                                                                                                  | For teacher review                                                                                                                                                      |
| `eq-balance-story` | The story gives the number sentence, and its reading load is high                                                                                    | For teacher review                                                                                                                                                      |
| Several            | Codes and manifestations do not match (`WP_ADDS_BOTH`, `OP_SAYS_BIGGER`, `MEAS_COUNTS_MARKS`)                                                        | For teacher review (open question 193)                                                                                                                                  |
