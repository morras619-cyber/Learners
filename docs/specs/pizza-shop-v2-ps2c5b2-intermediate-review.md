# PS2C.5B.2 — Grade 4–5 educational content review

Date 16 December 2026. Source commit 1dba340afe43cdb8a0daaaab029cc6dde2795bf0; PS2C.5B.1 isolated CI passed (49882924383). Source-level review of all 23 mapped question families (Grade 4: 12; Grade 5: 11), representing 4,298 candidate variations. Both languages, task scope, choice construction, hints, worked steps and game context inspected. No claim of manual reading of every variation, real learner testing or independent sign-off.

## Family-by-family decisions

| Grade/term | Objective   | Activity         | Review                                                                                                                                                                                    |
| ---------- | ----------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4/1        | G4-T1-03-03 | price            | Group order extra toppings, whole rand.                                                                                                                                                   |
| 4/1        | G4-T1-03-03 | change           | Explicit payment less price; no arbitrary simulated checkout.                                                                                                                             |
| 4/1        | G4-T1-03-03 | balance          | Ingredient budget, not profit.                                                                                                                                                            |
| 4/1        | G4-T1-05-08 | slicePrice       | State every slice costs the same; include currency in worked answer.                                                                                                                      |
| 4/2        | G4-T2-02-04 | share            | Distribute all mushrooms evenly, no-remainder subset only.                                                                                                                                |
| 4/3        | G4-T3-02-01 | compare          | Two equally sized pizzas, explicit comparison order, unit fraction and related denominator hints.                                                                                         |
| 4/3        | G4-T3-02-02 | unit             | Equal partition, numerator/denominator naming.                                                                                                                                            |
| 4/3        | G4-T3-02-02 | nonunit          | Preserve shown slice denominator; partial coverage of describe/compare.                                                                                                                   |
| 4/3        | G4-T3-02-04 | likeAdd          | Same denominator unchanged; choices and answers retain meaningful displayed denominator.                                                                                                  |
| 4/3        | G4-T3-02-05 | portion          | Unit fraction as grouping; IP-02 nonunit forms require source interpretation, explicitly blocked.                                                                                         |
| 4/3        | G4-T3-02-05 | share            | Proper fraction per customer, not fractional number of customers; order-planning.                                                                                                         |
| 4/3        | G4-T3-02-06 | equivalent       | Order-card calculation; do not physically cut into arbitrary denominator.                                                                                                                 |
| 5/1        | G5-T1-03-03 | price            | Group order topping costs, whole rand.                                                                                                                                                    |
| 5/1        | G5-T1-03-03 | change           | Explicit payment less price.                                                                                                                                                              |
| 5/1        | G5-T1-03-03 | balance          | Ingredient budget arithmetic.                                                                                                                                                             |
| 5/1        | G5-T1-05-05 | slicePrice       | Equal price per slice, exact quotient.                                                                                                                                                    |
| 5/2        | G5-T2-03-07 | share            | IP-01: 25 integer-only forms do not directly assess fractional sharing; blocked. Replace with fraction-sharing forms in a later mapping reconciliation, not silently change original IDs. |
| 5/2        | G5-T2-03-02 | compare          | Same, unit or related denominator subset; same-size wholes.                                                                                                                               |
| 5/2        | G5-T2-03-03 | likeAdd          | Same denominator, positive result at most whole, preserve shown denominator.                                                                                                              |
| 5/2        | G5-T2-03-03 | fractionSubtract | Same denominator, positive remainder, explicit second numerator from first.                                                                                                               |
| 5/2        | G5-T2-03-04 | mixed            | Separate wholes and fractional parts; explain regrouping and borrowing, not unnecessary conversion to improper fractions.                                                                 |
| 5/2        | G5-T2-03-05 | portion          | Integer result, find one part then multiply; explicit quantities.                                                                                                                         |
| 5/2        | G5-T2-03-08 | equivalent       | IP-03: source transcription ends mid-sentence; hold until full official wording and exact scope verified. Order-card exercise, not physical cutting.                                      |

## Quality corrections

- Same-denominator answer presentation uses original denominator, including mathematically equivalent forms; internal grading remains exact rational. Distractors that add denominators are only used where that displayed denominator is in the mapped candidate set. No automatic interpretation of a selected distractor as a diagnosed misconception.
- Grade 5 mixed number work uses whole-plus-fraction arithmetic with an explicit separate exchange identity when subtraction needs borrowing. No improper-fraction requirement for this form.
- Fraction comparison hints distinguish same denominator, unit fractions, and related denominators. Equivalent fraction worked examples show the actual scaling factor. Portion calculations show intermediate unit amount. Shared fraction questions name the amount per customer.
- Context routing distinguishes fractional orders and symbolic order cards from actual ingredient placement. All physical topping permissions remain false. No decimal or percentage activities introduced for Grades 4–5.

## Remaining gates

All candidates remain offline; 4,298 raw candidates retained for traceability, dispositions record three source-scope issues. CI reports counts per issue. Raw pools are not runtime permissions; future integration must exclude blocked dispositions explicitly. Official applicable ATP/KABV and CRA shared numerical policy, actual renderer, final independent bilingual review and learner testing still required. No DB, production, mobile UI, game archive or CRA branch change. No mandatory educator sign-off.

## Tests

New tests enumerate the two grade pools, scope flags, exact answer/choice uniqueness, original denominator labels, mixed-number borrowing, context and units. CI pending.
