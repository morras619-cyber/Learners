# CRA2027 consolidated findings (for founder approval)

Status: **CRA1 to CRA4 complete for Grades 1-7 at the depth stated below. Nothing in curriculum content, questions, app code or database was changed.** Stop point: for your approval. Not merged, not deployed.

Audit branch: `learners-2027-curriculum-audit`, from `origin/integration` at `169afaf` (your provisional baseline). Commits and push are listed in the chat reply.

## 1. What the official documents say

**Circulars**
- **S19 of 2025** (11 Dec 2025): keeps the 2023/24 ATPs for 2026, except CAT and IT (updated by S9 of 2025), and **NS, NST Gr 4-9 and Maths Gr 4-5 and 8-9**, which get a new directive to restore COVID-reduced topics for TIMSS 2027. Maths Gr 6-7 are not excluded.
- **S19 of 2026** (25 Nov 2026): keeps the 2023/24 ATPs for 2027 and lists revisions for Maths Gr 6, 7, 8; SS Gr 4-9; PS Gr 11. Not a curriculum review.

**2027 calendar** (Gazette 52178): Term 1 13 Jan-19 Mar; Term 2 6 Apr-25 Jun; Term 3 20 Jul-22 Sep; Term 4 5 Oct-8/10 Dec.

**2027 ATPs now verified**
- Maths Gr 6, Gr 7; SS Gr 4, 5, 6, 7; SS Programme of Assessment Gr 4-9.

## 2. Curriculum decisions you asked for

| Item | Finding | Status |
|---|---|---|
| Probability (Gr 6) | Reinstated CAPS content: CAPS IP 2011 section 5.4 and 2026 Gr 4-5 ATPs have probability experiments. The 2027 text raises the trial count from up to 20 to up to 50. Absent only from the 2023/24 Gr 6 ATP. | Reinstated, with a scope increase to confirm |
| Probability (Gr 7) | Added in 2027 Term 4. CAPS SP 2011 is needed to confirm the basis. It is not in the repo. | Unverified |
| Gr 7 algebraic expressions | Reinstated per circular 6.1. Repo has no algebra objectives. | Reinstated; content gap |
| Gr 6 composite shapes and tessellations | Removed from 2027 ATP; present in CAPS IP 2011 section 3.4. | ATP removal, CAPS basis to confirm. Keep templates |
| Gr 6 "use all four operations in context" | Removed from 2027 ATP. Not found in CAPS IP 2011. | ATP removal. Keep 4 templates |
| Gr 6 number sentences and time | Moved term (Term 2 to 1; Term 4 to 2). Sequencing only. | Moved term |
| Gr 4 Maths 2026 ATP | Retained provisionally. S19 2025 restored Gr 4-5 topics. DBE label says 2027, file says 2026. | Retained, discrepancy open |
| SS Gr 5 History Term 4 | Remembrance and commemoration skill and celebrations/museums/monuments resource absent in 2027. | Educator decision |
| SS Gr 7 History Term 3 | Cape farming climate rationale absent in 2027. | Educator decision |
| SS one-teacher / two-teacher rules | One-teacher: the discipline taught first is assessed mid-term, the other at term end. Two-teacher: the "old (2025) ATP" is used and a formal assessment is given at term end. Common assessment: papers sent in advance. | Found in all four 2027 SS ATPs; reference to "old (2025) ATP" to confirm |

## 3. Question impact (individual records and templates)
Counts from `04-question-impact.json` and `04b-question-records.json`.
- Maths Gr 6 and 7: **no individual Maths question records exist.** Questions are generated from 102 (Gr 6) and 72 (Gr 7) templates. Instance counts are NOT enumerated.
- Affected objectives (templates): Gr 6 number sentences 6; time 5; symmetry/transformations 3 (2 objectives none); four operations 4. Gr 7 functions and relationships 6; data handling 7 (6 of 12 objectives none).
- SS individual records: Gr 5 history T4 heritage 48; Gr 5 geography T4 56; Gr 7 history T3 68; Gr 6 history 260; Gr 6 geography 250.
- No question, template or status was removed or changed.

## 4. Downstream effects (traced)
- **Daily mission term** (`src/missions/mission.ts` `termOf()`): uses calendar quarters, not school term dates. Wrong at 2027 boundaries (for example, the first week of term 2 and the last week of term 3). The code comment already says it is an approximation. Fix needs the gazette dates (backlog B1).
- Practice Centre, class-this-week, topic maps, grade profiles and coverage: keyed on term. A 2027 topic map must be a new version; 2023/24 maps stay.
- Not traced: Homework Helper, lessons, memory checks, reports, parent dashboard (open, B10).

## 5. Repository reconciliation (mobile branch)
- `origin/integration` and `origin/learners-mobile-development` are **not** ancestors of each other (common base `db4eaf0`).
- Mobile lacks approved integration work: 107 Afrikaans Gr 7 FAL records, 103 NS Gr 7, 74 NST Gr 6, 15 LS records (Gr 1, 3, 4), 4 SSH Gr 6 records, 1 Technology Gr 7 record, and the marking-lock file. Mobile also still holds older versions of 4+4 NST questions that integration replaced with v2.
- **Recommendation:** do not merge mobile into the audit branch. Keep integration as baseline. Details: `09-mobile-reconciliation.md`.

## 6. Verified defects in the 2027 documents (raise with DBE)
- Gr 7 SS ATP Week 1 printed 11-15 Jan (term starts 13 Jan; other grades print 13-15 Jan).
- Gr 7 SS ATP Week 3 printed "25-29 Feb" (not a valid 2027 date).
- Gr 4 Maths file labelled 2027 on the index but titled 2026.
- SS ATP refers to "old (2025) ATP" for two-teacher schools; confirm.

## 7. Languages and other subjects (Gr 1-7)
- No 2027 language ATP found. Status: retained (2023/24, Gr 1-3 2021 ATPs and CAPS FP 2011), unverified.
- Life Skills, EMS, LO, Creative Arts, Technology: retained (2023/24); not listed in S19 2026.
- NST Gr 4-6 and NS Gr 7: 2026 ATPs, with the 2025 new directive. Whether they stay for 2027 is NOT stated by S19 2026. Confirm with DBE.
- CAT and IT: excluded from scope.

## 8. What is still open
- CAPS SS Gr 4-6 (2011) and CAPS Maths Gr 7-9 (2011) are not in the repo, so every "CAPS basis" conclusion that depends on them is unverified.
- Gr 4 SS topic mapping of the combined 2027 table.
- Maths instance enumeration for Gr 6-7 (generator run).
- Full trace of Homework Helper, lessons, memory checks and reports.

## 9. Validation
`bash scripts/audit2027/run_all.sh` reproduces every number above (read-only). `npm run ci` and existing tests: **NOT RUN** (no runtime code changed). See `07`.

## 10. Decisions I need from you
1. Accept integration `169afaf` as the baseline (confirmed provisional).
2. Accept the Gr 4 Maths 2026 ATP as provisionally retained.
3. Educator review of the flagged items in `07` section 3 (nine items).
4. Whether to ask DBE about the Gr 7 date defects and the NST/NS 2027 status.
5. Whether to supply CAPS SS (Gr 4-6) and CAPS Maths Gr 7-9 (2011) to the repo so the remaining CAPS conclusions can be verified.
6. Approve the audit branch push (requested in your instructions; done once verified).
