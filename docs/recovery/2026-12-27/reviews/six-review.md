Agent: Product Experience and UX Reviewer
Task: six child destinations, home and profile/PIN, as Grade 2 (Afrikaans), Grade 5 and Grade 7 (English).
Inputs read: educational-standards, learners-philosophy, child-centred-teaching, visual-direction, and the screen code at commit c440083 (/home/user/learners-cand).
Status: my server is stopped, my database `learners_ux3` is dropped, no repository files changed (`git status` is clean in both folders).

All pictures are in `/tmp/claude-0/-home-user-Learners/4ceb8e36-1c19-5c54-878d-a2a88984774a/scratchpad/night3/six/` (names below are files in there). `-full` means the whole page.

## Verdict
**FAIL for "calm, little text", but fixable without a redesign.** Home, PIN and My Progress are close to right. The overload comes from four pages: the subject topic list, the exam topic picker, the practice exam page and the calendar. Two functional faults matter more than the wording:
- **27% of topic tiles (99 of 367) open a page that says there are no questions.**
- **Pizza Shop answer buttons are cut off at the card edge.**

## 1. Every screen, phone 390x664
Words = visible on the first screen / on the whole page, counted by script (banner included, numbers count as words). "Main action" = fully visible without scrolling.

| Screen | Grade | Words | Main action visible | Page height | Biggest problem |
|---|---|---|---|---|---|
| Who is learning | all | 19 / 29 | Yes, first 4 children | 953 | Logo, lion and English slogan fill the top 40%; the slogan has no Afrikaans |
| PIN | 2 / 5, 7 | 20 / 19 | **No** | 714 | Bottom row (0 and delete) is cut off |
| Home | 2 | 28 / 50 | Yes | 1226 | "Vrae oor Calculations (context-free)" |
| Home | 5 | 47 / 82 | Yes | 1191 | Four lines of text before Start; no destination visible |
| Home | 7 | 53 / 78 | Yes | 1038 | Same card, only smaller |
| Learn: choose subject | 2 | 14 / 14 | Yes | fits | Good |
| Learn: choose subject | 5 / 7 | 24 of 27 / 31 of 38 | Partly | list scrolls inside | Seventh subject cut (G5); last five hidden (G7) |
| Subject: maths | 2 | 29 / **116** | Yes | **2411** | 14 tiles in the open term, 10 titles in English |
| Subject: maths | 5 | 42 / **120** | Yes | **2137** | All four terms open |
| Subject: maths | 7 | 39 / 106 | Yes | 1955 | Same |
| Subject: Life Skills | 5 | 66 / **272** | **No main action** | **2782** | Worst page in the app; 19 of 30 tiles lead nowhere |
| Topic | 2 / 5 | 35 / 24 | Yes | 664 | Curriculum title (G2); a line for grown-ups |
| Topic | 7 | 43 / 49 | Yes, two compete | 761 | "Start practice" against "Start the check-up" |
| Exam Centre | 2 | 35 / 37 | Yes | 882 | Tiles lead to the same page as Learn |
| Exam Centre | 5 / 7 | 34 / 47, 35 / 58 | Yes, if a test is recorded | 1062 / 1235 | Fine |
| Exam: maths topics | 5 / 7 | 62 / **149**, 56 / **122** | **No** (button ends at 2162 / 1712) | **2194** / 1744 | 38 / 29 things to tap |
| Practice exam page | 5 / 7 | 60 / **123**, 61 / **124** | **No** (1124 / 1085) | 1228 / 1189 | A page of small print |
| Homework Helper | 2 / 5 | 29 / 29, 32 / 42 | Yes | 690 / 842 | Good length; no Grades 1-3 version |
| Homework Helper | 7 | 21 / 66 | Just (650 of 664) | 1255 | 16 sign keys, then 12 form buttons |
| My Calendar | 2 / 5 / 7 | 39 / 100, 35 / 95, 37 / 95 | Yes | **1792** / 1660 / 1655 | Starts with "No study session"; six "Nothing on" lines; homework shown twice |
| Wraggies World | all | about 25 to 30 in the card (by eye) | **Faulty** in 5 and 7 | 744 / 724 | First and last answers cut off |
| My Progress | 2 / 5 / 7 | 61 / 47 / 42 | Tiles tappable, no single "next" | 713 / 664 / 664 | Same sentence on every tile; explanation line repeats it |

**Empty state (Grades 2 and 7):**
- My Progress is good: 17 / 14 words and one button (`g2empty-phone-13-progress.png`).
- The calendar has no way forward: two "nothing" lines and week buttons (`g7empty-phone-11-calendar.png`).

**Tablet and computer:**
- Everything reflows and nothing overlaps on the website pages.
- The exam picker stays long: its button is at 1849 (G5) and 1503 (G7) on an 1180-high tablet.
- On a computer the topic tick-box and its "Practise" link are about a full page-width apart (`g7-computer-08-exams-maths.png`).

**Touch targets:** no website control measured under 48px.

## 2. Top 12 changes, biggest effect for a child first
All paths are under `/home/user/learners-cand/`. Line numbers are commit c440083.

**1. Stop offering topics that have no questions. (P1, fix + test)**
- Evidence: I opened every visible topic tile for the three children.

  | Child | Tiles with "No practice questions" | Worst subjects |
  |---|---|---|
  | Grade 2 | 36 of 123 | Afrikaans FAL 13 of 23, Life Skills 12 of 27 |
  | Grade 5 | 35 of 103 | Life Skills 19 of 30, each language 8 of 16 |
  | Grade 7 | 28 of 141 | each language 8 of 16, Visual Arts 7 of 18 |

- Pictures: `g2-phone-06b-topic-no-questions.png`, `g5-phone-06b-topic-no-questions.png`, `g7-phone-06b-topic-no-questions.png`.
- Change: `src/app/kids/subjects/[code]/page.tsx:192`. Filter `term.topics` with the existing `topicsWithPracticeQuestions` (`src/practice/session.ts:273`). Also keep topics that have a check-up, and the class topic.
- Put the rest behind one closed line at the bottom, for example "More topics you do in class", so nothing is hidden from families.
- Leave out a term with nothing left in it.
- On the no-questions topic page (`src/app/kids/topics/[topicId]/page.tsx:113-117`), add one main button back to the subject.
- Test: no open tile on a subject page leads to the `noQuestions` page.
- Benefit: Grade 5 Life Skills drops from 30 tiles to 11.

**2. Open one term at a time for Grades 4-7 too. (P1, fix)**
- Pictures: `g5-phone-05-subject-LS-full.png`, `g5-phone-05-subject-MATH-full.png`, `g7-phone-05-subject-MATH-full.png`.
- Change: same file, line 220. Use the existing `<details>` for every grade, not only `grades === "young"`.
- Also move "More ways to practise" (lines 157-187) below the terms, or behind one tap.
- Benefit: Grade 5 maths falls from 17 topic tiles on show to about 4.

**3. Fix the cut-off Pizza Shop answers. (P1, fix + test)**
- Pictures: `g5-phone-12c-world-game.png`, `g7-phone-12c-world-game.png`, `g7-computer-12c-world-game.png` (cut there too).
- Measured: four 77px buttons plus gaps need 332px; the row is 274px wide.
- Change: `scripts/pizza-preview/math-first.css:12-13`. When there are four choices, use a 2 by 2 grid (`display:grid; grid-template-columns:1fr 1fr`) and give `.mf-choice` `min-width:0`. Do the same in the landscape rules at lines 57-58.
- Test: every answer button lies inside the card at 390px and 1366px wide.

**4. Give the child short topic names in their own language. (P1 for Grades 1-3)**
- Pictures: `g2-phone-05-subject-MATH-full.png`, `g2-phone-06-topic.png`, `g2-phone-03-home.png`, `g2-phone-13-progress.png`.
- What an Afrikaans seven-year-old reads now:
  - "Counting - integrated with number patterns and mental maths"
  - "Data handling can integrate with (S&S)"
  - "Vrae oor Calculations (context-free)."
  - two separate tiles that both say "Tyd"
- Cause: 9 of the 14 Term 1 titles she sees that come from the 2026 ATP have no Afrikaans row in the database. "Counting..." and "Number range 25" are among them. I found no short-name field anywhere.
- Change that needs no new wording, available now: in `src/app/kids/home/Sketchbook.tsx:170` and `src/app/kids/subjects/[code]/page.tsx:117`, do not show the topic line for `grades === "young"`. Show the subject picture and name instead.
- Also merge same-named tiles within a term, or number them.
- Full change: a reviewed child-facing display name per topic, used through `displayTitle` (`src/components/kids/title.ts`), with the stored wording untouched. The words must come from CAPS/KABV headings and be checked by a teacher: **teacher-review**, plus an **open question** on where to store them. I propose no wording.

**5. Turn the exam topic picker into two short steps. (P1, fix)**
- Pictures: `g5-phone-08-exams-maths-full.png`, `g7-phone-08-exams-maths-full.png`.
- Change in `src/app/kids/exams/[code]/page.tsx`:
  - Lines 90-119: put each term in a closed `<details>`, with only the current or class term open.
  - Lines 107-112: remove the "Practise" link from every row. That is 17 of the 38 tap targets in Grade 5, and Learn & Practise already does it.
  - Line 122: keep "Start a practice test" stuck to the bottom of the screen.
  - Lines 93-97: say "Tick your topics" once, not four times.
  - Lines 61-79: move "Practice exam" below the form, and show only its name on the button. What it covers is on the next page.
- Benefit: about 149 words becomes roughly 40, with the button always in view.

**6. Put "Open the practice exam" on the first screen. (P1, fix)**
- Pictures: `g5-phone-09-exam-term-full.png`, `g7-phone-09-exam-term-full.png`.
- Change in `src/app/kids/exams/[code]/[term]/page.tsx`:
  - Show only: title; "20 questions, about 30 minutes"; "You can stop and come back"; the Open button; "Not now".
  - Move the rest of the `exam-facts` card (from line 77), the breakdown and the honesty notes into one closed "What is in this paper?".
  - Keep all the honest wording; only its place changes.
- Benefit: 123 words becomes about 25.

**7. Make the calendar a list of what is on. (P2, fix)**
- Pictures: `g2-phone-11-calendar-full.png`, `g5-phone-11-calendar-full.png`.
- Change in `src/app/kids/calendar/page.tsx`:
  - Line 138: do not show the study section when `session` is null. It now leads the page with "No study session today" and the missed-day note at line 149. Later suggested days already appear in the week list.
  - Line 199: list only days that have something on, plus today. Leave out past empty days.
  - In the current week, skip events already shown under "Coming up". "Read chapter 2" and its "I'm done" button appear twice.
- For Grades 1-3, show only "Coming up", and put the week list behind one tap.
- In `EventCard.tsx`, a test card shows one button (the quick check); "Try a practice test" comes after it. The Exam Centre already offers it.
- Empty calendar: add one line saying a grown-up adds dates, and a button to Learn & Practise.

**8. Halve the home invitation for Grades 4-7. (P2, fix)**
- Pictures: `g5-phone-03-home.png`, `g7-phone-03-home.png`.
- The card says the same thing three ways: "Thabo, have a look at this" / "What do you already know? Let's find out together." / "A few questions about Whole numbers: multiplication. Just show me what you think."
- Change in `src/app/kids/home/Sketchbook.tsx`:
  - Line 168: drop the greeting; "Hi Thabo!" is directly above it.
  - Line 160: drop "Today's page is ready."
  - Keep one hook and one line naming the topic.
- Shorten the `middle` and `senior` lines in `src/i18n/invitations/en.ts:70-95` and the matching ones in `af.ts`. The Afrikaans goes to **teacher-review**.
- Apply the same to the subject page card (`src/app/kids/subjects/[code]/page.tsx:112-117`).
- Benefit: roughly 20 fewer words, and the first destinations rise into view.

**9. Show the whole PIN pad. (P2, fix)**
- Pictures: `g2-phone-02-pin.png`, `g5-phone-02-pin.png`. A PIN containing 0 needs a scroll first.
- Change: `.pinAvatar` in `src/components/sketch/sketch.module.css:943` from 120px to about 72px; and reduce the empty space reserved for errors in `src/app/kids/[childId]/PinPad.tsx` (`min-h-8` plus gaps). The page is only 50px too tall.
- Test: the "0" key is inside a 390x664 screen.
- **Open question:** 20 PIN entries per device in 15 minutes (`src/lib/rate-limit.ts:13`) appears to count correct PINs too. My repeated correct log-ins locked the phone for everyone (`g2-phone-02b-pin-blocked.png`). It took heavy automated use, but several siblings swapping often could reach it. It is a safety rule, so the founder decides.

**10. Make the Exam Centre really different for Grades 1-3. (P2, open question, then fix)**
- Pictures: `g2-phone-07-exams.png`, then `g2-phone-08-exams-maths.png`, which is the same page as Learn & Practise.
- "Eksamensentrum" is a hard word for this age, and its subject tiles do nothing new.
- Change: `src/app/kids/exams/page.tsx:95-119`. For children who cannot choose a test (Grades 1-3), show only recorded tests. With none, show one sentence and a button to Learn. Do not repeat the subject grid.
- The six destinations are founder-approved, so a simpler name for this tile is the founder's choice.

**11. Move the prototype notice to the foot of every page. (P2, open question)**
- It is the first thing read on every inner page: 10 words over two lines in Afrikaans, about 55px. On the calendar it sits in the middle.
- Home already does it well: a short "Prototype" pill at the top and the full notice at the foot (`g2-phone-03-home-full.png`).
- Change: use the same pattern through `src/components/sketch/SketchPage.tsx`, and remove the top banner on the subject (line 90), exam (44 and 45), homework (27), topic (87), progress (35) and calendar (137) pages.
- The notice stays on every screen, as CLAUDE.md requires. Because it is a trust rule, get the founder's yes first.

**12. Say the state once in My Progress, and tidy Homework Helper for the ends of the range. (P3, fix)**
- My Progress (`g2-phone-13-progress.png`), `src/app/kids/progress/page.tsx:55-76`:
  - Group tiles under the words that exist: "I can do this on my own", "I'm still learning this", "We don't know yet".
  - Remove the sentence from each tile and the closing explanation (lines 72-76).
  - Grade 2 goes from 61 words to about 35 before item 4.
- Homework Helper:
  - `src/app/kids/homework/page.tsx:24`: `SketchPage` is not given `grades`, so Grade 2 gets the Grade 5 look. Pass it.
  - Grade 7 (`g7-phone-10-homework-full.png`): show the common signs first, the other keys behind "More signs" (`HomeworkDesk.tsx:300`), and the 12 forms behind one button (`HomeworkDesk.tsx:320`).
  - Grade 2 word sum (`g2-phone-10b-homework-form.png`): four text-only choices. Add a small picture to each.

**Smaller fixes, do with the above:**
- Who is learning (`src/app/kids/page.tsx:22-34, 83`): drop the slogan and second lion once children are listed. The heading is left-aligned while the logo is centred, which looks broken on tablet and computer (`g2-tablet-01-who.png`, `g2-computer-01-who.png`).
- Pizza Shop still has the old look and a different back button (`src/app/kids/world/pizza/page.tsx`, uses `KidsPage`).
- Topic page: move "For grown-ups" out of the child's view.
- "Loading..." is English for an Afrikaans child on home, subject and Pizza pages.

## 3. Differences in function between grades
- **Working now:**
  - Grades 1-3 get fewer words on home and one open term.
  - Grades 4-7 can build a practice test.
  - Homework signs and forms grow with the grade.
- **Only cosmetic now:**
  - Grade 7 against Grade 5 on home, subject, exam, calendar and progress is the same page, with smaller type and no pins.
  - My Calendar and My Progress are the same page for all three grades.
- Items 2, 5, 7 and 12 create the first real differences. A Grade 7 planning view would be a new feature, so it is a founder decision and not proposed here.

## 4. Already good, keep
- Home for Grade 2: one invitation, two clear buttons, picture tiles. "Ek kies self" lands exactly on six tiles that fit one screen (`g2-phone-03b-home-after-ek-kies-self.png`).
- The subject chooser for Grade 2: 14 words, four big pictures.
- Choosing a child by buddy picture; the PIN screen's single task.
- Topic page for Grade 5: one obvious button.
- Exam Centre top card: "Maths test, in 5 days, Try a practice test".
- Homework Helper's check step "Is this your sum?" (`g5-phone-10c-homework-read.png`).
- My Progress: no scores, an honest "We don't know yet", and a good empty state.
- No pressure: "Not now", "Only if you want to", no streaks. The buddy, sticky-note look and large targets.

## 5. Not checked / limits
- Made-up children and automated walking only. This says nothing about how real children cope.
- Mia was created with the form's default languages, so she has English Home Language with Afrikaans on screen. An Afrikaans Home Language child sees other language topics; the maths titles are the same.
- Run on 26 December, so term-time calendar and class-topic states were not seen. No class topic was set, and I did not see a day with an active study session.
- **Pizza Shop:** this build folder holds an empty game file, so the page first said "The game is not ready here yet" (`g5-phone-12-world.png`). I prepared the game in the scratchpad with the project's own script to review it. If a build skips that step, home still says "Play and learn" while the game is missing. Worth a test: the World link shows only when the game file has content. I saw the first question card only, not the whole game.
- Pages were captured with reduced motion on. Afrikaans wording was not judged by a first-language speaker.