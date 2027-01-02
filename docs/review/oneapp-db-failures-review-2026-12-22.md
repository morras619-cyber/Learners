# Independent review of the 22 db failures (rc/oneapp ea65285), 22 December 2026

Two reviewers checked `oneapp-db-failures-2026-12-22.md`. Neither wrote the work, both were read-only, and git status was clean before and after each review. All findings are AI-checked from code and simulated logs. Nothing here is verified by a teacher.

## Child safety and drafts (privacy-safety reviewer)

| Item                                                                | Verdict                      | Finding                                                                                                   | Correction                                                                                                             |
| ------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Draft content reaching a child                                      | SAFE                         | Every web and phone path filters by approval status before a child sees anything.                         | none                                                                                                                   |
| Journey offered with an unapproved lesson B or step-back            | DEFECT (availability)        | The child hits a dead end: 404 on web, 409 on phone.                                                      | Offer a journey only when its lessons A and B, its step-back skill and its question pool are all approved. Safe now.   |
| RETEACH_V44=false does not stop skill-gap teaching while v4.5 is on | DEFECT                       | The kill switch does not work as documented.                                                              | `reteachV44 && teachingV45` for v4.5. Safe now; no change at the defaults.                                             |
| Phone lesson-done replay returns 409 (#10)                          | DEFECT, low risk             | No duplicate records and no lost progress.                                                                | Treat it as a replay when `plan.taught`. Safe now.                                                                     |
| Rest after a grown-up referral                                      | FOUNDER, plus a small DEFECT | The 14-day rest holds. It is checked per focus, so another journey on the same skill can start during it. | Apply the rest skill-wide, matching the tutor's rule. This needs the founder's nod because it is an intervention rule. |
| Family scoping                                                      | SAFE                         | Unchanged. The cross-family tests are all still there.                                                    | none                                                                                                                   |
| Retired item mid-sitting (pre-existing, low)                        | DEFECT                       | The child still sees the retired question.                                                                | Re-check approval status in `sittingView`. Safe now.                                                                   |

## Teaching rules and evidence (assessment reviewer)

- **Rows that stand as written (13):** 10, 12–14, 15, 16, 17, 19, 21, 18/20/22 (both halves).
- **Right category, fix incomplete (4):** 2, 3, 4, 11.
- **Wrong category or cause (4):**
  - **#1** is not a defect. The "needs help" rule is unchanged and still needs 2 separate days. Add a one-day test.
  - **#5** is a defect plus a founder question. Lerato is referred to a grown-up on day 3 even though the app later teaches her successfully. The parent wording claims more than the evidence shows (standard 5).
  - **#6:** the failing assertion is the **zero-practice safeguard**, not the rest. A passed earlier-skill check on day 3 counted as progress and unlocked practice on day 18 straight after two 0/6 sittings: 15 wrong answers in one day. Defect. The rest itself held at 14 days.
  - **#7** is a test-design flaw, not a retention failure. The test filters by journey day rather than calendar day. Sipho's checks fall exactly on milestone + 7 and + 21. No retention change.
- **#8:** a founder question (decision 268). No scene is approved yet, so production shows none either way.
- **#9:** a founder question, wider than first reported. Neither Lerato nor Marike ever gets the heads-up, because the referral comes first. Early help has no effect for these children.
- **#18/20/22 (ii):** the approval check at journey start was removed in b18e226. This happens even with v4.5 off. Restoring it restores a draft safeguard.

## v4.5 on by default in production: evidence for the founder

- **For:**
  - FD-0035 approves v4.4/v4.5 for the private release candidate.
  - The evidence rules and the 7/21-day retention intervals are unchanged.
  - TEACHING_V45=false switches v4.5 off.
  - There are no real families yet.
- **Against:**
  - FD-0040's exact wording is not in the repository.
  - PROJECT_STATUS lists automatic referrals as not approved.
  - Under the defaults:
    - a premature referral with over-claiming wording (#5);
    - a broken zero-practice safeguard (#6a);
    - the heads-up and early help have no effect (#9);
    - mix-up teaching is bypassed (#8);
    - the kill switch is broken (#15).
  - v4.5 also changes every check-up: up to 8 extra questions for Grades 4–7.
