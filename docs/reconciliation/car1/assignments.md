# CAR1 bounded implementation assignments (prepared, not started)

**Founder approval, 24 December 2026:** the revised CAR1 roadmap and ChatGPT's recommendations
are approved, in this priority order:

1. Educational safety and accuracy.
2. 2027 curriculum and calendar readiness.
3. Teaching audio and educational review readiness.
4. The Educational Brain safeguard specification and resolution of #51.
5. The unified recommendation planner.
6. Complete educational learning experiences, before broader parity and visual polish.

**What this document does.** It turns that order into bounded assignments. Each assignment
starts only when it is opened as work, on its existing issue. ChatGPT accepted revision 3 on #42
(24 December 2026), and the founder approved its recommendations. Approved direction, an opened
assignment, completion and deployment are separate facts; this table records only the first two. Assignments marked **research** or **preparation** produce
documents only.

**Development approach for the whole application (founder, 24 December 2026):**

1. approved requirements;
2. existing functionality;
3. identify gaps;
4. implement;
5. test;
6. independently verify;
7. integrate.

Every assignment records each step. The approved requirements are LE1–LE9 (PR #61) and the
LEC1 handover, alongside CAR1. The Sketchbook design decides how Wraggies looks, and LE1–LE9
decide how it works. A visual change is recorded separately from a functional one. No approved
functional or educational requirement may be lost in the redesign.

**Rules for every assignment:**

- Existing safeguards, frozen assessment rules (`dx-freeze`: 51 files), the marking lock, content
  holds, the five #51 release blockers and the engine restrictions stay in force. v4.3 stays the
  default engine; v4.4 and v4.5 stay off.
- No production change. No hosted import, migration or database change without separate founder
  approval. No engine activation, no spending and no real-child participation.
- Each code assignment ends with `npm run ci` green, a report, and a stop. Documentation-only
  and read-only assignments report the checks that actually applied (for example formatting,
  `dx-freeze` and the privacy scan), never a full CI run that did not happen. Code is reviewed by someone
  other than its writer. Reviewer agents may not change files (`git status` is checked after each
  run).
- Each assignment reuses its existing GitHub issue. A new issue is opened only where none exists,
  and the CAR1 row records it.
- AI specialist review is recorded as AI review, never as human teacher verification
  (`docs/review/ai-specialist-review-validation.md`).

## Priority 1: educational safety and accuracy (Phase A)

| ID      | Assignment                                                                                                                                                                                                                                                                                        | CAR rows       | Issue               | Done when                                                                                                                                                                                                                                                                                                           |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-SAF-1 | Remove held lesson material (FR6-EQUIV/2, en and af) from every child-facing phone bundle. Keep review fixtures out of store builds. Frozen sources are not edited.                                                                                                                               | CUR-11         | #60 (new if needed) | Tests: the exported store bundle (JS and JSON) contains no held content, no real answer keys and no superseded questions. A sabotage test that plants each one fails. A populated-database import test passes.                                                                                                      |
| A-SAF-2 | Separate dev-only fixtures from store builds: no sample learner, no local marking path and no answer data in a store build. Development and preview tooling stays.                                                                                                                                | SEC-20, NAV-03 | #60                 | Bundle guard test plus a sabotage test; handover rule 1.2 is met; the release checklist is updated.                                                                                                                                                                                                                 |
| A-SAF-3 | Hold the defective Afrikaans reading question Q6. Hold Q7 and Q8 as a precaution too, because their defects are already documented (R0); release them only after a reviewed correction. Containment only; no rewording is applied, and AI reviewer validation does not delay it.                  | RDG-03         | #60                 | The hold-list entries and tests are in place. A populated-database test shows held and superseded content is excluded from every child-facing path on web and phone. The marking lock and reading fingerprints are unchanged. Local tests are not hosted enforcement: the preview needs a separately approved step. |
| A-SAF-4 | Preview isolation, read-only: record evidence of what stops a real family using the synthetic-only preview. No hosting change; any gap is reported to the founder.                                                                                                                                | SEC-24         | #12 / #34           | An evidence note in the readiness register. No claim about Vercel settings without evidence.                                                                                                                                                                                                                        |
| A-SAF-5 | Extend the picture-answer guard to authored picture questions and the phone's picture descriptions.                                                                                                                                                                                               | ASM-04         | #25                 | The guard covers both; a sabotage test plants an answer in a picture and is refused.                                                                                                                                                                                                                                |
| A-SAF-6 | Correct the out-of-date status documents listed in the README. Documentation only; `CLAUDE.md` is not changed.                                                                                                                                                                                    | README table   | #60                 | Each row is corrected or marked historical.                                                                                                                                                                                                                                                                         |
| A-SAF-7 | Exam timing check: prove no response time feeds evidence, mastery, readiness or recommendations. Keep the gentle clock. Show duration to parents only where consistent with FD-0031.                                                                                                              | ASM-28         | #60                 | A test that changes only timing shows no change in any educational output.                                                                                                                                                                                                                                          |
| A-DRS-1 | **Preparation:** plan the bounded removal of website dress-up (hats and backgrounds, `src/app/kids/dress-up/`, `src/lib/outfits.ts`, `choose-outfit.ts`, the `outfitHat` and `outfitBackground` fields). Keep the data needed for history and export. Mascot celebrations and encouragement stay. | MAS-20, EXP-15 | #60                 | A plan covering screens, a migration that keeps or anonymises the historical values, data-inventory and export changes, and tests. The change itself waits for its own go-ahead.                                                                                                                                    |

## Priority 2: 2027 curriculum and calendar readiness

| ID      | Assignment                                                                                                                                                                                                                                   | CAR rows               | Issue | Done when                                                                                                                                                                                                                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-CAL-1 | **Research and rehearsal:** verify the 2027 term dates and the revised 2027 plans against the official documents, then rehearse the import locally (throwaway `learners_test_*` database). In progress (read-only).                          | CAL-07, CAL-08, CUR-05 | #20   | A source report with document, page and quote; a local rehearsal log; the hosted import goes to the founder for approval.                                                                                                                                                                                                 |
| A-CAL-2 | Parent-confirmed January grade-progression prompt: the parent confirms each child's move up, Grade 7 leaving is handled, and a grade never changes automatically. Audit log entry, data inventory, EN/AF wording through AI language review. | CAL-10                 | #20   | Tests: no grade change without a parent action; defer and choose an alternative grade; idempotent retry; the Grade 7 boundary; historical evidence kept under its original grade; parent authentication and cross-family isolation; once per year per child; the audit row is written (CAL-10, LE5.16, LE5.17, LE5-AC06). |
| A-CAL-3 | **Preparation:** accurate academic-year and curriculum-source labels, verified against the official document titles, before any database change.                                                                                             | CUR-03                 | #20   | A label table tied to document titles; the database change goes to the founder separately.                                                                                                                                                                                                                                |

## Priority 3: teaching audio and educational review readiness

| ID      | Assignment                                                                                                                                                                                                                                           | CAR rows                       | Issue    | Done when                                                                                                 |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------- | --------------------------------------------------------------------------------------------------------- |
| A-AUD-1 | **Research:** what must be voiced, storage and data estimates, English and Afrikaans voice options, cost ranges, and a blind listening-comparison protocol. No expenditure or procurement. In progress.                                              | ITM-25, RDG-20, RDG-21, LNG-14 | #63      | A report on #63 for the founder's voice and cost decision.                                                |
| A-REV-1 | AI specialist validation: write and seal the benchmark sets (subtle, Afrikaans, exam and memo, teaching), run blind and repeat runs, record the results.                                                                                             | ASM-29, LNG-11, EDI-36         | #42      | `results.md` gives a pass or fail per agent and area; ChatGPT has reviewed the method.                    |
| A-REV-2 | First AI specialist reviews (after A-REV-1 passes): the held and defective items, then the Afrikaans Foundation Phase bank, then the exam blueprints and memos.                                                                                      | RDG-03, LNG-11, LE4.24         | #42, #29 | Two independent verdicts per item plus a cross-check; every finding is a fix, a test or an open question. |
| A-AST-1 | **Preparation:** a consolidated, version-controlled asset library plan. Verify ownership, storage size, access, the public-repository implications and deployment before moving any file or archiving any branch. All approved assets are preserved. | GFX-18                         | #19      | A plan with a per-asset inventory and options; nothing is moved.                                          |

## Priority 4: the Educational Brain safeguard specification and #51

The steps run in this order, and none activates anything on its own:

| ID      | Step                                                                                                                                                                                                                                                                                                                                   | Gate                                                                                                                   |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| A-B51-1 | Write the #51 behaviour specification: post-rest behaviour, intervention choice, parent call-in, and the five mandatory blockers.                                                                                                                                                                                                      | ChatGPT's independent review and the founder's approval of the specification.                                          |
| A-B51-2 | Write regression tests that reproduce each recorded failure on the engine versions it actually affects (v4.3, v4.4, v4.5). Passing controls and versions it does not affect are kept as passing tests, not forced to fail.                                                                                                             | Each applicable test is shown failing on the affected version; controls pass; nothing is weakened; `dx-freeze` intact. |
| A-B51-3 | Bounded correction of all five mandatory blockers, behind the existing off switches. It also reconciles the existing rest safeguards that live outside the Brain (the mission and plan pauses, the SK-4 test-practice hold), so that no conflicting rest rules exist once the improved Brain is activated (founder, 24 December 2026). | All of A-B51-2 passes; the blockers are not loosened or skipped.                                                       |
| A-B51-4 | Independent cross-version re-verification (ChatGPT and the validated assessment-specialist).                                                                                                                                                                                                                                           | A recorded result for each blocker.                                                                                    |
| A-B51-5 | A separate founder decision on any activation (for example, restoring skill-gap journeys, EDI-13).                                                                                                                                                                                                                                     | Explicit founder decision. Nothing activates on specification or tests alone.                                          |

## Priority 5: the unified recommendation planner

| ID      | Assignment                                                                                                                                                                                                      | CAR rows                         | Issue | Done when                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----- | --------------------------------------------------------------------------------------------------------- |
| A-PLN-1 | #38 as the single planner: safety filtering first, then FD-0064 inputs. It serves both the LE2 invitation and LE3 subject choice. Shadow-compared with today's tutor and mission outputs before replacing them. | EDI-27, LEX-02, LEX-03           | #38   | Tests for each LE2 situation and LE3-AC01 to AC03; no second engine; blocked teaching cannot be bypassed. |
| A-PLN-2 | The LE2 home on both platforms: the mascot invitation and six destinations, with no game gate.                                                                                                                  | NAV-02, LEX-01, EXP-05 to EXP-07 | #38   | LE2-AC01 to AC07; Astra's approved assets; founder device check.                                          |

## Priority 6: complete learning experiences (vertical slices)

One topic at a time, end to end on web and phone:

1. discover;
2. teach with approved interactive objects and a real "you try" step;
3. an independent fresh check;
4. retention;
5. the parent view.

The first candidate is D1 (Grade 2 place value), once A-B51-5 allows it. The slices reuse the
server routes the phone does not use yet (practice tests, "Where are we?", memory, mastery,
challenges) as each slice needs them. Broader parity and visual polish (Phase E) follow.

## Not started, and why

- **Freezes:** the freezes on new illustrations, teaching-board expansion and new games are
  retained (founder, 24 December 2026), so ITM-10, RDG-13 and EXP-13 do not start.
- **Human teacher review:** no teachers are recruited and no cost is incurred. The requirement is
  kept for reconsideration before release.
- **LE5 to LE9:** being written by the founder and ChatGPT. Their assignments come after their
  reconciliation.

## Step 4 (SK-4) follow-ups: queued, not opened

These come from the LE2, LE4 and LE5 reconciliation of step 4
([sk-4-le-reconciliation.md](sk-4-le-reconciliation.md)). They keep the LEC1 dependency order,
and each starts only when it is opened.

| Candidate | Requirement                                                                               | LEC1 queue | Depends on                                                              |
| --------- | ----------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------- |
| Q7-a      | A database test with a real referred journey for the test-practice hold                   | Q7         | none                                                                    |
| Q7-b      | Study planning fully inside My Calendar (LE5.02)                                          | Q7         | My Calendar gives full study-plan access (FD-0079, open question 331 b) |
| Q7-c      | Holidays: no compulsory study or mission in verified holidays (LE5.18, CAL-09)            | Q1, Q7     | A-CAL-1 verified term dates (CAL-08)                                    |
| Q7-d      | Missed-session replanning without a backlog (LE5.13)                                      | Q7         | Stage 31c planner reconciled with #38                                   |
| Q6-a      | An Exam Centre list page: preparation without a calendar event (LE4.12, EXP-18)           | Q6         | Blueprint review, A-REV-2                                               |
| Q6-b      | Phone parity for the calendar, study and practice tests (CAL-01 to CAL-06)                | Q6, Q7     | Native parent area (LE8)                                                |
| Q6-c      | Readiness and practice-test results reconciled with independent evidence (LE4.21, LE5.21) | Q6         | A-SAF-7 timing proof, A-B51-4                                           |
