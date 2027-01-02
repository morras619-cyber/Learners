# What the shared skill step can reach (#6, FD-0127)

2 January 2027. `SKILL_STEP` is off everywhere. These are best-case numbers from made-up children who
answer everything right after the lesson. They say nothing about real children who learn.

**Maths topics without a check-up** (197 topics, 813 objectives), in English, one pass. An objective
counts when a question on it was asked in a check. The draws differ by about five from run to run.

| What may be asked alone                                                  | Alone | About a week later |
| ------------------------------------------------------------------------ | ----- | ------------------ |
| Before: every kind but "word-problem"                                    | 701   | 689                |
| Without the nine kinds the review named, where their setting mixes tasks | 621   | 606                |
| **Now:** only where the same lesson answers every question of the skill  | 318   | 305                |

| Grade | Objectives | Alone before | Alone now | Later now |
| ----- | ---------- | ------------ | --------- | --------- |
| 1     | 202        | 191          | 102       | 100       |
| 2     | 199        | 177          | 82        | 78        |
| 3     | 203        | 176          | 64        | 64        |
| 4     | 56         | 37           | 18        | 17        |
| 5     | 50         | 35           | 15        | 14        |
| 6     | 63         | 49           | 23        | 22        |
| 7     | 40         | 36           | 14        | 10        |

The check is fairer now: the part that was hard for the child was asked in 98% of the checks alone,
and in 89% of the later ones. The last drop comes from kinds such as counting on and back, where the
lesson does one and the questions ask both. Splitting those by what was asked brings them back. The
list is in `src/practice/skill-kinds.ts`.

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
