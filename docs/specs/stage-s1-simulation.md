# Stage S1: synthetic learner simulation (Grade 6 fractions pilot)

Approved by the founder on 9 December 2026, with four clarifications (pairwise coverage,
developmental differences, evidence classes, honest limitations). Internal development and testing
only: never shown to parents or children, never touches real learners, accounts or the database.
No AI, no APIs, no keys, no outside services: TypeScript, JSON data, seeded random numbers and
written rules, so every run gives the same result.

The results are in `docs/review/simulation/fractions-report.md` (`npm run sim:report`).

## The four parts, kept apart

| Part                        | Where                                                           | What it does                                                                                                                                                                          |
| --------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Learner generator        | `src/simulation/learner/`, `data/simulation/*.json`             | Made-up learners as combinations of settings; they read the question a child sees and answer with their own arithmetic and beliefs. Never imports Learners code (a test checks this). |
| 2. System under test        | `src/simulation/sut/fractions.ts`                               | The REAL Learners code, unchanged: Grade 6 question generators, marking, evidence rules and the Learning Brain, run in memory on a fixed calendar.                                    |
| 3. Independent evaluator    | `src/simulation/evaluate/`, `data/simulation/expectations.json` | Compares Learners' conclusions with what each learner truly is. Never imports Learners' diagnosis or learning code.                                                                   |
| 4. Reporting and regression | `src/simulation/report/`, `scripts/review/simulation-report.ts` | Writes the report and `data/simulation/baseline.json`; tests fail if either is out of date or the known failures change.                                                              |

## The learners

- Ten developmental dimensions (reading, vocabulary, abstract reasoning, working memory, written
  expression, verbal reasoning, conceptual understanding, procedural fluency, transfer,
  independence), each `low`, `mid` or `high`, independent of grade.
- Behaviour settings: one of six mistaken beliefs (or none), a skill never taught, memorising,
  guessing, writing other valid forms, careless slips, forgetting after 5 days, learning from help.
- Grade (5, 6 or 7 for this pilot; the data accepts 1-12, and Grades 8-12 are architecture only).
  Grade sets an ASSUMED context (`data/simulation/grade-contexts.json`): words read comfortably,
  subject words known, extra trouble with bare symbols. The learner's own levels move it away from
  its grade.
- Pairwise coverage: every pair of levels of every two factors appears in at least one learner
  (31 learners cover all 1,422 pairs; a test keeps it at 100%). Plus 15 deliberately difficult
  combinations (`data/simulation/hard-combinations.json`) and a typical learner of Grades 4-7.
- Every behaviour rule is in `RULES` (`src/simulation/learner/learner.ts`) and is an assumption
  awaiting teacher validation.
- Every answer carries its TRUE reasons (misread, unknown word, belief, slip, guess...). Learners
  never sees them; the evaluator uses them to find what Learners cannot tell apart.

## Expectations and evidence classes

Each expectation (E1-E12) names its authority: technically verified, founder-defined product
requirement, curriculum-supported, or awaiting teacher validation. Expectations are never changed
to make tests pass: a failure is a known failure, recorded in the baseline and reported.

E7 was made stricter (every day, not only the last) and E12 added after the first mutation run
showed two broken rules were not caught. Both are stricter, not looser.

## What S1 did not change

No Learners rule, threshold, diagnostic code, page, schema or record. No new dependency.

## Tests

- `src/simulation/learner/learner.test.ts`: the learner reads every Grade 6 pilot question kind
  and, with no belief, gets every one right; each belief produces Learners' predicted mix-up;
  pairwise coverage 100%; grade and individual differences; determinism.
- `src/simulation/simulation.test.ts`: boundaries between the parts; no database, settings,
  network or AI; the Stage 22 equivalent-values regression (other forms of the right amount are
  right, except 'simplest form' and 'no whole number'); every answer markable; baseline;
  report up to date; mutation tests (five broken Brains, each caught by the rule it breaks).

## Open questions raised

86 (guessing and 'likely' mix-ups), 87 (one belief, two codes; WRONG_OPERATION for misreading),
88 (how early a typical learner should be recognised). Simplest form stays open (CAPS p.227).
