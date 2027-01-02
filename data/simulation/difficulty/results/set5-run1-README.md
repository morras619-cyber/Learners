# Held-out set 5: first and only run of the frozen r2 reader (permanent record)

Simulated and AI-written. Nothing here is teacher-reviewed or real learner data. The reader is
inactive: nothing in the app calls it.

## How the set was made and run

- Written by a fresh general-purpose agent that read only four files: `heldout-5-brief.md`, the
  r2 scoring policy, the r2 taxonomy JSON and the r2 contrast sets. It saw no code, no earlier
  set and no result. It worked every expected reading out by hand.
- Format check (`scripts/review/difficulty-set5-validate.ts`): "format OK: 30 cases", first try.
  No case was changed after it was written.
- Sealed: `heldout-cases-5.json`, sha256
  `1d4cfa3e58ebfa40b4ad70b9d14ad55d0fe88b58e54df9cac851c4a7d14bb7ba`.
- Freeze r2 (`freeze-r2.sha256`, 12 files) checked just before the run: 12 of 12 unchanged.
- Run once, 20 December 2026 23:59 UTC:
  `scripts/review/difficulty-heldout-score-r2.ts data/simulation/difficulty/heldout-cases-5.json`.
  Output saved unchanged as `set5-run1.txt`.

## Results (30 cases, 47 readings)

| Measure                                                 | Set 5                                     |
| ------------------------------------------------------- | ----------------------------------------- |
| Exact stage agreement                                   | 47/47                                     |
| Precision (likely or persistent)                        | 18/18                                     |
| Recall                                                  | 18/18                                     |
| False-positive rate, FP / (FP + TN)                     | 0/29                                      |
| False discovery proportion, FP / (TP + FP)              | 0/18                                      |
| Appropriate uncertainty                                 | 23/23                                     |
| Coverage: expected definite conclusions reached         | 24/24; 24 of 47 readings definite (51%)   |
| Resolution                                              | 1/1; premature "resolved" 0               |
| Questions proposed above the child's grade              | 0                                         |
| Efficiency: answers per case                            | 3.9                                       |
| "Possible" readings with an informative next question   | 2/7                                       |
| Profile cases: target reached (adaptive / fixed order)  | 0/5 with 4.0 questions / 0/5 with 7.4     |
| Prerequisite origin agreement                           | 19/19; coexistence read as a gap 0        |
| Causal claims                                           | 0                                         |
| Language contrasts (explanation and stage)              | 6/6                                       |

## What this does and does not show

- **It shows** that the frozen code does what the written policy says, on 30 cases written by an
  agent who knew only the written policy. Set 4 found a gap of 7 readings between code and
  policy (27/34); set 5 found none.
- **It does not show** that the policy is educationally right. On set 4 the r2 reader agreed with
  the case author's teacher judgement on 17 of 34 readings (development result,
  `development/r2/`). Set 5 asked for literal policy readings only, so it cannot measure that
  gap. Only teacher review and real learners can.
- **The efficiency measure did not work.** No profile target was reached by either method. The
  author chose "persistent" and "resolved" targets, which need answers on 3 days (or 3 right
  answers on 2 days). The simulation answers each question at most once, from the profile's single
  answer per question, so these targets could not be reached in either order. This is a flaw in
  the brief and scorer design (the brief asked for reachable targets but did not say the
  simulation never repeats a question), not a reading by the reader. Adaptive questioning did use
  fewer questions (4.0 against 7.4), but because neither reached the target, that says nothing
  about efficiency.
- Only 2 of 7 "possible" readings proposed an informative next question.
- The author listed 12 places where the policy was ambiguous and 6 problems in the taxonomy (in
  the case file, `policyAmbiguities` and `taxonomyProblems`). Every ambiguity was avoided by case
  design, so set 5 does not test them. They are listed in the architectural assessment.

These results are permanent. They are never replaced or rerun as a held-out result; any later
run of set 5 is a development result.
