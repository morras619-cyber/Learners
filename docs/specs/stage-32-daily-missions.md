# Stage 32: Daily missions ("Today's adventure")

**Status: revised plan (second version) for the founder's final approval. The concept,
direction and build steps 32a-32d were approved on 6 December 2026, subject to the refinements
below. Nothing is built until this version is approved.** Part of the learning-experience plan
(`docs/specs/learning-experience-plan.md`).

## What changed in this revision (the founder's 8 refinements)

| #   | Refinement                   | Where    | In short                                                                                                            |
| --- | ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| 1   | Test preparation and balance | 2.3      | Tests get at most about two-thirds of a mission; other subjects always keep a place; several tests share fairly     |
| 2   | Remember vs Keep it strong   | 2.2, 2.4 | "Still learning" topics go to Remember, mastered topics to Keep it strong; a topic is never in both                 |
| 3   | Time management              | 2.5      | Each child's own pace sets the size; no clock, nothing rushes; pause and resume without losing anything             |
| 4   | Study plans without a test   | 2.6      | Study days and minutes still shape every mission; the study plan's work is never dropped                            |
| 5   | End-of-adventure screen      | 2.9, 3   | The animal celebrates; what was done and practised; XP; level-ups and the next unlock. No weaknesses                |
| 6   | XP and completion safeguards | 2.8, 5.4 | One activity counts once; the bonus is given once (database rule); daily cap always kept; a kind message at the cap |
| 7   | Parent switch                | 2.10     | Missions can be turned off per child; nothing else changes                                                          |
| 8   | Technical safeguards         | 5.4      | South African dates; activities started anywhere count; no double counting; family checks; progress kept            |

## 1. In one paragraph

When a child opens Learners, their animal shows **today's adventure**. It has 1 to 4 short
steps, chosen for this child today, that fit the time the parent set and the child's own pace.
The steps come from what the app already knows:

- tests coming up and the study plan;
- skills the check-ups found hard;
- topics still being learned that are due for revision;
- mastered topics that need a reminder;
- what the class is doing now;
- the next new topic.

Test preparation comes first but never takes over: other subjects keep their place. The child
can follow the mission, swap a step, pause and come back, or ignore it and practise anything
else. Missing a day loses nothing. At the end the animal celebrates what the child did.

## 2. Exact functionality

### 2.1 The steps a mission can have

| Step               | What the child does                                                                        | Comes from                                                 | Size                 |
| ------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | -------------------- |
| **Get ready**      | A practice round on a topic of a test or exam coming up                                    | The study plan (Stage 31c): today's session for that test  | 10 questions         |
| **Book revision**  | "Revise this from your school book", then tap "I did it"                                   | Study-plan topics with no questions in the app (Stage 31c) | as in the study plan |
| **Fix a mix-up**   | The next check-up step for a skill that needs help (learn it, with hints, on my own, show) | The check-up next steps (Stages 22 and 24)                 | one step             |
| **Remember**       | A short round on a topic the child is **still learning** and that is due for revision      | `mastery` (see 2.2)                                        | 5 questions (new)    |
| **Keep it strong** | A short round on a topic the child has **mastered** and not seen for a while               | `mastery` (see 2.2)                                        | 5 questions (new)    |
| **In class now**   | A practice round on the topic the class is busy with                                       | "In class now" (Stage 21b)                                 | 10 questions         |
| **Something new**  | The next topic of this term not started yet, in the ATP's order                            | The curriculum order and `mastery`                         | 10 questions         |

The 5-question **short round** is the only new kind of activity in this stage. It is an
ordinary practice round with 5 questions instead of 10. The other activity types come in Stage 33.

### 2.2 Remember and Keep it strong (refinement 2)

A topic's state comes from the existing `mastery` records of its objectives (the ones the child
has practised):

- **Still learning:** any practised objective is "getting started" or "building confidence",
  or flagged for more practice (the existing cautious rule: several answers over at least two
  sessions). Such topics can only be a **Remember** step.
- **Mastered:** every practised objective is "strong" and none is flagged. Such topics can only
  be a **Keep it strong** step.

A topic is in exactly one of the two at any time, so it can never be in both. When it is due
(2.4), it moves into one list or the other, never both. A topic already chosen for **Get ready**
or **Fix a mix-up** today is left out of both lists for that day.

### 2.3 How the steps are chosen

All numbers are in one place (`RULES`), so they can be changed after a teacher's review, like
the check-up rules.

1. **Order of importance** when filling the time:
   1. Get ready and Book revision (the study plan's work for today).
   2. Fix a mix-up (at most one a day).
   3. Remember.
   4. Keep it strong.
   5. In class now.
   6. Something new.
2. **Subject balance (refinement 1):**
   - **A cap on test work.** Get ready and Book revision together take **at most about
     two-thirds** of the mission's time. The rest goes to the other kinds of steps. Exception:
     a mission of only one step, as on a light day.
   - **Other subjects keep a place.** When the mission has room for 2 or more steps and any
     subject **without a test in the next 7 days** has something due, at least one step is from
     such a subject. If there is room for only one non-test step, it alternates between days,
     so no subject is forgotten for long.
   - **Several tests coming up.** Their Get ready steps are shared out, nearest test first, the
     same way the study plan already shares days between close tests. At most 2 Get ready steps
     are for the same test on one day. A test whose study plan gives it no session today gets
     none.
   - **Variety.** Where there is a choice, two steps in a row are not from the same subject.
     Among subjects with revision due, the one practised least recently comes first.
3. **Not twice:** a topic appears at most once in a mission.
4. **Only what the child may see:** topics and questions visible for the child's grade,
   language, art forms and settings (draft content only where allowed).

### 2.4 When revision is due (spaced practice)

Counted from the last time the topic was practised:

| Topic state                   | Due after |
| ----------------------------- | --------- |
| Still learning, flagged       | 2 days    |
| Still learning, not flagged   | 4 days    |
| Mastered                      | 14 days   |
| Mastered, already kept strong | 30 days   |

The most overdue topic comes first. These intervals are a starting proposal for a teacher to
review.

### 2.5 Time and the child's own pace (refinement 3)

- **The time:**
  - On a study day the mission is planned to fit the study minutes the parent set (default
    20).
  - On other days there is a **light mission** of about 5 minutes: one Remember or Keep it
    strong step, if one is due.
  - On a **test day** there is only the study plan's warm-up.
- **The child's own pace:** the size of each step is estimated from the child's own answering
  time. This is the median time per answer over their last 50 answers. It is already recorded
  as `timeTakenMs`; long breaks (over 3 minutes) are left out. It is kept between 30 seconds and
  2 minutes per question. A new child is counted at 1 minute per question. A lesson or check-up
  "learn it" step counts as 6 minutes.
- **Fitting the time:** steps are added in order of importance while the estimate stays within
  the minutes. The last step may go over by at most 3 minutes, because a short round cannot be
  split. There is always at least one step.
- **Never rushed:**
  - There is no clock and no countdown on mission steps. The mission says only "about 20
    minutes".
  - Taking longer changes nothing: no message, no lost XP.
  - The estimate adapts the next day.
- **Pause and resume:**
  - Every answer is already saved as it is given.
  - A child can leave in the middle of a step and come back later. The step shows "Carry on (3
    of 5 done)" and opens the same round where they stopped.
  - Finished steps stay finished.
  - If the child does not come back that day, the half-done round stays open in the app as it
    does today, and still counts if they finish it (see 5.4).

### 2.6 Study plans with and without a test (refinement 4)

- **With a test coming up:** the study plan decides the day's test topics (Stage 31c). They
  become Get ready steps, or Book revision for topics with no questions. Skipped days and extra
  days the parent set still apply.
- **Without a test:** the study plan has no test sessions, but the parent's **study times still
  shape every mission**:
  - on study days the mission fills the study minutes;
  - on other days it is light;
  - a day the parent **skipped** gets no mission;
  - an **extra** day the parent added gets a full one.

  The time is filled with Fix a mix-up, Remember, Keep it strong, In class now and Something
  new. Nothing the study plan does today disappears: the mission is the study plan's daily
  session, plus the other kinds of steps.

- **The "Today's session" page** (`/kids/study`) stays and opens from the Get ready step, so
  the study plan's view (the test, its topics and the rounds done) is still there.

### 2.7 Keeping the mission steady through the day

- The mission is worked out the first time it is shown each South African day, and then kept
  for that day. It does not change while the child works through it.
- The next day brings a new one. An unfinished mission just goes away: there is no "missed"
  message, no streak and no carry-over.
- **Swaps:** any step except Get ready has a "Something else" button. It swaps in the next
  choice of the same kind, or else another due topic, at most twice per step.
- **Order:** the child can do the steps in any order.
- **Ignoring it:** every subject and topic stays open. The mission is a suggestion, never a
  gate.

### 2.8 XP (refinement 6)

- Each step earns the XP its activity already earns (a practice round: 10 XP). Nothing extra is
  given per step.
- Finishing the whole mission adds a **bonus of 10 XP**, the same whatever the marks.
- **The daily cap (50 XP) is always kept.** If the child has already reached it, the steps and
  the bonus earn 0 XP. The end screen then says, kindly: _"You've earned all your XP for today.
  Your animal is still proud of you!"_ The mission is still marked finished.
- **One activity counts once:**
  - a finished round ticks at most one step, in one mission, and earns its XP once (as today);
  - the bonus can be given at most once per mission, which the database enforces (5.4).
- No random rewards, nothing to buy, no streak.

### 2.9 The companion and the end of the adventure (refinement 5)

- **During the mission** the child's animal speaks: a short line after each step, chosen by
  what happened:
  - finished;
  - did better than last time on this topic;
  - moved up a level;
  - found it hard ("That was a tricky one. You kept going!").

  It uses the moods the animal already has, until Stage 34 brings the new artwork. Lines come
  from a fixed list in English and Afrikaans and never judge.

- **The end-of-adventure screen:**
  - the animal celebrating, with confetti;
  - **"Adventure done!"**;
  - **what you did:** each finished step with a tick and its name ("Remember: Division");
  - **what you practised:** the topics, as a short list;
  - **XP earned today in the mission**, with the bonus shown separately, or the kind cap
    message;
  - **progress:**
    - any topic that moved up a level today ("Multiplication: now ★★");
    - how far the next dress-up item is (as on the practice end card).

    Achievements appear here from Stage 36.
- **Only positive things** are shown to the child. No marks per topic, no mix-ups, no
  weaknesses. Those stay in the parent's view.

### 2.10 For the parent (refinement 7)

- **"Daily missions"** on the child's progress page:
  - the last 14 days: whether a mission was offered, how many steps were done, and whether it
    was finished;
  - today's mission, with the reason for each step in plain words ("Revision: Division, last
    practised 8 days ago"; "Get ready for: Maths test on 12 March"; "Other subjects: no test
    soon").
- **The switch:** a "Daily missions on / off" setting per child, on the child's progress page
  and next to the study times. Turning missions off:
  - hides "Today's adventure" for that child, and the home screen goes back to the "Today's
    session" card;
  - changes nothing else: the study plan, calendar, practice tests, check-ups and every topic
    work as before.

  Turning them back on starts with a new mission the next time the child opens the app.

- Parents still steer missions through what they already control: study times, skipped and
  extra days, tests and their topics, and "in class now".

## 3. Proposed UI and user experience

**Home screen (child):**

- At the top, under the greeting, a large **"Today's adventure"** card. It shows the animal,
  "3 steps · about 20 minutes", the steps done so far, and a big "Let's go" button ("Carry on"
  once started).
- When everything is done, the card turns green: "Adventure done!".
- It takes the place of the "Today's session" card, which comes back only if missions are
  turned off.
- Below it, as today: "Continue learning", "In class now", subjects and the calendar.

**Mission screen (`/kids/mission`):**

- The animal in a speech bubble: "Here's your adventure for today!"
- One big card per step:
  - an icon for the kind of step;
  - a short name ("Remember: Division");
  - the size ("5 questions");
  - "Carry on (3 of 5)" if started;
  - a tick when done.
- The next step has a big "Start" button. Each card has a quiet "Something else" button.
- After a step, the child comes back here and sees the animal's short reaction.
- After the last step: the end-of-adventure screen (2.9).

**Younger children (Grades 1-3):** fewer words, a picture and a step number on each card. All
touch targets at least 48 px. The full age-adapted look comes in Stage 37.

**Parent screens:**

- the "Daily missions" section and switch on the progress page;
- the switch also next to the study times on the study plan page.

## 4. Educational purpose

- **Spaced and retrieval practice:** Remember and Keep it strong bring topics back at growing
  intervals, so learning lasts beyond the next test.
- **Mixing subjects and topics** (interleaving), and keeping every subject alive during exam
  time.
- **Test preparation** from the study plan, with a cap so it does not crowd out everything
  else.
- **Targeted help:** Fix a mix-up follows the check-up's evidence rules. Nothing is labelled
  from one session.
- **Keeping pace with school:** In class now and Something new follow the ATP's order.
- **Competence, autonomy and relatedness:**
  - a short plan the child can finish, sized to their own pace (competence);
  - swaps, free order and pausing (autonomy);
  - the companion going along (relatedness).

## 5. Technical implementation

### 5.1 Code

- **`src/missions/plan.ts`:** a pure function, with `RULES`. It takes the child's facts and
  returns the steps; no database, so it is fully unit-tested. The facts are:
  - the day, whether it is a study day, skipped or extra, and the minutes;
  - the study plan's sessions for today;
  - check-up next steps;
  - topic states and last-practised dates;
  - subjects with tests in the next 7 days;
  - in-class topics and next new topics;
  - the child's pace;
  - yesterday's balance choice;
  - topics already practised today.
- **`src/missions/pace.ts`:** the child's median seconds per answer (2.5).
- **`src/missions/mission.ts`:** the database side:
  - gather the facts with the existing functions (`planFor`/`todaysSession`, the check-up next
    steps, `mastery`, `classTopicIds`, the curriculum helpers);
  - keep the day's mission and work out which steps are done;
  - swaps, resuming a started round, and the bonus;
  - what the end screen shows;
  - the parent's history and the switch.

  Every child function checks the child's own mission. Every parent function goes through
  `getChild`.

- **Short rounds:** `startPractice` gets an optional size, 5 or 10. The default stays 10, so
  existing rounds do not change. The size is stored in the round's plan.

### 5.2 Database changes

- **New table `daily_missions`:**
  - child (deleted with the child), day (a date), steps (JSON), finished time, created time;
  - each step holds: kind, topic, size, reason, swaps used, and the id of the round or
    check-up step that ticked it;
  - **one row per child per day** (primary key child + day).
- **`xp_ledger`:** a new optional `dailyMissionId`. It is **unique**, so a mission can only
  ever have one bonus row. The "one source per row" check is extended.
- **The switch, `missionsOn`** (true or false, default true). _Built (32b) on the child's
  profile (`learner_profiles`) rather than on `study_availability` as first planned: a family
  that never set study times has no `study_availability` row, and making one just for the switch
  would have quietly marked their study times as "set". It is a parent's setting, like the
  child's language, and holds nothing about the child._
- **Clean-up:** missions are deleted 3 months after their day, by the existing clean-up that
  removes old calendar events and study days.

### 5.3 Screens and words

- **Child:** `/kids/mission`, the home card, the end-of-adventure screen.
- **Parent:** the progress-page section and switch, and the switch on the study plan page.
- **Words:** a `mission` section in `en.ts` and `af.ts` (step names, the animal's lines, the
  parent's reasons).

### 5.4 Safeguards (refinement 8)

- **Dates and time zone:**
  - "Today" is always the South African day (`todayInSA`, Africa/Johannesburg), never the
    server's or phone's time zone.
  - The day is stored as a date.
  - Tests cover 23:59 and 00:01, and a server running on UTC.
- **Activities started outside the mission:**
  - A step is ticked by **any** matching activity the child finishes on the mission's day: a
    round of that size (or bigger) on that topic, the check-up step, or "I did it".
  - A round counts for the day it was **started**, even if finished after midnight. A round
    started before the mission was made still counts, unless it was finished before the
    mission was made.
  - The check runs when the mission or home screen is opened, and after each finished activity.
- **No double counting:**
  - Each step stores the id of the activity that ticked it, and an activity can tick only one
    step.
  - The mission's finished time is set with a "only if not yet finished" update. The bonus is
    added in the same transaction.
  - The unique `dailyMissionId` stops a second bonus even if two taps arrive at the same
    moment. A duplicate is caught and ignored safely.
  - Round XP stays as today: once per finished round, within the cap.
- **Access:**
  - Child functions take the signed-in child's id and only ever read that child's mission.
  - Parent functions go through the guardian link (`getChild`).
  - Swaps and the switch are server actions with Zod checks.
  - Security tests try another family and another child.
- **Leaving midway:**
  - Answers are saved one by one, as now.
  - "Carry on" reopens the unfinished round of that step, or the newest unfinished round on that
    topic today.
  - Nothing is lost if the phone locks, the app closes or the child logs out.

## 6. Privacy implications

- **One new table, `daily_missions`, and one new setting, `missionsOn`.**
  - The table holds only which steps were suggested, why, and what ticked them. It is worked out
    from data we already keep, so it is no new kind of information about the child.
  - The child's pace is calculated when needed and **not stored**.
- No free text, no tracking, no outside services, no notifications.
- Added to:
  - the data inventory, with purposes and the 3-month deletion;
  - the parent's data download;
  - deleting the child, and the automatic clean-up;
  - the security test suite.
- The privacy notice should mention missions with the calendar and study plans (open question
  69). Whether 3 months is right goes to the lawyer with the calendar question.

## 7. Testing requirements

- **Unit tests for the rules** (`plan.ts`, `pace.ts`):
  - each kind of step, and the order of importance;
  - **the two-thirds cap for tests, other subjects keeping a place, two and three tests close
    together, alternating days**;
  - **Remember and Keep it strong never sharing a topic**, and topics on Get ready or Fix left
    out;
  - the revision intervals;
  - **fitting 5, 10, 15, 20 and 25 minutes for a fast, an average and a slow child**, plus the
    3-minute limit and at least one step;
  - test day, light days, skipped and extra days, and a study day without a test;
  - a brand-new child, a child with nothing to practise, Grade 1 and Grade 7, and an Afrikaans
    child.
- **Database tests:**
  - the mission is kept for the day, and a new one comes the next day (including around
    midnight and on a UTC server);
  - steps are ticked by activities from anywhere in the app, and by a round started before the
    mission;
  - **one round never ticks two steps**;
  - swaps and their limit;
  - "Carry on" resumes the same round;
  - **the bonus is given once, even with two finishing calls at the same time**;
  - the cap holds, and a child already at the cap finishes with 0 XP and the kind message;
  - **the switch** hides missions and leaves the study plan, calendar and topics unchanged;
  - export, delete and the 3-month clean-up;
  - **another family and another child cannot see, swap or finish a mission, or change the
    switch**.
- **Browser tests:**
  - A child sees Today's adventure and starts a Remember round. They leave after 2 answers,
    come back and carry on.
  - They swap a step, and finish a step from the topic page instead of the mission.
  - They finish the mission and see the end-of-adventure screen with the bonus.
  - The parent sees the Daily missions section and turns missions off. The child's home shows
    Today's session again, and topics still open.
- **Accessibility** checks and 48 px touch targets on the new screens.
- **Screenshots** for the founder.
- The full `npm run ci` must pass.

## 8. New content needed

- **No new questions.** Missions use the existing questions, lessons and check-ups.
- **New wording:** about 40 short lines in English and Afrikaans (step names, the animal's
  reactions, the end screen, the parent's reasons, the switch). They need an Afrikaans speaker's
  check.
- **Grades 1-3 have fewer questions** (open question 74), so their missions will often be In
  class now or Something new until more content exists.

## 9. Settings in this plan (the founder's recommended defaults, approved with the concept)

1. Mission length: the study minutes on study days, about 5 minutes on other days.
2. Revision intervals: 2 / 4 / 14 / 30 days (2.4). A teacher's review comes later.
3. Bonus: 10 XP, within the daily cap.
4. Swaps: up to 2 per step.
5. A parent switch per child (refinement 7).
6. "Today's session" becomes the Get ready step, and comes back on the home screen when
   missions are off.
7. Each day's mission is kept for 3 months, then deleted.
8. **New:** tests take at most about two-thirds of a mission, and a subject without a test
   keeps a place (2.3).

## 10. Acceptance criteria

**Choosing the steps**

- [ ] A child with a test coming up gets Get ready steps (and Book revision where the study plan
      has it) taking at most about two-thirds of the time. When there is room for 2 or more
      steps, at least one step is from a subject with no test in the next 7 days, if one has
      something due.
- [ ] With two or three tests close together, Get ready is shared nearest test first, at most 2
      steps per test per day, and no other subject is left out for more than 2 study days in a
      row when it has something due.
- [ ] Remember holds only topics still being learned and Keep it strong only mastered topics;
      no topic is in both or twice in a mission.
- [ ] On a study day without a test the mission fills the study minutes; skipped days get no
      mission, extra days a full one, other days at most a light one, test days only the warm-up.

**Time and pace**

- [ ] The planned time fits the parent's minutes, using the child's own pace, going over by at
      most 3 minutes, never under one step.
- [ ] No clock or countdown on missions; taking longer changes nothing.
- [ ] Leaving in the middle of a step and coming back carries on where the child stopped; done
      steps stay done.

**Completion and XP**

- [ ] A step is ticked by the matching activity started anywhere in the app; one activity ticks
      one step only.
- [ ] The bonus is given once per mission, even with two finishing calls at once; the daily cap
      is never passed; at the cap the mission still finishes, with 0 XP and the kind message.
- [ ] The end-of-adventure screen shows the celebrating animal, the steps done, the topics
      practised, the XP (and bonus) and any level-ups and the next unlock, and nothing negative.
- [ ] The animal's lines match what happened and never judge.

**Parents and access**

- [ ] The parent sees 14 days of missions and the reason for each step today.
- [ ] Turning missions off hides them for that child only, brings back Today's session, and
      changes nothing in the study plan, calendar, practice tests, check-ups or topics.
- [ ] Every topic and subject stays open whether or not the child follows the mission.
- [ ] Another family and another child can neither see nor change a mission or the switch
      (tests).

**Dates, privacy and everything else**

- [ ] Days are South African days, including around midnight and on a UTC server (tests).
- [ ] Missions are in the data download, deleted with the child and after 3 months; listed in
      the data inventory; the pace is not stored.
- [ ] English and Afrikaans; accessibility checks pass; touch targets at least 48 px.
- [ ] The parent dashboard, calendar, study plans, practice tests and check-ups work as before.
- [ ] `npm run ci` passes.

## 11. Build steps (each ends with checks; one report at the end of the stage)

- **32a:** the rules (`plan.ts`, `pace.ts`) with unit tests; short rounds.
- **32b:** the `daily_missions` table and `missionsOn`; keeping the day's mission, ticking
  steps, swaps, carry on, bonus XP and the cap; database and security tests; export, clean-up
  and data inventory.
- **32c:** the child's home card, mission screen and end-of-adventure screen; the animal's lines
  in English and Afrikaans; the parent's section and switch.
- **32d:** browser and accessibility tests, demo data (Lindi gets a mission), screenshots, docs,
  full CI, report.
