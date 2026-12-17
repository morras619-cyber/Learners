# EI3.2 — verified controlled comparison and assistance-policy results

Experiment commit 394c9f36c5970228e8fbf3d32e91b3d853e529bc; successful workflow 49942101517. Result JSON SHA-256 416739a74619f3551fbb37b16c753de4f53feadfac0bc00e358b92e1c87b784b. 34/34 first-day tests in five files passed. All 3,840 sessions completed, zero unmodeled questions or invalid answers. Original control exactly reproduced 640 EI1 question/answer routes, marks and final diagnostic findings. Legacy teaching ranking is not controlled; do not attribute its differences to a diagnostic switch.

| Configuration | Correct named / held (recall) | Named precision | False named | Broad academic sensitivity | Broad academic specificity | Mean questions |
|---|---:|---:|---:|---:|---:|---:|
| Original control | 133/272 (48.9%) | 133/138 (96.4%) | 5 | 91.9% | 69.2% | 6.98 |
| Selection only | 154/272 (56.6%) | 154/161 (95.7%) | 7 | 93.1% | 60.9% | 7.19 |
| Evidence only | 61/272 (22.4%) | 61/61 (100%) | 0 | 91.9% | 69.2% | 7.03 |
| Stopping only | 171/272 (62.9%) | 171/183 (93.4%) | 12 | 88.0% | 70.8% | 7.12 |
| Combined 8 | 169/272 (62.1%) | 169/173 (97.7%) | 4 | 87.0% | 63.2% | 7.27 |
| Combined 12 | 209/272 (76.8%) | 209/221 (94.6%) | 12 | 91.9% | 60.5% | 9.05 |

These are one-factor comparisons at the original settings, not a full factorial experiment. Interaction effects are not separately estimated.

## New assistance policy (distinct from general support)

| Configuration | Academic need among selected lessons | Sessions with academic need receiving a lesson aligned with need | No-need sessions receiving lesson | Skill-level needs selected for teaching |
|---|---:|---:|---:|---:|
| original-all | 145/145 (100.0%) | 145/344 (42.2%) | 0/296 | 174/608 |
| selection-only | 161/162 (99.4%) | 161/344 (46.8%) | 1/296 | 204/608 |
| evidence-only | 93/93 (100.0%) | 93/344 (27.0%) | 0/296 | 104/608 |
| stopping-only | 181/181 (100.0%) | 181/344 (52.6%) | 0/296 | 219/608 |
| combined-8 | 188/189 (99.5%) | 188/344 (54.7%) | 1/296 | 225/608 |
| combined-12 | 211/212 (99.5%) | 211/344 (61.3%) | 1/296 | 276/608 |

The combined-12 policy selected 212 lessons, 211 on a skill with a narrowly defined academic need. 341/344 sessions with any academic need received some non-observe action (not necessarily on the needed skill); only 211/344 received an aligned lesson. 332/608 skill-level needs did not get a teaching recommendation: 153 investigate, 109 reassure, 21 contrast formats, 49 observe. The 99.5% selection precision is achieved partly by deferring intervention, not by reliably understanding every child. Not equivalent to teaching efficacy or overall diagnostic accuracy. The legacy EI1 policy selected a lesson aligned with need in 321/529 selections (321/344 need sessions), higher coverage but lower precision; compare carefully because action definitions differ. The 73 format contrasts are observational, not controlled tests of reading or notation. All observations use existing question forms, no matched one-factor probes.

## False named findings

All 16 false named records across the two combined configurations include guessing in the simulated response reasons; two include slipping and misreading as well (same profile/seed in both budgets). Records may overlap across budgets. Of these, five are NO_COMMON_DENOMINATOR, six EQUIV_ADDS_SAME_NUMBER and five WHOLE_NUMBER_THINKING. The learner model's held belief is null for every case, but a learner may still have an academic gap. A matching distractor, even typed, is not evidence that guessing is ruled out.

## Decision

Keep experiments separate; do not adopt either engine or action policy yet. EI3.3 priority: targeted, controlled contrast probes and non-leading reasoning checks; separate observable difficulty from a named cause. Develop a same-session assistance ladder that delivers useful help to unresolved cases without falsely labeling or abandoning academic needs. Measure both precision and coverage; do not optimize a precision score by withholding all assistance. Preserve old results; fresh independent tests and real learner validation still needed. English-only synthetic development data, three Grade 6 skills. No changes to production, interface, curriculum or Neon. Full repository CI not verified (existing formatting failures). 
