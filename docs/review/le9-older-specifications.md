# The older specifications, row by row (LE9.02)

Written on 26 December 2026 by an independent reader: a Claude agent that did not write `le-register.md`. It is an AI reading, not a teacher's, lawyer's or founder's approval. Nothing in the app was changed.

## What this page is

Before LE1 to LE9 were approved on 24 December 2026, the app was built from about eighty older documents. LE9.02 asks that nothing in them is lost by accident and that nothing in them still gives a wrong picture. So for each older rule this page asks one question: what happened to it?

- **Covered by LE**: an LE row carries the rule. Look there for how far it is.
- **Replaced**: a later founder decision, named here, took its place.
- **In force, built**: the rule still counts and the app follows it.
- **Gap**: the rule was never withdrawn, but it is not built, the app does something else, or two documents disagree.
- **Unclear**: I could not settle it by reading.

"With the switch" means the new experience (`INTELLIGENT_HOME`), which is off by default. Rules were checked against the code and the tests, not against other documents. One line can stand for several small rules that share the same answer.

## In short

| Answer          | Rules   |
| --------------- | ------- |
| Covered by LE   | 51      |
| Replaced        | 15      |
| In force, built | 31      |
| Gap             | 22      |
| Unclear         | 5       |
| **All**         | **124** |

The 22 gap lines come down to nine findings, listed under "What this found". The three that matter most for families: the Brain in use today repeats the same explanation before it tries another; no screen knows the school holidays or terms although an older document says so; and the founder's two decisions about XP and buddies pull in different directions.

Of 27 register rows marked V that I checked, 24 say what their tests show and 3 say a little more than their tests show. None was wrong.

## The older documents

### The learners philosophy (`docs/learners-philosophy.md`, 8 December 2026)

The highest older document. In force.

| Older rule                                                    | LE rows                        | Answer        | Evidence or decision                                                                                                                                                                                            |
| ------------------------------------------------------------- | ------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Work beside teachers, never replace them; no false promises   | LE8.31, LE9.35                 | Covered by LE | No promise of marks found in the parent pages' tests (`src/dashboard/parent-progress.db.test.ts`)                                                                                                               |
| Repeating the same explanation is not teaching in another way | LE3.09, LE9.07                 | Gap           | The Brain in use today gives explanation A twice before B: `src/learning/engine/rules.ts:48` (`repeatA: true`), used at `src/learning/engine/policy.ts:638`. Corrected only in versions that are off. Finding 1 |
| Look for the cause, not only the wrong answer                 | LE3.08, LE4.15, LE9.06         | Covered by LE | `src/learning/why.test.ts`. Grade 6 fractions only                                                                                                                                                              |
| Say "we don't know yet" when there is too little evidence     | LE3.07, LE8.09                 | Covered by LE | `src/diagnosis/evidence.test.ts`; `src/learning/why.test.ts`                                                                                                                                                    |
| Understanding is shown alone, later, and in a new situation   | LE3.12, LE3.13, LE9.10, LE9.11 | Covered by LE | `src/learning/independence.test.ts`. The "new situation" check is off (`B51_TRANSFER`)                                                                                                                          |
| Call in a parent or teacher when the app cannot help enough   | LE8.21, LE8.22                 | Covered by LE | `src/learning/engine/b51/earlier-first.db.test.ts`, corrected Brain only                                                                                                                                        |
| Measured learning counts, not how clever the app looks        | LE3.21, LE4.25, LE9.34         | Covered by LE | Nothing measured with real children. The register says so                                                                                                                                                       |

### Look and design (`docs/design/visual-direction.md`)

| Older rule                                                                    | LE rows        | Answer          | Evidence or decision                                                                                                         |
| ----------------------------------------------------------------------------- | -------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Sketchbook look for children                                                  | LE2.01, LE2.16 | Covered by LE   | `src/app/kids/home/page.tsx`, with the switch                                                                                |
| The ten buddies, and no other animals (FD-0047)                               | LE6.13         | In force, built | `src/lib/avatars.ts`; `src/lib/avatars.test.ts`                                                                              |
| Hats and backgrounds are removed (founder, 24 December 2026)                  | LE7.17         | Covered by LE   | Hidden with the switch (`src/lib/calm-rewards.ts`); still offered with it off (`src/app/kids/dress-up/page.tsx`)             |
| A "Choose my buddy" page where XP unlocks buddies (founder, 24 December 2026) | LE1.09, LE7.17 | Gap             | No such page under `src/app/kids`; all ten buddies are free in `src/lib/avatars.ts`. It also pulls against LE1.09. Finding 3 |
| Short buddy stories                                                           | none           | Gap             | Not built, and in no LE row. "Later", by the founder's own words. Finding 3                                                  |
| Parent Centre: modern, picture first, not the Sketchbook look                 | LE8.35, LE8.03 | Covered by LE   | `src/dashboard/parent-progress.db.test.ts`; the pictures wait for the founder                                                |
| Own typeface, nothing loaded from other sites                                 | LE9.29         | In force, built | `src/app/fonts`; `src/guards.test.ts` "the website's own code calls no other server"                                         |
| Each child picture at most 30 KB                                              | LE7.29, LE9.26 | In force, built | Largest file in `public/sketch` and `public/characters`: 30 598 bytes                                                        |
| The first design (December): XP card and next dress-up item on the home page  | LE2.12, LE1.09 | Replaced        | Founder, 24 December 2026, with the switch. Still shown today with it off (`src/app/kids/home/page.tsx:242`)                 |

### The CAR1 register (`docs/reconciliation/car1/register.md`)

All 250 LE rows are already compared with CAR1 in `docs/review/le-trace.md`. I read that comparison and looked at the CAR1 rows named here. I did not repeat all of it.

| Older rule                                                              | LE rows                | Answer        | Evidence or decision                                                                                          |
| ----------------------------------------------------------------------- | ---------------------- | ------------- | ------------------------------------------------------------------------------------------------------------- |
| Smart Teaching Board, later steps (ITM-10)                              | none                   | Gap           | No LE row names it. Finding 5                                                                                 |
| Highlighting and chalkboard on the website too (ITM-11)                 | LE2.14                 | Gap           | Phone only: `mobile/PracticeDesk.js`. The LE2.14 row does not say so. Finding 5                               |
| "Never gave up" sticker on the phone (EXP-16)                           | LE2.14, LE3.17         | Gap           | Website only: `src/components/kids/NeverGaveUpSticker.tsx`; the word "sticker" is in no phone file. Finding 9 |
| Teacher review of content (CUR-12)                                      | LE4.24, LE9.05, LE9.17 | Covered by LE | None recorded. Which rule governs is finding 4                                                                |
| Pizza Shop drawn by the phone itself, not a web page inside it (EXP-04) | LE7.01, LE7.23         | Unclear       | Still a web page inside the app (`mobile/PizzaShopPreview.js`). CAR1 itself says the decision is not recorded |
| Animated Sunbird on the home page (MAS-21)                              | LE2.01                 | Replaced      | Belongs to the earlier phone home; the Sketchbook home was approved later (FD-0077, FD-0079)                  |

### Curriculum rules: `curriculum-educational-quality-policy.md`, `founder-approval.md`, `curriculum-versioning.md`, `numeric-registry.md`

| Older rule                                                                          | LE rows                | Answer          | Evidence or decision                                                                                            |
| ----------------------------------------------------------------------------------- | ---------------------- | --------------- | --------------------------------------------------------------------------------------------------------------- |
| Quality is shown by evidence in eight areas; a teacher's review is optional         | LE4.24, LE9.05, LE9.17 | Gap             | The code follows this (`src/curriculum/version-registry.ts`), but several LE rows wait for a teacher. Finding 4 |
| Founder approval is never called teacher review                                     | LE9.04                 | In force, built | `src/curriculum/approval.ts`; the note in `data/approval/hold-list.json`                                        |
| Held items stay drafts until corrected                                              | LE9.05, LE7.30         | In force, built | `data/approval/hold-list.json`; `src/questions/ls-holds.db.test.ts`                                             |
| A new curriculum year loads as its own version, and nothing for 2027 is switched on | LE7.30                 | In force, built | `src/curriculum/cra-inactive.test.ts`                                                                           |
| Number limits come only from checked sources; no record means no permission         | LE9.05                 | In force, built | `src/curriculum/numeric-registry.test.ts`. Not connected to any question yet, on purpose                        |

### School calendar (`academic-calendar.md`)

| Older rule                                                                                             | LE rows        | Answer          | Evidence or decision                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------ | -------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Official school dates for 2026 and 2027, with sources                                                  | LE5.03         | Covered by LE   | `src/lib/school-calendar.test.ts`                                                                                                                                                 |
| No new work offered by itself on weekends, public holidays or in holidays: "Met for the daily mission" | LE1.07, LE5.18 | Gap             | **Not true today.** No screen reads the school calendar. `src/curriculum/cra-inactive.test.ts` forbids it and `src/lib/day-kind.ts:22` answers "unknown" for every day. Finding 2 |
| The mission uses the real school term                                                                  | LE5.03, LE5.04 | Gap             | The term is guessed from the month (`src/missions/mission.ts:141`, used at line 296). Finding 2                                                                                   |
| A revision card in the holidays                                                                        | LE1.07, LE5.18 | Covered by LE   | Holiday words are built and tested with dates passed in (`src/lib/holidays.db.test.ts`); off                                                                                      |
| A break is never held against a child                                                                  | LE2.23, LE7.20 | Covered by LE   | `src/guards.test.ts` "No streaks, leaderboards, chance or pressure"                                                                                                               |
| Memory checks count ordinary days, 7 and 21                                                            | LE5.25         | In force, built | `src/learning/engine/policy.retention.test.ts`                                                                                                                                    |

### Holiday missions (`holiday-missions.md`)

Design only, never approved.

| Older rule                                          | LE rows        | Answer   | Evidence or decision                                                        |
| --------------------------------------------------- | -------------- | -------- | --------------------------------------------------------------------------- |
| A "Looking back" step in the holidays               | LE1.07, LE5.18 | Replaced | With the switch there is no compulsory mission at all (LE1.07). Never built |
| "The school calendar is used in exactly two places" | LE5.03         | Gap      | Out of date: the mission no longer uses it. Finding 2                       |

### The January grade question (`grade-year.md`)

| Older rule                                                | LE rows | Answer          | Evidence or decision                             |
| --------------------------------------------------------- | ------- | --------------- | ------------------------------------------------ |
| The parent confirms the grade; it never changes by itself | LE5.16  | Covered by LE   | `src/lib/grade-year.db.test.ts`                  |
| Past work is kept with its own grade                      | LE5.17  | Covered by LE   | `src/lib/grade-year.db.test.ts`                  |
| No phone notification about it for now                    | LE8.23  | In force, built | No such kind in `src/notifications/notify.ts:66` |

### Intelligent homepage (`intelligent-homepage.md`)

| Older rule                                                                             | LE rows                                | Answer          | Evidence or decision                                                                                                                           |
| -------------------------------------------------------------------------------------- | -------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| One invitation, six destinations, free choice                                          | LE1.01, LE1.03, LE2.02, LE2.03, LE2.08 | Covered by LE   | `e2e/intelligent-home.spec.ts:109`                                                                                                             |
| Class topics and next steps stay as lists on the page (its point 5)                    | LE2.12                                 | Replaced        | Founder, 24 December 2026: the Sketchbook is the whole home. The page follows the later decision; this point of the document was not corrected |
| Sound button, quick challenge and teaching journeys need another way in ("open items") | LE2.12, LE3.05                         | Gap             | Quick challenge is on the subject page and the sound button inside practice. No open question or LE row holds this list. Finding 9             |
| Refused in production until released                                                   | LE7.30                                 | In force, built | `src/lib/config.test.ts`; `src/lib/feature-switches.test.ts`                                                                                   |

### The planner (`recommendation-planner.md`)

| Older rule                                                      | LE rows                        | Answer        | Evidence or decision                                                                                     |
| --------------------------------------------------------------- | ------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------- |
| One planner for every invitation, led by the Brain              | LE1.05, LE2.07, LE5.09, LE5.25 | Covered by LE | `src/learning/planner/plan.test.ts`                                                                      |
| "Shadow only, not active. No screen uses it"                    | LE9.04                         | Gap           | Out of date: the home page uses it with the switch (`src/app/kids/home/page.tsx:58`). Finding 8          |
| After a finished topic, move to the next one (FD-0064, point 4) | LE3.01, LE3.04                 | Gap           | Written down as "pending" and not done: `src/learning/planner/plan.ts:370`. No LE row says so. Finding 6 |

### Homework Helper (`homework-helper.md`, `homework-helper-ems.md`)

| Older rule                                                | LE rows                | Answer        | Evidence or decision                                                |
| --------------------------------------------------------- | ---------------------- | ------------- | ------------------------------------------------------------------- |
| Typed sums, checked by code, never the child's own answer | LE6.02, LE6.10, LE6.15 | Covered by LE | `src/homework/homework.test.ts`; `src/homework/homework.db.test.ts` |
| Nothing kept, never evidence                              | LE6.16, LE6.23         | Covered by LE | `src/homework/homework.db.test.ts:137`                              |
| Not while something must be done alone                    | LE6.19                 | Covered by LE | `src/homework/homework.db.test.ts:169`                              |
| Grade 7 EMS money questions                               | LE6.20                 | Covered by LE | Design only, open question 426; not in `src/homework/families.ts`   |

### Learning-experience plan (`learning-experience-plan.md`, 6 December 2026)

| Older rule                                                                           | LE rows        | Answer        | Evidence or decision                                                                                                                         |
| ------------------------------------------------------------------------------------ | -------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| No real families before Grades 4-7 have questions for every topic that can be marked | LE9.16, LE9.38 | Gap           | In no LE row and not in `docs/release/release-stops.md` as a number to reach. The last count I found is old (461 of 1 060 topics). Finding 4 |
| No real families before a teacher reviewed a first batch                             | LE4.24, LE9.38 | Gap           | FD-0034 later says teacher review is not mandatory; `docs/release/release-stops.md:51` still lists it. Finding 4                             |
| Tell parents of Grades 1-3 plainly which subjects have practice                      | LE4.23, LE8.31 | Unclear       | I did not find a page that says it in one place                                                                                              |
| Games and practice follow the same calm rules: no purchases, chance or streaks       | LE7.19, LE7.20 | Covered by LE | `src/guards.test.ts`                                                                                                                         |

### Check-up rules (`stage-24-rules.md`, `stage-24-fractions-learning-loop.md`)

| Older rule                                                     | LE rows        | Answer          | Evidence or decision                                                                                         |
| -------------------------------------------------------------- | -------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| 5 answers on 2 days before anything is said about a difficulty | LE3.07         | In force, built | `src/diagnosis/evidence.ts`; `src/diagnosis/evidence.test.ts`                                                |
| Later checks, and a rest after repeated rounds                 | LE3.13, LE3.20 | In force, built | `src/diagnosis/evidence.ts`; `src/diagnosis/progression.test.ts`. A teacher still has to confirm the numbers |
| One session never labels a child                               | LE3.07, LE8.09 | In force, built | `src/diagnosis/evidence.test.ts`                                                                             |

### Questions for every subject (`stage-25`, `35`, `36`, `38`, `39-40`)

I read these plans' first parts only.

| Older rule                                                                 | LE rows                | Answer          | Evidence or decision                                                      |
| -------------------------------------------------------------------------- | ---------------------- | --------------- | ------------------------------------------------------------------------- |
| Every subject has draft questions, answers marked by code                  | LE3.14, LE4.18, LE9.16 | Covered by LE   | `src/questions/questions.db.test.ts`                                      |
| Tap answers, plus one typed spelling word                                  | LE6.24                 | Replaced        | Stage 46 (founder, 7 December 2026) added typed answers in practice tests |
| No voice until real recordings exist; the "Read to me" button stays hidden | LE3.19, LE9.28         | Covered by LE   | `src/questions/read-aloud.test.ts`                                        |
| Never ask about the child's own life or family                             | LE9.29                 | In force, built | `src/questions/formats.test.ts:494`                                       |
| Grade 3 English FAL waits for an official plan                             | LE4.23, LE9.16         | In force, built | No plan found, no questions made                                          |

### Calendar and exam preparation (`stage-31`)

| Older rule                                                  | LE rows                | Answer          | Evidence or decision                                                                      |
| ----------------------------------------------------------- | ---------------------- | --------------- | ----------------------------------------------------------------------------------------- |
| Parent adds tests, homework, sport; reminders; ticking done | LE5.01, LE5.05, LE5.07 | Covered by LE   | `src/lib/calendar.db.test.ts`                                                             |
| A study plan to the test, on the family's days              | LE5.10, LE5.13, LE5.22 | Covered by LE   | `src/lib/study.db.test.ts:119`                                                            |
| Entries go three months after the date                      | LE8.29                 | In force, built | `src/lib/calendar.ts:58`; `src/lib/calendar.db.test.ts:308`                               |
| Practice tests from the subject's pattern                   | LE4.02, LE4.04         | Covered by LE   | `src/exams/blueprints.test.ts`; patterns are drafts                                       |
| The time a test took is shown to the parent                 | LE4.20                 | In force, built | Shown only, never used: `src/learning/timing-is-not-evidence.db.test.ts`                  |
| Test sessions earn the same XP as a practice round          | LE1.09                 | Replaced        | XP is not shown in the new experience (LE1.09, switch). Still given and shown with it off |

### Daily missions (`stage-32`)

| Older rule                                             | LE rows                | Answer          | Evidence or decision                                                                                                                                     |
| ------------------------------------------------------ | ---------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A daily mission of up to four steps with a 10 XP bonus | LE1.07, LE2.02, LE2.12 | Replaced        | One invitation instead (FD-0079, LE2.02), with the switch: `src/app/kids/mission/page.tsx:137`. With the switch off the mission is what every child sees |
| The parent can turn missions off                       | LE2.08, LE8.02         | In force, built | `src/missions/mission.db.test.ts`                                                                                                                        |
| Revision is due after 2, 4, 14 or 30 days              | LE5.25                 | Covered by LE   | `src/missions/plan.ts`. LE5.25 lists all such times and waits for a teacher                                                                              |
| An ending that says it is fine to stop                 | LE1.06, LE3.18         | Covered by LE   | `src/practice/session-end.db.test.ts`                                                                                                                    |

### Quick, memory and mastery challenges, and puzzles (`stage-34`)

| Older rule                                   | LE rows        | Answer          | Evidence or decision                                                                                           |
| -------------------------------------------- | -------------- | --------------- | -------------------------------------------------------------------------------------------------------------- |
| Four activities with fixed sizes             | LE3.05         | In force, built | `src/practice/activities.ts`; `src/practice/activities.db.test.ts`                                             |
| A star for a topic after a mastery challenge | LE1.09, LE3.17 | In force, built | `src/app/kids/subjects/[code]/page.tsx:204`                                                                    |
| A quick-challenge card on the home page      | LE2.12         | Replaced        | Founder, 24 December 2026: the Sketchbook is the whole home (`e2e/intelligent-home.spec.ts` checks it is gone) |

### Animal pictures (`stage-37`)

| Older rule                   | LE rows | Answer   | Evidence or decision               |
| ---------------------------- | ------- | -------- | ---------------------------------- |
| Twelve animals drawn by code | LE6.13  | Replaced | FD-0047: ten founder-owned buddies |

### A child's own phone (`stage-41`)

| Older rule                               | LE rows | Answer          | Evidence or decision                |
| ---------------------------------------- | ------- | --------------- | ----------------------------------- |
| A 10-character code, 10 minutes, once    | LE8.24  | Covered by LE   | `src/lib/phone-link.db.test.ts:116` |
| The child logs in with a PIN for 2 hours | LE9.29  | In force, built | `src/lib/family-device.ts:25`       |
| The parent sees and can remove the phone | LE8.24  | Covered by LE   | `src/lib/phone-link.db.test.ts:137` |

### World map, collections, looks by age, measuring (`stage-42`, and Stages 43-45 in the plan)

Stage 42 was never approved.

| Older rule                                 | LE rows        | Answer        | Evidence or decision                                                                   |
| ------------------------------------------ | -------------- | ------------- | -------------------------------------------------------------------------------------- |
| A map of nine regions with areas that open | LE7.15         | Replaced      | Paused by the founder (FD-0092). LE7 also says not to bring back its "open later" idea |
| Collections                                | LE7.16, LE7.18 | Replaced      | LE7.18 ends games' unlock rewards; LE7.16 waits for founder and lawyer                 |
| A look for each age                        | LE1.08, LE2.10 | Covered by LE | `src/app/kids/home/grade-groups.db.test.ts`                                            |
| Measuring how the app is used              | LE2.18, LE2.19 | Covered by LE | Not built; waits for founder and lawyer                                                |

### Written answers (`stage-46`, `stage-48`)

| Older rule                                                          | LE rows                | Answer          | Evidence or decision                                                                                        |
| ------------------------------------------------------------------- | ---------------------- | --------------- | ----------------------------------------------------------------------------------------------------------- |
| Typed answers in practice tests; the parent checks what code cannot | LE4.08, LE4.18, LE6.24 | Covered by LE   | `src/exams/written-answers.db.test.ts`; `src/exams/limits.ts:11`                                            |
| No run of five or more digits, no emoji, a length limit             | LE6.23, LE9.29         | In force, built | `src/questions/written.ts:206` and `readTyped`; `src/questions/written.test.ts`                             |
| Written questions for Grades 6 and 7                                | LE4.07                 | In force, built | Files for ten subjects in Grade 7, for example `data/questions/ems/grade7-written.json`                     |
| Written questions for Grades 4 and 5 (approved, then paused)        | LE4.07, LE4.08         | Gap             | Three questions exist in total. The LE4.08 row does not say that Grades 4 and 5 have almost none. Finding 7 |

### Ready for the test (`stage-47`)

| Older rule                                                            | LE rows                | Answer          | Evidence or decision                                                    |
| --------------------------------------------------------------------- | ---------------------- | --------------- | ----------------------------------------------------------------------- |
| "Ready for Friday?" needs enough answers first                        | LE8.16                 | Covered by LE   | `src/exams/readiness.test.ts`                                           |
| "Help tonight": two maths questions for the parent                    | LE8.20                 | Covered by LE   | `src/exams/ready.db.test.ts`                                            |
| No notifications between 20:00 and 07:00; a child's never after 19:00 | LE5.20, LE8.23         | In force, built | `src/notifications/notify.ts:28`; `src/notifications/notify.db.test.ts` |
| Both practice tests may be compared for the parent                    | LE4.09, LE4.17, LE8.36 | Covered by LE   | Results stand side by side; joining them waits for a teacher (370)      |

### The Learning Brain (`stage-49`, `stage-49b`)

| Older rule                                                                          | LE rows        | Answer          | Evidence or decision                                                                                 |
| ----------------------------------------------------------------------------------- | -------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| Help in steps after a wrong answer; the answer stays secret meanwhile               | LE3.09, LE3.17 | In force, built | `src/practice/help.db.test.ts`; `src/lib/mobile-practice.db.test.ts:236`                             |
| "Let's look at the tricky ones" after a test, a challenge or a check-up (49d)       | LE4.16         | Gap             | Not built. LE4.16 offers one next step, which is less. Finding 7                                     |
| A weekly rhythm: Monday learn ... Friday show (49g)                                 | LE2.02, LE2.07 | Replaced        | One invitation chosen each day by the planner (FD-0079). Never built                                 |
| The weekly report on the parent's page                                              | LE8.14         | Covered by LE   | `src/dashboard/parent-progress.db.test.ts`                                                           |
| An optional Sunday evening notification, off at first (49g)                         | LE8.23         | Gap             | Not built: not among the five kinds in `src/notifications/notify.ts:66`, and in no LE row. Finding 7 |
| A second and a different way of teaching each idea                                  | LE3.09, LE3.14 | Covered by LE   | Fractions and fourteen draft journeys only                                                           |
| "How did you get it?" at most twice in a sitting, may be skipped                    | LE3.08         | In force, built | `src/learning/why.ts:59`; `src/learning/why.test.ts`                                                 |
| Nothing new from 49b reaches children before a named Grade 6 maths teacher approves | LE4.24, LE9.05 | Gap             | FD-0034 and the quality policy say otherwise. Finding 4                                              |

### Teaching engine (`teaching-engine-plan.md`, `reteach-policy.md`, `full-app-integration-plan.md`, `b51-behaviour-specification.md`)

| Older rule                                   | LE rows        | Answer          | Evidence or decision                                                                 |
| -------------------------------------------- | -------------- | --------------- | ------------------------------------------------------------------------------------ |
| One engine, with rules and no AI service     | LE5.25, LE6.22 | Covered by LE   | `src/guards.test.ts`                                                                 |
| "Engine v4.4 is the one policy"              | LE9.15         | Replaced        | FD-0067 and FD-0069: v4.3 stays the default. FD-0076: the correction is the B51 work |
| Child stops teaching without losing anything | LE3.18, LE9.13 | Covered by LE   | `src/learning/engine/b51/stop.db.test.ts`; corrected Brain only                      |
| Tapping "lesson read" is not taking part     | LE3.11, LE9.09 | Covered by LE   | Corrected Brain only (`B51_SLICE1`)                                                  |
| Fractions as one continuous journey          | LE3.09         | In force, built | `e2e/teaching-journey.spec.ts`                                                       |

### Marking integrity (`marking-integrity.md`)

A proposal; the founder never authorised it.

| Older rule                                                              | LE rows | Answer          | Evidence or decision                                                                                                                                                                          |
| ----------------------------------------------------------------------- | ------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A published question's answer never changes; a correction gets a new id | LE4.18  | In force, built | `src/questions/marking-lock.test.ts` for tap questions and maths                                                                                                                              |
| The memo and accepted answers of written questions are locked too (SM1) | LE4.18  | Gap             | Proposed only. Today just the objective, kind and marks are locked: `src/questions/marking-lock.ts:92`. Wording is deliberately not locked, and changes to it are not listed (SM2). Finding 7 |
| Old answers are never marked again (SM4)                                | LE4.08  | Unclear         | One test refuses a second answer (`src/lib/mobile-practice.db.test.ts:351`). None corrects a question and then looks at old marks                                                             |

### Smart Teaching Board (`wraggies-smart-teaching-board.md`)

| Older rule                                                | LE rows        | Answer          | Evidence or decision                                                         |
| --------------------------------------------------------- | -------------- | --------------- | ---------------------------------------------------------------------------- |
| The child marks the numbers and the board shows the steps | LE3.09, LE3.10 | In force, built | Two kinds of sum: `src/practice/board.ts`; `src/practice/board.db.test.ts`   |
| The same on the website                                   | LE2.14         | Gap             | Only the phone draws it (`mobile/teachingBoard.cjs`). Finding 5              |
| 61 more kinds of sum (13, then 48)                        | LE3.14         | Gap             | None built. FD-0092 decides what stays frozen; no LE row names it. Finding 5 |

### The Wraggies vision papers (`wraggies-*.md`)

These describe a direction. Most say themselves that they authorise nothing.

| Older rule                                               | LE rows                | Answer          | Evidence or decision                                                                                        |
| -------------------------------------------------------- | ---------------------- | --------------- | ----------------------------------------------------------------------------------------------------------- |
| Homework by photo (WHIE)                                 | LE6.04, LE6.21         | Covered by LE   | Held by the founder (FD-0040)                                                                               |
| A learning model that improves by itself (WLI)           | LE6.22, LE9.33         | In force, built | Never authorised, and nothing of it is in the app                                                           |
| Training on tens of thousands of made-up learners (WVLL) | LE9.12, LE9.31         | In force, built | Never authorised. Only the tests with invented learners exist (`src/simulation`)                            |
| Every activity ends with one useful next step (CLC)      | LE1.06, LE3.03         | Covered by LE   | `src/practice/session-end.db.test.ts`                                                                       |
| Say so when a topic has no new questions left (CLC)      | LE4.09, LE4.23         | Unclear         | The Homework Helper does (`src/homework/homework.test.ts:328`). I found no such words for ordinary practice |
| More games, a clubhouse (WW)                             | LE7.08, LE7.15, LE7.17 | Replaced        | Frozen (FD-0092); dress-up ended by the founder on 24 December 2026                                         |
| A learning journal of what was explored (WW)             | LE7.16                 | Covered by LE   | Not built; waits for founder and lawyer                                                                     |

### Pizza Shop (`pizza-shop-v2-*`, 20 papers)

I read the connected plan (ps3-ps7) and the first part of the main others. The rest are work records.

| Older rule                                            | LE rows                | Answer        | Evidence or decision                                           |
| ----------------------------------------------------- | ---------------------- | ------------- | -------------------------------------------------------------- |
| Right maths first, then the pizza                     | LE7.03                 | Covered by LE | `src/games/pizza/orders.test.ts`                               |
| Orders fit each grade and term                        | LE7.07, LE7.14         | Covered by LE | `src/games/pizza/orders.test.ts:24`; not reviewed by a teacher |
| The game is never evidence; only the check afterwards | LE7.11, LE7.12, LE9.24 | Covered by LE | `src/games/pizza/game.db.test.ts`                              |
| Stars that unlock decorations, and double stars       | LE7.18, LE1.09         | Replaced      | LE7.18. Hidden with the switch, still live with it off         |
| Phone in a store build                                | LE7.01, LE7.23         | Covered by LE | Waits for the founder and a real phone                         |

### Synthetic learners and the Teaching Library (`stage-s1-simulation.md`, `master-teaching-library/`)

Read in part.

| Older rule                                                       | LE rows        | Answer        | Evidence or decision                                                                                       |
| ---------------------------------------------------------------- | -------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| Results from invented learners are never called proof            | LE9.31         | Covered by LE | `docs/standards/le-verification.md`                                                                        |
| Eleven fraction difficulties, each with its own lesson           | LE3.09, LE3.14 | Covered by LE | Drafts                                                                                                     |
| Help is there when the child asks; no check-up is required first | LE3.05, LE2.08 | Unclear       | Lessons in the app still follow the Brain's order; I did not find where a child can open any lesson freely |

### Documents without a rule of their own for the app

These are work records, audits or one-time plans. I read their status and purpose, not every line: `2027-curriculum-reconciliation-audit.md`, `agent-team-proposal.md`, `b51-a2-changed-assertions.md`, `cra-mtl-compatibility.md`, the `cra5` and `cra6` documents, `grade6-fractions-pilot-completion.md`, `oq333-chronology-proposal.md`, and the Pizza Shop audit, review and playtest papers.

## The check of 27 register rows marked V

For each row I opened the named test and read what it checks. "Weaker" means the test is real but shows less than the row says.

| Row    | Test                                                                                                                                              | Agrees? | Note                                                                                                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE1.01 | `e2e/intelligent-home.spec.ts:109`; `src/learning/planner/home.test.ts:62`                                                                        | Yes     | Browser test read, not run                                                                                                                                                                                     |
| LE1.02 | `src/lib/mobile-welcome.db.test.ts:104`; `src/learning/planner/plan.test.ts:37`                                                                   | Weaker  | The test shows Grades 1-3 get **no** welcome on the phone, and the website's needs the switch. With all switches off this is a phone feature for Grades 4-7. Suggest "V (phone, Grades 4-7); website (switch)" |
| LE1.10 | `src/learning/engine/b51/practice-stop.db.test.ts`; `src/learning/engine/b51/stop.db.test.ts`; `src/learning/engine/b51/earlier-first.db.test.ts` | Yes     | Has controls with the switch off                                                                                                                                                                               |
| LE2.04 | `src/app/kids/calendar/calendar-study.db.test.ts:133`                                                                                             | Yes     | The phone half (`mobile/tests/childScreens.test.cjs`) could not start here: a package is missing on this computer                                                                                              |
| LE2.06 | `src/learning/planner/plan.test.ts:115` and `:129`                                                                                                | Yes     | -                                                                                                                                                                                                              |
| LE2.09 | `src/learning/planner/b51-holds.db.test.ts:152`; `src/learning/planner/study-holds.db.test.ts:79`                                                 | Yes     | -                                                                                                                                                                                                              |
| LE3.02 | `e2e/curriculum.spec.ts`; `src/lib/mobile-curriculum.db.test.ts:145`                                                                              | Yes     | -                                                                                                                                                                                                              |
| LE3.08 | `src/learning/why.test.ts:107`                                                                                                                    | Weaker  | A strong test, but every case is a Grade 6 fractions idea. The row does not say so. Suggest adding "Grade 6 fractions" to it, as LE3.06 does                                                                   |
| LE3.12 | `src/learning/independence.test.ts:31`; `src/learning/brain-after-teaching.test.ts:80`                                                            | Yes     | -                                                                                                                                                                                                              |
| LE4.08 | `src/exams/written-answers.db.test.ts:237`                                                                                                        | Yes     | Add the limit: almost no written questions for Grades 4 and 5                                                                                                                                                  |
| LE4.12 | `src/exams/centre.db.test.ts:156`; `src/lib/mobile-calendar.db.test.ts:207`                                                                       | Yes     | -                                                                                                                                                                                                              |
| LE4.20 | `src/learning/timing-is-not-evidence.db.test.ts:215`                                                                                              | Yes     | Also proves it would notice a change                                                                                                                                                                           |
| LE5.05 | `src/lib/calendar.db.test.ts:67`                                                                                                                  | Yes     | -                                                                                                                                                                                                              |
| LE5.10 | `src/lib/study.db.test.ts:119`                                                                                                                    | Yes     | -                                                                                                                                                                                                              |
| LE5.15 | `src/learning/planner/terms.db.test.ts:71`                                                                                                        | Yes     | -                                                                                                                                                                                                              |
| LE6.10 | `src/homework/homework.test.ts:255` and `:298`                                                                                                    | Yes     | -                                                                                                                                                                                                              |
| LE6.16 | `src/homework/homework.db.test.ts:137`                                                                                                            | Yes     | -                                                                                                                                                                                                              |
| LE6.24 | `src/guards.test.ts:120`                                                                                                                          | Yes     | The search for a free-text box covers the website only, not `mobile/`                                                                                                                                          |
| LE7.07 | `src/games/pizza/orders.test.ts:24`                                                                                                               | Weaker  | The test shows there is at least one entry in each of the 28 places. It does not show that an entry fits CAPS. The row admits no teacher has looked. Suggest "P" or "V (entries exist)"                        |
| LE7.20 | `src/guards.test.ts:29`                                                                                                                           | Yes     | It is a word search, with a check that the search works                                                                                                                                                        |
| LE7.24 | `src/games/pizza/game.db.test.ts:291`                                                                                                             | Yes     | -                                                                                                                                                                                                              |
| LE8.15 | `src/dashboard/parent-progress.db.test.ts:560`                                                                                                    | Yes     | -                                                                                                                                                                                                              |
| LE8.24 | `src/lib/phone-link.db.test.ts:66`; `e2e/stage41.spec.ts:62`                                                                                      | Yes     | Its limits are already in the row                                                                                                                                                                              |
| LE8.41 | `src/dashboard/parent-progress.db.test.ts:949`                                                                                                    | Yes     | -                                                                                                                                                                                                              |
| LE9.13 | `src/learning/planner/b51-holds.db.test.ts:191`; `src/learning/engine/b51/policy-second-review.test.ts:147`                                       | Yes     | -                                                                                                                                                                                                              |
| LE9.27 | `mobile/tests/api-contract.test.cjs:170`; `src/lib/mobile-practice.db.test.ts:383`                                                                | Yes     | The first test uses a pretend server; the second is the one that proves it                                                                                                                                     |
| LE9.29 | `src/authorization.db.test.ts:144`                                                                                                                | Yes     | -                                                                                                                                                                                                              |

I also ran them. The database tests named above passed (26 files, 338 tests, in their own temporary database, since removed), and so did the unit tests and `mobile/tests/api-contract.test.cjs`. The browser tests (`e2e/`) were read and not run, and `mobile/tests/childScreens.test.cjs` could not start on this computer (the package `react-reconciler` is missing).

## What this found

**1. The Brain in use today repeats the same explanation.** `src/learning/engine/rules.ts:48` and `src/learning/engine/policy.ts:638` give explanation A, A again, then B. The philosophy says repeating the same explanation is not adapting. The corrected Brain does not do this, but it is off. This is part of what LE1.10 calls "known, pinned defects"; the row does not name it. _Place: founder, with the decision to switch on the corrected Brain (A-B51-5). Do not change v4.3 itself: FD-0069 keeps it stable._

**2. No screen knows the school terms or holidays, and two documents say it does.** `docs/specs/academic-calendar.md:65` says new work stops in holidays, "Met for the daily mission". `docs/specs/holiday-missions.md:39` says the mission reads the school calendar. Neither is true: `src/curriculum/cra-inactive.test.ts:13` keeps the calendar out, and `src/lib/day-kind.ts:22` answers "unknown". The daily mission, which every child sees while the switch is off, guesses the term from the month (`src/missions/mission.ts:141`), so it can offer "something new" in a holiday and the wrong term near a term's edge. _Place: fix the two documents now; founder: the one yes that LE5.03 already waits for._

**3. XP and buddies: two founder decisions that need one answer.** `docs/design/visual-direction.md:210` and the lines after it say: XP unlocks buddies on a "Choose my buddy" page, some cost much more than others, and stories come later. LE1.09 and LE7.17 end unlock rewards, and the new home shows no XP. Today all ten buddies are free (`src/lib/avatars.ts`) and the page does not exist. _Place: founder. My suggestion: keep all buddies free, and build the page only as a picker, with stories if wanted._

**4. Who must approve the content before real families?** Four answers stand side by side: a teacher must review a first batch (`docs/specs/learning-experience-plan.md:99`); a named Grade 6 maths teacher must approve (`docs/specs/stage-49b-plan.md:30`); a teacher's review is optional (`docs/specs/curriculum-educational-quality-policy.md:16`); founder approval is enough for release preparation (FD-0034). Many LE rows still say "BLOCKED (teacher)", and `docs/release/release-stops.md:51` lists it as a stop. The same plan's target, Grades 4 to 7 complete before launch, is in no LE row and has not been counted recently. _Place: founder, one sentence that says which rule holds; then a fresh count of topics with questions._

**5. The Smart Teaching Board and the practice desk have no LE row.** The board works for two kinds of sum and only on the phone (`mobile/teachingBoard.cjs`, `mobile/PracticeDesk.js`). The older document promises the same on the website and 61 more kinds. CAR1 has it (ITM-10, ITM-11), the LE register does not, so LE2.14 "same on phone and web" looks more complete than it is. _Place: add it to the limits of LE2.14 and LE3.10; founder: continue it or pause it._

**6. After a finished topic the planner does not move on by itself.** The founder asked for it in FD-0064, point 4. `src/learning/planner/plan.ts:370` only notes it as "pending". LE3.04 quotes the tests of FD-0064 without saying this part is missing. _Place: fix, and until then a limit on LE3.04 and LE3.01._

**7. Approved or proposed parts that nobody is tracking.** (a) "Let's look at the tricky ones" after a test or challenge, and the optional Sunday message, from Stage 49. (b) Written questions for Grades 4 and 5: paused, with three questions in total. (c) The lock on marking does not protect the memo and accepted answers of written questions (`src/questions/marking-lock.ts:92`), so a correction there would not be noticed. LE4.18 is marked V and names the lock's test without this limit. _Place: (a) and (b) founder: keep or drop; (c) fix, small, but it was only ever proposed, so the founder says yes first._

**8. Documents that describe an older app.** `docs/specs/recommendation-planner.md:3` ("not active"), `docs/specs/reteach-policy.md:35` ("v4.4 is the one policy"), point 5 of `docs/specs/intelligent-homepage.md`, and the two in finding 2. A new helper could believe them. _Place: fix, one status line at the top of each. No decision needed._

**9. Small things without a place in the new experience.** The list at `docs/specs/intelligent-homepage.md:40` asks for a new place for the sound button and other items before the switch is turned on. Reminders have one (LE5.20), the quick challenge is on the subject page, and the sound button is inside practice. Nobody has recorded whether that is enough. The "Never gave up" sticker does not exist on the phone. _Place: fix, or founder: say it is enough._

## Proposed corrections to the register

I changed no rating. These are proposals for whoever keeps the register.

| Row            | Proposal                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| LE1.02         | State: V on the phone for Grades 4-7; the website part is V (switch)                                          |
| LE1.10         | Name the repeated explanation (finding 1) among the known defects                                             |
| LE2.14         | Add to what is left: teaching board, highlighting and chalkboard are phone only; the sticker is website only  |
| LE3.04, LE3.01 | Add: moving on after a finished topic (FD-0064, point 4) is not built                                         |
| LE3.08         | Add: Grade 6 fractions ideas only                                                                             |
| LE4.08         | Add: three written questions in total for Grades 4 and 5                                                      |
| LE4.18         | Add: the memo and accepted answers of written questions are not locked                                        |
| LE6.24         | Add: the free-text check reads the website's code only                                                        |
| LE7.07         | P, or V for "entries exist": the test does not show the fit with CAPS                                         |
| LE7.15         | The freeze it names, FD-0022, was replaced by FD-0092 on 25 December 2026; new games stay paused              |
| LE9.02         | The older specifications are now linked here and read independently. CAR1's 250 links were read, not repeated |

## Limits

- An AI reader, once. No teacher, lawyer or first-language Afrikaans reader took part.
- Long documents were not all read to the last line: the question plans (Stages 25, 35, 36, 38 to 40), the virtual laboratory, the B51 specification, the Teaching Library and most Pizza Shop papers were read in part. A small rule deep inside one of them can be missing here.
- Research papers, the hidden simulation files and the reviewers' answer key were not opened.
- The hosted app was not opened, and nothing was tried on a real phone.
