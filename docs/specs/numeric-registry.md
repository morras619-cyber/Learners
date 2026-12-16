# Numerical range registry (CRA5C, corrected in CRA5C.1)

Status: implemented for review on `learners-cra5a-academic-calendar`. **Presented for founder approval. CRA5D and CRA6 have not started.** No question, template, skill identity or learner record was changed. No curriculum was activated. Source reconciliation is in `docs/specs/cra5c1-source-reconciliation.md`.

Code: `src/curriculum/numeric-registry.ts` (rules and checks), `src/curriculum/numeric-registry.test.ts` (tests).

## Purpose

One shared reference that the Practice Centre, the teaching engine and the educational games all read, so they give the same answers to "what may a Grade 5 child be asked?". It is data plus pure checks. It does not generate questions and does not change existing ones.

## Two questions, kept apart

| Function                        | Question it answers                                                                                    | Is it a ceiling?                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `coverageFor(grade, skill)`     | What does the official document expect learners to work with? (for example "at least 4-digit numbers") | **No.** It describes the curriculum.                                              |
| `runtimeLimitFor(grade, skill)` | What is the largest size a generated question may use?                                                 | Yes. It is the official maximum, else an approved application limit, else `null`. |

A missing runtime limit means **no generation**. It is never read as permission (fail closed).

## Kinds of rule

| Basis                  | Meaning                                                            | Limits generation?  |
| ---------------------- | ------------------------------------------------------------------ | ------------------- |
| `official_maximum`     | The official document sets a ceiling                               | Yes                 |
| `official_coverage`    | The document says "at least" or lists what is expected             | **No**              |
| `official_restriction` | The document says learners are not expected to do something        | Generators avoid it |
| `application_limit`    | The app's choice for generating questions (none approved yet)      | Yes, once approved  |
| `founder_decision`     | A decision the founder has made (for example × for multiplication) | Per decision        |

## Sources

- Every official limit carries a quote and a source. The source must be in the version registry, or in `REFERENCE_SOURCES` (checksummed, not attached to a curriculum version).
- Registered for numeric rules: CAPS Foundation Phase Grades R–3 (English, 2011), CAPS Intermediate Phase Grades 4–6 (2011), CAPS Senior Phase Grades 7–9 (2011).
- Reference only: Circular S19 of 2026. Its changes are sequencing and Algebraic Language, not number sizes. No numeric rule cites it.
- Pages: "printed pN" is the printed page; "PDF pN" is the page of the file in the repository. Where a printed page was not checked, the page says so.

## What is recorded

### Whole numbers

| Grade | Runtime limit (generation)              | Coverage (curriculum expects)                                                                                                                                                |
| ----- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Counting range 0–100 (CAPS FP, PDF p23) | Count to at least 50 everyday objects                                                                                                                                        |
| 2     | Counting range 0–200                    | Count to at least 200 everyday objects                                                                                                                                       |
| 3     | Counting range 0–1000                   | Count to at least 1000 everyday objects                                                                                                                                      |
| 4     | **None** (refused)                      | Representation to at least 4-digit numbers; add/subtract at least 4 digits; multiply at least 2-digit by 2-digit; divide at least 3-digit by 1-digit (printed p14 = PDF p19) |
| 5     | **None** (refused)                      | Representation to at least 6-digit numbers; add/subtract at least 5 digits; multiply at least 3-digit by 2-digit; divide at least 3-digit by 2-digit                         |
| 6     | **None** (refused)                      | Representation to at least 9-digit numbers; add/subtract at least 6 digits; multiply and divide at least 4-digit by 3-digit; multiple operations with brackets               |
| 7     | **None** (refused)                      | Add/subtract to at least 6-digit numbers; multiply at least 4-digit by 2-digit; divide at least 4-digit by 2-digit (CAPS SP, printed p13 = PDF p17)                          |

**Correction (CRA5C.1):** the earlier registry gave Grades 4, 5 and 6 a 9-digit floor. The 9-digit expectation is Grade 6 only. Grades 4 and 5 do not have it.

The Grade 1–3 counting ranges are cited as ceilings. Founder to confirm that CAPS means a ceiling and not only an example range.

### Fractions

- Grade 4: denominators compared as halves to eighths (a listed set, not "at least"). Same-denominator addition. Division and fractions equivalence.
- Grade 5: at least twelfths. Same-denominator addition and subtraction, mixed numbers, fractions of whole numbers, equivalent forms where one denominator is a multiple of another.
- Grade 6: tenths and hundredths. Addition and subtraction where one denominator is a multiple of another, mixed numbers, equivalent forms with one- or two-digit denominators, equivalence with decimal and percentage forms.
- Grade 7: not yet extracted from CAPS SP Gr 7–9.

### Decimals

- Grade 4 and 5: checked, no decimal expectation (decimals appear only in the Grade 6 column).
- Grade 6: at least two decimal places; counting, comparing and adding; multiply by 10 and 100; problems in context.
- Grade 7: not yet extracted (financial decimals are under money).

### Percentages

- Grade 6: percentages of whole numbers. Percentage change is not sourced.
- Grade 7: percentages in financial contexts (CAPS SP, printed p14 = PDF p18).
- Grades 4, 5 and 7 general percentages: not yet extracted.

### Money and financial

- Grades 4–6: checked, no money or financial expectation in the Intermediate Phase text.
- Grade 7: financial contexts "profit, loss, discount; budgets; accounts; loans; simple interest" (CAPS SP, printed p14 = PDF p18).
- Whole cents: an application rule, not an official text. Founder to confirm.

### Notation

- Grades 1–3: "learners are not expected to read or write fraction symbols" (CAPS FP, PDF p14). Recorded as an official restriction.
- All grades: multiplication is written with ×, never a letter x between numbers (founder decision). Letters are for variables only.
- Grades 4–7 symbol expectations beyond these: not yet extracted.

## Application candidates (not enforced, not curriculum)

These come from the Pizza Shop mapping. They are template choices, not official ceilings, and they stay `candidate_not_enforced` until the founder approves them:

- Grade 4 same-denominator addition: denominators 3–8.
- Grade 5 fraction templates: denominators 2–12.
- Grade 6 related-denominator addition: 2, 3, 4, 6, 8, 10, 12.
- Grade 7 unrelated-denominator addition: 2–12.

## Checks

- `checkWholeNumber(grade, n)`: refuses a non-whole or negative number, refuses any number when no runtime limit is recorded (Grades 4–7 today), and refuses a number above the recorded range (Grades 1–3).
- `randToCents("12.50")`: whole cents only. Refuses more than two decimal places, negatives and non-numbers.
- `findAsciiMultiplication(text)`: flags a letter x between digits.
- `validateNumericRegistry()`: refuses an official limit without a quote or source, an official limit whose source is not registered, a maximum without a value, a source id not in the registry or reference list, an application limit that claims an official source, a gap without a reason, duplicate policies, and objective scope without codes.

## Regression check of existing content

- Grades 1–3: the existing guard `src/practice/maths/grade-range-guards.test.ts` checks numbers against the 100 / 200 / 1000 ceilings. Its cited source (KABV) is still not registered; the ceilings are now also sourced from the English CAPS file (CRA5C.1).
- Grades 4–7: there is no runtime limit, so no generator output can be checked against one here. Nothing was changed.
- Notation: a scan of `data/curriculum/grade*_maths_question_templates.json` for a letter x between digits found **no matches** in this pass. The 600 occurrences in an earlier audit (Grade 7, G7-T2-05-01) were **not re-verified** here and should be re-checked before anyone relies on either result.

## Gaps this leaves open (CRA6 or the founder)

1. Grade 1–3 fraction, decimal, percentage and money content not yet extracted from the CAPS Foundation Phase file.
2. Grade 4–5 general percentages and Grade 4–6 notation beyond the rows recorded.
3. Grade 7 fraction, decimal and general percentage content from CAPS SP Gr 7–9.
4. Runtime limits for Grades 4–7: none is recorded, so no Grade 4–7 whole-number generation is permitted. The founder must approve an application limit or the curriculum reading must give one.
5. Whether a 9-digit representation should apply to every Grade 6 whole-number question is a design choice, not decided here.

## Pizza Shop compatibility review (read-only; mobile branch not edited)

Reviewed on `origin/learners-mobile-development`: `data/curriculum/pizza-shop-objective-map.json`, `data/curriculum/pizza-shop-source-trace.json`, `docs/specs/pizza-shop-v2-ps2b2-source-trace.md`.

Compatible:

- Status is draft and traceability only (`DRAFT_TRACEABILITY_ONLY`, `PARTIAL_SOURCE_TRACE_NO_RELEASE`, `releaseAllowed: false`). That matches the not-activated design.
- Objective codes are described as source references, not stable skill IDs. That matches the identifier policy.
- The 2027 rows are marked as corroborated but not activated, and `year2027` is blocked pending CRA. Correct.
- Candidate limits are described as template choices and are not runtime permissions. That matches this registry.

Needs changing on their side (requests for ChatGPT, not edits here):

1. **Commit mismatch.** The objective map cites source commit `f8b2e49…`; the source trace cites `2c2ed30…`. They should state one commit, or explain both.
2. **Repository paths.** Some references use repo paths such as `docs/sources/2023-24_ATP_Mathematics_Grade_1.pdf`; others use web URLs. Every source the games rely on needs a repository path and a SHA-256. Web URLs cannot be checksummed.
3. **"2026 ATP" label.** Their `sourceVersion: 2026 ATP` must map to the record id `legacy-2026-atp-db`. That record is grandfathered and holds 2023/24 content, so "2026 ATP" should not be read as the 2026 curriculum.
4. **2027 ATP references.** The 2027 ATP PDFs are in the repository under `docs/sources/2027/`. The source trace should cite those files, not web pages.
5. **Candidate parameters.** Their `params` (min/max) are generator candidates. They must be read from this registry once the founder approves them, not hard-coded in the mobile app.
6. **Percentages.** Their note that a percentage of a whole number is not a final discounted price is a sound design point. The percentage rules are partly sourced (see Percentages above).

Nothing in the Pizza Shop work was edited or released.

## What this does not do

- No question, template, objective, skill identity or learner record changed.
- No curriculum activated. No database change. No deployment.
- No educator or founder approval recorded. Educator feedback is optional and is not a gate.
