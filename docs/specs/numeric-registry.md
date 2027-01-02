# Numerical policy registry (CRA5C, corrected through CRA5C.3)

Status: implemented for review on `learners-cra5a-academic-calendar`. **Awaiting founder approval of CRA5C.3 before CRA5D.** No question, template, skill identity or learner record was changed. No curriculum was activated.

Code: `src/curriculum/numeric-registry.ts` (policies, lookup, runtime authorisation, money helpers, checks), `src/curriculum/numeric-registry.test.ts` (197 curriculum tests at this stage).
Source reconciliation: `docs/specs/cra5c1-source-reconciliation.md` (CRA5C.1), `docs/specs/cra5c2-skill-policy-reconciliation.md` (CRA5C.2), `docs/specs/cra5c3-final-safeguards.md` (CRA5C.3, the final safeguard review).

## Two different questions

The registry answers two questions. Neither answer alone allows generation.

1. **Annual reference lookup** — `resolveNumeric(context, policies?)`. What the curriculum records for a context. It returns:

| Result               | Meaning                                                                                                                                | Generation                |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `bounded`            | A bound of the measure asked for applies (official maximum, or a founder-accepted application limit).                                  | Not by itself. See below. |
| `confirmed_no_bound` | Checked: the curriculum lists the operation, but records no bound for it (or for this measure or role).                                | **Refused.**              |
| `missing_evidence`   | Not checked, the year is not covered, the version is not linked, the term or objective does not match, or the operation is not listed. | **Refused.**              |

2. **Runtime generation authorisation** — `authoriseNumeric(request, policies?, versions?)`. Every field of `RuntimeRequest` is required: curriculum version, term (1–4), objective code, operation, measure and role. It permits generation only when:
   - the curriculum version is in the registry and usable (active, approved, every gate passed, quality evidence complete, an official source), and covers the year, grade and maths (CRA5D);
   - the objective code is verified as a member of that version in `VERIFIED_OBJECTIVE_MEMBERSHIP` (empty today, so every request is refused, CRA5D);
   - the lookup is `bounded` for the measure and role asked for;
   - the strictest bound is an official maximum or a **founder-accepted** application limit. A `provisional_offline` value is never a permission.

A missing record is never permission. `checkWholeNumber(grade, n, operation?, role?)` is a lookup and fails closed.

## Context fields

| Field                                          | Used for                                                                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `academicYear`                                 | Only the policy for that year applies.                                                                                                                  |
| `grade`                                        | The grade-level policy. An objective code must belong to the same grade.                                                                                |
| `objectiveCode` (for example `MA-G7-T1-01-02`) | An objective-specific policy wins if it lists the code. The code must be a maths code, in the same grade and, if a term is given, the same term.        |
| `term` (1–4)                                   | Term-restricted rules. A term outside 1–4 is refused.                                                                                                   |
| `curriculumVersionId`                          | The policy must be linked to this version.                                                                                                              |
| `skill`, `operation`                           | The operation must be listed for the skill. With no operation stated, **every** rule for the skill applies (strictest wins).                            |
| `measure`                                      | Only bounds of this measure are compared. Bounds of different measures are never compared with one another. Without a measure, several measures refuse. |
| `role` (`operand` / `result`)                  | A result bound does not limit operands, and an operand bound does not limit results. With no role, every bound applies.                                 |

## Kinds of rule (never mixed)

| Basis                  | Meaning                                                                       | Limits generation?                                             |
| ---------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `official_maximum`     | The official document sets a ceiling for an operation                         | Yes                                                            |
| `official_coverage`    | The document says "at least" or lists what is expected                        | No. Coverage is never a ceiling.                               |
| `official_restriction` | The document says learners are not expected to do something                   | Generators avoid it                                            |
| `application_limit`    | An app choice, with an approval (`founder_accepted` or `provisional_offline`) | Only if founder-accepted, and only through an approved version |
| `founder_decision`     | A decision the founder has made (× sign, integer cents)                       | Per decision                                                   |

Each `Limit` also has a `measure` (digits, range, denominator_max, denominator_digits, decimal_places, none) and a `role` (operand, result, any; a role other than `any` only on a range rule).

## Sources and pages

- Every official limit carries a quote and a registered source (curriculum version record or `REFERENCE_SOURCES`).
- Registered and checksummed: CAPS Foundation Phase Grades R–3 (English, 2011); CAPS Intermediate Phase Grades 4–6 (2011); KABV Intermediate Phase Wiskunde Grades 4–6 (Afrikaans, 2011); CAPS Senior Phase Grades 7–9 (2011).
- Reference only: Circular S19 of 2026 (sequencing; no numeric rule cites it).
- Pages: `printed pN (PDF pM)`, checked against the rendered file. Foundation Phase, Intermediate Phase: printed = PDF − 5. Senior Phase: printed = PDF − 4.

## Current policy summary

### Whole numbers

| Grade | Generation bound (general)                                                          | Operation-specific bounds                                                                                       | Curriculum coverage                                                                                        |
| ----- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1     | 100 application safeguard (founder accepted; applies where no stricter rule exists) | Comparing and ordering to **20** (operand); add/subtract results to **20** (result). Official, PDF p25 and p27. | Count to at least 50 objects; place value to 20                                                            |
| 2     | 200 application safeguard (founder accepted)                                        | Comparing and ordering to **99** (operand); add/subtract results to **99** (result)                             | Count to at least 200 objects; place value to 99                                                           |
| 3     | 1000 application safeguard (founder accepted)                                       | Comparing and ordering to **999** (operand); add/subtract results to **999** (result)                           | Count to at least 1000 objects; place value to 999                                                         |
| 4     | None                                                                                | None                                                                                                            | Representation 4-digit; add/subtract 4 digits; multiply 2-digit by 2-digit; divide 3-digit by 1-digit      |
| 5     | None                                                                                | None                                                                                                            | Representation 6-digit; add/subtract 5 digits; multiply and divide 3-digit by 2-digit                      |
| 6     | None                                                                                | None                                                                                                            | Representation 9-digit; add/subtract 6 digits; multiply and divide 4-digit by 3-digit; multiple operations |
| 7     | None                                                                                | None                                                                                                            | Add/subtract 6-digit; multiply 4-digit by 2-digit; divide 4-digit by 2-digit                               |

A general Grade 1 whole-number query with no operation is bounded by **20** (the strictest), not 100. This is the fail-closed rule from CRA5C.3.

Grades 4–7 refuse every whole-number generation until a bound is approved. The proposed limits in `PROPOSED_OPERATION_LIMITS` are for the founder to decide. They are not enforced.

### Fractions

- Grade 4: compare denominators halves to eighths (a listed set). Same-denominator addition. Division and fractions equivalence.
- Grade 5: compare to at least twelfths. Same-denominator addition and subtraction, mixed numbers, fractions of whole numbers, equivalent forms where one denominator is a multiple of the other.
- Grade 6: compare tenths and hundredths. Addition and subtraction only where one denominator is a multiple of the other. Equivalent forms with one- or two-digit denominators.
- Grade 7: compare to tenths, hundredths and **thousandths** (SP printed p17 = PDF p21, checked in CRA5C.3). Addition and subtraction extended to **unrelated denominators**. Multiplication with any denominators. Equivalent forms with one- or two-digit denominators.
- Grade 1: naming unitary fractions. Grade 2: naming unitary and non-unitary fractions (list truncated in the extraction; verify).
- Grade 3 Foundation Phase fractions: **not yet extracted** (gap, see below).

### Decimals

- Grades 4 and 5: checked; no decimal expectation. Nothing is generated.
- Grade 6: at least two decimal places (count, compare, add and subtract); multiply by 10 and 100; problems in context and in financial contexts.
- Grade 7 (SP printed p19 = PDF p23, checked in CRA5C.3). All coverage, no bound:
  - count, compare, place value and rounding extended to at least **three** decimal places (rounding to two);
  - addition and subtraction to at least **three** decimal places;
  - multiplication of decimals to at least **three** places by whole numbers;
  - multiplication of decimals to at least **two** places by decimals to at least **one** place (the second factor is recorded in the note, not as a separate value);
  - division of decimals to at least **three** places by whole numbers;
  - financial contexts.
  - **Not listed for Grade 7** (refused as not listed): division of decimal fractions by decimal fractions. It appears in the Grade 8 column.

### Percentages

- Grade 6 (IP printed p16 = PDF p21, checked in CRA5C.3): finding percentages of whole numbers. Coverage only. Percentage change is not sourced for Grade 6.
- Grade 7 (SP printed p18 = PDF p22, checked in CRA5C.3): revision of finding percentages of whole numbers; the percentage of part of a whole; percentage increase or decrease of whole numbers; contextual percentage problems; financial contexts (printed p18 = PDF p22, financial row). Coverage only, no bound.
- Grades 4 and 5: not yet extracted.

### Money and financial contexts

- **Grades 4 and 5:** financial contexts with whole numbers (Topic 1.1, Solving problems; printed p15 = PDF p20).
- **Grade 6:** financial contexts with whole numbers and decimal fractions (same row).
- **Grade 7:** profit, loss, discount; budgets; accounts; loans; simple interest, with whole numbers, percentages and decimal fractions (printed p18 = PDF p22).
- Money is stored and paid as integer cents (founder decision, approved, CRA5C.2). See "Money helpers" below.

### Notation

- Grades 1–3: learners are not expected to read or write fraction symbols (FP PDF p14). Official restriction.
- All grades: multiplication is written with ×, never a letter x between numbers (founder decision).
- Other symbol expectations: not yet extracted.

## Money helpers (CRA5C.3)

- Every amount is an integer number of cents. The largest amount the helpers accept is `MAX_RAND_CENTS` = 99 999 999 999 cents (R999 999 999.99). This is a technical ceiling for the helpers, not a curriculum limit.
- `randToCents(text)` takes "12", "12.5", "12.50" or "12,50". The Afrikaans decimal comma and the English decimal point give the same value. Refused: a rand sign, thousands separators, a third decimal place, negatives, empty or oversize text, and amounts above the ceiling. It uses string arithmetic, not floating point.
- `centsToRandText(cents, locale = "en")` returns "R12.50" (English) or "R12,50" (Afrikaans). Only the decimal mark changes; the stored value does not. No thousands separators. Refused: non-integers, negatives, unsafe numbers and amounts above the ceiling.
- `percentOfCents(cents, percentHundredths)` rounds **half up** to whole cents, so a half cent goes to the higher cent (0.5 → 1, 0.4999 → 0). The percentage is given times 100 (12.5% = 1250). It is calculated with BigInt, so the product cannot lose precision. The percentage ceiling is `MAX_PERCENT_HUNDREDTHS` (10 000%). Out-of-range inputs return null, and so does a result above `MAX_RAND_CENTS` (CRA5D), so a percentage can never produce an amount the helpers cannot show.

## Gaps: missing evidence, not permission (CRA5C.3)

Each gap is recorded as `not_yet_sourced` with a reason, so it refuses generation. No limit has been invented for any of them.

| Area                                      | Gap                                                                                                                      | Status                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| Foundation Phase multiplication           | Operation ranges, operands, results, distractors, worked examples and hints for Grades 1–3 multiplication, not extracted | Not extracted (CRA6)     |
| Foundation Phase division                 | As above, for division                                                                                                   | Not extracted (CRA6)     |
| Foundation Phase money                    | Grade 1 (cents up to 20c, measurement), Grade 2 and Grade 3 (rands and cents) rows                                       | Not extracted (CRA6)     |
| Foundation Phase measurement              | Not in the registry (measurement is in the templates)                                                                    | Not extracted (CRA6)     |
| Foundation Phase fractions                | Grade 3 fraction row                                                                                                     | Not extracted (CRA6)     |
| Foundation Phase decimals and percentages | Grades 1–3                                                                                                               | Not extracted (CRA6)     |
| Grade 4–5 percentages                     | Not extracted                                                                                                            | Not extracted (CRA6)     |
| Grade 4–5 decimal calculations            | Checked: no expectation beyond coverage recorded                                                                         | Checked, nothing bounded |
| Term restrictions                         | No term-specific restriction has been extracted. Every rule applies to all terms unless a rule says otherwise.           | Not extracted (CRA6)     |
| Symbol rows                               | Other notation rows                                                                                                      | Not extracted (CRA6)     |
| KABV page numbers                         | The Afrikaans terms in `AFRIKAANS_TERMS` have pages to confirm                                                           | To confirm               |

## Pizza Shop candidates

The Pizza Shop denominator ranges are kept as **provisional offline generator settings** (`APPLICATION_CANDIDATES`, status `provisional_offline`). They are not live curriculum permissions. Runtime authorisation refuses them, and the lookup never returns them. The Grade 7 range of 2 to 12 is not sourced, although CAPS allows unrelated denominators from Grade 7.

## Afrikaans terminology

`AFRIKAANS_TERMS` lists the KABV terms used for the rows above: finansiële kontekste, gewone breuke, desimale breuke, persentasies, minstens. Pages are to be confirmed on the rendered KABV file.

## Checks

- `resolveNumeric(context, policies?)`: the annual lookup described above.
- `authoriseNumeric(request, policies?, versions?, membership?)`: runtime permission, which refuses unless the version is usable, the objective is verified in it, and the bound is official or founder-accepted.
- `selectPolicy(context, policies?)`: the one policy for a context. It refuses a mismatched objective, a mismatched term, a non-maths code, and two policies claiming one objective.
- `checkWholeNumber(grade, n, operation?, role?)`: lookup-based, fails closed.
- `validateNumericRegistry()`: refuses: an official limit without a quote or registered source; an official maximum without a value; an application limit without an approval, with an official source, or without a value; an approval on an official rule; an unknown version id; a gap without a reason; duplicate policies; objective scope without codes; grade scope with objective codes; an objective code that is not a maths code, or belongs to another grade; a rule with no measure that has a value; a role other than `any` on a non-range rule.
- `randToCents`, `centsToRandText`, `percentOfCents`: integer cents only, with the ceilings above.
- `findAsciiMultiplication(text)`: flags a letter x between digits.

## Regression check of existing content

- Grades 1–3: the existing guard `src/practice/maths/grade-range-guards.test.ts` checks numbers against 100 / 200 / 1000. Those are application safeguards, not official ceilings. The operation-specific checks (20 / 99 / 999) are not yet wired into that guard (CRA6).
- Grades 4–7: no bound is recorded, so no generator output is checked against one.
- Templates: the Practice Centre templates take their ranges as per-question parameters. They have **not** been audited against the proposed operation limits or the Grade 7 decimal and percentage coverage. That is CRA6.
- Notation: no letter x between digits in the maths question templates in an earlier scan.

## Open items (CRA6 or the founder)

1. Founder: approve or reject the Grade 1–3 counting safeguards (100, 200, 1000) as application limits. Approved in principle at CRA5C.2; they are still refused at runtime until a version is approved and linked.
2. Founder: decide the Grade 4–7 operation bounds (proposed in `PROPOSED_OPERATION_LIMITS`), or leave generation blocked.
3. Extract the gaps in the table above.
4. Term-specific restrictions: none extracted.
5. Map operations to objective codes across the topic maps (the code format and grade and term check are in place).
6. Link curriculum versions to each numeric policy. Grades 1–3 and 5 have no version record linked yet, so runtime generation for them is refused.
7. Approve a curriculum version. Only then can `authoriseNumeric` permit anything. That is a founder decision and is not part of CRA5C.

## What this does not do

- No question, template, objective, skill identity or learner record changed.
- No curriculum activated. No database change. No deployment. No change to `learners-mobile-development`.
- No educator or founder approval recorded. Educator feedback is optional and is not a gate.

## CRA5D changes (read-only stage)

- **Authorisation** now uses `isUsable` and `activationBlockers` on the full version record, not a status check. It also checks academic year, grade and the `MATH` subject.
- **Objective membership** is required. `VERIFIED_OBJECTIVE_MEMBERSHIP` is empty, so runtime stays refused.
- **Objective policies** add to the grade-level rules and never replace them. Grade-level evidence must be sourced.
- **Term rules**: an operation listed only for other terms is refused. With no term stated, a term-restricted rule that applies stops the lookup and asks for the term.
- **Money**: `percentOfCents` refuses a result above `MAX_RAND_CENTS`.
- **Report**: `src/curriculum/numeric-registry-report.ts` (pure, read-only). Acceptance criteria: `docs/specs/cra5d-acceptance-criteria.md`. Open source and content items: `docs/specs/cra6-reconciliation-register.md`.
