# PS2C.5B.3 — Grade 6 educational content review

Source commit daaadaf5dad4e54f05994f76b23e4dff6fb40bc0. Prior Grade 4–5 dedicated CI run 49887854950 passed. Reviewed actual source trace, mapped template parameters, generator and presentation code. All 9 generated activity families (3,717 raw variants, Term 2 only) covered by source-level review and added regression tests; no individual manual review of all variations, no learner testing, no official source activation.

## Family dispositions

| Objective   | Activity         | Review                                                                                                                                                                                                                                                                                          |
| ----------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G6-T2-05-01 | compare          | Named orders, same-sized pizzas; tenths/hundredths appropriate to comparison; symbolic order card, not actual hundred-slice pizza. Subset, not exhaustive.                                                                                                                                      |
| G6-T2-05-02 | relatedAdd       | Separate parts; related displayed denominators; use the larger denominator because it is a multiple; preserve displayed denominator in answer and worked step, exact rational acceptance.                                                                                                       |
| G6-T2-05-02 | fractionSubtract | Explicit fraction of original whole, related denominators, positive remainder only.                                                                                                                                                                                                             |
| G6-T2-05-03 | mixed            | Same denominator only to match current diagnostic scope; whole-plus-fraction method, borrowing and regrouping; original displayed operands preserved.                                                                                                                                           |
| G6-T2-05-04 | portion          | Explicit count of mushrooms; integer results, divide then multiply, show intermediate unit quantity.                                                                                                                                                                                            |
| G6-T2-05-06 | percent          | Discount amount, not final price; original price explicitly stated; percentage as fraction of 100. Whole-rand results only.                                                                                                                                                                     |
| G6-T2-05-07 | equivalent       | Symbolic order card; scaling numerator/denominator. G6-01: target denominator 100 is three digits, whereas objective says 1- or 2-digit denominators; four raw candidates expected blocked. Comparison and percentage conversion are distinct objectives and not blocked merely for hundredths. |
| G6-T2-05-08 | conversion       | Fraction-to-percentage only; show exact multiplication to hundredths, not decimal or reverse conversion.                                                                                                                                                                                        |
| G6-T2-06-04 | decimal          | Two decimal places, exact integer cents, ingredient cost/budget, no arbitrary cash tender; locale-appropriate decimal markers and regrouping hints.                                                                                                                                             |

## Coverage gaps — explicit, no false full-grade claim

15 Grade 6 mapped links; 9 generated. Six not implemented: Term 1 price, change, balance and slicePrice; Term 2 fractional sharing; Term 2 later fraction/decimal/percentage equivalence. Reverse percent-to-fraction, same-denominator basic fraction operations, mixed related denominators, broader percentages and decimals also not covered by this generator. Grade 6 other terms not implemented. Source trace uses legacy 2026-labelled template snapshot, not approved 2027 version. No 2027 term automatic selection.

## Quality corrections and limitations

Related denominator wrong alternatives are constrained to mapped candidate denominator values and preserve their shown denominator; wrong alternatives are hypothetical errors, not diagnoses. Money distractors include plausible regrouping/cent errors; percentage question asks for discount amount only. Mixed-number worked method uses whole pizzas and slices, not unnecessary improper-fraction conversion. G6-01 flags only review disposition; raw candidate history remains. Future integration must exclude all blocked dispositions and validate rendered arithmetic, actual order constraints, bilingual QA, CRA policy and learner usability before release. No live mastery/rewards, database, original game, mobile UI, production or CRA branch change.

## Tests

Added full enumerated Grade 6 review tests and explicit missing-link coverage test. CI pending at commit. No mandatory educator sign-off; independent Claude challenge planned.
