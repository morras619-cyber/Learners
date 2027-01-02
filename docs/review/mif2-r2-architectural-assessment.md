# MIF2 r2: architectural assessment after held-out set 5

Written 21 December 2026, after the single run of set 5
(`data/simulation/difficulty/results/set5-run1-README.md`). This is an AI engineering assessment.
It is not teacher review, and nothing in it shows how well the reader works with real children.

## Three kinds of evidence, kept apart

| Kind                           | What we have                                                                                                      | What it can show                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| AI review                      | four review passes on r2 (`mif2-r2-review-passes.md`); each finding fixed and tested                              | the code has no known logic faults         |
| Synthetic validation           | set 5: 47/47 readings, precision 18/18, recall 18/18, FP rate 0/29, uncertainty 23/23, origin 19/19, language 6/6 | the code does what the written policy says |
| Real educational effectiveness | none. No question has passed teacher review; the reader is off; live mode reads nothing                           | nothing yet                                |

The set 5 result is strong evidence for one narrow claim: an agent who knew only the written
policy predicted every reading the code made. It is not evidence that the policy diagnoses
children well. On set 4 the r2 reader agreed with the case author's teacher judgement on only
17 of 34 readings (development result). That gap between written policy and teacher judgement is
now the main unknown, and synthetic sets cannot close it.

## Remaining weaknesses

1. **Policy against teacher judgement (largest).** The policy is deliberately cautious: only 24 of
   47 set 5 readings reached any definite conclusion. On set 4, judged as a teacher would, recall
   was 10 of 16 and the false-positive rate 3 of 18. Whether the thresholds are right needs
   teachers (open questions 191, 195, 196).
2. **Some difficulties cannot be told apart, because of the taxonomy, not the reader.**
   - SUB-001's wrong answer is also predicted by PV-001, so SUB-001 can never be "both present"
     and counts nothing until place value is checked.
   - DEC-002 has no questions of its own, so nothing can ever count against it.
   - In Grade 6, DEC-002 can be seen only on a tap question, so it can never pass "possible".
     These need a build-time check: every manifestation needs, at each grade where it applies, at
     least one question of its own that is not shared and asks for a built answer.
3. **The clock rule may be too strict.** An answer showing a code that another difficulty owns
   still restarts a difficulty's clock (rule 11), so place value cannot resolve while subtraction
   errors continue. This is defensible but is an educational choice for teacher review.
4. **Choosing the next question is weak and not yet measured properly.** Only 2 of 7 "possible"
   readings proposed an informative next question. The efficiency test failed by design: stages
   need answers on several days, but each question exists once and the simulation never repeats
   it. Real diagnosis needs parallel versions of each question (generated from templates, as the
   app's practice questions already are) and efficiency counted in sittings and days to a decision.
5. **Coverage is small.** 9 underlying difficulties, 13 manifestations and 35 questions, maintained
   by hand in JSON. That is a demonstration, not Grades 1-7 coverage. Growth needs the existing
   structural checks (`hierarchyProblems`) plus the identifiability check above.
6. **No question is validated for live use.** 19 of 35 passed an AI check of mathematical
   accuracy; none has passed curriculum, developmental, bilingual or discrimination checks by a
   person. English and Afrikaans equivalence of the contrast sets is unchecked.
7. **Twelve policy ambiguities** were found by the set 5 author and avoided by case design, so
   set 5 did not test them (listed in `heldout-cases-5.json`, `policyAmbiguities`). They include
   when "in place" is judged, how "any" interacts with shared answers, and whether a late
   contradiction lowers a stage. Each needs a written decision before live use.
8. **More synthetic sets would add little.** Set 5 matched the policy completely. Further sets
   written from the same policy would mostly test the same thing again. Following the founder's
   direction, synthetic optimisation of MIF2 stops here.

## What is sound

- The reader never claims a prerequisite caused a difficulty (`causeEstablished` is always false)
  and never reads two difficulties appearing together as a gap (0 cases on set 5).
- It says "no conclusion" and "undetermined" when evidence is thin (23 of 23).
- Quarantined, failed and above-grade questions are never read or proposed; live mode reads
  nothing.
- Every original result, checksum and adjudication record from r1 and r2 is preserved and guarded
  by tests.

## Recommendation on MIF3

The diagnostic foundation is **stable enough to begin MIF3 development in simulation**, and **not
stable enough for any live diagnosis**. Conditions:

1. MIF2 r2 stays frozen and off. MIF3 uses only its outputs (stage, origin, next question, and
   "cause not established") and does not change the reader.
2. MIF3 teaching must work when the diagnosis is uncertain: when origin is "undetermined", the
   first teaching move also checks the prerequisite, instead of assuming a cause.
3. Start with representative topics the taxonomy already covers, one or two per phase: counting
   (Grade 1), number facts (Grade 2), place value and subtraction (Grades 3-4), equality and word
   problems (Grades 4-5), decimals (Grades 6-7). Fix the identifiability problems in item 2 for
   each topic as it is added.
4. In parallel, and before anything is used with children: teacher review of the policy, the
   taxonomy and the contrast sets (open questions 191 to 197), and parallel question versions so
   evidence can come from several days.

MIF3 itself waits for founder approval.
