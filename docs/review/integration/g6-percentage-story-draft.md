# DRAFT: Grade 6 percentage story question (template proposal)

**DRAFT. Not teacher-reviewed. Not in the app.** Written by the question-generator agent on
10 December 2026 for the founder and a teacher. Labels: **[Curriculum, AI-checked]**,
**[Design assumption]**, **[Needs real-world validation]**. No file other than this one was changed.

## 1. Why this is needed

Founder decision, 10 December 2026: the Grade 6 fractions engine needs an unfamiliar-story
("application") question for the two percentage mix-ups. The story kinds used before (`percent-story`, a discount; `percent-missing-whole`, finding the whole) are beyond
Grade 6 (see `docs/review/simulation/phase3/p1-percentages.md`, section 2).

## 2. Curriculum lines (AI-checked against `docs/sources`, not teacher-reviewed)

- 2023-24 ATP Grade 6, Term 2, p.2, Common Fractions column, heading "Percentages":
  "Find percentages of whole numbers" and "Recognise equivalence between common fraction and
  percentage forms of the same number". Checked in `2023-24_ATP_Mathematics_Grade_6.pdf`, p.2.
- CAPS Intermediate Phase Mathematics (2011), printed p.267 (PDF page 272): "Find percentages of
  whole numbers"; denominators that are "factors of 10 e.g. 2, 5 or factors of 100 e.g. 2, 4, 5,
  20, 25, 50"; "Learners are not expected to be able to convert any common fraction into its
  percentage form". Example "What is 25% of R300?" (followed by the "R30" typo; do not copy).
- 2023-24 ATP Grade 7, Term 1, p.1: "Profit, loss and discount". Confirms discount is Grade 7.
- **Gap:** in the ATP, "Solve problems in contexts" sits under common fractions, not under
  percentages. A percentage word story is therefore a reasonable use of a Grade 6 skill, but not
  a separately listed requirement. Teacher question T1.
- No 2026 Grade 6 Mathematics ATP is in the project. Term placement (ATP Term 2, CAPS Term 3) is
  already flagged as D1 in p1-percentages.md; a Term 2 child may not yet have been taught this.

## 3. The template

| Field       | Draft value                                                                                                                                                                                                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Draft id    | `g6-pct-story-draft-01` (proposed generator key `percent-of-story`; not created)                                                                                                                                                                                                                                                                     |
| Objective   | G6-T2-05-06 "Find percentages of whole numbers" (skill FR6-PERCENT)                                                                                                                                                                                                                                                                                  |
| Format      | Typed whole number (`numeric`). Typed, not multiple choice, so a lucky tap is rarer                                                                                                                                                                                                                                                                  |
| Purpose     | **Application** (a percentage of a whole number in an unfamiliar context) and **supporting evidence only** for the two mix-ups (never confirms either; audit C7)                                                                                                                                                                                     |
| Percentages | 10, 20, 25, 50, 75                                                                                                                                                                                                                                                                                                                                   |
| Wholes      | 20 to 200, a multiple of 100 / gcd(p, 100) so the answer is whole. For 25%: a multiple of 20 (see 4.2). Never N = 100 for any p (p% of 100 = p, the copied number; audit C1). Leave out 10% (N ÷ 10 is the right answer, so dividing the two numbers gives it) and the pairs (20%, 25) and (25%, 20) (subtracting gives the right answer) (audit C2) |
| Answer      | Computed by code: N x p / 100. Never typed by hand                                                                                                                                                                                                                                                                                                   |
| Languages   | English below. **Afrikaans: to be written and reviewed by the language reviewer.**                                                                                                                                                                                                                                                                   |

**English wording (three short sentences, one question; slots in braces):**

- Oranges: "A bag has {N} oranges. {p}% of the oranges are green. How many oranges are green?"
- Choir: "A class has {N} learners. {p}% of them sing in the choir. How many sing in the choir?"
- Garden: "A school garden has {N} plants. {p}% of them are spinach. How many are spinach?"

About 15 to 18 words. No money, "off", "left" or "how many are not". Nothing about the child's
own life, family or body. No picture (40 drawn oranges would invite counting, not percentages).

**Difficulty estimate (estimate, not measured):** middle of Grade 6. Steps: 1 or 2 (25% = 1/4,
then 40 / 4; 75% needs / 4 then x 3). Prior knowledge: fraction of a whole number (Grade 5 and 6)
and percentage-fraction equivalence. Reading load: low to medium for English-second-language
readers ("% of them" is the hard phrase). Concepts combined: 2. 75% is harder than 10%, 25%, 50%.

## 4. What each mix-up predicts, and what the question can and cannot show

### 4.1 PERCENT_AS_PLAIN_NUMBER (25% of 80 -> 25)

Predicted answers: the percentage number itself (p), or the whole minus it (N - p).
**Cannot be told apart from a simple guess.** p is the same as copying a number; N - p is the
same as subtracting the two numbers. On its own this story can only **support** the mix-up,
never confirm it. It adds value only through the pattern judge across several questions
(p1-percentages.md, section 4), or paired with a fraction twin (open question O2).

### 4.2 PERCENT_FROM_DIGITS (3/4 -> 4% or 34%)

No fraction appears in the story, so the usual forms (4%, 34%) cannot occur. The only route is
the reverse reading already coded under this mix-up in the `percent-to-fraction` generator:
25% read as the fraction 2/5, then 2/5 of N. With N a multiple of 20 this gives a whole number
(2N/5) that no simple guess gives. **Can show only at 25%.** It cannot show at:

- 10%: 1/10 is the right fraction, so the misreading gives the right answer;
- 20% and 50%: "2/0" and "5/0" mean nothing; 1/20 or 1/50 of N is the same as dividing N by p;
- 75%: 7/5 is more than the whole; 1/75 of N is again the same as dividing.
  This route needs a misreading **and then** a correct fraction-of-a-whole calculation, so it is
  probably rare. **[Needs real-world validation]** whether children do this at all (teacher T3).

### 4.3 Other causes the answer could have (never diagnose from one answer)

A slip (40 / 4 = 11), a guess, misreading the question, language ("% of them"), not yet taught
(Term 2 vs Term 3), or finding the other part (N - answer: answers a different question).

## 5. Three worked instances (numbers computed by a short script, not by hand)

|                                 | Oranges, N = 40, p = 25                            | Choir, N = 30, p = 20          | Garden, N = 80, p = 75            |
| ------------------------------- | -------------------------------------------------- | ------------------------------ | --------------------------------- |
| Correct                         | 25% = 1/4; 40 / 4 = **10**                         | 20% = 1/5; 30 / 5 = **6**      | 75% = 3/4; 80 / 4 x 3 = **60**    |
| PLAIN_NUMBER                    | 25, 15                                             | 20, 10                         | 75, 5                             |
| FROM_DIGITS                     | 2/5 of 40 = **16** (distinct)                      | none (1/20 of 30 is not whole) | none (7/5 is more than the whole) |
| Guess: copy                     | 25 or 40                                           | 20 or 30                       | 75 or 80                          |
| Guess: add                      | 65                                                 | 50                             | 155                               |
| Guess: subtract                 | 15                                                 | 10                             | 5                                 |
| Guess: multiply                 | 1000                                               | 600                            | 6000                              |
| Other part (different question) | 30                                                 | 24                             | 20                                |
| What it can show                | FROM_DIGITS (weakly); PLAIN_NUMBER as support only | PLAIN_NUMBER as support only   | PLAIN_NUMBER as support only      |

**Honest summary:** this template does **not** check the two mix-ups independently in the strong
sense the founder asked for. It gives one distinct answer for FROM_DIGITS (25% only) and none for
PLAIN_NUMBER. A generator must also drop any instance where two predicted answers coincide with
each other or with the right answer. That needs new code: `cleanNumbers` only removes the clashing wrong-answer entries, it never drops the instance (audit C3). A sweep test must drop every instance where a simple guess (copy, |N - p|, N + p, N × p, N ÷ p, p ÷ N) equals the right answer (audit C2).

## 6. Findings (standards section 9)

Agent: question-generator. Task: draft this template (review document only). Inputs read: the
standards, the philosophy, p1-percentages.md, `generators.ts`, the two data files below, ATP G6
p.2, ATP G7 p.1, CAPS printed p.267.

- F1. Template is within Grade 6 - HUMAN REVIEW REQUIRED - contexts are not listed under
  percentages in the ATP - AI-checked against sources. Outcome: **teacher-review** (T1).
- F2. PLAIN_NUMBER cannot be confirmed by this story alone - INSUFFICIENT EVIDENCE by design -
  every predicted answer equals a guess - worked instances above. Outcome: **open-question** O2.
- F3. FROM_DIGITS shows only at 25% via the 2/5 reading - HUMAN REVIEW REQUIRED - unknown if
  children do this. Outcome: **teacher-review** (T3).
- F4. The simulated learner (`src/simulation/learner/beliefs.ts`) models digit reading under
  PERCENT_AS_PLAIN_NUMBER, while the app's generators code it as PERCENT_FROM_DIGITS. The split is
  already documented and mapped (`src/simulation/report/report.ts:222`,
  `src/simulation/dx3/system/questions.ts:305-316`); the open question is only whether the belief
  should be split (audit C6). Outcome: **open-question** O3.
- F5. The parent text for FR6-PERCENT (`data/diagnostics/grade6_fractions.json`, "tryTogether")
  says "is 50% off the same as half price? What is 25% off a R40 item?". That is discount, which
  the founder ruled Grade 7. Not changed here. Outcome: **teacher-review**, then a fix by a writer.

Not checked / limits: no generator written or run; wording not checked by a language reviewer;
difficulty is an estimate; the 2026 Grade 6 ATP is not in the project.

## 7. Questions for the teacher

- T1. Is a short percentage word story fair for Grade 6, given the ATP lists contexts only for
  common fractions? Is Term 2 too early (ATP) or about right?
- T2. Are oranges, a class choir and a school garden familiar and neutral for your learners?
  Would you swap any (for example a soccer or netball team, a bag of apples)?
- T3. Have you seen children read 25% as 2/5? Should 75% be left out as too hard here?
- T4. Is "{p}% of them" clear for English-second-language readers, or should the noun always be
  repeated ("{p}% of the learners")?

## 8. Open questions for the founder

- O2. To tell PLAIN_NUMBER apart from copying, pair the story with a fraction twin in the same
  context ("1/4 of the 40 oranges"). A copier would copy there too; a plain-number reader would
  not. That is two questions, not one. Draft it?
- O3. Align the simulated learner's digit reading with the app's PERCENT_FROM_DIGITS code?

## 9. Before it could be used

1. Teacher review of this draft (T1 to T4), recorded with role and date.
2. Afrikaans written and reviewed by the language reviewer.
3. A generator with code-computed answers and predicted wrong answers, with sweep tests
   (for example 200 sets) and the existing collision cleaning.
4. A quality check rating in `data/engine/grade6-fractions-check-kinds.json` (the removed
   `percent-story` rated 0) and a content-auditor review. The writer does not review its own work.
5. Founder approval. Only a human sets any status; this draft stays a draft.

## 8. Independent audit (content-auditor, 10 December 2026)

The content-auditor agent checked this draft without changing files. Curriculum quotes (ATP
Grade 6 p.2, CAPS printed p.267, ATP Grade 7 p.1), the whole-number rule and all worked instances:
**PASS** (recomputed). Corrections C1, C2, C3, C6 and C7 are applied above. Still open:

- C2 (the guess table in section 5 should gain a "divide" row) and C4 (a child who reads 75% as
  7/5 would answer 112 for N = 80, a distinct whole number; "cannot show at 75%" is true only of
  the coded route): **teacher-review**, add to T3.
- C5: the out-of-grade discount wording in `data/diagnostics/grade6_fractions.json` is at line 88
  (FR6-PERCENT "tryTogether") **and** lines 223-224 (PERCENT_AS_PLAIN_NUMBER "parentText" and
  "doTogether"). Not changed: a writer fixes it after teacher review.
- Wording, contexts and reading load: **HUMAN REVIEW REQUIRED** (AI-checked only).
