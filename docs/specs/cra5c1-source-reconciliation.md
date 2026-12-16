# CRA5C.1: numerical registry and source reconciliation

Status: implemented for review on `learners-cra5a-academic-calendar`. **Presented for founder approval. CRA5D and CRA6 have not started.** No database change, no curriculum activation, no deployment, and no change to `learners-mobile-development`.

Code: `src/curriculum/numeric-registry.ts`, `src/curriculum/numeric-registry.test.ts`, `src/curriculum/version-registry-data.ts` (`REFERENCE_SOURCES`), `src/curriculum/version-registry.test.ts`.

**Corrections made in CRA5C.2** (see `docs/specs/cra5c2-skill-policy-reconciliation.md`). The statements below are superseded:

- Section 4 and section 6: Intermediate Phase financial contexts do exist in Grades 4, 5 and 6 (IP PDF p20 = printed p15). They do not begin in Grade 7.
- Section 3: the Grade 1–3 values 100, 200 and 1000 are application-wide counting safeguards (founder accepted), not official ceilings. The official Foundation Phase ranges are 20, 99 and 999 for comparing, ordering and adding results in Grades 1, 2 and 3.
- Section 6: Foundation Phase fraction-symbol restriction and Grade 7 fraction, decimal and financial rows are now recorded; Grade 7 decimal calculations and general percentages remain missing evidence.

## 1. Circular S19 of 2026 (signed 25 November 2026, per the founder; the signing date is not clearly legible in the scan)

- File: `docs/sources/2027/2026_Circular_S19_Retention_and_Revised_ATPs_2027.pdf`
- SHA-256: `3b715b9f159ce7eeaaee7fa309625a1e114550b53d66b3c7a580b7aad97bb448`
- The download from the URL the founder gave has the same checksum as the file already in the repository. It is a scanned image (3 pages, no text layer). The text was read by OCR, so the wording below is from OCR and should be checked against the PDF by a person.
- Subject: retention of the 2023/2024 ATPs for 2027, with revised ATPs for Mathematics Grades 6, 7 and 8, Social Sciences Grades 4 to 9 and Physical Sciences Grade 11.
- Mathematics changes, as read:
  - Grade 6: Number Sense content moves from Term 2 to Term 1. Sequencing only; no new content.
  - Grade 7: Algebraic Language is reinstated.
  - Grade 8: out of scope for this stage.
- Social Sciences Grades 4 to 9: ATPs are aligned to the 2027 school-calendar weeks.
- The circular says these changes are not a curriculum review.
- **Numeric effect:** none. The circular changes sequencing and one topic's presence, not number sizes. No numeric rule in `numeric-registry.ts` cites it. Test: `records the S19 circular as a reference, and no numeric rule cites it`.

### Registration

- Registered as a reference source (`REFERENCE_SOURCES`, role `official_circular`), not attached to any curriculum version.
- Not in `CURRICULUM_SOURCE_ROLES`, so it cannot count towards approval. A calendar or a circular is not an ATP, PoA or CAPS document.
- It is not attached to the 2027 records because that would change their frozen `sources`, which the baseline test forbids. The reading is recorded in each 2027 record's `qualityEvidence.sourceAlignment` (evidence path and an open issue).

## 2. U-07 reassessed

U-07 said: "2027 is not covered by the 2025 S19 circular". That is no longer the right statement. The circular that covers 2027 is S19 of 2026, and it does address the 2027 ATPs. U-07 is therefore closed as a source gap and replaced by narrower open checks:

| Subject                     | Open check (not yet done line by line)                                             |
| --------------------------- | ---------------------------------------------------------------------------------- |
| Mathematics Gr 6 2027       | Number Sense moved to Term 1: check the ATP term placement against the circular.   |
| Mathematics Gr 7 2027       | Algebraic Language reinstated: check the ATP contains it at the expected place.    |
| Social Sciences Gr 4–7 2027 | Week alignment to the 2027 calendar: check each term's weeks against the circular. |

`sourceAlignment` stays `partial` on every 2027 record. The line-by-line checks are not claimed as done. The audit file `docs/review/curriculum-audit/09-unresolved-conflicts.md` is historical and was not edited.

The earlier open issues about specific subjects (U-01, U-11, U-12, U-19, U-20) are unchanged.

## 3. Source for Grades 1–3 (missing circular / KABV issue)

- The Grades 1–3 ceilings were previously cited to KABV Gr R–3 Wiskunde, which is not in the repository. The ceilings were cited but not registered.
- The **English** CAPS Mathematics Foundation Phase Grades R–3 (2011) is now downloaded and registered as a reference source:
  - File: `docs/sources/caps/CAPS_FP_Mathematics_Gr1-3_2011_English.pdf`
  - SHA-256: `e3b5bc415912b6f0eb13ca8d18a57d7c951d23b399e20f38315fc13f2feed011`
  - Source ID: `caps-maths-fp-1-3-2011`
- The same counting ranges are in it: Grade 1 "from any number between 0 and 100", Grade 2 "between 0 and 200", Grade 3 "between 0 and 1000" (PDF page 23). The Grade 1–3 ceilings are therefore sourced, not cited.
- The Foundation Phase overview says: "In this phase, learners are not expected to read or write fraction symbols." (PDF page 14). Recorded as an official restriction for Grades 1–3.
- The KABV file is still not in the repository. It is needed only for Afrikaans terms, and Afrikaans terms are handled by the separate word-list work.
- **Founder question:** CAPS says "Count forwards and backwards in ones from any number between 0 and 100" for Grade 1. The app treats that as the Grade 1 ceiling. Is that the intended reading? If it is only an example range, the ceiling needs a separate decision.

## 4. Grade 4–6 correction (9-digit claim withdrawn)

The earlier registry said Grades 4, 5 and 6 each had a floor of 9-digit numbers. That was wrong. The verbatim text (CAPS IP Gr 4–6, printed p14 = PDF p19) is:

| Grade | Representation (order, compare, place value) | Addition/subtraction | Multiplication                      | Division                            |
| ----- | -------------------------------------------- | -------------------- | ----------------------------------- | ----------------------------------- |
| 4     | "at least 4-digit numbers"                   | "at least 4 digits"  | "at least whole 2-digit by 2-digit" | "at least whole 3-digit by 1-digit" |
| 5     | "at least 6-digit numbers"                   | "at least 5 digits"  | "at least whole 3-digit by 2-digit" | "at least whole 3-digit by 2-digit" |
| 6     | "at least 9-digit numbers"                   | "at least 6 digits"  | "at least whole 4-digit by 3-digit" | "at least whole 4-digit by 3-digit" |

The 9-digit expectation is Grade 6 only.

The introduction (printed p10 = PDF p15) says the range is extended "to at least 9-digit whole numbers" by the end of the Intermediate Phase. That is an end-of-phase statement and does not set a Grade 4 or 5 expectation.

These are **coverage expectations**. They are not ceilings and they are not permission to generate only numbers of that size.

## 5. Coverage and runtime limits are kept apart

- `coverageFor(grade, skill)`: what the curriculum expects learners to work with. Never a ceiling.
- `runtimeLimitFor(grade, skill)`: official maximum, else approved application limit, else `null`.
- `checkWholeNumber(grade, n)`: **fails closed**. A Grade 4–7 whole number is refused now because no runtime limit is sourced. A missing policy is not permission.

Consequence: until a runtime limit is recorded or the founder approves an application limit, no Grade 4–7 whole-number generator may use a number, whatever the curriculum allows.

## 6. Skill policies from the sources

Recorded from the verbatim text (fractions, decimals, percentages, financial and notation). Gaps are marked `not_yet_sourced` with a reason.

- **Fractions:** Grade 4 denominators named as halves to eighths (a listed set). Grade 5 "to at least twelfths". Grade 6 "tenths and hundredths" and equivalent forms with one- or two-digit denominators. Grade 7 not yet extracted.
- **Decimals:** Grade 6 only, two decimal places, ×10 and ×100. Grades 4 and 5 have none (checked).
- **Percentages:** Grade 6 "percentages of whole numbers". Grade 7 percentages in financial contexts. Percentage change and Grades 4–5 percentages are not yet sourced.
- **Financial:** Grade 7 (CAPS SP Gr 7–9, printed p14 = PDF p18): "whole numbers, percentages and decimal fractions in financial contexts such as: profit, loss, discount; budgets; accounts; loans; simple interest." Grades 4–6 checked, nothing expected. Whole-cent precision is an app rule, not an official text; the founder is asked to confirm it (section 9).
- **Foundation Phase notation:** the restriction above. This confirms, for the English CAPS text, the statement that U-10 recorded as unverified.
- **Denominator relationships:** recorded as coverage (Grade 5 and 6 "one denominator is a multiple of another"). Not a generator rule.

## 7. Pizza Shop (read-only)

The candidate limits from the Pizza Shop mapping are still **candidates**, not permissions. They are listed in `APPLICATION_CANDIDATES` with status `candidate_not_enforced`. The founder must approve any of them before they become application limits.

## 8. Approval wording

The old wording "educator approval" as a gate was removed from the numeric registry documents. External educator review is optional feedback. It is not a gate. Gates are set only by the policy in `docs/specs/curriculum-educational-quality-policy.md` (learners-mobile-development). Nothing in CRA5C.1 marks any curriculum version approved.

## 9. Open items for the founder

1. Confirm the Grade 1–3 counting ranges (0–100, 0–200, 0–1000) are ceilings for the app, as in section 3.
2. Approve or reject the Grade 4–6 coverage reading in section 4 (verbatim wording from the CAPS IP text).
3. Confirm the Grade 6 percentage page (printed p16 Gr 6 column, page to confirm).
4. Decide whether the whole-cent money rule needs approval, or stays an app rule.
5. Decide whether to approve any Pizza Shop application limit (section 7). Until then none is used.
6. Whether to extract the Grades 1–3 fraction content and the Grade 7 SP fraction and decimal content (CRA6).

## 10. What was not done

- No numeric runtime limit was added for Grades 4–7.
- The 2027 ATP line-by-line checks in section 2 were not done.
- The 2025 S19 circular, the KABV Intermediate Phase file and the Grade 4–5 percentage expectations are not registered.
- No database test was run. The `mission.db.test.ts` deferral from CRA5B stays open.
- No e2e test and no `npm run build` were run in this stage.
