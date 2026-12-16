# CRA5C.2: skill-specific numerical policy reconciliation

> **Superseded in part by CRA5C.3** (`docs/specs/cra5c3-final-safeguards.md`). Grade 7 decimal calculations (addition, subtraction, multiplication by whole numbers and by decimals, division by whole numbers), Grade 7 general percentages, the Grade 6 percentage page and the Grade 7 thousandths row are now checked and recorded as coverage. Lookup now also uses objective, term, measure and role, and runtime generation needs an approved version. Where this document says otherwise, CRA5C.3 applies.

Status: implemented for review on `learners-cra5a-academic-calendar`. **Presented for founder approval. CRA5D and CRA6 have not started.** No database change, no curriculum activation, no learner record change, no production deployment, and no change to `learners-mobile-development`.

Code: `src/curriculum/numeric-registry.ts`, `src/curriculum/numeric-registry.test.ts`, `src/curriculum/version-registry-data.ts` (`REFERENCE_SOURCES`).

## 1. Corrections to CRA5C.1

CRA5C.1 said that financial contexts begin in Grade 7, and that Intermediate Phase money was "checked, nothing expected". **Both were wrong.** The Intermediate Phase text says otherwise, verified on the rendered page:

- File: `docs/sources/CAPS_IP_Mathematics_Gr4-6_2011.pdf` (SHA-256 `7fec668a…`, the registered file), **PDF page 20 = printed page 15**. Topic 1.1 Whole numbers, "Solving problems" row.
- Grade 4 and Grade 5: "Solve problems in contexts involving whole numbers, including: financial contexts".
- Grade 6: "Solve problems involving whole numbers and decimal fractions, including: financial contexts".

The registry now records these as coverage (`financial_contexts`), for Grades 4, 5 and 6. The Grade 4 and 5 rows cover whole numbers only. Grade 6 adds decimal fractions. Nothing in the registry now says financial contexts begin in Grade 7. Grade 7 still has its own rows (profit, loss, discount, budgets, accounts, loans, simple interest; printed p14 = PDF p18).

## 2. Foundation Phase counting limits (100, 200, 1000)

- The application-wide counting safeguards 100, 200 and 1000 are accepted, as the founder asked. They are recorded as `application_limit` with approval `founder_accepted`, **with no official source**. They are not described as universal official ceilings anywhere in the registry.
- The Foundation Phase document separates counting ranges from calculation, comparison, ordering and place-value ranges. The counting ranges (PDF p23, printed p18) are "from any number between 0 and 100 / 200 / 1000" for ones.
- The operation-specific official ranges (printed p20 = PDF p25; printed p22 = PDF p27) are:

| Grade | Comparing and ordering | Add/subtract results (row 1.13)   | Place value (coverage)           |
| ----- | ---------------------- | --------------------------------- | -------------------------------- |
| 1     | numbers to **20**      | "Add to 20"; "Subtract from 20"   | at least two-digit numbers to 20 |
| 2     | numbers to **99**      | "Add to 99"; "Subtract from 99"   | at least two-digit numbers to 99 |
| 3     | numbers to **999**     | "Add to 999"; "Subtract from 999" | three-digit numbers to 999       |

- Operation-specific bounds are official maxima. They are combined with the general safeguard, and the stricter bound applies. Example: a Grade 1 count to 50 is allowed, but a Grade 1 addition result of 50 is refused, because the official addition range is 20.

**Not extracted in this stage:** the operation-specific restrictions for multiplication and division rows, term-specific restrictions, and the wording of distractors, worked examples and hints for Foundation Phase. These are listed as gaps (section 7). Nothing is generated for those operations until they are recorded.

## 3. Lookup architecture

`resolveNumeric(context)` takes: academic year, grade, skill, operation, term, curriculum version id (optional) and objective code (optional). It returns `bounded`, `confirmed_no_bound` or `missing_evidence` (section 4 explains each). Specific rules:

- **Year:** a policy applies only to its academic year (`REGISTRY_YEAR` = 2027). Any other year gives `missing_evidence`.
- **Curriculum version:** if a version id is given, the policy must be linked to it. Grades 1–3 and Grade 5 have no linked version record yet, so a version lookup for them gives `missing_evidence`. Grades 4, 6 and 7 are linked to their maths records.
- **Grade:** one policy per grade. Objective-scope policies are supported by the validator but none is recorded yet (CRA6).
- **Skill and operation:** an operation that is not listed for the skill is `missing_evidence`. An operation that is listed, with no bound, is `confirmed_no_bound`.
- **Term:** a rule may name the terms it applies to. None has been recorded, so every rule applies to every term today.
- **Bounds:** operation-specific bounds combine with the general ones; the strictest wins.

The lookup is pure. It does not read the database, and it is not wired into the Practice Centre.

## 4. Missing evidence versus confirmed restriction

| Result               | What it means                                                                    | Generation                                     |
| -------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------- |
| `missing_evidence`   | Not checked, not linked to this version or year, or the operation is not listed. | Refused. Missing evidence is never permission. |
| `confirmed_no_bound` | Checked: the curriculum lists the operation, but no bound is recorded.           | Refused.                                       |
| `bounded`            | A confirmed bound applies.                                                       | Allowed up to the strictest bound.             |

Confirmed restrictions (for example the Foundation Phase fraction-symbol rule) are returned with the result so the generator can avoid them. They are not bounds.

## 5. Money in integer cents

- Founder decision: the whole-cent rule is approved. Stored and payable amounts are integer cents.
- `randToCents` (rand text to cents), `centsToRandText` (cents to "R12.50") and `percentOfCents` (percentage of cents, rounded half up, integer arithmetic only) are the only money helpers. None uses floating point for money.
- Rounding: half up to the cent. Example: 10 cents at 5% is 0.5 cents, which rounds to 1 cent.

## 6. Pizza Shop ranges and proposed limits

- The Pizza Shop denominator ranges are kept as **provisional offline generator settings** (status `provisional_offline`). Runtime lookup never returns them.
- The Grade 7 range 2 to 12 is not sourced, although CAPS allows unrelated denominators from Grade 7.
- `PROPOSED_OPERATION_LIMITS` lists proposed operation-level limits for Grades 4 to 7. Each one is derived from an exact "at least N digits" coverage quote for that grade (a test checks this). They are proposals for the founder, not enforced, and not yet mapped to objective codes. They are not universal per-grade maxima.

Example: Grade 4 addition and subtraction up to 4 digits (9 999), multiplication of 2-digit factors (99), division of a 3-digit dividend by a 1-digit divisor (9). These are the sizes the curriculum names, nothing larger.

Practice Centre templates take their ranges as per-question parameters (for example `max`, `dividend`, `factorMax`, `denominators`, `maxFactor`). This stage did not audit each question file's parameters against the proposed limits. That is CRA6 work.

## 7. Source reconciliation

**Checked and recorded in this stage**

| Skill                                   | Grade   | Source (printed page = PDF page)      | Result                                                                                                                                |
| --------------------------------------- | ------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Financial contexts                      | 4, 5, 6 | IP printed p15 = PDF p20              | Corrected (section 1).                                                                                                                |
| Financial contexts                      | 7       | SP printed p14 = PDF p18              | Confirmed (unchanged).                                                                                                                |
| Fractions                               | 7       | SP printed p17 = PDF p21              | Tenths, hundredths and thousandths (compare); unrelated denominators in addition and subtraction; any denominators in multiplication. |
| Equivalent forms                        | 7       | SP printed p18 = PDF p22              | Fractions with one- or two-digit denominators; fraction, decimal and percentage forms.                                                |
| Decimals                                | 7       | SP printed p19 = PDF p23              | Count and compare to at least two decimal places. Calculations not extracted.                                                         |
| Whole numbers                           | 7       | SP printed p13 = PDF p17              | Unchanged (6-digit add/subtract; 4 by 2 multiply and divide).                                                                         |
| Foundation Phase comparing and ordering | 1–3     | FP printed p20 = PDF p25              | 20, 99, 999.                                                                                                                          |
| Foundation Phase add/subtract results   | 1–3     | FP printed p22 = PDF p27              | 20, 99, 999.                                                                                                                          |
| Foundation Phase fraction naming        | 1–2     | FP printed p23 = PDF p28              | Unitary fractions (Grade 1); unitary and non-unitary (Grade 2, list truncated, to verify).                                            |
| Foundation Phase notation               | 1–3     | FP PDF p14                            | Learners not expected to read or write fraction symbols.                                                                              |
| Afrikaans terms                         | 4–6     | KABV IP (registered, sha `6613d07e…`) | finansiële kontekste; gewone breuke; desimale breuke; persentasies; minstens. Pages to confirm.                                       |

**Verification of CRA5C.1 open items:** I confirmed the Intermediate Phase financial rows and the Senior Phase Grade 7 fraction, decimal and percentage rows on the rendered pages. Two pages still need a person's check: the Grade 6 percentage row (printed p16, Grade 6 column) and the Grade 7 "extend to thousandths" line (left column). Both are marked "page to confirm" in the registry.

**Still open**

- Foundation Phase Grade 3 fractions (row 1.17, Grade 3 column).
- Foundation Phase Grade 1–2 money and measurement rows (cents up to 20c, convert rands and cents).
- Foundation Phase multiplication and division ranges, symbols, distractors, worked examples and hints.
- Grade 7 decimal calculations and Grade 7 general percentage operations (the column assignment needs a rendered-page check).
- Grade 4–5 percentages and the remaining notation rows.
- Term-specific restrictions (none extracted).

## 8. Regression tests added

`src/curriculum/numeric-registry.test.ts` (68 tests in this file, 151 in `src/curriculum`):

- Intermediate Phase financial contexts for Grades 4, 5 and 6, with the verbatim quotes and page. No decimal financial rows before Grade 6.
- Foundation Phase comparison and addition bounds (20, 99, 999), their rendered pages, and the place-value coverage.
- The 100 / 200 / 1000 counting values are application safeguards with founder approval and no source; none is recorded as an official maximum.
- Stricter operation bound (Grade 1 addition at 50 refused; count at 50 allowed).
- Fail closed: Grades 4–7 refuse every whole number; a listed operation with no bound is refused; an unlisted operation is missing evidence.
- Lookup by year, curriculum version, term and operation.
- Fractions: denominator relationships by grade, including Grade 7 unrelated denominators with no bound.
- Decimals and percentages, including missing evidence for Grade 7 decimal calculations.
- Pizza Shop candidates and proposed limits are not runtime bounds; each proposal derives from an exact coverage quote.
- Integer cents: parsing, formatting, and half-up percentage rounding.
- Validator: each refusal case (approval, version link, official source, value, gap reason, duplicate).

## 9. Checks run

- `npx vitest run --project unit src/curriculum`: 4 files, 151 tests passed.
- `npx tsc --noEmit`: no errors.
- Full unit suite, `npx eslint`, and `npx prettier --check`: see the commit message for the final results.

## 10. Founder decisions needed

1. Accept or reject the Grade 1 and 2 counting safeguards (100, 200) as application limits.
2. Choose: keep Grade 4–7 whole-number generation blocked until bounds are approved, or approve some of `PROPOSED_OPERATION_LIMITS`.
3. Confirm the Grade 6 percentage page and the Grade 7 "extend to thousandths" column (both marked "page to confirm").
4. Confirm the Pizza Shop provisional ranges stay offline-only until CRA6.

## 11. Not done in this stage

- No database test (the `mission.db.test.ts` deferral stays open).
- No e2e test and no `npm run build`.
- No change to the Practice Centre templates or the question files.
- No change to any curriculum version record, frozen field, or learner record.
- No activation of any curriculum version.
- No change to `learners-mobile-development`.
