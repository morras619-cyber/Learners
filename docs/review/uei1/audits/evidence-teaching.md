# UEI1: evidence and teaching across all subjects (read-only)

Baseline read: a clean worktree at `71b1937fb65ef412e6d3d2c96686146e361378e8`; `git status` clean before and after.
Labels: **[R]** read by me in the file; **[C]** computed by a throw-away script in `uei/work-evidence/`; **[S n/N]** sampled;
**[T]** a test of this NAME exists (I read names, not every body, and ran no test). "unknown" = not checked.
Three setting groups matter and are named each time:
**P** = recorded preview (`INTELLIGENT_HOME`, `PARENT_DASHBOARD`, `B51_SLICE1`, `B51_JOINED` on; `RETEACH_V44`, `TEACHING_V45`,
`B51_TRANSFER`, `B51_REPEATED_KIND` off: `docs/decisions/register.md:1673-1674`); **D** = code defaults (`src/lib/config.ts:421-437`);
**noDrafts** = drafts off. I read the record of the preview, not the live environment.

## 0. Findings, ranked by value to a child

1. **Most wrong answers outside maths have no lesson behind them.** 11 603 of 29 150 question-views (40%) reach a written or
   drawn lesson, 9 522 (33%) also a second way, 899 (3%) only a clue made from the question, 16 648 (57%) nothing except the
   hint, the explained answer and another question [C]. Life Skills: 362 of 4 112 (9%). Grade 7 creative arts and Life
   Orientation: 52 of 992 (5%). Languages 56%. Maths: 96% of drawn questions have a lesson, 95% with two ways [C].
2. **With drafts off there is no lesson at all** in ordinary practice (`help-round.ts:50`, `words/open.ts:179,273`). Every
   number in this report about written lessons is a draft-only number.
3. **The full chain (found out, taught, taught another way, guided, checked alone, checked later) is built for 15 maths
   topics only**, by check-up. Only Grade 6 fractions also has the adaptive journey: the other 14 journeys are refused
   (`engine/store.ts:684-689`). Known and accepted for now: OQ297. For them the older check-up loop does work.
   No language or content subject has a check-up, a guided part or a planned later check.
4. **A "different explanation" is given once, then repeated.** In the check-up loop round 2 AND round 3 both open explanation 2
   (`progression.ts:304,325-341`), and after the 14-day pause it is explanation 2 again. Journeys under v4.4 never repeat;
   the loop does. Two earlier skills have only ONE explanation, so "another way" shows the first lesson again
   (`CNT2-COUNT`, `DEC6-TENTHS`; `checkup.ts:778-779`; already noted in `docs/review/teaching-without-a-label.md:43`).
5. **Ordinary practice can find a difficulty but never a likely reason.** Mix-up codes are stored on practice answers, yet the
   only code that rates a mix-up "likely" reads check-up answers. Three other readers use the practice codes, each with its own
   rule (section 1C, G3).
6. **One old good test still beats a newer proven difficulty on the "Ready" card** (`readiness.ts:63` before `:66`). A test
   pins it as the approved order and says changing it is the founder's decision (`exams/own-work.db.test.ts:446-465`).
   The progress page says "needs teaching" at the same moment.
7. **Several readers still use the stored "needs practice" mark**, which one bad round can set (OQ549) and which counts answers
   straight after teaching and repeated questions. In D this is what missions, exam readiness and dashboard read.
8. **"Can use it in a new kind of task" and school results are never recorded for anyone** (`evidence/classes.ts`; transfer built
   only behind `B51_TRANSFER`, fractions only, OQ357). C5 is therefore reachable at most as "remembers", never "transfers".

## 1. Evidence eligibility matrix, as the code behaves now

### 1A. What each source may feed

Y = yes; own = only when the one reader calls it the child's own work (new question, no help before, not straight after
teaching); N = no. "Ordinary status" = the word on a topic outside Grade 6 fractions. "Skill difficulty" = ordinary difficulty
(`difficultyIn`) or check-up state. XP is for finishing, never for being right.

| #   | Source                                       | Activity              | Ordinary topic status            | Skill difficulty                | Likely mix-up                      | Independent                              | Retained                      | Parent report             | Planner                                | XP                               |
| --- | -------------------------------------------- | --------------------- | -------------------------------- | ------------------------------- | ---------------------------------- | ---------------------------------------- | ----------------------------- | ------------------------- | -------------------------------------- | -------------------------------- |
| 1   | Ordinary practice, first try, no help        | Y                     | own (P); any unhelped answer (D) | Y                               | N (three weak readers, G3)         | own                                      | as class "after a break" only | Y                         | Y                                      | 10 a round                       |
| 2   | Practice with hint or board step             | Y                     | N                                | wrong: Y; right: never ends it  | planner/parent N; Help tonight Y   | N                                        | N                             | as "with help"            | counted as a help try                  | same                             |
| 3   | Retry after help ("again", twin)             | Y (HelpTry)           | N                                | N                               | N                                  | N                                        | N                             | as "with help"            | N                                      | none of its own                  |
| 4   | Worked example seen first                    | Y                     | N                                | as row 2                        | as row 2                           | N                                        | N                             | as row 2                  | as row 2                               | same                             |
| 5   | Check-up                                     | Y                     | N                                | Y (skill state)                 | Y                                  | own                                      | Y if `laterRecheck`           | Y                         | Y (Brain step)                         | 10                               |
| 6   | "Practise with hints" (guided)               | Y                     | N                                | N                               | N, and counts as teaching that day | N                                        | N                             | activity                  | next step                              | 10                               |
| 7   | "Practise on my own", "Show what you learnt" | Y                     | N                                | Y                               | Y                                  | own                                      | via row 9                     | Y                         | Y                                      | 10                               |
| 8   | Journey check                                | Y                     | N                                | N (own journey only)            | N outside its journey              | own class; "alone" by the journey        | N                             | journey part              | Y                                      | 10 a sitting (`sitting.ts:1239`) |
| 9   | Later check, loop (6+ days, 3 questions)     | Y                     | N                                | Y                               | Y                                  | own                                      | Y, 2 of 3                     | "Learnt"                  | Y                                      | inside its round                 |
| 10  | Journey 7-day and 21-day checks              | Y                     | N                                | own journey                     | own journey                        | own journey                              | Y, 3 of 4                     | Y                         | Y                                      | as 8                             |
| 11  | Practice test, dress rehearsal (app-marked)  | Y                     | N                                | N                               | N                                  | class own, familiar = supported          | N                             | marks and "Ready"         | asks for a fresh check, never a lesson | 10                               |
| 12  | "Where are we?" check (`check`)              | Y                     | N                                | N                               | N                                  | as 11                                    | N                             | marks; shares study days  | days only                              | 10                               |
| 13  | Fresh check after a test                     | Y                     | Y                                | Y                               | as row 1                           | own                                      | N                             | Y                         | Y                                      | quick round                      |
| 14  | Written answer, parent-marked                | Y                     | N                                | N                               | N                                  | class own (who marked is not told apart) | N                             | marks, and "Ready"        | as 11                                  | with the test                    |
| 15  | Written, waiting or unmarkable               | Y                     | N                                | N                               | N                                  | correct = null                           | N                             | "waiting"                 | N                                      | with the test                    |
| 16  | Corrected (question later found wrong)       | Y                     | N                                | N                               | N                                  | not known                                | N                             | mark stays, no conclusion | N                                      | stays                            |
| 17  | Mission step                                 | as the round it opens | as row 1                         | as row 1                        | as row 1                           | as row 1                                 | N                             | Y                         | N (reads, does not feed)               | +10 bonus                        |
| 18  | Game play (Pizza)                            | GameSession only      | N                                | N                               | N                                  | N                                        | N                             | as played                 | N                                      | 2 stars an order, cap 50         |
| 19  | Game check (`game_check`)                    | Y                     | Y                                | Y                               | as row 1                           | own                                      | N                             | Y                         | Y                                      | 5                                |
| 20  | Homework Helper                              | nothing stored        | N                                | N                               | N                                  | N                                        | N                             | N                         | N                                      | none                             |
| 21  | Journey extra practice                       | Y                     | N                                | N                               | N                                  | N                                        | N                             | activity                  | moves no date                          | unknown                          |
| 22  | Repeated question                            | Y                     | P: N; D: Y                       | P: wrong Y, right never ends it | planner N; Help tonight Y          | N                                        | N                             | as "met before"           | N as own                               | same                             |

### 1B. The deciding rule and the pin

| Rows    | Rule (file:line) [R]                                                                                                                                       | Pinned by [T]                                                                                                                                                                               | Gap in the pin                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1, 2, 4 | `evidence/child.ts:275-283`; status `:657-727` (only `kind "practice"`, :687); difficulty `:512-630`; stored level `practice/session.ts:190-194,1320-1374` | `evidence/child.db.test.ts` "the class of each answer", "needing help is not the same as..."; `evidence/difficulty.test.ts`; `practice/mastery.test.ts`; `practice/help.db.test.ts:611-651` | none found for the same-day case: two bad rounds in one day do establish difficulty |
| 3       | HelpTry only, `prisma/schema.prisma` HelpTry comment; `independence.ts`                                                                                    | `practice/help.db.test.ts:147`; `learning/independence.test.ts:33`                                                                                                                          |                                                                                     |
| 5, 7    | `diagnosis/report.ts:84-163,318-325`; `diagnosis/evidence.ts:54-79`; `learning/brain.ts:44-88`                                                             | `diagnosis/evidence.test.ts:37-121`; `learning/brain.test.ts`; `brain-after-teaching.test.ts`                                                                                               | "Show what you learnt" passes on the raw score, `report.ts:354,527` (OQ574)         |
| 6       | `evidence/child.ts:412-413`; `fractions-brain.ts` `answerUses`                                                                                             | `brain.test.ts:81`; `fractions-brain.db.test.ts:107`                                                                                                                                        |                                                                                     |
| 8, 10   | `skillJourneyId: null` filter `report.ts:93`; `engine/own-work.ts:39-49`; `engine/rules.ts:64-102`                                                         | `policy.retention.test.ts`, `policy.v43.test.ts`, `brain-after-teaching.test.ts:131`                                                                                                        | journey success reaches the overview only through `taughtSkills` (#167, OQ580)      |
| 9       | `checkup.ts:432-480`; `evidence.ts` retention                                                                                                              | `progression.test.ts:128-134`; `brain.test.ts:195-229`                                                                                                                                      | see G5                                                                              |
| 11, 12  | `evidence/child.ts:330-362`; `exams/ready.ts:69-85,189-211`; `study.ts:441-497`                                                                            | `practice-test.db.test.ts:195` "leaves practice and mastery alone"; `own-work.db.test.ts:154,181`                                                                                           |                                                                                     |
| 13      | `planner/test-check.ts:1-40`                                                                                                                               | `test-check.db.test.ts:177-288` (incl. "the test never does")                                                                                                                               | switched with `INTELLIGENT_HOME` (`:302`)                                           |
| 14, 15  | `practice-test.ts:1298-1368`; `marksAwarded === null` gives null, `child.ts:343`                                                                           | `checked-answers.test.ts:16-38`; `child.db.test.ts:923`; `after-test.test.ts:27`; `test-check.db.test.ts:249`                                                                               | no test found that separates a parent's mark from the app's in "Ready"              |
| 16      | `evidence/corrections.ts`                                                                                                                                  | `corrections.test.ts`; `learning/corrected-answers.db.test.ts`; `own-work.db.test.ts:194-312`; `practice/session.db.test.ts:567`                                                            |                                                                                     |
| 17      | `missions/mission.ts:219-252`; `xp.ts:7-20`                                                                                                                | `missions/mission.db.test.ts:244-289,416-447`                                                                                                                                               | D reads the stored mark (`:250`)                                                    |
| 18, 19  | `games/pizza/game.ts:620-640`; `session.ts:64`                                                                                                             | `game.db.test.ts:249-371`; `check-rests.db.test.ts`                                                                                                                                         |                                                                                     |
| 20      | `homework/child.ts:1-10` "Nothing here is stored and nothing is evidence"                                                                                  | `homework.db.test.ts:138` "keeps nothing", `:173`; `stays-here.test.ts`                                                                                                                     |                                                                                     |
| 21      | `engine/rules.ts:77` "Never evidence"                                                                                                                      | `policy.practice.test.ts` (names not read one by one)                                                                                                                                       |                                                                                     |
| 22      | `child.ts:279`; `exams/own-work.ts:24-34`                                                                                                                  | `brain.test.ts:99`; `brain-after-teaching.test.ts:209-218`; `own-work.db.test.ts:410`; `difficulty.test.ts:49`                                                                              |                                                                                     |
| all     | time taken is never evidence                                                                                                                               | `timing-is-not-evidence.db.test.ts`                                                                                                                                                         |                                                                                     |

### 1C. Gaps and contradictions between consumers

Each is [R]. "Recorded" names where it already stands, so it is not asked twice.

- **G1. Test first, difficulty second.** `readiness.ts:63-66`. Recorded: OQ361(a), OQ530, and the test comment. 70% of 3 marks in
  one sitting is enough.
- **G2. Parent report and journey pick the earlier gap differently.** The report pools all earlier skills in one verdict
  (`report.ts:329`); the journey check judges each (`report.ts:208-233`). One weak and one strong earlier skill can read as "fine" to
  the parent and "step back here" to the engine. Only a skill with 2+ earlier skills can show it. Not found in the open questions.
- **G3. Three readers of the same mix-up codes in ordinary practice.** (a) planner `difficulty.ts:132-140` and (b) parent parts
  `dashboard/parent-parts.ts:110-120`: own work, latest 10, 2+ times in 2+ rounds. (c) Help tonight `exams/help-tonight.ts:161-181`:
  ANY answer in the window, with help, repeated, or twice in one round, and check-up answers too. So a parent can be told "watch out
  for" a mix-up that the other two would not show. Only the corrected-question filter is shared. Not found in the open questions.
- **G4. Rules in "days" and rules in "rounds".** Check-up: 5 answers, 2 days, 2 kinds. Ordinary: 6 answers, 2 rounds, possibly on
  one day. Both keep "never from one session". Whether one day is enough is not decided anywhere I found.
- **G5. The later check can get stuck.** The report counts only own answers (`report.ts:394-402`); the code that schedules the
  questions does not pass that set (`checkup.ts:499-504`) and asks only while NO later answer exists (`:472`). If the three later answers
  were given straight after teaching, the report waits for evidence and the scheduler thinks it is done. By reading only; not reproduced.
- **G6. Brain and ordinary practice do not hear each other.** The Brain reads only answers with a check-up item. Recorded: OQ609, OQ580,
  OQ447, OQ440. Done so far: `aloneByTeaching`, `asWorded`.
- **G7. Stored mark read raw.** `lesson-first.ts:91-95,162-166`, `activities.ts:98,264`, and in D `mission.ts:250`, dashboard, readiness.
  Recorded: OQ549. It can say "lesson first" or withhold a mastery challenge where the page no longer sees a difficulty. Harm is small.
- **G8. Help rounds raise the stored level.** Recorded: OQ549 (second half). With P the shown level is corrected, the stored one is not.
- **G9. Fast re-teaching by mix-up is unpinned.** `learning/why.ts:190` `whyHard` (slips, meaning, steps, unsure) has no caller in the app
  [C, grep]: only its test and a review script. It also reads independent answers only, while the Brain also counts WRONG answers after
  teaching for a mix-up, so the two would differ if it were ever connected. Treat it as not active.
- **G10. Stale statements that promise more than the code does.** `skill-gap-pack.ts:9-10` and `engine/sitting.ts:346-348` say v4.4 is the
  default; `docs/release/feature-switches.md:75-78` says four new journeys "can start wherever drafts are allowed". The code refuses them.

## 2. What an answer must carry for universal evidence

| Needed                                          | Ordinary answer                                                       | Check-up / journey answer                                    | Test answer                                           | Verdict                                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Question identity                               | `questionId` + `shown` (prompt, options, answer)                      | `diagnosticItemId` + `shown`, no `questionId`                | `questionId` + `shown`                                | stored; two id spaces, joined by `questionKey` / `sameQuestionKey`              |
| Form (kind of question)                         | `shown.templateKey`, or `authoredKey` + `format`; word kind by rule   | `generatorKey`                                               | as ordinary                                           | derivable; a word kind is worked out from today's rules, so it can change later |
| Kind of thinking (`category`)                   | missing                                                               | stored                                                       | missing                                               | missing outside the 15 check-up topics                                          |
| Skill                                           | missing                                                               | `skillId`                                                    | missing                                               | missing for most of the curriculum; objective is the finest level               |
| Objective                                       | `objectiveId`                                                         | `objectiveId`                                                | not stored; through `questionId` or the test's `plan` | derivable while the question exists                                             |
| Curriculum version                              | through objective                                                     | same                                                         | through topic                                         | derivable                                                                       |
| Language asked in                               | session `plan.language` in rounds; not on the answer                  | session plan                                                 | test plan: unknown                                    | derivable for most; "English if missing" is an assumption (`session.ts:132`)    |
| Language help used (read aloud, other language) | not found                                                             | not found                                                    | not found                                             | missing                                                                         |
| Help before                                     | `hintShown`, `exampleShown`, `shown.boardSteps`, `plan.exampleBefore` | `hintShown`, item purpose                                    | none given                                            | stored                                                                          |
| Which explanation was seen                      | `plan.ways`, `plan.helpWay`                                           | `plan.explanation`                                           | n/a                                                   | stored in the plan, not on the answer                                           |
| Straight after teaching                         | derived from session times                                            | derived                                                      | not worked out for tests until the reader runs        | derivable (`classes.ts`)                                                        |
| Familiar                                        | derived                                                               | derived; journeys also keep `repeat`                         | derived                                               | derivable                                                                       |
| Difficulty level                                | `shown.level`                                                         | missing                                                      | `levelOf(shown)`                                      | partly stored; authored questions have one level                                |
| Who marked, when                                | always the app (not written)                                          | always the app                                               | `markedBy`, `pointsTicked`, `checkedAt`               | stored; an earlier mark is overwritten, so a changed mark leaves no history     |
| Later correction                                | `corrections.ts` by question and date                                 | same                                                         | same                                                  | derivable                                                                       |
| Rules version                                   | not stored                                                            | journeys: `rulesVersion`, `poolVersion`; other check-ups: no | not stored                                            | missing outside journeys; the evidence reader recomputes with today's rules     |
| App or content version                          | not stored                                                            | not stored                                                   | not stored                                            | missing; only day and the stored question help                                  |
| Mix-up it may show                              | `misconceptionCode`                                                   | same                                                         | same                                                  | stored; "could have shown it" exists only for fractions generators              |
| Not sure                                        | not offered                                                           | `notSure`                                                    | no                                                    | missing in ordinary practice                                                    |

**Is a schema change needed?** Not to start. Skill, form, level, language, help and familiarity can be read or derived through one reader.
Two things cannot be rebuilt afterwards: (a) which rules concluded something outside a journey, (b) an overwritten mark. For (a), the
existing JSON `shown` or `plan` could carry a version word without a migration; that still changes what is stored about a child, so
`docs/data-inventory.md` must name it and the founder must know. For (b) no change is proposed: no decision asks for it. A skill link for
ordinary answers belongs to the QUESTION (one reviewed mapping), not to every answer.

## 3. Teaching coverage

### 3A. What follows a wrong answer today

| Place                                            | Lesson                                                                                                                            | Different second explanation                                                                             | Guided part                 | Independent check                                                                          |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| Ordinary round, any subject                      | at once: hint or "Show me how", then a try again, then the explained answer and a new question (`session.ts:1021-1031,1249-1257`) | on tapping "another way"; the second way opens first if the first failed that day (`way-that-failed.ts`) | the try and the twin        | none in the round; board help adds a fresh question with the board off (`session.ts:1234`) |
| Help round from the planner                      | lesson opens by itself                                                                                                            | `second_way` round on another day, if a written one exists                                               | as above                    | an ordinary round without the lesson on another day                                        |
| Check-up loop, 15 maths topics                   | lesson 1                                                                                                                          | lesson 2 in round 2                                                                                      | "practise with hints"       | "practise on my own", then from the next day 5 questions, 4 right                          |
| Journey, Grade 6 fractions, likely mix-up only   | explanation A                                                                                                                     | B                                                                                                        | worked example, hint ladder | 5+ checks, 2+ days, 2+ kinds; then 7 and 21 days                                           |
| Mastery, memory challenge, test, check-up itself | no                                                                                                                                | no                                                                                                       | no                          | it is the check                                                                            |

### 3B. Hand-written questions, computed [C]

`uei/work-evidence/cov.ts`, same functions as the app (`askedQuestions`, `subjectLessons`, `lessonsFor`), one count per question and language.
"Lesson" = a real one, without a clue made from the question; "two" = it has a second way. English and Afrikaans views of one bilingual
question both count, so these are views, not questions.

| Subject                         | Grades 1-3: lesson / two / all | Grades 4-6                 | Grade 7                   |
| ------------------------------- | ------------------------------ | -------------------------- | ------------------------- |
| English HL                      | 759 / 734 / 1 640              | 527 / 362 / 792            | 170 / 104 / 289           |
| English FAL                     | 1 645 / 1 614 / 2 888          | 565 / 384 / 792            | 171 / 111 / 288           |
| Afrikaans HL                    | 1 198 / 1 160 / 2 618          | 524 / 313 / 784            | 157 / 94 / 280            |
| Afrikaans FAL                   | 1 424 / 1 414 / 2 669          | 539 / 347 / 792            | 171 / 95 / 280            |
| Life Skills                     | 201 / 191 / 2 384              | 161 / 161 / 1 728          | -                         |
| Natural Sciences (and Tech)     | -                              | 1 547 / 861 / 3 392        | 990 / 769 / 2 064         |
| SS Geography                    | -                              | 189 / 184 / 1 344          | 114 / 111 / 480           |
| SS History                      | -                              | 221 / 189 / 1 184          | 100 / 96 / 448            |
| EMS                             | -                              | -                          | 80 / 78 / 512             |
| Technology                      | -                              | -                          | 98 / 98 / 510             |
| LO, dance, drama, music, visual | -                              | -                          | 52 / 52 / 992             |
| **All**                         | **5 227 / 5 113 / 12 199**     | **4 273 / 2 801 / 10 808** | **2 103 / 1 608 / 6 143** |

- 693 distinct lessons are reachable; 306 have a second way (both languages) [C]. In English 156 distinct lessons have one.
- Weakest spot for a second way: Grades 4 to 7 languages and science (64% of question-views with a lesson have one; Grades 1 to 3, all subjects: 98%).
- On the phone, map lessons are left out (`open.ts:141`), so Geography is a little lower there. Not computed.
- A lesson existing says nothing about whether it teaches. None is teacher-reviewed.

### 3C. Maths questions made by code, computed [C]

`uei/work-evidence/maths.ts`: 12 seeded draws per template row, three levels, English only, not weighted by how often a child meets them.

| Grade | Template rows | With a written lesson kind | Draws with a lesson | With two ways | Kinds with only an example                   |
| ----- | ------------- | -------------------------- | ------------------- | ------------- | -------------------------------------------- |
| 1     | 248           | 239                        | 2 808 / 2 976       | 2 805         | repeated-addition, longest-shortest, ordinal |
| 2     | 234           | 227                        | 2 688 / 2 808       | 2 645         | repeated-addition, ordinal                   |
| 3     | 249           | 246                        | 2 938 / 2 988       | 2 895         | longest-shortest, code-breaker               |
| 4     | 76            | 73                         | 865 / 912           | 861           | outcomes, 2 puzzles                          |
| 5     | 73            | 69                         | 821 / 876           | 817           | outcomes, 3 puzzles                          |
| 6     | 102           | 99                         | 1 185 / 1 224       | 1 181         | 3 puzzles                                    |
| 7     | 72            | 69                         | 826 / 864           | 826           | shape-property-problem, 2 puzzles            |

- 91 written kinds. **The code comment "always comes with its second way" (`help-round.ts:51`) is not fully true:** `read-clock` on the hour
  (43 + 42 + 12 draws in Grades 2 to 6) and a few `number-names` have none. The planner would then offer a "second way" round that
  has no second way for that question. Small, and not in the open questions as far as I found.

### 3D. The 15 check-up topics [C from the files, R]

37 skills: 20 target, 17 earlier. 35 have two explanations; `CNT2-COUNT` (Grade 2) and `DEC6-TENTHS` (Grade 6) have one.

| Grade | Topics                                                   | Chain reachable in P                                                                                             |
| ----- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1     | add/subtract to 5                                        | check-up loop                                                                                                    |
| 2     | add/subtract to 20; place value                          | check-up loop                                                                                                    |
| 3     | add/subtract to 400; multiply by 2, 3, 4, 5              | check-up loop                                                                                                    |
| 4     | add/subtract 4 digits; divide 2 by 1 digit               | check-up loop                                                                                                    |
| 5     | fractions of numbers; multiply 3 by 2 digits             | check-up loop                                                                                                    |
| 6     | fractions                                                | check-up loop, Brain, journeys for likely mix-ups not on the pack's blocked list (`grade6-fractions.ts:107-120`) |
| 6     | add/subtract 6 digits; decimals                          | check-up loop                                                                                                    |
| 7     | input and output rules; order of operations; percentages | check-up loop                                                                                                    |

Order of operations has no earlier skill, so no step back. All other subjects: 0 topics.

### 3E. Is the second explanation really a different method?

My judgement against one question: does the child reason or see differently, or only hear other words? I am not a teacher.

| Material                                         | Sample                                         | Different method          | Partly (new picture or smaller steps, same reasoning) | Same method |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------- | ----------------------------------------------------- | ----------- |
| English lessons with a second way                | [S 24/156] seed 20270101                       | 17                        | 6                                                     | 1           |
| Maths kinds                                      | [S 16/91] seed 7 (18 drawn, 2 gave no example) | 11                        | 4                                                     | 1           |
| 14 draft journeys, by the method each file names | [R 25 of 25 skills with two]                   | 25 by its own description | -                                                     | -           |
| Grade 6 fractions, first screen of each only     | [R 10/10 skills, first screen]                 | 8                         | 2: `FR5-OF`, `FR5-COMPARE` (sharing again)            | 0           |

- Good examples: abc order (compare letters, then open the dictionary and page on or back); `integers` (number line, then temperature);
  `add-fractions` (coloured parts, then jumps on a line); `simplify-fraction` (biggest divisor, then small steps).
- Same method: `sentence-marks` Grades 1 to 3 (both times "where is there no 'and'?"); maths `name-fraction` (both count named parts).
- Partly: make-word, sound-first, opposite, passive, energy and lever lessons; maths time-units, share-equally, count-sides, measure-story.
- The sample is too small for a rate by subject. Afrikaans second ways were not sampled. Nothing in the code checks difference: the
  second way is a field (`WordLesson.another`, "a really different way", `words/lesson.ts:73`), so a review has to.

### 3F. What happens after two explanations fail

| Route                                                | Next                                                                                                                   | Then                                                                                                 | Rule                                                             |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Ordinary practice, planner (P)                       | the topic's own check-up if it has one, once; else a smaller step (easier level, maths only)                           | adults told "a grown-up can help"; the offer rests 14 days; then the ways begin AGAIN from the first | `plan.ts:396-403,470-481`; `difficulty.ts:185-244`; OQ533, OQ568 |
| Ordinary practice, other subject, one lesson or none | nothing left almost at once                                                                                            | adults told that no way is left, without a claim that ways were tried (`NO_WAY_LEFT`)                | `plan.ts:131-136`; OQ537                                         |
| Check-up loop                                        | round 2 under 3 of 5: back to the earlier skill if it is shown to be the gap, else explanation 2 again                 | after 3 rounds: 14 days' rest and parent told; then explanation 2 again                              | `progression.ts:103-118,318-341`                                 |
| Fractions journey, v4.3                              | goes on to help, practice and checks in the window of 21 practised days                                                | referral "no clear progress in the teaching window", never before practised day 12                   | `rules.ts:53-63`; `policy.ts:1660-1666`                          |
| Fractions journey, B51 (P)                           | never an explanation that failed for this child; earlier idea first; one review; an untried approved explanation first | request to a grown-up that names the limit, never asks the parent to teach                           | `policy.ts:1993-2050`; `b51/guard.ts`                            |
| v4.4 (off)                                           | step back at most twice, then pause and tell; no explanation a third time                                              | -                                                                                                    | `rules.ts:107-140`                                               |

What is missing in every route: a THIRD approved method, and any record that a grown-up helped and what changed.
"Supporting classroom teaching" ends at telling the parent.

## 4. Time to help, from the present rules

Earliest possible for a child who is wrong every time. Real children are slower. No threshold is proposed here. [C] = `work-evidence/ttl.ts`.

| Moment                 | Ordinary practice                                                                                                               | Check-up topic                                                                                                   | Fractions journey                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| First help             | first wrong answer, same minute (`session.ts:1249`)                                                                             | none inside the check-up, by design; first taught step when a skill has a state                                  | first teaching sitting opens with the lesson                                             |
| First signal           | 1 round with 2+ answers and under half right: gentle offer of a lesson on that topic (`difficulty.ts:143-155`, `early-help.ts`) | 3 own answers on an earlier skill decide whether the gap starts earlier                                          | needs the signal from the check-up                                                       |
| Difficulty established | 6 answers over 2 rounds, under half, wrong in both; can be 1 day [C]                                                            | 5 answers, 2 days, 2 kinds: day 2 with 3+ answers a day on the skill, day 3 with 2 a day, day 5 with 1 a day [C] | n/a                                                                                      |
| Likely mix-up          | **never** (only "the same one came back": 2 times in 2 rounds)                                                                  | 2 sightings on 2 days in 2 forms: day 2; 3 sightings if all were taps [C]                                        | starts only after that: day 2 at the earliest                                            |
| Second explanation     | same day, on tapping; as a planned round the next day                                                                           | after the first "show what you learnt", which comes the day after practice: about day 4                          | after 2 answers a day on 2 days; child-level switch after 3 poor sittings (`EARLY_HELP`) |
| Adults told            | day 3 to 4: one help round a day until the ways are used (OQ533)                                                                | after 3 rounds: about day 5 to 6                                                                                 | gentle note after 5 poor sittings on 2+ days; request not before practised day 12        |
| "Can do it alone"      | an ordinary round on another day; never "strong" under 8 answers, 2 rounds, top level                                           | 10 answers, 3 days, 3 kinds, 80%                                                                                 | 5 checks, 2 a day, 2 days, 2 kinds: 3 days of checks                                     |
| Later check            | none planned outside check-up topics (mission review is ordinary practice)                                                      | from day 6 after passing, aim 7; 3 questions                                                                     | 7 days and 21 days after the milestone                                                   |

- The check-up asks 2 questions a skill and adds at most 4 follow-ups (`checkup.ts:65-70`), one check-up a day. So "day 2" needs a
  follow-up on that skill; otherwise day 3. The preview order also puts practice between first check-ups (OQ469).
- The programme's target "2 to 3 active days" is inside what the rules permit for a difficulty in the 15 topics and in ordinary
  practice. For a likely REASON it is out of reach in every other topic, because no rule exists there.
- The approved-in-principle faster re-teaching after a missed memory check (#168, FD-0113) is not built, so it is not counted.
- Days lost in practice (rest days, the order of offers, a child who does not return) are not in these numbers.

## 5. Baseline proposal for UEI11

### 5A. What already exists (made-up children only; never proof of learning)

| Source                                                                           | Measures                                                              | Comparator it gives                                                         | Limit                                            |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| `npm run sim:report` (`src/simulation/run.ts`; 50 learners x 3 seeds; E1 to E12) | real fractions generators + evidence rules + Brain against true state | `data/simulation/baseline.json`: 97 known failures, may not change silently | fractions; calls the Brain directly, not the app |
| `npm run sim:dx` (`docs/review/simulation/dx-report.md`)                         | wrong and missed mix-ups by day                                       | R0 (today's rules) beside the inactive DX                                   | frozen v2.3, 51 files                            |
| `evidence/histories.test.ts`                                                     | ordinary difficulty rule against 48 + 40 stored histories             | old rule against new rule; set 2 was unseen when the rule was fixed         | one AI author's expectations                     |
| `npm run test:engines` (`docs/standards/engine-regression-standard.md`)          | 45 days through the app, 5 engine versions, 9 named children          | each version on the same children; known-defect list                        | fractions; outside normal CI                     |
| `learning/guided-journey-suite.ts`                                               | the one "Start learning" button, whole days                           | v4.3, v4.4, v4.5                                                            | fractions class topic                            |
| `scripts/review/journey-blind-spot.ts`                                           | one kind always wrong, still "able"                                   | 57 of 81 kinds over 14 journeys                                             | switched-off engine; known, OQ452                |
| `planner/*.db.test.ts` (fortnight, week, help)                                   | what is offered day by day                                            | present planner                                                             | pass/fail, no rates                              |
| `planner/test-answers-shadow.ts`                                                 | tests beside the Brain                                                | compare only, writes nothing                                                | no screen                                        |
| `data/simulation/difficulty/` sets 1 to 5                                        | an inactive difficulty reader                                         | -                                                                           | not the live rule; sets 1 to 4 already examined  |

**The most important number already on file:** in the S1 and stress populations today's rules name 263 of 615 held mix-ups, but also
make 1 334 wrong "likely" claims, mostly for made-up guessers; the DX variant makes 0 wrong and names 137, leaving 341 as "we don't know yet"
(`dx-report.md` section 2). Copying the fractions rules to other subjects copies this trade-off. That is the strongest argument for a
comparator BEFORE widening.

### 5B. Freezing the comparator

1. Commit `71b1937…` + content `5425d6ab…` + the three switch groups (P, D, noDrafts) written out. Result files without them are not comparable.
2. Extend the existing manifest pattern (`src/simulation/frozen/manifest.ts`, `scripts/review/dx-freeze.ts`): hash the evidence reader, `RULES`,
   `BRAIN_RULES`, `EARLY_HELP`, `mastery.ts`, `planner/{plan,difficulty}.ts`, engine rules, `corrections.ts`, simulator and seeds. New label,
   never an overwrite.
3. A subject-neutral made-up child: what it truly knows per objective and form, slips, guessing style, reading trouble, days absent. The present one
   is built on fraction beliefs. Its truth must be written apart from the rules (S1 already checks the evaluator imports none).
4. Drive the app's own functions (round, help, planner, check-up), as the engine regression does, not the Brain alone.
5. Holdout: written by someone who has seen neither rules nor development sets; expectations and hash stored before the first run; one run.
   Existing sealed sets stay unopened (I did not open them) and are fractions-only as far as their runners show. Two authors per case where the answer
   can be argued: 22 of 48 and 15 of 40 present histories are marked "arguable".
6. Development seeds and holdout seeds never mix; every later reader change needs a fresh holdout.

### 5C. Metrics

| Can be computed now                                                            | Needs the new child or truth                      | Cannot be computed now                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------- | ------------------------------------------------- |
| first-help, detection and likely-mix-up delay in answers, rounds, days         | precision, recall and confusion outside fractions | learning gain of real children                    |
| abstention ("not enough yet")                                                  | wrong lesson chosen: needs a lesson-to-cause map  | transfer (hardly any question kept for it: OQ357) |
| false positives and misses for difficulty (88 histories) and fractions mix-ups | false mastery outside fractions                   | agreement with school results (none stored)       |
| false mastery in fractions                                                     | overlap of two reasons                            | teacher agreement (no teacher verdicts stored)    |
| repetition of an explanation (`plan.ways`, `plan.explanation`)                 | subject balance in a whole week                   | whether a parent acted on a request               |
| questions and minutes per day                                                  |                                                   | real workload and drop-out                        |
| parent page against planner against Brain for one child (#167 tests)           |                                                   |                                                   |

Report each by subject x grade band x language with its count. Never one average.

## 6. Policy conflicts for the founder or a teacher

**Already recorded: point to them, do not ask again**

| Matter                                                                           | Where                                               |
| -------------------------------------------------------------------------------- | --------------------------------------------------- |
| All check-up numbers are first guesses                                           | OQ36 (teacher)                                      |
| Skill-gap journeys off for 14 topics: accepted for now, required for #51         | OQ297, FD-0069, FD-0112                             |
| "Ready": one test, 3 marks, against days elsewhere; order of test and difficulty | OQ361(a), OQ530, OQ440                              |
| Ordinary practice and the Brain in one skill                                     | OQ609, OQ580 (#167), OQ447                          |
| Same kind always wrong, still "able"                                             | OQ452 (built, off)                                  |
| Mix-up shown in practice on the day of "alone"                                   | OQ575                                               |
| Stored mark and help rounds                                                      | OQ549                                               |
| How long and how often to help before a grown-up                                 | OQ533, OQ568, OQ446/FD-0099                         |
| Topics with no lesson                                                            | OQ537                                               |
| Transfer questions and 2 of 3                                                    | OQ357, OQ274                                        |
| Another explanation for forgetting                                               | OQ348 (sent to a teacher)                           |
| Passed round with a faulty question                                              | OQ574                                               |
| Sooner re-teaching                                                               | FD-0113 (#168): separate, needs testing and teacher |
| One written lock on marking; interim rule for written answers                    | FD-0114 item 3 (#144), #142                         |
| A test mark never makes a lesson or a label                                      | FD-0117, OQ550                                      |

**Possibly new. I searched by keyword, not every line, so check before asking:**

- N1 (teacher, then founder). May a repeated mix-up in ordinary practice ever be called "likely", outside fractions, and on what? Until answered
  UEI can offer a different lesson but not a named reason (stays at C2). This is the gate for C3 in every subject but fractions.
- N2 (engineering, no policy). One rule for "the same mix-up came back" in all three readers (G3). The stricter existing rule is already the
  planner's; Help tonight is the odd one out.
- N3 (teacher). After explanation 2 failed, should a loop round give explanation 2 again, or practice and the earlier skill without a third telling?
  v4.4's approved policy is "never a third time"; the loop is older.
- N4 (founder). Should a mark given by a parent count as the child's own proof for "Ready"? Today it does, unmarked as such.
- N5 (teacher). Two bad rounds on one day: enough to tell a parent "needs more teaching"?
- N6 (engineering). G2 and G5: reproduce each with a failing test before anything is changed.

## 7. Pilot candidates

|                                                                                                        | For                                                                                                                                                                                                    | Against                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A. Grade 4 division, 2 by 1 digit** (`G4-T2-02-01`, `-03`, `-04`; earlier `G4-T1-05-01/-04/-05/-08`) | check-up loop works today; two different methods for the skill AND its earlier skill (`DIV4-FACTS`); 7 re-check forms; ordinary `divide` lessons match; the planner's history with it is known (OQ568) | no mix-ups authored in the pack; journey refused; the Brain cannot be widened safely by lifting the guard (see `architecture.md`); draft                           |
| **B. Grade 6 fractions, adding and subtracting** (`G6-T2-05-02`, `FR6-ADDSUB`) as the control          | the only complete chain; frozen simulations; any contract that changes its results is wrong                                                                                                            | teaches nothing about widening; eight mix-ups blocked for too few questions; not a new benefit to a child                                                          |
| **C. One English FAL Grade 4 objective, `ENGFAL-G4-T2-02-04`**                                         | 8 of 8 questions have a second way, 5 of 8 name a mix-up, several kinds [C]; tests whether the evidence contract really is subject-neutral; no schema change                                           | only 8 questions, so a child runs out of NEW ones and a later check is not possible; no skill, check-up or category; codes not validated; needs a language teacher |

Recommended order: B as frozen control, A as first widening, C as the proof that the contract is not a maths contract. C stops at C2 until N1 is
answered and more questions exist.

## 8. Conflicts, duplicates, and what I could not establish

- **Conflicts with other records:** G10 (three stale claims). `help-round.ts:51` against `read-clock`. OQ549 says the planner and "needs more teaching"
  use one reader, and that other readers do not "yet": with P, missions, study plan and readiness now do; `lesson-first.ts` still does not.
- **Duplicates:** three mix-up readers (G3); three "earlier gap" verdicts (report, journey check, v4.4 step back); two re-teaching policies (loop,
  journey); `whyHard` unused beside the Brain's own findings. `architecture.md` lists the code side.
- **Not established:** the live preview's switches and hosted data; whether G2 and G5 really happen to a child (read, not run); whether any test passes on
  this commit today; the quality of Afrikaans second ways; coverage on the phone screen; how often children meet each question; XP of extra
  practice; all lesson screens after the first in fractions; whether read-aloud is recorded anywhere; whether `questionsNamingAMixUp` codes are right.
- No file in the worktree was changed. Hidden simulation sets, the canary key, `.env` files and learner exports were not opened.
