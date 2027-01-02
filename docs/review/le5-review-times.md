# Every review time and limit in the app (LE5.25)

Made by `scripts/review/le5-review-times.ts` from the app's own code; do not edit by hand. A test fails when a value in the code changes and this page does not.

**What this page is for.** LE5.25 asks for "one recommendation authority": one place that decides what comes back, and when. Today the times are spread over several files. This page puts them side by side so that a teacher can say which to keep. **No value was changed for this page, and nothing here approves a value.**

**How to read it**

- **Used now** says if children meet the number with the normal settings.
- **Approved by** gives the decision number (FD) if there is one, or the plan the founder approved. "No recorded approval" means that no record was found that names this number. It does not mean that the number is wrong.
- There are 95 lines. 42 of them have no recorded approval.
- No teacher has approved any of these numbers yet.

## 1. Memory checks: does the child still know it later?

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| Practice loop for one skill: a short check is planned this long after a skill was learnt. | **7 days** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.retention.afterDays` | `src/diagnosis/evidence.ts` |
| The same check may be done from this day on. | **6 days** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.retention.earliestDays` | `src/diagnosis/evidence.ts` |
| How long that check is, and what passes. | **2 of 3 right** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.retention.questions, passRight` | `src/diagnosis/evidence.ts` |
| "Remembers it": right again at least this many days after the last teaching. Copied from RULES.retention.earliestDays. | **6 days** | Yes | No recorded approval for this second use | `BRAIN_RULES.remembers.afterDays` | `src/learning/brain.ts` |
| Guided lessons: the first memory check, counted from the day the child could do it alone. | **7 days** | Yes | Founder, 10 December 2026 (note in the code); FD-0067 point 8 keeps it | `ENGINE_RULES.laterCheck.afterDays` | `src/learning/engine/rules.ts` |
| How long that first check stays open. After that it is a late check, never called memory. | **7 days** | Yes | Founder, 10 December 2026 (note in the code); no decision number | `ENGINE_RULES.retention.firstWindowDays` | `src/learning/engine/rules.ts` |
| The second memory check, counted from the same day. | **21 days** | Yes | Founder, 10 December 2026 (note in the code); FD-0067 point 8 keeps it | `ENGINE_RULES.retention.secondAfterDays` | `src/learning/engine/rules.ts` |
| How long the second check stays open. | **14 days** | Yes | Founder, 10 December 2026 (note in the code); no decision number | `ENGINE_RULES.retention.secondWindowDays` | `src/learning/engine/rules.ts` |
| The second check never comes sooner than this after the first. | **7 days** | Yes | Founder, 10 December 2026 (note in the code); no decision number | `ENGINE_RULES.retention.minGapDays` | `src/learning/engine/rules.ts` |
| If the first check was late, the second waits at least this long. | **14 days** | Yes | No recorded approval | `ENGINE_RULES.retention.afterCatchUpDays` | `src/learning/engine/rules.ts` |
| If a check needs extra questions, they must be done within this time. | **3 days** | Yes | No recorded approval | `ENGINE_RULES.retention.followUpWithinDays` | `src/learning/engine/rules.ts` |
| "Remembered" is only said when the child did not practise the skill in this time. | **7 days** | Yes | Founder, 10 December 2026 (note in the code); no decision number | `ENGINE_RULES.retention.withoutPracticeDays` | `src/learning/engine/rules.ts` |
| How long a memory check is, and what passes. | **3 of 4 right; 4 more if unclear** | Yes | No recorded approval | `ENGINE_RULES.laterCheck.questions, passRight, moreQuestions` | `src/learning/engine/rules.ts` |
| The timing of an old version. Only a simulation that repeats that version reads it. | **14 days** | No | Not needed: not used for children | `ENGINE_RULES.laterCheck.secondAfterDays` | `src/learning/engine/rules.ts` |
| What the parent's progress words need before they say a lesson still helped on another day. | **2 of 3 right** | Yes | No recorded approval | `TEACHING_RULES.anotherDay` | `src/learning/teaching-record.ts` |
<!-- prettier-ignore-end -->

## 2. Coming back to a skill: re-checks, other ways and rest

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| "Show what you learnt" after practice. | **4 of 5 right; 3 right: once more** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.recheck` | `src/diagnosis/evidence.ts` |
| The length of that same re-check, written a second time. | **5 questions** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RETEST_LENGTH` | `src/diagnosis/checkup.ts` |
| A re-check does not use a kind of question practised this recently. | **3 days** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.fresh.avoidDays` | `src/diagnosis/evidence.ts` |
| After this many rounds without progress, look at an earlier skill. | **2 rounds** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.rounds.goBackAfter` | `src/diagnosis/evidence.ts` |
| After this many rounds without progress, rest the skill and tell the parent. | **3 rounds** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `RULES.rounds.pauseAfter` | `src/diagnosis/evidence.ts` |
| The rest. Guided lessons, practice and practice tests use this same number after a grown-up was asked to help. A memory check that falls due stays open (question 323). With `B51_SLICE1` there is no rest of the whole skill (FD-0076). | **14 days** | Yes | FD-0067 point 4 | `RULES.rounds.pauseDays` | `src/diagnosis/evidence.ts` |
| A question the child has seen may come again after this long, only when no new one is left, and never in a check. | **28 days** | Yes | Founder, after the I3 report, 10 December 2026; no decision number | `REUSE_AFTER_DAYS` | `src/learning/engine/sitting-rules.ts` |
| "How did you work it out?" is not asked again about the same idea in this time. | **3 days** | Yes | No recorded approval | `WHY_RULES.reasons.notSameIdeaDays` | `src/learning/why.ts` |
| The same question about one mix-up waits this long. | **14 days** | Yes | No recorded approval | `WHY_RULES.reasons.askAgainAboutMixUpDays` | `src/learning/why.ts` |
| Answers this soon after teaching never count as the child's own work. | **the same day, and 6 hours** | Yes | Founder, 20 December 2026 (note in the code); no decision number | `BRAIN_RULES.afterTeaching.withinHours` | `src/learning/brain.ts` |
<!-- prettier-ignore-end -->

## 3. Guided lessons: how long, and how much in a day

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| How long one teaching plan tries. With `B51_SLICE1` this only starts a review (FD-0084). | **21 days of practice** | Yes | FD-0084 names it | `ENGINE_RULES.window` | `src/learning/engine/rules.ts` |
| A teaching plan is never longer than this on the calendar. | **42 days** | Yes | Founder's six-week maximum (note in the code); no decision number | `ENGINE_RULES.calendarCapDays` | `src/learning/engine/rules.ts` |
| The first day on which too little progress can lead to asking a grown-up to help. | **practice day 12** | Yes | No recorded approval | `ENGINE_RULES.progress.earliestDay` | `src/learning/engine/rules.ts` |
| Practice in one sitting. | **3 questions** | Yes | No recorded approval | `ENGINE_RULES.practice.perSession` | `src/learning/engine/rules.ts` |
| Questions alone, without help, in one day. | **2 questions** | Yes | No recorded approval | `ENGINE_RULES.checks.perDay` | `src/learning/engine/rules.ts` |
| The least needed before "can do it alone". | **5 questions on 2 days** | Yes | No recorded approval | `ENGINE_RULES.verify.firstBlock, minDays` | `src/learning/engine/rules.ts` |
| Extra practice on a day the plan cannot move on. It never counts as proof. | **3 questions** | Yes | Founder decision D, 10 December 2026; no decision number | `ENGINE_RULES.extraPractice.questions` | `src/learning/engine/rules.ts` |
| At most this many parts of a plan are joined in one sitting. | **3 parts** | Yes | No recorded approval | `MAX_VISITS` | `src/learning/engine/sitting-rules.ts` |
| After this many, the next sitting starts with another way of explaining. | **3 hard sittings** | Yes | FD-0040 (approved features on); the number itself has no record | `EARLY_HELP.changeExplanationAfter` | `src/learning/early-help.ts` |
| After this, the parent sees a gentle note. | **5 hard sittings on 2 days** | Yes | Founder, 20 December 2026 (note in the code); FD-0067 point 7 keeps the note | `EARLY_HELP.parentHeadsUpAfter, parentHeadsUpMinDays` | `src/learning/early-help.ts` |
| In one session: "How did you work it out?" questions / short idea questions / lessons. | **2 / 2 / 1** | Yes | Founder decision 3 of the Stage 49b plan; no decision number | `SESSION_LIMITS` | `src/learning/why.ts` |
| Steps back to an earlier skill / times one explanation is given. | **2 / 2** | Off for children (FD-0069) | FD-0032 (the policy) | `ENGINE_RULES_V44.reteach.stepBack.max, maxLessonsPerMethod` | `src/learning/engine/rules.ts` |
| Sittings a day in one plan. | **3 sittings** | Off for children (FD-0067, FD-0069) | No recorded approval; marked as a first guess for a teacher | `SAME_DAY_V45.sittingsPerDay` | `src/learning/engine/same-day-rules.ts` |
| The most questions a day, Grades 1-3 / 4-6 / 7. | **25 / 35 / 35 questions** | Off for children (FD-0067, FD-0069) | No recorded approval; marked as a first guess for a teacher | `SAME_DAY_V45.dailyQuestions` | `src/learning/engine/same-day-rules.ts` |
<!-- prettier-ignore-end -->

## 4. Practice, challenges, check-ups and homework help

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| Memory challenge: work last practised at least this long ago. | **7 days** | Yes | Founder approved the Stage 34 plan, 7 December 2026; no decision number; teacher still to review | `RULES.memory.daysAgo` | `src/practice/activities.ts` |
| The length of a quick challenge / memory challenge / mastery challenge / puzzle round. A mastery challenge is once a day for a topic. | **5 / 6 / 8 / 3 questions** | Yes | Founder approved the Stage 34 plan, 7 December 2026; no decision number; teacher still to review | `RULES.quick.size, memory.size, mastery.size, puzzle.size` | `src/practice/activities.ts` |
| What a child must have done before a mastery challenge is offered. | **2 sessions, 15 answers** | Yes | Founder approved the Stage 34 plan, 7 December 2026; no decision number; teacher still to review | `RULES.mastery.minSessions, minAnswers` | `src/practice/activities.ts` |
| When a topic may be marked "needs practice". It then comes back sooner in the daily mission. | **6 answers, 2 sessions, under 50%** | Yes | No recorded approval | `WEAK` | `src/practice/mastery.ts` |
| When a topic is "strong". It then comes back later. | **8 answers, 2 sessions, 80% of the last 10** | Yes | No recorded approval | `STRONG, RECENT_WINDOW` | `src/practice/mastery.ts` |
| The most XP in a day. Learning carries on after it. | **50 XP** | Yes | FD-0012 (a small daily cap); the number is in the Stage 32 plan | `XP_DAILY_CAP` | `src/practice/xp.ts` |
| How long a check-up is. | **2 a skill, 4 more** | Yes | No recorded approval | `QUESTIONS_PER_SKILL, MAX_FOLLOW_UPS` | `src/diagnosis/checkup.ts` |
| Questions on each earlier skill when the app looks where a gap starts. | **3 questions** | Yes | No recorded approval | `LOOK_BACK_QUESTIONS` | `src/diagnosis/checkup.ts` |
| Practice on one skill after a check-up. | **6 questions** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `SKILL_PRACTICE_LENGTH` | `src/diagnosis/checkup.ts` |
| How many skills of a topic a child works on at once after a check-up. | **2 skills** | Yes | Founder approved the Stage 24 plan, as first guesses for a teacher; no decision number | `MAX_SKILLS_IN_PLAN` | `src/diagnosis/report.ts` |
| Phone app: an unfinished practice round can be carried on this long. | **7 days** | Yes | No recorded approval | `OPEN_DAYS` | `src/lib/mobile-practice.ts` |
| A new child still gets the welcome in this time after starting to practise. | **7 days** | Yes | No recorded approval | `WELCOME.newForDays` | `src/learning/welcome.ts` |
| How many subjects a child may pick in each welcome question. | **3 choices** | Yes | No recorded approval | `WELCOME.maxPicks` | `src/learning/welcome.ts` |
| Homework Helper: tries at one sum. After that the app stops and points to a teacher or grown-up. | **3 tries** | Yes | No recorded approval | `TRIES` | `src/homework/child.ts` |
| Homework Helper: after this many different sums of one kind go wrong in a visit, practice is offered. | **2 sums** | Yes | No recorded approval; a teacher is asked (question 425) | `REPEAT_FROM` | `src/homework/visit.ts` |
<!-- prettier-ignore-end -->

## 5. Today's mission: what comes back, and how much

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| Days after the last practice before a topic comes back: "needs practice" / still learning / strong / strong and already brought back once. | **2 / 4 / 14 / 30 days** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.dueAfterDays` | `src/missions/plan.ts` |
| The most in one mission, and how far it may go past the parent's minutes. | **4 steps, 3 minutes over** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.maxSteps, overrunMinutes` | `src/missions/plan.ts` |
| The most of a mission that tests may take. | **two thirds; 2 steps a test** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.testShare, maxPerTest` | `src/missions/plan.ts` |
| A test is "soon". The planner behind the new home page uses the same number. | **7 days** | Yes | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.testSoonDays` | `src/missions/plan.ts` |
| Time planned for a light day / a check-up step / revising from the school book. | **5 / 6 / 10 minutes** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.lightMinutes, fixMinutes, bookMinutes` | `src/missions/plan.ts` |
| A round in a mission. | **10 or 5 questions** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `RULES.roundSize, shortRoundSize` | `src/missions/plan.ts` |
| How often a child may swap one step. | **2 times** | Yes, until `INTELLIGENT_HOME` is on (then there is no daily mission) | Founder approved the Stage 32 plan, 6 December 2026; no decision number; teacher still to review (question 76) | `MAX_SWAPS` | `src/missions/mission.ts` |
| How far back the parent sees missions. | **14 days** | Yes | No recorded approval | `HISTORY_DAYS` | `src/missions/mission.ts` |
<!-- prettier-ignore-end -->

## 6. Tests, exams and the study plan

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| A study plan starts at most this long before a test. | **21 days** | Yes | Founder, Stage 31c decisions, 6 December 2026; no decision number | `PLAN_DAYS` | `src/lib/study-plan.ts` |
| Study time until the parent changes it (Monday to Thursday). The parent chooses from 10, 15, 20, 25 minutes. | **20 minutes on 4 days** | Yes | Founder, Stage 31c decisions, 6 December 2026; no decision number | `DEFAULT_AVAILABILITY, SESSION_MINUTES` | `src/lib/study-plan.ts` |
| The full practice test is planned at least this long before the school test, when it can be. | **2 days** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `REHEARSAL_DAYS_BEFORE` | `src/lib/study-plan.ts` |
| The short "Where are we?" check is only offered when the test was added at least this long before. | **5 days** | Yes | No recorded approval | `CHECK_MIN_NOTICE_DAYS` | `src/exams/practice-test.ts` |
| It is offered until this long before the test. | **3 days** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `CHECK_OFFER_UNTIL_DAYS` | `src/exams/practice-test.ts` |
| How long that check is, Grades 1-3 / 4-7. | **6 / 10 questions** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `CHECK_LENGTH` | `src/exams/limits.ts` |
| The most in one practice test or practice exam. | **20 questions** | Yes | No recorded approval found; the code calls it approved; question 410 asks if a practice exam may be longer | `TEST_LENGTH` | `src/exams/limits.ts` |
| The most answers in one test that wait for a parent to mark. | **8 answers** | Yes | No recorded approval found; the code calls it approved | `MAX_PARENT_CHECKS` | `src/exams/limits.ts` |
| A practice exam the child began can be carried on this long. | **14 days** | Only with `INTELLIGENT_HOME` | No recorded approval | `CARRY_ON_MS` | `src/exams/practice-exam.ts` |
| An unfinished practice test is offered to carry on this long. Written again, without a name of its own. | **14 days** | Yes | No recorded approval | `twoWeeksAgo` | `src/exams/practice-test.ts` |
| An opened practice exam with no answer yet opens again, not a new one. | **24 hours** | Only with `INTELLIGENT_HOME` | No recorded approval | `REUSE_MS` | `src/exams/practice-exam.ts` |
| When the parent's card calls a topic "Ready", and how much practice is needed before it says anything. | **70%, 2 sessions** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `RULES.readyTestShare, minSessions` | `src/exams/readiness.ts` |
| The parent's home page shows a card for tests this near. | **14 days** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `CARD_DAYS` | `src/exams/ready.ts` |
| The Exam Centre lists tests this far ahead. | **28 days** | Only with `INTELLIGENT_HOME` | No recorded approval | `COMING_DAYS` | `src/exams/centre.ts` |
| The phone app lists tests this far ahead. | **56 days** | Yes | No recorded approval | `TESTS_AHEAD_DAYS` | `src/lib/mobile-tests.ts` |
| "Help tonight" for the parent: how many questions. | **2 questions** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `SUPPER_QUESTIONS` | `src/exams/help-tonight.ts` |
| When a mix-up of the child's own may be named, in "Help tonight" and on the topic page. | **seen 2 times, in 2 rounds** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `MIX_UP_MIN` | `src/evidence/mix-up-came-back.ts` |
| "Help tonight" chooses its questions by the answers from this long back. | **60 days** | Yes | No recorded approval | `ASKED_DAYS` | `src/exams/help-tonight.ts` |
<!-- prettier-ignore-end -->

## 7. Calendar, reminders and phone messages

<!-- prettier-ignore-start -->
| What it does | Value | Used now | Approved by | Name in the code | File |
| --- | --- | --- | --- | --- | --- |
| The reminders a parent may choose. | **1, 2, 7 days before** | Yes | Founder approved the Stage 31 plan, 6 December 2026; no decision number | `REMINDER_DAYS` | `src/lib/calendar.ts` |
| How far ahead a child can page in the calendar. | **8 weeks** | Yes | No recorded approval | `WEEKS_AHEAD` | `src/lib/calendar.ts` |
| Which dates a parent may add. | **31 back, 731 ahead** | Yes | No recorded approval | `MAX_DAYS_BACK, MAX_DAYS_AHEAD` | `src/lib/calendar.ts` |
| How far ahead a parent can skip or add a study day. | **366 days ahead** | Yes | No recorded approval | `a number inside setStudyDay` | `src/lib/study.ts` |
| Events, study-day changes and missions are deleted this long after. | **92 days** | Yes | Founder approved the Stage 31 plan, 6 December 2026; no decision number ("3 months"); a lawyer still to confirm | `KEEP_DAYS_AFTER` | `src/lib/calendar.ts` |
| The "Ready for the test" message to the parent comes this long before. | **2 days** | Yes | No recorded approval | `READY_DAYS_BEFORE` | `src/notifications/notify.ts` |
| "Answers to check" is only sent for tests finished in this time. | **2 days** | Yes | No recorded approval | `ANSWERS_DAYS` | `src/notifications/notify.ts` |
| The time of the parent's messages, until the parent changes it. | **17:30** | Yes | No recorded approval | `DEFAULT_SETTINGS.helpTonightTime` | `src/lib/push.ts` |
| When a child's phone may get its one reminder a day. | **14:00 to 18:30** | Yes | No recorded approval | `a rule inside DeviceNotifyInput` | `src/lib/push.ts` |
| A child's phone never gets a message after this. | **19:00** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `CHILD_LATEST` | `src/notifications/notify.ts` |
| No messages to anyone. | **20:00 to 07:00** | Yes | Founder approved the Stage 47 plan, 8 December 2026; no decision number; teacher still to review | `QUIET` | `src/notifications/notify.ts` |
| How long the app remembers what it sent, so nothing is sent twice. | **30 days** | Yes | No recorded approval | `KEEP_SENT_DAYS` | `src/notifications/notify.ts` |
| A message that cannot be delivered in this time is dropped. | **4 hours** | Yes | No recorded approval | `TTL_SECONDS` | `src/notifications/web-push-sender.ts` |
| How long a browser that signed in with the right password keeps its own tries when others guess (#129). It lets nobody in. | **180 days** | Yes | FD-0096 (#129); security review before real families | `KNOWN_BROWSER_DAYS` | `src/lib/sign-in-limit.ts` |
| When the parent is asked about the new grade, and how long "ask me later" waits. | **months 1, 2, 3; 7 days** | Yes | Founder, 24 December 2026 (question 322); no decision number | `ASK_MONTHS, LATER_DAYS` | `src/lib/grade-year.ts` |
<!-- prettier-ignore-end -->

## 8. The same rule in two places, or two places that disagree

Findings only. Nothing was changed.

**Different clocks for "time to look at it again"**

1. There are four, and each counts from a different day:
   - the practice loop and the "Remembers it" level: about a week after it was learnt or last taught (6 to 7 days), once;
   - guided lessons: 7 and 21 days after the child could do it alone;
   - the memory challenge: 7 days after the last practice;
   - the daily mission: 2, 4, 14 or 30 days after the last practice.
2. A guided memory check says "remembered" only when the child did not practise the skill for 7 days. It knows about guided lessons and their extra practice. In the code we found nothing that tells it about an ordinary practice round or a mission on the same topic, and a mission can bring a topic back after 4 days. So "remembered" may be said although the child practised in between. This comes from reading the code; it was not tested with a child's history.
3. "About a week" is 7 days when the app plans a check, but 6 days is enough to count as remembered. The app does this on purpose, and the Stage 24 plan names both.

**Different distances for "a test is coming"**

4. A test is shown 14 days ahead on the parent's card, 28 days in the Exam Centre and 56 days in the phone app. A study plan starts 21 days ahead. A child may see a test on the phone that the website's Exam Centre does not list yet.
5. The note next to `COMING_DAYS` says "as far as the child's calendar shows". The calendar shows 8 weeks, which is 56 days, not 28. The note and the number disagree.

**Different times to carry on**

6. An unfinished practice round on the phone can be carried on for 7 days, a practice test or exam for 14 days.

**The same number written twice (they agree today, but one could change alone)**

7. The re-check has 5 questions: `RETEST_LENGTH` and `RULES.recheck.questions`.
8. 8 weeks ahead: `WEEKS_AHEAD` and `TESTS_AHEAD_DAYS` (56 days).
9. 14 days to carry on a test: `CARRY_ON_MS` in `src/exams/practice-exam.ts` and a bare number in `src/exams/practice-test.ts`.
10. The most questions (20), and answers for a parent to mark (8), in a test: `src/exams/limits.ts` and `src/exams/exam-format.draft.json`.

**One old number that can confuse**

11. The rules for guided lessons hold two values for the second memory check: 14 days (old, simulation only) and 21 days (used).

**Already shared, so no problem:** the 14-day rest is one number that lessons, practice and practice tests all read.

## 9. What is not in the table

- Limits for safety and signing in (PIN tries, sessions, codes, rate limits), and the two-minute rule that stops a double tap from starting two rounds.
- How many answers make the app sure about a skill, unless that decides when something comes back.
- Research and simulation code that no child meets.
- The words inside a rule: this page shows the main numbers, not every condition around them.
