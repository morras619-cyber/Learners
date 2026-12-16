# Numerical policy registry (CRA5C, corrected in CRA5C.1 and CRA5C.2)

Status: implemented for review on `learners-cra5a-academic-calendar`. **Presented for founder approval. CRA5D and CRA6 have not started.** No question, template, skill identity or learner record was changed. No curriculum was activated.

Code: `src/curriculum/numeric-registry.ts` (policies, lookup and checks), `src/curriculum/numeric-registry.test.ts`.
Source reconciliation: `docs/specs/cra5c1-source-reconciliation.md` (CRA5C.1) and `docs/specs/cra5c2-skill-policy-reconciliation.md` (CRA5C.2).

## What the registry answers

Each question is asked with a context: academic year, grade, skill, operation, term, curriculum version and (later) objective. The lookup `resolveNumeric(context)` returns one of four results:

| Result               | Meaning                                                                         | Generation                         |
| -------------------- | ------------------------------------------------------------------------------- | ---------------------------------- |
| `bounded`            | A bound applies (official maximum, or a founder-accepted application limit).    | Allowed up to the strictest bound. |
| `confirmed_no_bound` | Checked: the curriculum lists the operation, but no bound is recorded.          | **Refused.**                       |
| `missing_evidence`   | Not checked, the year or version is not linked, or the operation is not listed. | **Refused.**                       |

A missing record is never permission. `checkWholeNumber(grade, n, operation?)` uses the same lookup and fails closed.

## Kinds of rule (never mixed)

| Basis                  | Meaning                                                                       | Limits generation?            |
| ---------------------- | ----------------------------------------------------------------------------- | ----------------------------- |
| `official_maximum`     | The official document sets a ceiling for an operation                         | Yes                           |
| `official_coverage`    | The document says "at least" or lists what is expected                        | No                            |
| `official_restriction` | The document says learners are not expected to do something                   | Generators avoid it           |
| `application_limit`    | An app choice, with an approval (`founder_accepted` or `provisional_offline`) | Yes, only if founder-accepted |
| `founder_decision`     | A decision the founder has made (× sign, integer cents)                       | Per decision                  |

## Sources and pages

- Every official limit carries a quote and a registered source (curriculum version record or `REFERENCE_SOURCES`).
- Registered and checksummed: CAPS Foundation Phase Grades R–3 (English, 2011); CAPS Intermediate Phase Grades 4–6 (2011); KABV Intermediate Phase Wiskunde Grades 4–6 (Afrikaans, 2011); CAPS Senior Phase Grades 7–9 (2011).
- Reference only: Circular S19 of 2026 (sequencing; no numeric rule cites it).
- Pages: `printed pN (PDF pM)` where both were checked against the rendered file. Foundation Phase: printed = PDF − 5 (checked on PDF p25, p27, p28). Intermediate Phase: printed = PDF − 5 (checked on PDF p20). Senior Phase: printed = PDF − 4 (checked on PDF p18, p21, p23).

## Current policy summary

### Whole numbers

| Grade | Generation bound (general)                                                      | Operation-specific bounds                                                                    | Curriculum coverage                                                                                        |
| ----- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1     | 100 counting safeguard (application, founder accepted, not an official ceiling) | Comparing and ordering to **20**; add/subtract results to **20** (official, PDF p25 and p27) | Count to at least 50 objects; place value to 20                                                            |
| 2     | 200 counting safeguard                                                          | Comparing and ordering to **99**; add/subtract results to **99**                             | Count to at least 200 objects; place value to 99                                                           |
| 3     | 1000 counting safeguard                                                         | Comparing and ordering to **999**; add/subtract results to **999**                           | Count to at least 1000 objects; place value to 999                                                         |
| 4     | None                                                                            | None                                                                                         | Representation 4-digit; add/subtract 4 digits; multiply 2-digit by 2-digit; divide 3-digit by 1-digit      |
| 5     | None                                                                            | None                                                                                         | Representation 6-digit; add/subtract 5 digits; multiply and divide 3-digit by 2-digit                      |
| 6     | None                                                                            | None                                                                                         | Representation 9-digit; add/subtract 6 digits; multiply and divide 4-digit by 3-digit; multiple operations |
| 7     | None                                                                            | None                                                                                         | Add/subtract 6-digit; multiply 4-digit by 2-digit; divide 4-digit by 2-digit                               |

Grades 4–7 therefore refuse every whole-number generation until a bound is approved. The proposed operation limits in `PROPOSED_OPERATION_LIMITS` (derived from the "at least N digits" coverage) are for the founder to decide. They are not enforced.

**Correction (CRA5C.1):** the 9-digit expectation is Grade 6 only.

**Correction (CRA5C.2):** 100, 200 and 1000 are conservative application safeguards, not official ceilings. The official Foundation Phase ranges are the operation-specific ones (20, 99, 999).

### Fractions

- Grade 4: compare denominators halves to eighths (a listed set). Same-denominator addition. Division and fractions equivalence.
- Grade 5: compare to at least twelfths. Same-denominator addition and subtraction, mixed numbers, fractions of whole numbers, equivalent forms where one denominator is a multiple of the other.
- Grade 6: compare tenths and hundredths. Addition and subtraction only where one denominator is a multiple of the other. Equivalent forms with one- or two-digit denominators.
- Grade 7: compare to tenths, hundredths and thousandths. Addition and subtraction extended to **unrelated denominators**. Multiplication with any denominators. Equivalent forms with one- or two-digit denominators.
- Grade 1: naming unitary fractions (halves, quarters, thirds, fifths). Grade 2: naming unitary and non-unitary fractions (list truncated in the extraction; verify).
- Grade 3 Foundation Phase fractions: not yet extracted.

### Decimals

- Grades 4 and 5: checked; no decimal expectation. Nothing is generated.
- Grade 6: at least two decimal places (count, compare, add and subtract); multiply by 10 and 100; problems in context and in financial contexts.
- Grade 7: count and compare to at least two decimal places. Calculations are **missing evidence** (not yet extracted). Financial contexts recorded.

### Percentages

- Grade 6: percentages of whole numbers (page to confirm). Percentage change not sourced.
- Grade 7: percentages in financial contexts (printed p14 = PDF p18). General percentage operations are missing evidence until checked on the rendered Grade 7 column.

### Money and financial contexts

- **Grades 4 and 5:** financial contexts with whole numbers (Topic 1.1, Solving problems; printed p15 = PDF p20).
- **Grade 6:** financial contexts with whole numbers and decimal fractions (same row).
- **Grade 7:** profit, loss, discount; budgets; accounts; loans; simple interest, with whole numbers, percentages and decimal fractions (printed p14 = PDF p18).
- Money is stored and paid as integer cents (founder decision, CRA5C.2). Helpers: `randToCents`, `centsToRandText`, and `percentOfCents` (half up, integer arithmetic).

### Notation

- Grades 1–3: learners are not expected to read or write fraction symbols (PDF p14). Official restriction.
- All grades: multiplication is written with ×, never a letter x between numbers (founder decision).
- Other symbol expectations: not yet extracted.

## Pizza Shop candidates

The Pizza Shop denominator ranges are kept as **provisional offline generator settings** (`APPLICATION_CANDIDATES`, status `provisional_offline`). They are not live curriculum permissions. Runtime lookup never returns them. The Grade 7 range of 2 to 12 is not sourced, although CAPS allows unrelated denominators from Grade 7.

## Afrikaans terminology

`AFRIKAANS_TERMS` lists the KABV terms used for the rows above: finansiële kontekste, gewone breuke, desimale breuke, persentasies, minstens. Pages are to be confirmed on the rendered KABV file.

## Checks

- `resolveNumeric(context)`: the lookup described above.
- `checkWholeNumber(grade, n, operation?)`: fails closed.
- `validateNumericRegistry()`: refuses an official limit without a quote or registered source; an official maximum without a value; an application limit without an approval or with an official source; an approval on an official rule; an unknown version id; a gap without a reason; duplicate policies; objective scope without codes.
- `randToCents`, `centsToRandText`, `percentOfCents`: integer cents only.
- `findAsciiMultiplication(text)`: flags a letter x between digits.

## Regression check of existing content

- Grades 1–3: the existing guard `src/practice/maths/grade-range-guards.test.ts` checks numbers against 100 / 200 / 1000. Those are now application safeguards, not official ceilings. Operation-specific checks (20 / 99 / 999) are not yet wired into the guard (CRA6).
- Grades 4–7: no bound is recorded, so no generator output is checked against one.
- Templates: the Practice Centre templates take their ranges as per-question parameters. This stage did not audit each question file's parameters against the proposed operation limits (CRA6).
- Notation: no letter x between digits in `data/curriculum/grade*_maths_question_templates.json` in an earlier scan; the earlier 600 occurrences were not re-verified.

## Open items (CRA6 or the founder)

1. Approve or reject the Grade 1 and 2 counting ranges as application safeguards (100, 200), and confirm the 20 / 99 / 999 operation ranges.
2. Decide the Grade 4–7 operation bounds (proposed in `PROPOSED_OPERATION_LIMITS`), or leave generation blocked.
3. Extract: Grade 3 fractions; Grade 1–2 money and decimal rows; Grade 7 decimal calculations; Grade 7 general percentages (Grade 7 column check); Grade 4–5 percentages; remaining symbol rows.
4. Term-specific restrictions: none has been extracted. Every rule currently applies to all terms.
5. Map operations to objective codes via the topic maps.
6. Whether a curriculum version should link to each numeric policy. Grades 1–3 and 5 have no version record yet.

## Pizza Shop compatibility (read-only; mobile branch not edited)

Unchanged from CRA5C.1: status is draft and traceability only; objective codes are source references; candidate ranges are not permissions. Requests to the Pizza Shop team: one commit for the source trace; repository paths and checksums for every source the games rely on; "2026 ATP" maps to `legacy-2026-atp-db`; cite the 2027 PDFs under `docs/sources/2027/`; read candidate parameters from this registry once approved.

## What this does not do

- No question, template, objective, skill identity or learner record changed.
- No curriculum activated. No database change. No deployment. No change to `learners-mobile-development`.
- No educator or founder approval recorded. Educator feedback is optional and is not a gate.
