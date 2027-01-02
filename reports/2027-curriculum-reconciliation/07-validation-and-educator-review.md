# 07 Validation and educator review (CRA4)

## 1. Reproducible read-only validation

Run from the repository root: `bash scripts/audit2027/run_all.sh`. It writes only under `reports/2027-curriculum-reconciliation/`.

| Check                                            | Script                                                               | Result (16 Dec 2026)                                                                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Question records by affected objective           | `count_questions.py` -> `04b-question-records.json`                  | Run. SS counts from data/questions; Maths shows 0 records (templates only)                                                             |
| Template counts                                  | `count_impact.py` -> `04-question-impact.json`                       | Run. Gr 6 102 templates, Gr 7 72                                                                                                       |
| ATP item diffs (Maths 6, 7; SS 4, 5, 6, 7)       | `atp_item_diff.py` -> `diffs/*.txt`                                  | Run. Layout noise present; flagged items checked by reading text                                                                       |
| 2027 SS week dates vs Gazette 52178 term windows | `calendar_check.py`                                                  | Gr 4, 5, 6: no issues. Gr 7: two defects (week 1 starts 11 Jan; week 3 prints 25-29 Feb, an invalid 2027 date)                         |
| Mobile vs integration question files             | `mobile_reconcile.py` -> `diffs/mobile_vs_integration_questions.txt` | Run. Mobile lacks 107 AFRFAL Gr 7, 103 NS Gr 7, 74 NST Gr 6 records and marking-lock.json present on integration; plus same-ID changes |
| SHA-256 of every source file                     | `sha256sum docs/sources/2027/*`                                      | Recorded in `02-source-register.csv`                                                                                                   |
| PDF page counts                                  | `pdfinfo`                                                            | Recorded                                                                                                                               |

## 2. Tests and CI

- `npm run ci`: **NOT RUN.** The audit branch changes no runtime code. The audit scripts are read-only and have no test suite of their own yet. Running the app's suite would test code that this audit did not change.
- Existing unit and e2e tests: **NOT RUN** for the same reason.
- Calendar fixtures in `src/lib/study-plan.test.ts` already use 2027 dates. Not run.

## 3. Educator and teacher review required

1. **Maths Gr 6 "Use all four basic operations in context"** (Term 4): removed from 2027 ATP. Four templates depend on it. The exact wording is not in CAPS IP 2011 (checked), so the CAPS basis is unverified. Decide with an educator whether it stays in practice. Do not delete templates.
2. **Maths Gr 6 composite shapes and tessellations** (Term 3): removed from the 2027 ATP; CAPS IP 2011 lists them. Decide whether they remain required, enrichment, or teacher choice. Three templates; two objectives have none.
3. **Maths Gr 6 probability** and **Gr 7 probability**: Gr 6 looks like reinstated CAPS content (2011 CAPS and 2026 Gr 4-5 ATPs). The 2027 Gr 6 text raises the trial count from up to 20 to up to 50. Gr 7 basis needs CAPS SP 2011 (not in repo).
4. **Maths Gr 7 algebraic expressions** (Term 2): reinstated per circular; the repo has no algebra objectives. Content authoring is required before any teaching claim.
5. **SS Gr 5 History Term 4**: the skill on public remembrance and commemoration, and the resource on celebrations, museums and monuments, are absent in 2027. Decide whether required.
6. **SS Gr 7 History Term 3**: the climate rationale for Cape farming (sorghum, millet, summer rainfall, 500 mm) is absent in 2027. Decide whether required.
7. **Gr 6 Maths number sentences and time**: moved terms. An educator should confirm that the circular's "Number Sense" maps to number sentences.
8. **Gr 4 Maths 2026 ATP** label discrepancy: confirm with DBE.
9. **Social Sciences one-teacher and two-teacher rules**: confirm the "old (2025) ATP" reference and how two-teacher schools should be assessed.

## 4. Open questions (not decided here)

- Does the 2027 Programme of Assessment change formal-task blueprints in `data/exams` for SS? Not compared.
- Do NST Gr 4-7 (2026 ATPs) remain in force for 2027? S19 2026 does not say.
- Is there a DBE 2027 ATP for any language or other subject? None found on the index.
- Does the 2027 calendar's Term 2 twelve-week structure match the 2027 SS ATP week counts? Not fully compared.

## 5. Founder accuracy principle

No new curriculum content, status or question was created or changed. Every "reinstated" or "removed" statement names its source and its verification status.
