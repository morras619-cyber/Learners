# Development results: reader r2 on sets 2 to 4 (NOT evidence of accuracy)

These are runs of the revised reader (r2, policy r2) on sets that were already examined, and
whose disagreements shaped r2. They are **development results only**. They never stand in for a
held-out result, and they never replace the permanent first-run records in `../../results/`.
The only test of r2 is held-out set 5.

Scorer: `scripts/review/difficulty-heldout-score-r2.ts`. Set 1 uses an older label format, so it
is not scored with r2.

| Set                    | Exact | Precision   | Recall      | FP rate FP/(FP+TN) | False discovery FP/(TP+FP) | Uncertainty | Coverage    |
| ---------------------- | ----- | ----------- | ----------- | ------------------ | -------------------------- | ----------- | ----------- |
| 2                      | 11/29 | 2/2         | 2/9         | 0/20               | 0/2                        | 17/17       | 5/12        |
| 3                      | 21/34 | 6/7         | 6/12        | 1/22               | 1/7                        | 14/14       | 9/20        |
| 4, literal policy (r1) | 26/34 | 12/13 (92%) | 12/18 (67%) | 1/16 (6%)          | 1/13 (8%)                  | 13/14 (93%) | 13/20 (65%) |
| 4, teacher judgement   | 17/34 | 10/13 (77%) | 10/16 (63%) | 3/18 (17%)         | 3/13 (23%)                 | 8/9 (89%)   | 13/25 (52%) |

These sets were written to the r1 policy, so lower agreement is expected wherever r2 changed a
rule on purpose. Those cases are not bugs:

- the place-value probes in quarantine (`pv-blocks`, `pv-ten-more`): set 4 T02, T18, T20;
- tap weight 2/3: T03, T06;
- the prerequisite-in-place rule: T13. Subtraction waits for place value to be checked: set 3
  S02 and S16;
- language of the question read only from contrast sets: set 3 S06 and S07.

Two real reader bugs were found in these runs, fixed and covered by tests before any freeze:

- a prerequisite that predicts "any" was treated as sharing the evidence;
- right answers after the last fitting answer were counted as a conflict.

Then the independent review of r2 found further logic faults, which were fixed with tests before
the freeze (`docs/review/mif2-r2-review-passes.md`). The figures above are after those fixes. The
largest change is that a right answer no longer separates a rival: this makes the reader more
cautious, and recall on these sets fell. The rules were not tuned to individual cases.

The contrast reader has its own seeded development simulation,
`scripts/review/difficulty-contrast-dev.ts` (`contrast-dev.txt`).
