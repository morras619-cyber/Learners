# CRA5D acceptance criteria: numeric registry safeguards and read-only report

Status: implemented on `learners-cra5a-academic-calendar` after CRA5C.3 (`18e4a41`). Read-only
scope: no database change, no curriculum activation, no approval, no CRA5E.

## 1. Scope

- Code: `src/curriculum/numeric-registry.ts`, `src/curriculum/numeric-registry.test.ts`, and the new pure report
  `src/curriculum/numeric-registry-report.ts`.
- Not in scope: database columns (CRA5E, needs approval), activating any curriculum version, approving any
  version, changing `src/practice/maths/*` templates, changing the shared database, deploying.

## 2. Founder decisions this stage relies on (recorded, not re-decided)

1. Annual curriculum reference lookup (`resolveNumeric`) is separate from runtime authorisation (`authoriseNumeric`).
2. Objective-specific policies exist, and numerical measures, operand bounds and result bounds are kept apart.
3. Unverified runtime generation stays blocked.
4. 100, 200 and 1000 are conservative Grade 1–3 application safeguards. They are not universal CAPS ceilings.
5. Integer-cent money, exact arithmetic and half-up percentage rounding.
6. R999 999 999.99 is a technical monetary ceiling. It is not a curriculum requirement.

## 3. The five ChatGPT safeguards

| #   | Safeguard                                                         | Acceptance criterion                                                                                                                                                                                                                                                       | Where enforced                            | Test (in `numeric-registry.test.ts`)                                                                   |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1   | Full version approval and activation, not `status === "approved"` | `authoriseNumeric` refuses unless `isUsable(record)` is true and `activationBlockers(record)` is empty. It also requires the record's academic year, grade list and subject list (`MATH`) to match the request.                                                            | `authoriseNumeric`                        | "CRA5D: runtime safeguards" 1 and 1b (gate, inactive, retired, year, grade, subject, quality evidence) |
| 2   | Objective membership inside the selected version                  | A well-formed code is not enough. `authoriseNumeric` refuses unless `VERIFIED_OBJECTIVE_MEMBERSHIP[versionId]` contains the code. The map is empty today, so every objective is refused.                                                                                   | `authoriseNumeric`, `ObjectiveMembership` | 2 and 2b                                                                                               |
| 3   | Objective policies cannot override grade restrictions             | When an objective-scope policy is selected, its limits are added to the grade-level limits. A grade-level bound or restriction always still applies. If grade-level evidence for the skill is not sourced, lookup refuses.                                                 | `resolveNumeric`                          | 3, 3b, 3c                                                                                              |
| 4   | Term-specific operations get no permission from general bounds    | An operation must be listed in the requested term. An operation listed only for other terms is refused with "not available in term n". If the term is not stated and a term-restricted rule applies, lookup refuses and asks for the term, so no rule is silently dropped. | `resolveNumeric`                          | 4, 4b, 4c                                                                                              |
| 5   | `percentOfCents` enforces the ceiling on its result               | A result above `MAX_RAND_CENTS` returns null, not a large number. A result exactly at the ceiling is allowed.                                                                                                                                                              | `percentOfCents`                          | "refuses a result above the money ceiling" and "allows a result exactly at the ceiling"                |

## 4. Money

- Amounts are integer cents (`MAX_RAND_CENTS` = 99 999 999 999 cents = R999 999 999.99).
- Input and output are both checked. `randToCents` and `percentOfCents` refuse out-of-range values; `centsToRandText` refuses non-integers and out-of-range values.
- Percentages are in hundredths; the largest percentage accepted is `MAX_PERCENT_HUNDREDTHS` (10 000%).
- Rounding is half up, calculated with BigInt.

## 5. Read-only report (CRA5D tooling)

- `numericRegistryReport()` returns one row per grade and skill, with: sourced or not, number of rules, number of bounds, and `runtime: "blocked"`.
- `numericReportSummary()` adds up the rows.
- Pure: no database, no clock, no environment variables. It grants no permission.
- Tests: one row per grade and skill, every row blocked, totals add up, coverage-only skills have no bound, and a grade with no policy reports as not sourced.

## 6. Runtime stays blocked until CRA6 evidence exists

Runtime generation remains refused for every request, for three independent reasons:

1. No curriculum version is approved or active (the live 2027 records are `draft` and inactive; the 2026 legacy record is grandfathered and has no maths numeric policy link).
2. `VERIFIED_OBJECTIVE_MEMBERSHIP` is empty, so no objective is verified in any version.
3. Term-specific restrictions have not been extracted from the sources (see the CRA6 register).

Lifting any of these needs CRA6 evidence and a founder decision. None of it is part of CRA5D.

## 7. Checks run for this stage

- `npx prettier --check .`
- `npx eslint .`
- `npm run typecheck`
- `npx vitest run --project unit` (full suite)
- `npx vitest run --project unit src/curriculum`

Not run: `npm run build` and `npm run test:e2e` (the numeric registry is not imported by any route), and `npm run test:db` (needs an isolated `TEST_DATABASE_URL`; the shared database is not used).

## 8. Open items for the founder

- Confirm the approach in section 6 (runtime stays blocked until CRA6 evidence).
- The CRA6 register (`docs/specs/cra6-reconciliation-register.md`) lists the source and content items still open.
