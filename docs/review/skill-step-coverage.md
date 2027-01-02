# What the shared skill step can reach (#6, FD-0127)

2 January 2027. `SKILL_STEP` is off everywhere. These are best-case numbers from made-up children who
answer everything right after the lesson. They say nothing about real children who learn.

**Maths topics without a check-up** (197 topics, 813 objectives), in English, one pass. The draws differ
by about five from run to run.

**What a count means.** One question on an objective in any check is enough to count it, also in the
check of a child for whom another part was hard. It does not say that the objective was checked well.

| What may be asked alone                                                                   | Alone | About a week later |
| ----------------------------------------------------------------------------------------- | ----- | ------------------ |
| Before: every kind but "word-problem"                                                     | 701   | 689                |
| Also without four whole kinds, and without the mixed settings of five more (first review) | 621   | 606                |
| Only where the same lesson answers every question of the skill                            | 318   | 305                |
| Also without what the second review named (below)                                         | 304   | 293                |
| Also without what the third review named (below)                                          | 233   | 226                |
| **Now:** every sum named by the way its own lesson works (below)                          | 479   | 455                |

The four kinds: number-neighbours, add-subtract-within, lcm-hcf, squares-cubes. The five:
fraction-decimal-percent, data-summary, ratio-rate, decimal-calc, solid-properties.

| Grade | Objectives | Alone at first | Alone before the last step | Alone now | Later before the last step | Later now |
| ----- | ---------- | -------------- | -------------------------- | --------- | -------------------------- | --------- |
| 1     | 202        | 191            | 98                         | 150       | 96                         | 146       |
| 2     | 199        | 177            | 48                         | 134       | 48                         | 129       |
| 3     | 203        | 176            | 33                         | 120       | 33                         | 111       |
| 4     | 56         | 37             | 13                         | 22        | 13                         | 21        |
| 5     | 50         | 35             | 10                         | 17        | 10                         | 16        |
| 6     | 63         | 49             | 19                         | 24        | 18                         | 23        |
| 7     | 40         | 36             | 12                         | 12        | 8                          | 9         |

**Taken out after the second review:** naming shapes, solids, parts of a circle and kinds of angle (a
lesson on one name does not teach the others); questions with only two answers (one of two can be a
guess); tables with a far column (the easier levels ask the next column). The times tables are a
skill apart from bigger numbers. A sum for which no written lesson was shown has no check after it.

**Taken out after the third review:** adding, taking away, dividing and number words in Grades 1 to 6,
and comparing numbers from 25 to 1 000: one setting holds several methods, by the numbers drawn. A
short cut (10 × 27, a cube, 09:00 to 09:40, 60 to the nearest 10) starts no check of the kind.

**Named by the way the lesson works.** One setting can hold 14 ÷ 7 (from the tables) and 85 ÷ 5 (by
tens of groups). So the written lesson is made for the very sum, and its last line names the skill:
"divide#tens of groups". The check draws only sums with that name, an old answer gets its name from
the sum that is kept in the round, and the round after a check that did not go well opens on the same
name. Where that matters, adding or taking away, and up or down, are part of the name. That brought
back counting on and back, neighbours, small sums, adding, taking away, dividing, number words and all
of comparing numbers. Too few new sums of one name at the child's level: no check. Short cuts are no
skill and are not asked in a check any more. Each name is checked only by AI; no teacher has judged it.

Of the checks that STARTED, 91% of those alone (427 of 469) asked the part that was hard for the
child, and 79% of the later ones (352 of 444): more parts of a topic now share one skill, and five
questions, or three, cannot ask them all. A hard part for which no check came is not in these
percentages.

Count again: `scripts/review/skill-step-coverage.ts`.

**Other subjects: 0, because none is allowed.** If every kind were allowed, this is the most it could
reach (hand-written questions only, six in a topic for alone and nine for later).

| Subject                             | Objectives | Alone before | Alone now | Later before | Later now |
| ----------------------------------- | ---------- | ------------ | --------- | ------------ | --------- |
| English Home Language               | 340        | 190          | 141       | 97           | 76        |
| English First Additional Language   | 496        | 397          | 362       | 323          | 308       |
| Afrikaans Home Language             | 460        | 334          | 285       | 248          | 213       |
| Afrikaans First Additional Language | 457        | 367          | 321       | 286          | 270       |
| Life Skills                         | 257        | 92           | 83        | 37           | 29        |
| Natural Sciences                    | 129        | 107          | 107       | 92           | 92        |
| Natural Sciences and Technology     | 212        | 165          | 165       | 90           | 90        |
| Social Sciences, Geography          | 114        | 68           | 65        | 28           | 28        |
| Social Sciences, History            | 102        | 85           | 85        | 61           | 61        |
| Economic and Management Sciences    | 32         | 6            | 4         | 0            | 0         |
| Creative Arts                       | 54         | 3            | 3         | 0            | 0         |
| Technology                          | 32         | 0            | 0         | 0            | 0         |
| Life Orientation                    | 8          | 0            | 0         | 0            | 0         |
