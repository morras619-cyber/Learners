# Life Skills corrections: independent re-check and founder release (22 December 2026)

**Founder decision, 22 December 2026 (verbatim):** "Approved. Release the seven corrected Life
Skills questions into the approved question bank. Record my founder approval and preserve the
independent review results. Keep the Afrikaans first-language teacher review requirement
separately recorded. Ensure the previous incorrect versions remain retired and cannot be
presented to children."

Founder approval is not teacher review. The release takes effect through the normal founder
approval run (`/admin/founder-approval` or `scripts/content/founder-approve.ts`), which records a
`ContentApproval` row with basis `founder` for each item; the hold entries below were removed from
`data/approval/hold-list.json` so that run includes them.

| Released (v2 id)    | Replaces (retired) | Defect fixed                                    | CAPS FP Life Skills (2011)            | Re-check                         |
| ------------------- | ------------------ | ----------------------------------------------- | ------------------------------------- | -------------------------------- |
| LS-G1-T4-03-04-Q3v2 | LS-G1-T4-03-04-Q3  | Key told a Grade 1 child to boil dirty water    | p.33 "Safe and unsafe drinking water" | PASS                             |
| LS-G1-T2-04-04-Q3v2 | LS-G1-T2-04-04-Q3  | "Boil it" as the child's action                 | p.31 "Making water safe to drink"     | PASS (hint fixed after re-check) |
| LS-G1-T2-04-04-Q5v2 | LS-G1-T2-04-04-Q5  | Child orders boil → cool → drink                | p.31                                  | PASS                             |
| LS-G2-T1-04-02-Q1v2 | LS-G2-T1-04-02-Q1  | "Boil it" as the child's action                 | p.42 "Simple ways of purifying water" | PASS                             |
| LS-G2-T1-04-02-Q2v2 | LS-G2-T1-04-02-Q2  | "How do we boil water?" steps for the child     | p.42                                  | PASS                             |
| LS-G2-T1-04-02-Q7v2 | LS-G2-T1-04-02-Q7  | Child boils water in the ordering               | p.42                                  | PASS                             |
| LS-G3-T3-01-05-Q3v2 | LS-G3-T3-01-05-Q3  | "Warning signs are often yellow" (wrong for SA) | p.56 "Signs that warn us of danger"   | PASS                             |

**Independent re-check (Life Skills subject specialist, AI-checked, not a teacher), 22 December
2026:** all seven PASS on key, safety, CAPS match, distractors, hint/why agreement and Foundation
reading level. One fix applied (commit 72b0304): hint "Pots are hot." → "Boiling water is very
hot." / "Kookwater is baie warm.". Retirement verified: each old id is listed as superseded, the
import retires a draft original and refuses to retire a reviewed one, and the old ids appear only
in test fixtures; marking-lock hashes unchanged.

**Still required, recorded separately (teacher review, not a release condition):**

- Afrikaans first-language teacher review of all seven (AI found it grammatical; suggestions:
  "toe houer" → "geslote houer", "gevaar voor ons" → "gevaar wat voorlê"). Open question 290.
- The South African road-sign claim (SARTSM W-series: red-bordered triangles) is checked against
  general knowledge only (no SARTSM document in `docs/sources`), and Q3v2's "why" overlaps
  LS-G3-T3-01-05-Q5. Open question 291.
