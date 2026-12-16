# CRA5C.3: final numerical registry safeguards

Status: **presented for approval.** This is the final architecture and safeguard review before CRA5D. CRA5D and CRA6 have not started.
Branch: `learners-cra5a-academic-calendar`. Starts from commit `a95da84` (CRA5C.2).
Reviewed input: ChatGPT's independent inspection of `a95da84`, and the founder's instruction to resolve each finding.

Nothing was activated, nothing was deployed, the shared database was not touched, and `learners-mobile-development` was not edited.

## 1. Response to each finding

| Finding                                                                                           | Response                                                                                                                                                                                                          | Where                                     |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `objectiveCode` was not used by lookup                                                            | Used. `selectPolicy` reads the code. An objective-specific policy wins if it lists the code. The code must be a maths code (`MA-G{grade}-T{term}-…`), in the same grade, and in the same term if a term is given. | `selectPolicy`, `parseMathsObjectiveCode` |
| Policy chosen by grade and year only                                                              | Replaced. Grade-level policy is used when no objective policy applies. Two policies claiming one objective refuse.                                                                                                | `selectPolicy`                            |
| Valid curriculum version, term, objective, skill and operation required for runtime permission    | `authoriseNumeric` requires all of them. Each missing field refuses on its own.                                                                                                                                   | `RuntimeRequest`, `authoriseNumeric`      |
| Annual reference lookup must be separate from runtime authorisation                               | Two functions. `resolveNumeric` is the reference lookup and never permits generation by itself. `authoriseNumeric` also requires an approved version and an official or founder-accepted bound.                   | `resolveNumeric`, `authoriseNumeric`      |
| Reject mismatched objectives, invalid terms, unapproved versions                                  | Mismatched grade, mismatched term, non-maths code and invalid term (not 1–4) are refused in lookup. Unapproved version is refused at runtime.                                                                     | `selectPolicy`, `authoriseNumeric`        |
| `provisional_offline` must not become a runtime permission                                        | Refused in `authoriseNumeric`, and tested. The validator still keeps the approval off official rules.                                                                                                             | `authoriseNumeric`                        |
| Do not compare incompatible measurements for the strictest bound                                  | Bounds are compared only within one measure. With no measure stated and bounds of several measures, the lookup refuses. A `decimal_places` value is never compared with a range.                                  | `resolveNumeric`                          |
| Keep operand, result, denominator and decimal restrictions separate                               | New `role` (operand, result, any) on each limit. Operation-specific and role-specific bounds are kept apart. A result bound does not limit operands. Denominator and decimal rules keep their own measures.       | `Limit.role`, `resolveNumeric`            |
| Negative regression tests for each safeguard                                                      | Added (section 5).                                                                                                                                                                                                | `numeric-registry.test.ts`                |
| Verify CAPS Intermediate Phase percentages (printed p16, PDF p21)                                 | Verified on the rendered PDF page. The Grade 6 column reads "Percentages: Find percentages of whole numbers."                                                                                                     | section 2                                 |
| Verify Grade 7 fractions to thousandths (printed p17, PDF p21)                                    | Verified. "Extend to thousandths" is in the Grade 7 column.                                                                                                                                                       | section 2                                 |
| Verify Grade 7 percentages (printed p18, PDF p22)                                                 | Verified: percentage of part of a whole; percentage increase or decrease; contextual problems; financial contexts. Registered as coverage.                                                                        | section 2                                 |
| Verify Grade 7 decimals (printed p19, PDF p23)                                                    | Verified: addition and subtraction to three places; multiplication by whole numbers to three places; by decimals (two by one); division by whole numbers to three places. Registered as coverage.                 | section 2                                 |
| Preserve coverage vs maximum distinction                                                          | Every new row is `official_coverage` with no value used as a bound. A test checks that every Grade 7 decimal and percentage coverage row returns `confirmed_no_bound`.                                            | tests                                     |
| Strengthen money helpers against unsafe integers and overflow                                     | Ceiling of R999 999 999.99 on every helper. Safe-integer checks. BigInt for the percentage product. Parsing by string, with no floating point.                                                                    | section 4                                 |
| Document percentage rounding and test boundaries                                                  | Half up, documented and tested at the boundaries (0.5, 0.4999, the ceiling, 10 000%).                                                                                                                             | section 4                                 |
| Afrikaans decimal comma, English decimal point, same value                                        | `randToCents` accepts both. `centsToRandText(cents, "af")` gives "R12,50". The stored number is unchanged.                                                                                                        | section 4                                 |
| Document unresolved Foundation Phase and other gaps                                               | Recorded in `docs/specs/numeric-registry.md`, "Gaps: missing evidence, not permission". Each is `not_yet_sourced` with a reason. No limit invented.                                                               | section 3                                 |
| Full Practice Centre reconciliation, term restrictions and template validation may remain in CRA6 | Left for CRA6. The architecture blocks unverified generation in the meantime.                                                                                                                                     | section 6                                 |

## 2. Source verification (rendered PDF pages, checked in this stage)

Each page was extracted with `pdftotext -layout` from the repository copy.

| Claim                                                                       | Repository file                                        | PDF page | Printed page | Result                                                                                                                |
| --------------------------------------------------------------------------- | ------------------------------------------------------ | -------- | ------------ | --------------------------------------------------------------------------------------------------------------------- |
| Grade 6: find percentages of whole numbers                                  | `docs/sources/CAPS_IP_Mathematics_Gr4-6_2011.pdf`      | 21       | 16           | Confirmed. "Percentages • Find percentages of whole numbers" in the Grade 6 column.                                   |
| Grade 7: fractions extend to thousandths                                    | `docs/sources/caps/CAPS_SP_Mathematics_Gr7-9_2011.pdf` | 21       | 17           | Confirmed. "Extend to thousandths" in the Grade 7 column.                                                             |
| Grade 7: percentages (part of a whole, increase/decrease, contexts)         | same                                                   | 22       | 18           | Confirmed.                                                                                                            |
| Grade 7: decimals (three places, multiplication, division by whole numbers) | same                                                   | 23       | 19           | Confirmed.                                                                                                            |
| Grade 7: division of decimals by decimals                                   | same                                                   | 23       | 19           | Not in the Grade 7 column. It is in Grade 8 (`Divide decimal fractions by decimal fractions`). Refused as not listed. |

Earlier pages used in CRA5C.1 and CRA5C.2 were not re-checked in this stage, except where a rule was changed.

## 3. Gaps (documented, not invented)

Gaps are recorded as `not_yet_sourced` or as a checked empty row. Each refuses generation.

- Foundation Phase (Grades 1–3): multiplication and division ranges, operands, results, distractors, worked examples and hints, and term-specific restrictions. Not extracted. CRA6.
- Foundation Phase money and measurement rows (Grades 1–3). Not extracted. CRA6.
- Foundation Phase Grade 3 fraction row, and Grades 1–3 decimal and percentage rows. Not extracted. CRA6.
- Grade 4–5 percentages. Not extracted. CRA6.
- Grade 7 division of decimals by decimals: not in the Grade 7 column (Grade 8). Refused as not listed.
- Term-specific restrictions: none extracted. Every rule currently applies to all terms.
- KABV page numbers for the Afrikaans terms: to confirm.

## 4. Money (integer cents, approved rule)

- Ceiling: `MAX_RAND_CENTS` = 99 999 999 999 (R999 999 999.99). A technical ceiling for the helpers. It is not a curriculum limit.
- `randToCents`: string parsing only. Accepts "12", "12.5", "12.50", "12,50". Refuses: rand sign, thousands separators, three decimals, negatives, empty, text over 14 characters, and amounts over the ceiling.
- `centsToRandText(cents, locale)`: "en" gives `R12.50`, "af" gives `R12,50`. No thousands separators. Refuses non-integers, negatives, unsafe numbers and amounts over the ceiling.
- `percentOfCents(cents, percentHundredths)`: ROUND HALF UP to whole cents, using BigInt. `percentHundredths` is the percentage times 100, up to `MAX_PERCENT_HUNDREDTHS` = 1 000 000 (10 000%). Returns null when out of range or when the result is not a safe integer.
- Boundary tests: 0.5 rounds up; 0.4999 rounds down; the largest amount at 1% gives 1 000 000 000 cents; the largest amount at 10 000% gives exact `MAX × 100`; each out-of-range input returns null.

## 5. Bugs found during this stage

- **Fail-open operation filter (fixed).** When no operation was given, the lookup kept only rules with no operation. A general Grade 1 whole-number query therefore ignored the 20 and 99 operation ranges and was bounded only by the 100 safeguard. A query with no operation now applies every rule for the skill, and the strictest wins. A regression test checks Grade 1 general queries are bounded by 20. Two CRA5C.2 tests had relied on the old behaviour and were updated to state the rule explicitly.
- **Unclear reason text (fixed).** One test expected "not linked"; the refusal reads "is linked to curriculum version". Test corrected.
- **Round trip with a rand sign (test fixed).** `centsToRandText` gives "R…", which the parser correctly refuses. The test now strips the display sign before parsing. The parser is unchanged.

## 6. Regression tests added (CRA5C.3)

Groups in `numeric-registry.test.ts`:

- Objective-specific selection: grade-mismatched objective; term-mismatched objective; invalid terms (0, 5, 1.5); non-maths code; two policies claiming one objective; objective-specific policy applies only to its own code.
- Measure separation: refuses when several measures and no measure stated; returns only the asked measure; no bound of the asked measure gives `confirmed_no_bound`.
- Operand and result: result bound does not limit operands; result bound limits results; no role stated applies every bound; result-only bound leaves operands unbounded; `checkWholeNumber` applies its role; general Grade 1 query bounded by 20.
- Runtime permission: refused on the live registry (no approved version); coverage-only refused; linked bound permitted; unlinked bound refused; provisional offline refused; founder-accepted permitted only through an approved version; unknown version refused; each missing runtime field refused; objective in another term refused.
- Source findings: Grade 6 percentages page; Grade 7 thousandths page; Grade 7 percentage rows page; Grade 7 decimal rows and their values; division of decimals by decimals refused; every Grade 7 decimal and percentage coverage row is `confirmed_no_bound`.
- Money: parsing, refusal and boundaries; formatting and round trip; refusal of invalid formatting input; half-up rounding; exact large values; out-of-range inputs.
- Validator: objective code of another grade; grade scope listing codes; non-maths code; no-measure rule with a value; application limit without value; role on a non-range rule; live registry still valid.

## 7. Validation

Run on `learners-cra5a-academic-calendar` after these changes:

- `npm run format:check` equivalent (`npx prettier --check .`): clean.
- `npm run lint`: clean.
- `npm run typecheck` (prisma generate, next typegen, tsc): clean.
- `npx vitest run --project unit` (full unit suite): 96 files, 2,897 tests passed (CRA5C.2 was 2,851). The curriculum folder: 4 files, 197 tests.
- `npx prettier --check .`: clean. `npx eslint .`: clean.
- Not run: `npm run build` and `npm run test:e2e` (the e2e suite needs a database); `npm run test:db` (needs `TEST_DATABASE_URL`, which is not available here). The numeric registry is not imported by any route or page, so the build and e2e are not expected to be affected. This is an inference, and it is stated as one.

## 8. What is not done

- No curriculum version was activated or approved. Runtime generation is refused until a founder decision approves a version.
- No question, template, objective, skill identity or learner record was changed.
- The Practice Centre templates have not been checked against the proposed limits, and `src/practice/maths/grade-range-guards.test.ts` still checks 100 / 200 / 1000 without the operation-specific bounds. Both are CRA6.
- No database change, no deployment, and no edit to `learners-mobile-development`.

## 9. Founder decisions needed before CRA5D

1. Accept the CRA5C.3 architecture: two functions (reference lookup and runtime authorisation), objective-specific policy selection, measure and role separation, and the fail-closed operation rule.
2. Confirm that runtime generation stays refused until a curriculum version is approved. Nothing in the registry is approved today.
3. Confirm the Grade 1–3 application safeguards (100, 200, 1000) as founder-accepted. They are refused at runtime until they are linked to an approved version.
4. Confirm the money ceiling of R999 999 999.99 for the helpers. It is a technical ceiling, not a curriculum rule.

## Update after CRA5D (read-only)

The five safeguards raised after CRA5C.3 are implemented in CRA5D. Acceptance criteria and test names: `docs/specs/cra5d-acceptance-criteria.md`.

- `percentOfCents` now also refuses a **result** above `MAX_RAND_CENTS`. Section 4 above described the input check only; the result check is the addition.
- `authoriseNumeric` now uses `isUsable` and the activation blockers, and checks year, grade and subject. Objective membership is required.
- Objective policies add to grade-level limits. Term-specific operations are refused in terms where they are not listed, and a missing term stops the lookup when a term-restricted rule applies.
