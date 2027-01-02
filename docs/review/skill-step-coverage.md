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
| **Now:** also without what the second review named (below)                                | 304   | 293                |

The four kinds: number-neighbours, add-subtract-within, lcm-hcf, squares-cubes. The five:
fraction-decimal-percent, data-summary, ratio-rate, decimal-calc, solid-properties.

| Grade | Objectives | Alone at first | Alone now | Later now |
| ----- | ---------- | -------------- | --------- | --------- |
| 1     | 202        | 191            | 102       | 98        |
| 2     | 199        | 177            | 79        | 77        |
| 3     | 203        | 176            | 64        | 64        |
| 4     | 56         | 37             | 14        | 14        |
| 5     | 50         | 35             | 12        | 12        |
| 6     | 63         | 49             | 21        | 20        |
| 7     | 40         | 36             | 12        | 8         |

**Taken out after the second review:** naming shapes, solids, parts of a circle and kinds of angle (a
lesson on one name does not teach the others); questions with only two answers (one of two can be a
guess); tables with a far column (the easier levels ask the next column). The times tables are a
skill apart from bigger numbers. A sum for which no written lesson was shown has no check after it.

Of the checks that STARTED, 99% of those alone (283 of 286) asked the part that was hard for the
child, and 89% of the later ones (249 of 281). A hard part for which no check came is not in these
percentages.

**What a split would bring back.** Counting on and back, neighbours and small sums are most of what is
missing in Grades 1 to 3: the lesson does one and the questions ask both. They can come back once a
skill is named by what was really asked, in the lesson, in every answer and in every new question,
and once the next lesson after a check is about the same side. That needs no change to the templates.
The list is in `src/practice/skill-kinds.ts`.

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
