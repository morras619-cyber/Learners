# Numerical range registry (CRA5C)

Status: implemented for review on `learners-cra5a-academic-calendar`. **Presented for founder approval. CRA5D and CRA6 have not started.** No question, template, skill identity or learner record was changed. No curriculum was activated.

Code: `src/curriculum/numeric-registry.ts` (rules and checks), `src/curriculum/numeric-registry.test.ts` (24 tests).

## Purpose

One shared reference that the Practice Centre, the teaching engine and the educational games all read, so they give the same answers to "what may a Grade 5 child be asked?". It is data plus pure checks. It does not generate questions and does not change existing ones.

## Kinds of rule

Each limit says what kind of rule it is. The kinds are never mixed.

| Basis                   | Meaning                                   | Can it be a maximum?                                   |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `official_maximum`      | The official document sets a ceiling      | Yes. The only kind that is ever a maximum.             |
| `official_minimum_only` | The document says "at least"              | **No.** A floor only. Tests enforce this.              |
| `application_limit`     | The app's choice for generating questions | No. Labelled as the app's choice, never as curriculum. |
| `founder_decision`      | A decision the founder has made           | Per decision (for example × for multiplication).       |

## Source status per skill

- `sourced`: the limit cites a source in the version registry (checksummed).
- `cited_unregistered`: the limit cites a document that is not yet in the registry (CRA6 registers it).
- `not_yet_sourced`: no limit recorded. A reason is required, so a gap is never mistaken for a rule.

## What is recorded now

| Grade | Whole numbers                                                                           | Everything else |
| ----- | --------------------------------------------------------------------------------------- | --------------- |
| 1     | Maximum 100 (KABV Gr R–3 p23/18, cited)                                                 | Not yet sourced |
| 2     | Maximum 200 (same)                                                                      | Not yet sourced |
| 3     | Maximum 1000 (same)                                                                     | Not yet sourced |
| 4     | Floor only: "at least 9-digit numbers" (CAPS IP Gr 4–6 p19/14, registered). No ceiling. | Not yet sourced |
| 5     | Floor only (same document; grade page to confirm)                                       | Not yet sourced |
| 6     | Floor only (same document; grade page to confirm)                                       | Not yet sourced |
| 7     | Not yet sourced (CAPS SP Gr 7–9 not checked in this pass)                               | Not yet sourced |

Global rules: multiplication is written with ×, letters are for variables (founder decision). Money is calculated in whole cents with no fractional cent (app rule, teacher review pending).

Application candidates (not enforced, not curriculum): Grade 4 same-denominator addition denominators 3–8; Grade 5 denominators 2–12; Grade 6 related denominators 2, 3, 4, 6, 8, 10, 12; Grade 7 unrelated denominators 2–12. These come from the Pizza Shop mapping and are template choices.

## Checks

- `checkWholeNumber(grade, n)`: refuses a non-whole or negative number, and a number above an official maximum. A missing maximum is not a refusal, and the caller can see there is no ceiling.
- `randToCents("12.50")`: whole cents only. Refuses more than two decimal places, negatives and non-numbers.
- `findAsciiMultiplication(text)`: flags a letter x between digits.
- `validateNumericRegistry()`: refuses an official limit without a quote or source, a "sourced" skill whose source is not registered, a source id not in the version registry, an application limit that claims an official source, a gap without a reason, duplicate policies, and objective scope without codes.

## Regression check of existing content

- Grades 1–3: the existing guard `src/practice/maths/grade-range-guards.test.ts` checks every number a child sees (prompt, answer, choices, worked step, explanation) against the 100 / 200 / 1000 ceilings. It passes in the full unit run.
- Grades 4–7: there is no official ceiling to check against, so no generator output is judged over-range. Nothing was changed.
- Notation: a scan of `data/curriculum/grade*_maths_question_templates.json` for a letter x between digits found **no matches** in this pass. The 600 occurrences in an earlier audit (Grade 7, G7-T2-05-01) were **not re-verified** here and should be re-checked before anyone relies on either result.

## Gaps this leaves open (for CRA6 or the founder)

1. Grade 4–7 fraction, decimal, percentage and money limits are not sourced. The curriculum-researcher agent should check CAPS IP Gr 4–6 and CAPS SP Gr 7–9 with exact page quotes.
2. Grades 1–3 KABV is not registered in the version registry, so those ceilings are `cited_unregistered`.
3. The page for each of Grades 5 and 6 in the CAPS IP document needs confirming.
4. Grade 7 whole-number limits need checking against CAPS SP Gr 7–9.
5. Whether a 9-digit floor should apply to every Grade 4–6 whole-number question is a design choice, not something this registry decides.

## Pizza Shop compatibility review (read-only; mobile branch not edited)

Reviewed on `origin/learners-mobile-development`: `data/curriculum/pizza-shop-objective-map.json`, `data/curriculum/pizza-shop-source-trace.json`, `docs/specs/pizza-shop-v2-ps2b2-source-trace.md`.

Compatible:

- Status is draft and traceability only (`DRAFT_TRACEABILITY_ONLY`, `PARTIAL_SOURCE_TRACE_NO_RELEASE`, `releaseAllowed: false`). That matches the CRA5B not-activated design.
- Objective codes are described as source references, not stable skill IDs. That matches the identifier policy.
- The 2027 rows are marked as corroborated but not activated, and `year2027` is blocked pending CRA. Correct.
- Candidate limits are described as template choices and are not runtime permissions. That matches this registry.

Needs changing on their side (requests for ChatGPT, not edits here):

1. **Commit mismatch.** The objective map cites source commit `f8b2e49…`; the source trace cites `2c2ed30…`. They should state one commit, or explain both.
2. **Repository paths.** Some references use repo paths such as `docs/sources/2023-24_ATP_Mathematics_Grade_1.pdf`; others use web URLs. Every source the games rely on needs a repository path and a SHA-256, so it can be registered. Web URLs cannot be checksummed.
3. **"2026 ATP" label.** Their `sourceVersion: 2026 ATP` must map to the record id `legacy-2026-atp-db`. That record is grandfathered and holds 2023/24 content, so "2026 ATP" should not be read as the 2026 curriculum.
4. **2027 ATP references.** The 2027 ATP PDFs are in the repository under `docs/sources/2027/`. The source trace should cite those files, not the web pages.
5. **Candidate parameters.** Their `params` (min/max) are generator candidates. They must be read from this registry once the founder approves them, not hard-coded in the mobile app.
6. **Percentages.** Their note that a percentage of a whole number is not a final discounted price is a sound design point. The percentage rules are still unsourced (gap 1 above).

Nothing in the Pizza Shop work was edited or released.

## What this does not do

- No question, template, objective, skill identity or learner record changed.
- No curriculum activated. No database change. No deployment.
- No educator or founder approval recorded.
