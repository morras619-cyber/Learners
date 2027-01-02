# Stage 31: School calendar, exam preparation and practice tests

**Status: approved by the founder (6 December 2026). 31a is done: test blueprints in
`data/exams/blueprints.json`, research and flags in `docs/research/exam-blueprints.md`. 31b is
done: the family calendar (`src/lib/calendar.ts`, parent screens under `/account/calendar`, the
child's `/kids/calendar` and a "coming up" card on the child's home screen). 31c is done: study
plans (`src/lib/study-plan.ts`, the planner; `src/lib/study.ts`; the parent's
`/account/calendar/plan/[childId]` and the child's `/kids/study`). Founder decisions for 31c
(6 December 2026): default study times Monday to Thursday, 20 minutes; a plan starts at most 3
weeks before a test; topics with no practice questions stay in the plan as "revise from your
school book"; tests close together share the days; only a parent can skip a day. 31d is done:
practice tests (`src/exams/practice-test.ts`; the child's `/kids/test/[testId]`, started from a
test or exam on `/kids/calendar` or the study plan's last day; the parent's
`/account/children/[childId]/tests`). Founder decisions for 31d (6 December 2026): a gentle
clock that never ends the test, with the time taken shown to the parent; retakes allowed, with
new questions each time and every attempt kept; started on the plan's last day or any time
from the calendar; the same XP as a practice round, whatever the mark; topics with no questions
are left out and listed for the parent, and with no questions at all there is no practice
test. 31e is done: the demo child Lindi has a calendar, a study plan and a practice test
(`src/db/demo-calendar.ts`), checked by `e2e/stage31-demo.spec.ts`; screenshots in
`docs/screenshots/stage31-*.png`. Stage 31 is complete.** Question
writing (Stage 30, Afrikaans) is paused after 30b until Stage 31 is done. The later stages in the
Stage 25 plan move up by one number (Life Skills and others become Stage 32, and so on).

## 1. What the founder asked for

1. A **school calendar** that parents fill in: tests, exams, projects and homework that must be
   handed in ("Project A, due Monday"), sports ("Rugby, Saturday 09:00"), school events and
   anything else. Parents forget these things; the app should remind them and show the child
   what is coming.
2. **Exam preparation for every subject, not only fractions.** When a parent adds a test, the
   app makes a short study plan for the days before it, around the child's other activities.
3. **Practice tests that look like real school assessments**, based on what official past papers
   show about length, marks, sections and kinds of questions.

## 2. Past papers: what we have and how we use them

See `docs/sources/past-papers.md`. In short: the DBE publishes the Annual National Assessment
papers and memos (2012-2015, Grades 4-7, Mathematics and languages), Diagnostic Test Items
(2021-2024, Grade 6) and diagnostic reports on common mistakes. Nothing official is published for
the other subjects; provincial exemplars exist but must be downloaded by hand. The ATPs already in
the database list each term's formal assessment tasks and their marks.

We use the papers to write **test blueprints**: for each subject and grade, how a test is put
together (sections, marks, time, kinds of questions, how much weight each topic gets). We do not
copy their questions. Practice tests are built from the app's own questions, which are all
drafts until a teacher approves them.

## 3. The calendar (parents)

Parents add an event for one child or several. Each event has:

| Field    | Kind                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| Kind     | Test, Exam, Project or assignment, Homework, Sport, School event, Other                       |
| Title    | Short text typed by the parent, at most 60 characters ("Project A", "Rugby")                  |
| Date     | Required; for projects and homework, the date it must be handed in                            |
| Time     | Optional (start time; for sport also an end time, so the planner knows the afternoon is busy) |
| Repeats  | Optional: weekly until a date (for practices, e.g. "Swimming, Wednesdays 16:30")              |
| Subject  | For tests, exams, projects and homework: one of the child's subjects                          |
| Topics   | For tests and exams: chosen from the curriculum list for that subject and term (no typing)    |
| Reminder | Optional: shown in the app 1, 2 or 7 days before                                              |
| Done     | For projects and homework: ticked by the child or the parent                                  |

The parent also sets **study availability**: which afternoons the child can usually study and
for how long (for example 20 minutes on Monday, Tuesday and Thursday). Sport and other events on
a day count as busy unless the parent says otherwise.

**The child** sees a simple "coming up" list and a week view with big text and pictures for each
kind of event. The child cannot type anything (CLAUDE.md: no free-text fields for children); the
child can tap "done" on homework and projects, and tap to start today's study session.

**Reminders** are shown in the app (parent dashboard and child home screen). Reminders will not
be emailed (founder decision, 8 December 2026: nothing that costs money is sent by email); they
are planned as notifications from the app on the phone (`docs/decisions/hosting-and-email.md`).

## 4. Exam preparation (study plans)

When a parent saves a test or exam with topics, the app makes a plan:

1. **Days available:** from today to the day before the test, using the child's study
   availability and skipping busy days.
2. **What to study:** the topics the parent picked, linked to the curriculum objectives. Topics
   where the app has evidence that the child is unsure get more time; topics already shown
   securely get a short refresher. Evidence follows the existing rules (Stage 22): no topic is
   called a weakness from one session.
3. **Sessions:** short (10-25 minutes, set by the parent), each one topic or two, using the
   app's practice questions, lessons and hints.
4. **A practice test** on the last available day before the test, without hints.
5. **The day of the test:** a short, light warm-up only, or nothing.

**The plan adjusts** after every session (more time for a topic that went badly, less for one
that went well) and when a day is missed (the remaining days are rearranged; nothing piles up
into one long day). **Parents can change the plan:** add or remove topics, move or skip days,
change session length. The plan suggests; the family decides.

## 5. Practice tests

A practice test follows the subject's blueprint (section 2): sections, marks and time limit
scaled to the topics chosen. During the test there are no hints and no explanations; afterwards
the child sees each answer with its explanation.

The parent sees: the mark (for example 31 out of 40), marks per topic, the kinds of mistakes
(the existing mix-up codes), time taken, what to work on next, and the **history** of practice
tests over time. Practice-test results are kept apart from everyday practice, because practice
with hints is not the same as working alone.

Children see their result gently ("31 out of 40, up from 24 last time") and never a label about
themselves. No percentages on child screens (Stage 24 wording rules).

**What can be in a practice test now:** questions the computer can mark with certainty:
mathematics (templates, where the computer works out the answer) and the tap questions already
written for the other subjects (choose one, choose all, match, order, true or false, word bank,
spelling). Written answers (paragraphs, essays, source-based History answers) are not marked by
the app until the marking decision (`docs/decisions/marking-other-subjects.md`) is made; the
test says those parts are done on paper.

All practice tests show the prototype banner until the questions in them are teacher-approved.

## 6. Children's data and POPIA

New data: calendar events (kind, title, dates, times, subject, topics, reminder, done), study
availability, study plans and practice-test results. Each field goes into
`docs/data-inventory.md` with its purpose, is included in the child's data export, and is
removed when the child or the account is deleted. Every query is scoped to the parent's family,
with a test that tries to read another family's calendar.

Titles are free text typed by parents and could contain names or places. The form will say
"Keep it short, for example 'Project A' or 'Rugby'. Don't add names, addresses or school names."
The app does not store the child's school (CLAUDE.md), so the title is the only place a school
could appear.

**For a lawyer:** whether children's activity schedules (sport, times) need extra care under
POPIA; how long past events should be kept (the plan: delete events and study plans 3 months
after their date; keep practice-test results until the parent deletes them).

## 7. The game ideas (later)

Subject "worlds", daily missions and challenge modes come after this stage. They will follow the
existing rules: XP only, a small daily cap, cosmetic rewards, no buying, no leaderboards, no
streaks that are lost. A world is a picture of the subject's topic map; areas open when the child
shows understanding (the same evidence as the check-ups).

## 8. Stages (each: build, check, report, stop for approval)

| Stage   | Work                                                                                                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **31a** | Past papers: OCR the scanned ones; write test blueprints for Mathematics, English and Afrikaans (HL and FAL) Grades 4-7 from the papers and the ATP assessment tasks; list common mistakes from the diagnostic reports |
| **31b** | Calendar: database tables, parent screens (add, edit, delete, repeat), child "coming up" and week view, tap "done", in-app reminders, export, delete, data inventory, authorization tests                              |
| **31c** | Study plans: the planner, parent changes, adjusting after sessions and missed days, child "today's session"                                                                                                            |
| **31d** | Practice tests: built from blueprints, no hints, results, per-topic marks, parent history                                                                                                                              |
| **31e** | Demo family with a full calendar and a test coming up, e2e tests, screenshots, docs, full CI                                                                                                                           |

Blueprints for Natural Sciences, Social Sciences and the other subjects are written from the
ATP assessment tasks in 31a, and improved when provincial exemplar papers are added.

## 9. For the founder to decide

1. Approve this plan, or change it.
2. Pause Afrikaans question writing (30c onwards) until Stage 31 is done? (Recommended: yes.)
3. Are 60 characters enough for a title, and should parents also be able to add a short note
   (for example "bring a white T-shirt")? A note is more free text about the child, so the plan
   leaves it out unless you want it.
4. Optional: download provincial exemplar papers from the WCED ePortal in a browser so blueprints
   for the other subjects can use them.
