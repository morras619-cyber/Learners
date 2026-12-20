# MIF1.2 review passes (20 December 2026)

MIF1.2 (Teaching and Evidence Integrity) changes the frozen Brain (`src/learning/brain.ts`) with
the founder's approval of 20 December 2026, re-recorded as DX v2.2. Separate read-only AI
reviewer agents (assessment-specialist, each with fresh context) checked it. The writer (the main
session) did not review its own work. After each run `git status` was compared with the list
saved before the review: no reviewer changed a file.

**This is AI review, not review by a qualified teacher, and not evidence from real learners.**
Nothing here approves content or changes a status.

Every finding ends as a fix, a test, a teacher-review line or an open question (framework
section 9.4 and `docs/open-questions.md` row 190).

## Pass 1 (assessment-specialist), on the first draft

The first draft treated any teaching, help included, as covering the rest of the day, and read
patterns from independent answers only.

| #   | Finding                                                                                                                  | Outcome                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | Help made the whole day "after teaching": the right answers after it dropped out and the wrong ones made a false pattern | Fix: help covers only its own session; patterns and mix-ups also read answers whose only support is "after teaching" (`forPatterns`). Test: "F1: one wrong answer, help, then ten right ... is NOT a pattern"         |
| F2  | A lesson left unfinished was never recorded, so "interrupted lesson" could not be seen                                   | Fix: `openLesson` records the lesson when opened (web page and phone GET); `completeLesson` finishes the same row. Tests: db "opened and never finished", "opening twice and finishing", mobile-p2 "opening recorded" |
| F3  | A guided teaching sitting (journey) was invisible to the Brain                                                           | Fix: the loader reads journey sessions as teaching. Tests: unit "hints practice and a teaching journey sitting", db "a teaching journey sitting"                                                                      |
| F4  | A hint or worked example is not teaching for later questions                                                             | Kept as before (that answer only is supported) and pinned by a test; open question for the founder (row 190)                                                                                                          |
| F5  | A mix-up made straight after a lesson was hidden from the mix-up rule                                                    | Fix: `forPatterns`. Test: "F5: the same mix-up straight after a lesson on three days is still a likely mix-up"                                                                                                        |
| F6  | The parent page defined "on their own" without the new rule                                                              | Fix: wording on the parent learning page; test `wording.test.ts`                                                                                                                                                      |
| F7  | Can "Can do it alone" still be reached in the planned order (lesson, hints, practice on day 1; practice later)?          | Yes. Test "F7"; a child who opens a lesson every day before practising is a teacher-review line (row 190)                                                                                                             |
| F8  | The five-kinds summary double-counted hints practice as recall and did not say whether retention is still current        | Fix: `evidence-kinds.ts` rewritten (`current`, recall = only-after-teaching). Tests in the "five kinds" block                                                                                                         |
| F9  | Retention and the later check                                                                                            | Pass: unchanged (tests "back after nine days", "teaching on the day of the later check")                                                                                                                              |
| F10 | Midnight edge                                                                                                            | Test "F10" (23:50 and 00:05 are different days); teacher-review line (row 190)                                                                                                                                        |
| F11 | Research wording overstated the sources ("adult"; what Cepeda et al. 2008 show)                                          | Fix: framework section 6.5 reworded; "straight after" is stated as our extension; abstracts only were read                                                                                                            |
| F12 | Missing tests: repeated question after teaching, irregular gaps, lesson mid-day, loader-level tests                      | Tests added (unit and `src/learning/fractions-brain-after-teaching.db.test.ts`)                                                                                                                                       |

## Pass 2 (assessment-specialist, fresh context), on the revised version

| #   | Finding                                                                                      | Outcome                                                                                                                      |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | Help on one day hid the child's own work in a session resumed days later                     | Fix: help counts only in the same session AND inside the teaching window. Test "review 2, finding 1"                         |
| 2   | Hints practice or a journey sitting resumed on a later day was not seen as teaching that day | Fix: finish times and guided-answer times also start the window. Test "review 2, finding 2"                                  |
| 3   | A memory-check journey sitting counted as teaching and pushed "Remembers it" back            | Fix: `journeyTaught` (only sittings with a lesson, scene, example or support). Db test "a journey sitting that only checked" |
| 4   | `why.ts`, `shadow.ts` and `outcomes.ts` used the rule without the after-teaching flag        | Fix: why and shadow pass the flags; `outcomes.ts` is behaviour-locked and has no app caller: open question (row 190)         |
| 5   | Two openings at the same moment could make two rows                                          | Fix: `keepOneOpen`. Db test "two openings at the same moment"                                                                |
| 6   | The phone GET now records something                                                          | Documented in the mobile contract (never prefetch)                                                                           |
| 7   | Reading "another way" relabelled the first explanation's opening                             | Fix: openings are kept per explanation. Db test "reading 'another way'"                                                      |
| 8   | The web page recorded openings for skills a journey is teaching                              | Fix: `openLessonAction` refuses journey skills                                                                               |
| 9   | Parent wording                                                                               | Fix and `wording.test.ts`                                                                                                    |
| 10  | The journey db test uses a hand-made sitting row                                             | The reviewer checked by reading that real sittings set topic and skill; noted here as a limitation of that test              |

After pass 2, founder point 4 added one more rule: right answers straight after teaching never
count towards growing out of a mix-up.

## Pass 3 (assessment-specialist, fresh context), on the founder's six points

`git status` had 26 entries before and after the run: no file changed. The reviewer ran 305
unit tests (passing) and read the code; it did not run the db tests.

| #   | Point | Finding                                                                                                                      | Outcome                                                                                                                                                                                                                                                         |
| --- | ----- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | 1, 3  | MEDIUM. An opening at 23:50 after an unfinished 07:00 opening wrote nothing, so practice at 00:10 counted as the child's own | Fix: an open row is reused only within the 6-hour window (`openLessonsToday`). Unit test "F1: a second opening late at night" and db test "opened at 07:00 and again at 23:50"                                                                                  |
| F2  | 6     | MEDIUM. The check-up report (`report.ts`) still counts answers straight after the loop's lesson as the child's own           | Fixed after founder decision: report uses the Brain's classification                                                                                                                                                                                            |
| F3  | 4     | MEDIUM. Right answers straight after teaching could clear a pattern                                                          | Fix: a pattern shown by the child's own answers is never cleared by them. Test "F3 / founder point 4". This reverses pass 1's F1 judgement for one case (wrong on her own first try every day, right only after help): now a pattern; open question (row 190 b) |
| F4  | 1     | LOW. The same-day part depends on the hour (a 06:30 lesson covers 22:00)                                                     | Locked by test "F4" so any change is deliberate; open question (row 190 c). The policy label was found correct                                                                                                                                                  |
| F5  | 4     | LOW. The shadow reader's comment claimed it reads the same answers as the Brain                                              | Comment corrected (it reads the child's own answers only)                                                                                                                                                                                                       |
| F6  | 4     | LOW. `whyHard`'s after-teaching flags were optional                                                                          | Made required                                                                                                                                                                                                                                                   |
| F7  | 6     | LOW. Parent wording: "practise on their own" and "a lesson"                                                                  | Fix: "on a day without a lesson on it"; "a lesson (opened, even if not finished)". `wording.test.ts`                                                                                                                                                            |
| F8  | 5     | LOW. Existing records are re-read under the new rule                                                                         | Only made-up data exists; open question (row 190 d)                                                                                                                                                                                                             |

Reviewer's verdicts: point 2 (skill and learner scoping across sessions and devices) OK; point 5
(levels, retention, curriculum safeguards; frozen results equal v2.1) OK subject to F8; points 1,
3, 4 and 6 had the issues above, now fixed or recorded.

### The founder's six points, where each is covered

1. **Midnight and elapsed time.** The window is the rest of the South African day OR 6 hours
   (`BRAIN_RULES.afterTeaching`), a configurable Wraggies policy, not research (section 6.5).
   Tests: F10 window, pass-3 F1 and F4.
2. **Follows the skill and learner across sessions and devices, not other skills.** Loader
   scoped by learner, topic and skill; help only in its own session. Db tests "another skill",
   "two devices"; unit tests "restart", "second device".
3. **Unfinished lessons, repeated openings, interruptions, duplicates.** Recorded on opening;
   one record per explanation within the window; race-safe. Db tests "opened and never finished",
   "opening twice", "two openings at the same moment", "another way", "yesterday not reused",
   "07:00 and 23:50".
4. **Supported, immediately subsequent and independent answers differ; supported success
   resolves nothing.** Levels read independent answers only; a mix-up is never grown out of, and
   a pattern never cleared, by answers straight after teaching. `evidence-kinds.ts`.
5. **Mastery levels, retention and curriculum safeguards preserved.** BRAIN_RULES thresholds
   unchanged; frozen simulation results identical to v2.1; DX v2.2 differs only in `brain.ts`.
6. **Parent explanations.** Learning page wording and `wording.test.ts`. The check-up report now
   reads every answer through the Brain's own classification (`classifyAnswers` via
   `answerUses`, `src/learning/fractions-brain.ts`; founder, 20 December 2026), so the report and
   the learning page agree; tested in `fractions-brain-after-teaching.db.test.ts`. Three report
   tests were updated to the approved rule, each with a comment: the loop's same-day "on my own"
   step no longer counts as the child's own, and the success path reaches "strong" after practice
   on a day without a lesson. A missing question record is no longer read as "the same question
   again" (it matched every other such record).

   The made-up demo story for Thabo (`src/db/demo-checkup.ts`, never in production) had him
   practise "on his own" 30 minutes after each lesson, which the Brain now reads as recall. He
   now practises the day after each lesson. An older story of that shape is replaced once, for
   the demo child only. The demo browser test expects the honest path for equivalent fractions:
   Needs help, then Still developing, then Learnt. The old "Strong" step came from answers on
   the lesson's own day. A flaky check-up test, caused by a random repeat of a question that the
   Brain rightly treats as familiar, now counts the same evidence the Brain counts.

## Frozen simulation

DX v2.2 differs from v2.1 only in `src/learning/brain.ts`. Both simulation reports were
regenerated and came out byte-identical, because the simulated calendar never puts teaching and
the child's own work on the same day. The rule is therefore tested by the unit and db tests
above, not by the simulation.
