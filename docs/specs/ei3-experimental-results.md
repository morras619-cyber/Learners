# EI3.1 — measured experimental results (not accepted for release)

Frozen EI1 commit 5389ea5b072cabf5bac383090358638546899d59; original EI1 run 49933779986. Candidate d26d13734ed66170e36ae65c37d1c66c3f632a41; successful run 49940215648. Candidate artifact JSON SHA-256 99cc393c56a6a77ebcedc3cd0dce36a0ea45a4e95b2509b1d0fe390e7174e480. 28/28 first-day unit tests across four files passed. Baseline source and learner models unchanged. Same 80 development profiles, eight seeds, 640 sessions per policy, English only. No unmodeled questions or invalid answers in either candidate.

| Measure | EI1 full | EI3.1 eight | EI3.1 twelve |
|---|---:|---:|---:|
| Named precision | 133/138 (96.4%) | 169/173 (97.7%) | 209/221 (94.6%) |
| Held belief recall | 133/272 (48.9%) | 169/272 (62.1%) | 209/272 (76.8%) |
| Observed belief recall | 133/259 (51.4%) | 169/266 (63.5%) | 209/270 (77.4%) |
| False named | 5 | 4 | 12 |
| Narrow academic sensitivity | 559/608 (91.9%) | 529/608 (87.0%) | 559/608 (91.9%) |
| Narrow academic specificity | 908/1312 (69.2%) | 829/1312 (63.2%) | 794/1312 (60.5%) |
| Narrow support precision | 559/963 (58.0%) | 529/1012 (52.3%) | 559/1077 (51.9%) |
| Teaching selection aligned with academic need | 321/529 (60.7%) | 334/568 (58.8%) | 338/568 (59.5%) |
| Teaching offered when no academic need on any skill | 189/296 (63.9%) | 227/296 (76.7%) | 227/296 (76.7%) |
| Clean controls offered teaching | 3/16 | 3/16 | 3/16 |
| Questions per session | 4465/640 (6.98) | 4651/640 (7.27) | 5792/640 (9.05) |

| Held belief by skill | Baseline | Eight | Twelve |
|---|---:|---:|---:|
| Addition/subtraction | 35/104 | 87/104 | 91/104 |
| Equivalence | 62/88 | 54/88 | 68/88 |
| Comparison | 36/80 | 28/80 | 50/80 |

## Decision

Retain both as development experiments; neither replaces FD1. Eight improves overall recall by 36 correct named beliefs and reduces false findings by one, but regresses equivalence/comparison recall and broad academic support metrics. Twelve improves overall recall by 76 but increases false names by seven, falls below the aspirational 95% precision target and worsens specificity. More questions are not automatically better. These are simultaneous changes, so no causal attribution to an individual feature.

Next EI3.2: inspect the 4/12 false named cases and newly missed beliefs, split investigation from remedial lesson recommendation, compare matched question budgets with controlled ablations (question selection vs evidence rule vs stopping). Develop explicit discriminating evidence for slips, reading/notation and guessing; existing alternative labels are not validated cause classifiers. Preserve the three-consecutive-uncertainty stop. Assess the new action policy against independently specified reason categories before interpreting the narrow academic metric as educational quality. Do not lower naming gates just to raise recall. Maintain the current pilot scope and keep EI4 actual teaching selection/efficacy, EI5 fresh blind testing and EI6 real learner testing separate. No live integration, database or curriculum changes. Full repository CI not verified; known existing formatting failures.
