# I3-0a to I3-0d: report for founder review

10 December 2026. Nothing is committed, pushed or deployed. No child or parent screen changed. I3 (child
screens) has not started.

**Evidence label.** Everything here is checked by code, automated tests and made-up (simulated) learners.
None of it is evidence from real children. The new rules are version **v4.3**, and v4.3 is labelled in the
code as **NOT INDEPENDENTLY VALIDATED** (`src/learning/engine/rules.ts`). No new simulation research was
done. The only measurements were the small ones needed to check the changes.

## 1. Short summary

| Step  | What was built                                                                                                                 | Status                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| I3-0a | Decision 1 in the teaching engine: a memory check failed while still practising is never called forgetting                     | Done, 11 tests                                       |
| I3-0b | Decision 2 in the database: one owner per answer, one journey per sitting, practice history shared, observations kept separate | Done, 7 database tests                               |
| I3-0c | Question selection: every request from the engine becomes a real, new question                                                 | Done, 9 tests                                        |
| I3-0d | Independent read-only review, fixes, full checks, this report                                                                  | Done (review findings: section 6; checks: section 7) |

Two things need your attention most:

1. **Six more mix-ups are now blocked** from starting a teaching journey (section 5). Ten of the 18 can start
   (before: 16). The question pool cannot support a whole journey for the other six. This is safe, because a
   blocked mix-up keeps the app's existing practice. But it is a real reduction in scope. Please confirm it.
2. **Four open questions** for you (section 8).

## 2. Decision 1: a failed memory check while practising

### The apparent conflict, and how it is resolved

The integration map proposed a "four-question confirmation check" after a failed memory check. Version 4
already has a stricter standard for "can do it alone":

- a block of at least 5 new questions answered alone;
- on at least 2 different days;
- in at least 2 question forms;
- including a story question answered correctly;
- the mix-up never shown.

A four-question check would have been a second, weaker way back to "can do it alone". **So there is no
separate four-question confirmation check.** After a memory check is not passed while the child is
practising, the only way back to "can do it alone" is version 4's full standard, with the same code
(`teachDaily`) and the same numbers. The pass standard is not weakened.

### What happens now (rules v4.3)

A memory check counts as **"while practising"** when the child practised this skill recently, in this
journey or in another journey on the same skill (decision 2). Otherwise it is an ordinary memory check, as
before.

| Situation at a failed on-time memory check | What the app concludes                                     | What happens next                                                                                                                    |
| ------------------------------------------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Practising, mix-up **did not** show        | "Not shown alone while practising" (never "forgotten")     | Practise again with the lightest help, **no new lesson**, then "can do it alone" must be shown again under version 4's full standard |
| Practising, mix-up **did** show            | "Not shown alone while practising" (never "forgotten")     | Taught again with the explanation that worked, then the full standard                                                                |
| Not practising (no practice for some days) | "Forgotten" (as in version 4)                              | Taught again, as in version 4                                                                                                        |
| A late catch-up check (window missed)      | "Catch-up check not passed" (never "forgotten"; as before) | Taught again. The wording now says "after a catch-up check was not passed" (review fix)                                              |

- After either route, a new "can do it alone" date restarts the memory checks (one week, then three weeks).
- It still counts toward question 107: a second failure leads to revision, and a third to suggesting a
  parent or teacher.
- The parent-facing notes now say "forgets" only when the last failed check really was called forgetting
  (review fix).

Setting the rule back to `"v4"` restores version 4 exactly (`FROZEN_V4`). On all 756 made-up development
runs, v4.3 and v4.2 give the same conclusions, outcomes and notes. Those made-up learners never practise
between memory checks, so they never reach the new routes. The new routes are covered by targeted tests
(`policy.v43.test.ts`).

## 3. Decision 2: two open journeys on one skill

Everything approved is implemented. Evidence and history stay separate.

- **One owner per answer.** An answer record (`attempts.skillJourneyId`) belongs to at most one journey.
  The database refuses an answer when it:
  - belongs to another child;
  - already belongs to a journey;
  - is named twice;
  - says something different from the event (right or wrong, "not sure", which mix-up, question type);
  - was given before the journey started, or on another topic (review fix).

  The check-up answers that started a journey can therefore never be taken over.

- **No double-counting.** Once an answer belongs to a journey, the check-up no longer counts it as evidence
  (`src/diagnosis/report.ts`).
- **One journey per sitting** (`pickJourney` and `nextSitting`), in this order:
  1. a memory check already under way is finished first (review fix);
  2. then a memory check that is due, earliest first, so check dates are kept;
  3. otherwise the journey that has waited longest.
- **Practice history across open journeys.** A sitting in one journey adds a "practised elsewhere" entry
  (one per day) to the child's other open journeys on the same skill. It is only practice history, used to
  decide whether a later memory check was "while practising". It is never an answer and never evidence.
  Only the server adds it; a device that tries is refused.
- **Questions kept apart.** The question generators already drop a wrong answer that two mix-ups would both
  predict. So a wrong answer is credited to at most one mix-up, and only ever to the mix-up it shows.
- **History is not evidence.** The parent view lists, for each journey, sightings of its mix-up in another
  journey's answers. Each is labelled `history`. They never appear among the journey's answers or
  conclusions.
- **Inseparable pairs** (two mix-ups that predict the same wrong answers) need no special waiting rule.
  Marking can never credit one of them by mistake, and a check question must give the journey's own mix-up
  its own predicted answer. A mix-up with no such question cannot start at all.

Database change: one optional column, `attempts.skillJourneyId` (cleared, not deleted, if the journey is
deleted), plus `learning_decisions.mixUpShown` and two new conclusion kinds. Everything is in the same
uncommitted migration, `20270510090000_skill_journeys`. `docs/data-inventory.md` and the parent's data
download are updated.

## 4. What the diagnostic research (P2 to P5) contributes

The research ran only on made-up learners. Its approved findings are used only where they fit the engine's
rules.

**Built into the app's code now**

| Finding                                                                                              | Where                              |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------- |
| The question chooser never makes decisions; it only supplies questions (P2)                          | `grade6-fractions-questions.ts`    |
| At least two question forms, no repeated question within a journey (P2, P3)                          | selector and its tests             |
| Pool g6-pool-2: unsuitable question kinds removed (P3)                                               | `grade6-fractions.ts` (`LEFT_OUT`) |
| Each mix-up gets its own journey; two are never combined (P3)                                        | `store.ts`                         |
| Marking that keeps mix-ups apart: an answer two mix-ups would give counts for neither (P3)           | generators plus selector test      |
| A conclusion is never edited after it is written; a mix-up that comes back starts a new episode (P4) | database trigger, episodes         |
| No "general weakness" conclusions: only named mix-ups, with their evidence (P4)                      | engine decision kinds              |

**Not available in the app (research only, or rejected)**

| Finding                                            | Why it is not in the app                                                                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The adaptive question chooser and its weights (P2) | Not validated beyond made-up learners. The selector simply takes the question kinds in turn                                                                                                                   |
| The "don't reopen" rule (P3)                       | Only its counterpart exists: a new episode needs fresh "likely" evidence from after the last one finished                                                                                                     |
| Weighting taps and "not sure" history (P5)         | Not built. Known risk: a child who guesses on two-choice taps could pass 5 such questions by chance about 1 time in 32. The story question and the 2-days and 2-forms rules reduce this, but do not remove it |
| The error-pattern reader (P4)                      | Research only                                                                                                                                                                                                 |
| Error patterns shown to parents                    | Not shown                                                                                                                                                                                                     |
| Using patterns to pause questions                  | Rejected earlier; not built                                                                                                                                                                                   |

## 5. Mix-ups blocked from starting a journey

The question selector was tested to the end of a journey. A journey can ask up to 184 questions: that is
the most among the 126 made-up development journeys, and the median is 59. Every question must be new, so
the selector must never run out.

| Mix-up                                               | Reason                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| PERCENT_FROM_DIGITS, PERCENT_AS_PLAIN_NUMBER         | Already blocked: no Grade 6 story question                                      |
| STOPS_AFTER_FIRST_STEP, ANSWERS_A_DIFFERENT_QUESTION | Only one question form; "can do it alone" needs two, so it could never be shown |
| PART_TO_PART, FRACTION_UPSIDE_DOWN                   | Only 21 different questions can show it                                         |
| EQUIV_CHANGES_ONE_PART                               | Only 81                                                                         |
| MIXED_CONVERSION                                     | Only 144                                                                        |

A blocked mix-up still appears in the check-up and the parent report as before; it just gets the app's
existing practice instead of a teaching journey. More questions or another question form would unblock it.
That is content work for later, not part of this step. The remaining 10 mix-ups are each tested for 200
new questions in a row.

## 6. Independent review (assessment specialist, read-only)

The reviewer changed no files; `git status` was checked after the run. It found that "can do it alone"
itself is not weakened, and that the practice-history entries can only block "B helped", never create a
conclusion. Every finding ends as a fix, a test or an open question.

| #   | Finding                                                                                      | Result                                                                                                     |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | Referral note said "still forgets" after checks not called forgetting                        | **Fixed** (v4.3 only); test                                                                                |
| 2   | After a failed late catch-up check, the note said "taught again after forgetting"            | **Fixed** (v4.3 only; version 4 keeps its wording); test                                                   |
| 3   | The selector runs out of new questions for some mix-ups                                      | **Fixed**: those mix-ups are blocked (section 5); selector tries harder; 200-question test                 |
| 4   | Two mix-ups could never reach "can do it alone" (one form)                                   | **Fixed**: blocked; test                                                                                   |
| 5   | A memory check half-done could lose its place to another journey                             | **Fixed**: a check under way is finished first; test                                                       |
| 6   | Old check-up answers could be taken over by a journey; other gaps in how answers are claimed | **Fixed** for old answers, other topics and question type; tests. The rest is a requirement for I3 (below) |
| 7   | Practice history is shared by skill, but some mix-ups' questions come from two skills        | **Open question 1**                                                                                        |
| 8   | Journey re-check sittings could feed the parent check-up report's "passes"                   | **Requirement for I3** (no route writes journey sittings yet)                                              |
| 9   | On a second failure while practising, revision still includes a lesson                       | **Open question 2**; current behaviour pinned by a test                                                    |
| 10  | Same-day practice before a follow-up check can change the label                              | **Open question 3** (test to add once you decide)                                                          |
| 11  | "New question" is checked only within one journey                                            | **Requirement for I3**: pass the check-up's and other journeys' questions to the selector                  |
| 12  | The database trusts the day and question form sent by the device                             | **Requirement for I3**: the server records visits and question forms itself                                |

**Requirements written down for I3** (findings 6, 8, 11, 12). When screens are built:

- every answer is sent with its answer record, and the store then refuses answers without one;
- the answer record and the journey update are saved in one step;
- journey sittings are recorded so the check-up report does not count them;
- the question already seen in the check-up or another journey is excluded;
- the server, not the device, sets the day and the question form.

## 7. Checks run (all after the review fixes)

| Check                                                                 | Result                                    |
| --------------------------------------------------------------------- | ----------------------------------------- |
| Unit tests                                                            | 2,114 passed (69 files)                   |
| Database tests                                                        | 1,144 passed (32 files)                   |
| Type check (`tsc`)                                                    | clean                                     |
| eslint                                                                | clean                                     |
| prettier (all changed files)                                          | clean                                     |
| `prisma validate`; drift on development and test databases            | valid; no differences                     |
| Fresh empty database: all 32 migrations, then compare with the schema | applied; no differences                   |
| Frozen DX system                                                      | intact (51 files)                         |
| Production build                                                      | passed; same 6 warnings as before         |
| v4.3 against v4.2 on 756 made-up runs                                 | identical conclusions, outcomes and notes |

Still standing (not touched, as instructed): the three known browser-test locator failures; frozen S1 and
DX; sealed hidden sets (not read).

## 8. Open questions for you

1. **Practice history across skills.** Some mix-ups use questions from two skills; for example,
   ADDS_TOPS_AND_BOTTOMS also uses mixed-number questions. Practice is currently shared only between
   journeys on the same skill. Should it also be shared when two journeys use the same question forms, or
   across the whole topic? This changes only whether a later failed memory check is called "while
   practising" or "forgotten". My recommendation: share it by question form.
2. **Question 107 and "no new lesson".** On a second failed check while practising, with the mix-up not
   shown, revision still includes a lesson, because question 107 says revise. Keep it like that, or practise
   without a lesson there too? My recommendation: keep the lesson; a second failure is a stronger signal.
3. **Practice just before a follow-up check.** If a check needs its 4 follow-up questions, and the child
   practises in between, the result counts as "while practising". Is that acceptable? My recommendation:
   yes, because the decision rests partly on answers given after that practice.
4. **The six newly blocked mix-ups** (section 5). Confirm they stay with the existing practice until there
   are more questions.

## 9. Files changed in this round (uncommitted)

- **Engine:** `src/learning/engine/`
  - `rules.ts`, `types.ts`, `policy.ts`, `replay.ts`, `pack.ts`, `store.ts`;
  - tests: `policy.v43.test.ts` (new), `policy.equivalence.test.ts`, `store.db.test.ts`.
- **Pack:** `src/learning/packs/`
  - `grade6-fractions.ts`, `grade6-fractions-questions.ts` (new);
  - tests: `grade6-fractions.test.ts`, `grade6-fractions-questions.test.ts` (new).
- **Check-up and data:** `src/diagnosis/report.ts` (the check-up filter) and `src/lib/child-data.ts` (data
  download).
- **Database:** `prisma/schema.prisma` and the migration `20270510090000_skill_journeys`.
- **Docs:** `docs/data-inventory.md` and this report.

**Stopping here for your review.** I3 child screens will not start until you approve it separately. No
commit, push, merge or deployment without your approval.

## 10. Founder decisions on this report (10 December 2026)

The founder accepted I3-0a to I3-0d and the test results, and decided the four open questions:

1. Practice history stays skill-specific (as built).
2. After a second failed check while practising, a revision lesson only when the mix-up is still
   demonstrated; otherwise revision by practice with less help. Built in v4.3 with tests
   (`policy.v43.test.ts`).
3. Practice before a follow-up check counts as recent practice (as built; now pinned by a test).
4. The six mix-ups stay blocked for now and are on the roadmap for question-bank improvement
   (`PROJECT_STATUS.md`).

I3 (child screens) is approved for development and private preview only; production stays off.
