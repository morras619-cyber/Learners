# CRA4B consolidated findings: Final reconciliation and audit closeout (for founder approval)

Status: **CRA4B complete. Stop point: founder approval required before CRA5.** Nothing in runtime code, curriculum maps, question banks, templates, IDs, learner records or the database was changed. Nothing merged, deployed or sent to DBE.

Audit branch: `learners-2027-curriculum-audit` (worktree `/home/user/learners-2027-audit`). Baseline: integration `169afaf`, accepted provisionally by you and retained as baseline. The audit branch is separate and was not moved, merged or overwritten.

## 1. What changed in CRA4B

- **CAPS documents obtained and registered** (`docs/sources/caps/`):
  - `CAPS_SP_Mathematics_Gr7-9_2011.pdf`: 164 pages, sha256 `64dcd19e…d8f8`.
  - `CAPS_IP_Social_Sciences_Gr4-6_2011.pdf`: 60 pages, sha256 `8f3d9007…2222`.
  - Both in `02-source-register.csv`. The missing-source row was replaced.
- **Eight CAPS classifications resolved** (`13`), including Gr 7 Probability (5.4, printed p.36) and Gr 7 Algebra (2.3/2.4, pp.23–24), both confirmed as CAPS content.
- **Gr 4 Social Sciences mapped** to the 2027 combined table (`14`). All 8 topics, terms and assessment match the 2023/24 structure.
- **Downstream dependency trace** (`15`): only the stored term number and one calendar rule (`termOf()`) reach the app. Lessons, check-ups and reports key on codes, not terms.
- **SS Programme of Assessment vs blueprints** (`16`): Gr 5 and Gr 7 consistent. Gr 6 PoA is internally inconsistent (component marks 30 against 40-mark tasks). Gr 4 blueprint term lists and year-end type differ from the PoA.
- **Calendar and versioning architecture** (`17`): design only. Replace `termOf()` with a school-calendar table; rename the misleading "2026 ATP" label; never overwrite versions.
- **Branch reconciliation strategy** (`18`): plan only. Integration is the curriculum source; mobile work is preserved in staged steps; no merge performed.
- **Maths generator audit** (`19`): bounded seeded sample, 104,400 samples over 174 Gr 6–7 templates: 0 generation errors, 0 wrong-option clashes, 0 non-whole numeric answers. No Gr 6 or Gr 7 probability template or Gr 7 algebra template exists.
- **DBE clarification letter** (`20`) and **educator review checklist** (`21`): drafts only, not sent.
- **Regression baseline** (`22`): see section 4.

## 2. Key findings for your decision

| Item                                                       | Finding                                                                                                                                       | Status                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Gr 6 Probability                                           | CAPS 2011 5.4 (printed p.32) gives "up to 20 trials" for Gr 4–5 and "up to 50 trials" for Gr 6. 2027 ATP says 50. Accepted per your decision. | Accepted; no template exists                           |
| Gr 7 Probability                                           | Confirmed in CAPS 2011 section 5.4, printed p.36                                                                                              | Verified; **content gap** (no template)                |
| Gr 7 Algebra                                               | Confirmed in CAPS 2011 sections 2.3/2.4, printed pp.23–24                                                                                     | Verified; **content gap** (no template)                |
| Gr 6 composite shapes and tessellations                    | In CAPS 2011 3.4 (PDF p.28); removed from 2027 ATP                                                                                            | ATP-only removal; keep templates                       |
| Gr 6 four operations in context                            | Not in CAPS 2011; removed from 2027 ATP                                                                                                       | ATP-only removal; keep templates                       |
| Gr 5 heritage skill ("publicly remembered… commemorated…") | In CAPS 2011 aims 2.4.3 (PDF p.16); removed from 2027 ATP                                                                                     | ATP-only removal; CAPS aim retained; educator decision |
| Gr 7 SS Cape farming rationale                             | Absent from 2027 ATP; CAPS detail not confirmed                                                                                               | Unverified; educator + DBE                             |
| Gr 6 SS Programme of Assessment                            | PoA marks 10+20 and 10+20 (=30) against 40-mark tasks; blueprints use 15+25 (=40)                                                             | **Raise with DBE** (letter Q1)                         |
| Gr 7 SS ATP dates                                          | Week 1 "11–15 Jan" (term starts 13 Jan); Week 3 "25–29 Feb"                                                                                   | **Raise with DBE** (letter Q2)                         |
| Term 4 end date                                            | 8 Dec in one place, 10 Dec in another in Gazette 52178                                                                                        | **Raise with DBE** (letter Q3)                         |
| Gr 4 Maths 2026 ATP                                        | Retained provisionally; labelled 2027 on index                                                                                                | Retained; DBE question (letter Q4)                     |
| Number ranges                                              | CAPS uses "at least" wording; generator goes to 9,000,000 at Gr 6; no ceiling exists                                                          | Founder decision (ceiling for Gr 4–7)                  |
| "2026 ATP" version label                                   | Holds 2023/24 content                                                                                                                         | Rename in versioning work (17)                         |
| Mission term rule                                          | Calendar quarter, wrong at 2027 term boundaries                                                                                               | Fix via calendar table (B1)                            |

## 3. Question impact

- No question, template, ID or status was changed or removed.
- Maths Gr 6–7: 174 templates; instances are generated, not stored, so none are enumerated (bounded sample only).
- Templates touching 2027-affected topics: G6-T2-02 (6), G6-T3-04 (3), G6-T4-05 (4), G6-T4-02 (5), G6-T1-05 (6), G7-T2-05 (6), G7-T4-03 (7).

## 4. Regression baseline (`22`)

| Check                                                     | Result                                                                                                                                       |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                                  | Pass                                                                                                                                         |
| `npx eslint .`                                            | **Pass**                                                                                                                                     |
| `npx prettier --check .`                                  | Failed on audit files; **fixed** with `prettier --write` on audit files only; re-check passes                                                |
| `npx tsc --noEmit` (after `next typegen`)                 | **Pass** (one type error in my audit script fixed)                                                                                           |
| Unit tests (`vitest --project unit`)                      | 2683 passed; 1 timing test (`dx3` 5 s timeout) failed under concurrent load, **passed 8/8 alone**. Not disabled.                             |
| `npm run test:db`, `test:e2e`, `build`, full `npm run ci` | **NOT RUN**: need database or server; `npm run ci` runs `prisma generate`, which rewrites tracked files. Equivalent steps were run directly. |

## 5. Mobile reconciliation

Integration and mobile branches are not ancestors of each other (base `db4eaf0`). Mobile lacks approved integration work (Gr 7 FAL, NS Gr 7, NST Gr 6, LS records, SSH Gr 6 records, marking lock). **Recommendation unchanged:** do not merge; follow the staged plan in `18`, starting with security hardening.

## 6. Decisions I need from you

1. Gr 6 SS Programme of Assessment: confirm approach to the 30 vs 40 inconsistency, and whether the DBE letter (`20`) should be sent and by whom.
2. Ceiling for Gr 4–7 number ranges (`19`, D9).
3. Calendar holiday fallback for the daily mission and whether re-checks skip school holidays (`17`).
4. Version naming for the calendar and curriculum versions (`17`).
5. Educator review of `21` items (D1–D21), in particular the Gr 5 heritage skill, Gr 7 Cape farming, and content gaps for Gr 6–7 Probability and Gr 7 Algebra.
6. Approve the audit-branch push of CRA4B deliverables (done after the commit below, if the push succeeds).

## 7. Next step

Stop for approval before **CRA5**. No further changes will be made until you respond.
