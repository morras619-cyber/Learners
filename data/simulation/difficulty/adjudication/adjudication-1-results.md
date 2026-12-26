# MIF2 blinded adjudication 1 (20 December 2026)

Adjudicator: subject-specialist agent, blinded (conclusions X/Y in random order; key held
separately). AI-checked on simulated cases, not teacher review. Set 1 conclusions are the
FIRST-run engine outputs (14/23, recorded permanently in heldout-run1-results/run1.txt).

| Set | Case | Difficulty | Verdict | Classification |
|---|---|---|---|---|
| 1 | H01 | EQ-001 | engine's | expected outcome incorrect |
| 1 | H02 | EQ-001 | engine's | expected outcome incorrect |
| 1 | H08 | PV-001 | expected | engine conclusion incorrect (one sitting, repeated questions) |
| 1 | H09 | PV-001 | expected | engine conclusion incorrect (a downstream difficulty treated as a rival) |
| 1 | H10 | SUB-001 | engine's | expected outcome incorrect |
| 1 | H12 | DEC-001 | expected | engine conclusion incorrect (one wrong answer gave "possible") |
| 1 | H13 | DEC-001 | neither | missing diagnostic capability (resolved needs new forms on a later day) |
| 1 | H15 | OP-001 | expected | engine conclusion incorrect (language rival not weighed) |
| 1 | H17 | FLU-001 | both defensible | ambiguous (no speed/strategy evidence) |
| 2 | K01 | PV-001 | engine's | expected (contract-literal) outcome incorrect |
| 2 | K01 | SUB-001 | both defensible | ambiguous (two consecutive days: "over time"?) |
| 2 | K12 | EQ-001 | expected | engine conclusion incorrect (later own successes not weighed) |
| 2 | K14 | CNT-001 | expected | engine conclusion incorrect (irrelevant rivals listed) |
| 2 | K19 | MEAS-001 | expected | engine conclusion incorrect (one sitting, repeated questions) |

Set 1 (9): engine incorrect 4, expected incorrect 3, ambiguous 1, missing capability 1.
Set 2 (5 disagreeing rows): engine incorrect 3, expected incorrect 1, ambiguous 1.

General reasoning weaknesses named by the adjudicator (to fix as rules, not per case):
1. Only new, independent evidence counts: repeats of the same probe, and one sitting, never make
   a pattern; "resolved" needs later success on a new form on a separate day.
2. Errors caused by another difficulty are evidence for neither; weigh the separating question.
3. Name only rivals that could produce the answers seen.
4. Right answers on questions the difficulty predicts wrong must lower the conclusion; one wrong
   answer never supports "possible".
5. Cap a conclusion where part of the definition was never measured, and name the missing question.
Open question: do two consecutive days count as "over time"?
Data finding: pv-blocks is marked with PV_DIGIT_FACE ("4") although "4 rods" is right (matches the
taxonomy review's P0 finding).
