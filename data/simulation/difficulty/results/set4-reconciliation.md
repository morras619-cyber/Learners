# Set 4: reconciling the reported and final teacher-judgement scores (MIF2 r2)

Written on 20 December 2026, after the founder asked for it. This note sits beside the permanent
record. The record itself (`set4-run1-README.md`, `set4-run1-policy.txt` and
`set4-run1-teacher.txt`) is unchanged and stays authoritative.

## What was wrong

An interim progress message said the frozen r1 reader "matches the teacher stages on 27 of 34".
That was wrong. Three different figures were mixed up:

| Figure | What it actually is                                                                              | Source                                  |
| ------ | ------------------------------------------------------------------------------------------------ | --------------------------------------- |
| 27/34  | the r1 reader against the **literal policy** stage                                               | `set4-run1-policy.txt`                  |
| 20/34  | the r1 reader against the author's **teacher-judgement** stage                                   | `set4-run1-teacher.txt`                 |
| 19/34  | the literal policy stage against the teacher-judgement stage, both written by the author, with no reader involved | `heldout-cases-4.json`, counted directly |

The final teacher-judgement score is **20/34 (59%)**. The 27/34 figure belongs to the literal
policy only. The checks behind this:

- the r1 scorer was re-run from its checksummed source, and reproduced both result files byte for
  byte;
- the case file matches `records.sha256`.

## False-positive figures

The r1 scorer reported the conventional false-positive rate: positives among readings expected
not positive, FP / (FP + TN). On the literal policy that is 1/16. The denominator happens to equal
TP + FP (16), so the false discovery proportion is also 1/16. This is a coincidence, not one
measure under two names.

On the teacher field, the two figures separate:

- false-positive rate 4/18 (22%);
- false discovery proportion 4/16 (25%).

From r2 on, both are always reported separately (`docs/standards/difficulty-scoring-policy-r2.md`).

## Lesson kept

Every reported score now names the field it is scored against. Interim figures are taken from the
result files, never from memory.
