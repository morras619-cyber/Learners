# Held-out set 4, run 1 (20 December 2026) - PERMANENT RECORD

The only independent evaluation of the frozen reader, freeze r1 (manifest in ../freeze-r1).
The checksums were verified immediately before the run. The 24 cases and 34 expected readings
were written by a fresh general-purpose agent that read only the policy brief and the taxonomy.
It never saw the reader code, earlier sets or any results. The scoring script was fixed before
the set was seen. Run once against the literal policy stage and once against the author's
"teacher" stage. This result is never replaced.

| Measure | vs literal policy | vs teacher judgement |
|---|---|---|
| Exact stage | 27/34 (79%) | 20/34 (59%) |
| Precision (likely/persistent) | 15/16 (94%) | 12/16 (75%) |
| Recall | 15/18 (83%) | 12/16 (75%) |
| False-positive rate | 1/16 (6%) | 4/18 (22%) |
| Appropriate uncertainty | 11/14 (79%) | 7/9 (78%) |
| Resolution | 1/1, none premature | 1/3, none premature |
| Coverage (expected definite conclusions also reached) | 17/20 (85%) | 18/25 (72%) |
| stillDeveloping / above-grade proposals | 34/34 / 0 | 34/34 / 0 |
| Answers per case; open readings with a next question | 4.8; 5/6 | same |

Provisional engineering targets (internal, not validated effectiveness): none met. Precision
95% (94% literal), recall 85% (83%), false positives at most 5% (6%), uncertainty 95% (79%).

The literal policy itself agrees with the author's teacher judgement on only 19/34 readings.
The reader agrees with it on 20/34. The limiting factor is now the evidence policy, not its
implementation.

The 7 disagreements with the literal policy are not adjudicated yet. Each falls on a policy
wording the author listed as ambiguous:
- T03, T06: tap weight inside "2 answers";
- T07: route to "not supported";
- T12, T13: the subtraction/place-value dependence rule.
