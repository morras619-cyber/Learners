# SK-4: calendar, study, practice tests and missions, reconciled with LE2, LE4 and LE5

**Assignment:** step 4 of the Sketchbook rollout (founder approval, 24 December 2026), behind the
existing `INTELLIGENT_HOME` off switch. **Branch:** `a-pln-1-planner`. **Requirements read:**
LE2, LE4, LE5 and LEC1 at the reviewed snapshot `c121c3e` of PR #61. The PR head was compared
with that snapshot on 24 December 2026, and the files are identical. FD-0076, FD-0077, #38
(single planner) and CAR1 (this folder) were also used.

The founder's working method (24 December 2026) gives this document its order:

1. approved requirements;
2. existing functionality;
3. gaps;
4. implementation;
5. tests;
6. independent verification;
7. integration.

**The Sketchbook look decides how Wraggies looks. LE1–LE9 decide how it works.** Each row below
says which kind of change it is.

## 1. Approved requirements in scope

| Requirement                                             | Short form                                                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| LE2.02, LE2.12                                          | One primary recommendation; no redundant navigation                                                            |
| LE2.04, LE5.01, LE5.02                                  | My Calendar is a core destination, and study planning is part of it                                            |
| LE2.06, LE2 section 6                                   | Upcoming assessments are shown only when relevant; no empty test cards                                         |
| LE2.07, LE2.09, LE5.09, LE5.25, LE5 section 4, LE5-AC03 | One Educational Brain and one planner. Safety holds override exam urgency                                      |
| LE1.07, LE2.13, LE5.18                                  | No compulsory daily mission                                                                                    |
| LE5 section 2                                           | Recorded dates are shown apart from suggested activities. Homework ticks are not evidence                      |
| LE5 section 4                                           | Stage 31/47 defaults and the readiness-check eligibility stay authoritative until separately reviewed          |
| LE4.10, LE4.19, LE4-AC05                                | Independent sittings carry no hints, no answer-dependent mascot cues and no correctness feedback               |
| LE4.20, FD-0031, LE4 "Exam delivery"                    | Speed is never evidence. The gentle clock never ends a test                                                    |
| FD-0077                                                 | Quiet, neutral buddy beside independent questions. Formal assessments calm and free from unintended assistance |

## 2. Existing functionality, checked in the code

- **Calendar (Stage 31b, CAL-01–03, EXP-20).** The coming-up list, the week view and homework
  ticks work on the website.
- **Study plan (Stage 31c, CAL-04, EXP-19).** It works on the website as a separate page
  (`/kids/study`), reached from the home card and the calendar.
- **Practice tests and the "Where are we?" check (Stage 31d and 47; CAL-05, ASM-11, ASM-12,
  EXP-18).**
  - Both start from a calendar event (`canPracticeTest`, `checkOffer`).
  - The test has no hints and no right-or-wrong during the sitting, and it has the gentle clock.
  - `canPracticeTest` checks only that the event exists and its topics have questions. It never
    asks the Brain whether a topic is resting.
- **Missions (Stage 32, EXP-05).**
  - With the switch on, the home offered no mission, but `/kids/mission` still worked.
  - It showed the tutor's own step list, a second set of recommendations beside the board.
  - The home still planned and stored a mission every visit. A parent could therefore see a
    mission that the child was never offered.

## 3. Gaps found

| Gap                                                                                                       | Requirement                     | Kind       |
| --------------------------------------------------------------------------------------------------------- | ------------------------------- | ---------- |
| G1. Practice tests could be started on a topic the Brain holds (resting after grown-up help)              | LE5 section 4, LE5-AC03, LE2.09 | Functional |
| G2. The mission page was a second recommendation list beside the board                                    | LE2.02, LE2.12, LE1.07          | Functional |
| G3. Missions were planned and stored although none was offered                                            | LE2.02; honest parent records   | Functional |
| G4. "Back to your adventure" after practice led to a mission page that no longer leads                    | LE2.12                          | Functional |
| G5. The study session was not reachable from inside My Calendar                                           | LE5.02, LE2.04                  | Functional |
| G6. Calendar, study and test screens did not use the Sketchbook look                                      | Founder rollout                 | Visual     |
| G7. Practice test questions spoke through the lion's speech bubble, and nothing pinned the buddy as still | FD-0077, LE4.19                 | Visual     |

## 4. Implemented in SK-4 (all only with `INTELLIGENT_HOME` on; switch-off behaviour unchanged)

- **G1, functional.**
  - New `src/learning/planner/test-holds.ts` asks the existing Brain through the planner's own
    adapter (`tutorStepInTopic`, then `adviceFromTutor`). It adds no rule, threshold or time
    window.
  - Any hold on a test topic, whether on one skill or the whole topic, withholds practice for
    that test (planner decision 1).
  - The calendar and the study page no longer offer the practice test, and `startTestAction`
    refuses it again on the server.
  - No hold reason reaches the child.
  - **No second rest rule:** because the check asks the Brain, a later approved Brain (A-B51-3
    behind its switch, then A-B51-5 activation) changes what is held here without any edit to
    this file. That must be confirmed when A-B51-3 is reconciled (O3, required by FD-0079).
- **Not changed, deliberately:** the Stage 47 "Where are we?" check keeps its approved
  eligibility (LE5 section 4 keeps it authoritative). O1, kept by FD-0079.
- **G2, functional.** `/kids/mission` and its three actions send the child to the home, because
  the board is the one invitation. Mission records and the parent mission pages are unchanged.
- **G3, functional.** The home no longer plans or stores a mission while the switch is on.
- **G4, functional.** The practice finish no longer shows "back to your adventure" while the
  switch is on.
- **G5, functional.** My Calendar shows today's study session, when there is one, as a taped
  note that opens `/kids/study`.
  - The note is distinct from the recorded school dates, which are paper cards (LE5 section 2).
  - `/kids/study` is kept, and its Back now returns to My Calendar.
  - The home study card is unchanged: still an open review item in the homepage spec.
- **G6, visual.**
  - The calendar, study and practice-test screens use the Sketchbook frame: squared paper, the
    dashed Back button, highlighted headings and ink buttons.
  - Events are paper cards with a coloured edge for their kind.
  - Topics to practise are sticky notes. School-book revision is a plain card.
- **G7, visual and assessment integrity.**
  - The practice test and the "Where are we?" check use the calm question look: the question
    on plain paper, the child's own buddy still and neutral beside it, alike ink answer buttons
    and an "on my own" tag.
  - Nothing changes with the answer. The gentle clock is unchanged.
  - What is sent and how it is marked are unchanged, including the existing display-only time
    record. A-SAF-7 still has to prove it never feeds evidence.

The Educational Brain's rules, the planner core, the evidence and marking rules, and the frozen
files are not changed. `dx-freeze` stays intact.

## 5. Tests

- `src/learning/planner/test-holds.test.ts` (unit):
  - a grown-up rest holds the topic;
  - one resting skill holds the whole test topic even while another skill is offered;
  - "nothing due today", "done", "not led" and an activity are not holds;
  - one held topic among several is enough.
- `src/learning/planner/test-holds.db.test.ts` (database, separate test database): a child with
  no hold may practise. Another family's test, or a made-up id, is never read.
- `e2e/intelligent-home.spec.ts`, the "calendar, study and a practice test" test on the
  switch-on server:
  - `/kids/mission` goes to the home;
  - the Sketchbook calendar fits 320 and 390 px;
  - the study note opens the study page;
  - the practice test is tagged "on my own", has no Hint button and no right-or-wrong;
  - the answer buttons look alike;
  - the buddy is still and neutral before and after answering.
- The existing calendar, study-plan, practice-test, daily-mission and Stage 47 browser tests run
  on the default server to show switch-off behaviour is unchanged.
- **Limitation:** no browser test creates a real Brain hold, because it needs a referred
  teaching journey. The hold path is covered by the unit translation tests, the server refusal
  and the database scoping test. A database test with a real referred journey is queued as Q7-a
  below.

## 6. Independent verification (to request)

- ChatGPT: review G1–G5 against LE2, LE4 and LE5, and the open items below.
- Founder: confirm the mission-page choice (G2). It also answers the homepage spec's open item
  "a way back to the mission page". The choice is reversible: it only applies with the switch
  on.

## 7. Integration

Nothing is merged, deployed or activated. The branch is pushed for review. The switch stays off
everywhere.

## Open items (resolved by the founder, FD-0079, 24 December 2026)

- **O1 (open question 331 a).** The "Where are we?" readiness check keeps its Stage 47
  eligibility until A-B51-3 reconciles the rest rules. No blanket new rest rule.
- **O2 (331 b).** The separate home study card goes once My Calendar gives full, usable access to
  the study plan (Q7-b). A relevant study activity may still be the one Brain-owned invitation.
- **O3 (331 c).** Required before integration of the replacement: a real referred-journey witness
  (Q7-a) and verification after A-B51-3 that calendar, study and test start follow the improved
  Brain with no conflicting rule. Current safeguards stay until then.

## Outstanding functionality recorded in the queue (not started; dependency order kept)

These are added to [assignments.md](assignments.md) as candidate assignments, not opened:

| Candidate | Requirement                                                                                     | Queue (LEC1) | Depends on                                                              |
| --------- | ----------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------- |
| Q7-a      | Database test with a real referred journey for the test-practice hold                           | Q7           | none                                                                    |
| Q7-b      | Study planning fully inside My Calendar (LE5.02): one place, `/kids/study` reached from it only | Q7           | My Calendar gives full study-plan access (FD-0079, open question 331 b) |
| Q7-c      | Holiday handling: no compulsory study or mission in verified holidays (LE5.18, CAL-09)          | Q1, Q7       | A-CAL-1 verified term dates (CAL-08)                                    |
| Q7-d      | Missed-session replanning without backlog (LE5.13)                                              | Q7           | Reconciliation of the Stage 31c planner with #38                        |
| Q6-a      | Exam Centre list page: preparation without a calendar event (LE4.12, EXP-18)                    | Q6           | Blueprint review (draft), A-REV-2                                       |
| Q6-b      | Mobile parity for calendar, study and practice tests (CAL-01–06, NAV-08–10)                     | Q6, Q7       | Native parent area (LE8)                                                |
| Q6-c      | Readiness and practice-test results reconciled with independent evidence (LE4.21, LE5.21)       | Q6           | A-SAF-7 timing proof, A-B51-4                                           |
