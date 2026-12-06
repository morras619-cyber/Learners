# Stage 32: Daily missions ("Today's adventure")

**Status: plan for the founder to review. Nothing is built until it is approved.** Part of the
learning-experience plan (`docs/specs/learning-experience-plan.md`).

## 1. In one paragraph

When a child opens Learners, their animal shows **today's adventure**: 1 to 4 short steps,
chosen for this child today, that fit the time the parent set. The app picks the steps from
what it already knows: tests coming up and the study plan, skills the check-ups found hard,
topics due for revision, strong topics that need a reminder, what the class is doing now, and
the next new topic. The child can follow it, swap a step, or ignore it and practise anything
else. Nothing is lost by missing a day.

## 2. Exact functionality

### 2.1 The steps a mission can have

| Step               | What the child does                                                                                 | Comes from                                                 | Size                            |
| ------------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------- |
| **Get ready**      | A practice round on a topic of a test coming up                                                     | Today's study-plan session (Stage 31c)                     | 10 questions (about 10 min)     |
| **Fix a mix-up**   | The next check-up step for a skill that needs help (learn it, practise with hints, on my own, show) | The check-up next steps (Stage 22/24)                      | One step (5-10 min)             |
| **Remember**       | A short round on a topic practised before and due for revision                                      | `mastery` (last practised, level)                          | 5 questions (about 5 min) - new |
| **Keep it strong** | A short round on a topic the child is strong in but has not seen for a while                        | `mastery` (level "strong", long ago)                       | 5 questions                     |
| **In class now**   | A practice round on the topic the class is busy with                                                | "In class now" (Stage 21b)                                 | 10 questions                    |
| **Something new**  | The next topic of this term that the child has not started, in the ATP's order                      | The curriculum order (`sortOrder`) and `mastery`           | 10 questions                    |
| **Book revision**  | "Revise this from your school book", tap "I did it"                                                 | Study-plan topics with no questions in the app (Stage 31c) | as in the study plan            |

The 5-question "short round" is the only new activity in this stage. It is an ordinary practice
round with 5 questions instead of 10. The other activity types (quick challenge, puzzles,
mastery challenge) come in Stage 33.

### 2.2 How the steps are chosen (the rules)

The rules are one pure function with all numbers in one place (`RULES`), so they can be changed
after a teacher's review, like the check-up rules.

1. **Time:**
   - On the child's **study days** the mission fits the study minutes the parent set (default
     20).
   - On **other days** there is a light mission of about 5 minutes: one "Remember" step, if one
     is due. If none is due, there is no mission that day.
   - On a **test day** the mission is only the study plan's warm-up.
2. **Order of importance:**
   1. Get ready. When a test is close, this takes up to about two-thirds of the time.
   2. Fix a mix-up (at most one).
   3. Remember.
   4. Keep it strong.
   5. In class now.
   6. Something new.

   Steps are added in this order until the time is used up.

3. **Balance:** when a test is coming up, at least one Remember or Keep it strong step is still
   included if one is due and there is time. This keeps longer-term learning going during test
   preparation.
4. **When revision is due** (spaced practice), counted from the last time the topic was
   practised:
   - "Getting started": after 2 days.
   - "Building confidence": after 5 days.
   - "Strong": after 14 days, then again after 30 days.

   The topic most overdue comes first. These intervals are a proposal; they need the founder's
   and a teacher's agreement.

5. **No repeats:** a topic appears at most once in a mission. Topics finished in today's
   practice before the mission was shown are not chosen again.
6. **Variety:** where there is a choice, two steps in a row are not from the same subject.
7. **Only what the child may see:** the topics and questions visible for the child's grade,
   language, art forms and settings (draft content only where allowed).
8. **Nothing to do:** a brand-new child with no history gets "In class now" or "Something new".
   A child with no matching questions gets no mission; the home screen stays as today.

### 2.3 Keeping the mission steady through the day

The mission is worked out the first time it is shown each day and then **kept for that day**,
so it does not change while the child works through it.

A step is **done** when the child finishes, the same day, the matching activity on that topic:

- a practice round of that size;
- the check-up step;
- "I did it" for book revision.

This includes rounds the child started from elsewhere in the app. The next day there is a new
mission. Yesterday's unfinished mission simply goes away: no "missed" message and no streak.

### 2.4 The child's choices (autonomy)

- **Swap:** any step except "Get ready" has a "Something else" button. It swaps in the next
  choice of the same kind, or another due topic, at most twice per step.
- **Order:** the child can do the steps in any order.
- **Ignore:** every subject and topic stays open as now; the mission is a suggestion, never a
  gate.

### 2.5 Reward

- Each step earns the XP it already earns today (a practice round: 10 XP).
- Finishing the whole mission adds a **mission bonus of 10 XP**.
- All of it stays inside the existing daily cap (50 XP). The bonus is the same whatever the
  marks, so effort counts.
- No random rewards, nothing to buy, no streak.

### 2.6 The companion

The child's animal "speaks" the mission. It reacts to what happened, using the moods it already
has (until Stage 34 brings the new artwork):

- after a step: one short line, chosen by what happened (finished, improved on last time,
  found it hard);
- at the end: a celebration.

Lines are short, from a fixed list in English and Afrikaans, and never judge the child ("You
kept going!", not "You failed 4").

### 2.7 For the parent

On the child's progress page, a new section **"Daily missions"** shows:

- the last 14 days: whether a mission was offered, how many steps were done, and whether it was
  finished;
- today's mission, with the reason for each step in plain words (for example "Revision:
  Division, last practised 8 days ago" or "Get ready for: Maths test on 12 March").

Parents change missions indirectly, through things they already control: study times, skipped
days, the tests and their topics, and "in class now". A switch to turn missions off for a child
is proposed in section 9.

## 3. Proposed UI and user experience

**Home screen (child):**

- A large **"Today's adventure"** card at the top, under the greeting. It shows the animal, the
  number of steps (for example "3 steps · about 20 minutes") and a big "Let's go" button.
- When everything is done, the card turns green and says "Adventure done!".
- It replaces the separate "Today's session" card. Today's study-plan session becomes the "Get
  ready" step inside the mission, so the child sees one plan, not two.
- "Continue learning", "In class now", subjects and the calendar stay below, as today.

**Mission screen (`/kids/mission`):**

- The animal in a speech bubble: "Here's your adventure for today!"
- One big card per step, with:
  - an icon per kind of step;
  - one short line (for example "Remember: Division");
  - the size ("5 questions");
  - a tick when done.
- The next step has a big "Start" button. Each card has a quiet "Something else" button.
- After a step the child comes back here and sees a short reaction from the animal.
- When all steps are done: the end card (the same style as the practice end card) with the
  bonus XP.

**Younger children (Grades 1-3):** fewer words per card, a picture and the step number. All
touch targets at least 48 px, as everywhere. The full age-adapted look is Stage 37.

**Afrikaans:** every new word in both languages, checked by a native speaker (open question).

## 4. Educational purpose

- **Spaced and retrieval practice:** "Remember" and "Keep it strong" bring topics back at
  growing intervals, so learning lasts beyond the test.
- **Mixing subjects and topics** (interleaving), within a short session.
- **Test preparation** from the study plan, without dropping long-term revision.
- **Targeted help:** "Fix a mix-up" follows the check-up's evidence rules. Nothing is labelled
  from one session, as now.
- **Keeping pace with school:** "In class now" and "Something new" follow the ATP's order.
- **Competence, autonomy and relatedness:**
  - a short, finishable plan, so the child feels able;
  - swapping steps and choosing the order, so the child has choices;
  - the companion going along, so the child feels supported.

## 5. Technical implementation

- **`src/missions/plan.ts`:** a pure function that takes the child's facts and returns the
  steps, with `RULES`. No database, so it is fully unit-tested. The facts are:
  - today, the study day and minutes;
  - today's study session;
  - check-up next steps;
  - mastery per topic;
  - in-class topics;
  - next-new topics;
  - topics already practised today.
- **`src/missions/mission.ts`:**
  - gathers the facts with the existing functions (`todaysSession`, the check-up next steps,
    `mastery`, `classTopicIds`, the curriculum browse helpers);
  - keeps the day's mission;
  - works out which steps are done;
  - handles swaps;
  - awards the bonus XP through `awardXp` (the daily cap still applies).

  Every function checks the child, and every parent function goes through `getChild`.

- **Short rounds:** `startPractice` gets an optional size, 5 or 10 (default 10, so nothing
  changes for existing rounds). The size is stored in the session's plan.
- **New table `daily_missions`:**
  - columns: child, day, steps (kind, topic, size, reason code, swaps used), when the mission was
    finished, bonus XP link, created time;
  - one row per child per day, with CHECK constraints;
  - deleted with the child, and automatically 3 months after the day (like `study_days`).
- **XP ledger:** the existing one-source rule is extended so a bonus row points to its mission.
- **Screens:**
  - `/kids/mission`;
  - the home card, replacing "Today's session" (the `/kids/study` page stays, reached from the
    "Get ready" step);
  - a "Daily missions" section on the parent's progress page.
- **Words:** a `mission` section in `en.ts` and `af.ts`.

## 6. Privacy implications

- **One new table, `daily_missions`.** It holds only which steps were suggested and done, and
  why. That is no new kind of information: it is worked out from data we already keep.
- No new data about the child: no free text, no tracking, no outside services, no
  notifications.
- Added to:
  - the data inventory (with its purpose and the 3-month deletion);
  - the parent's data download;
  - child deletion and the automatic clean-up;
  - the security test suite (another family cannot see, swap or finish a mission).
- The privacy notice should mention missions with the calendar and study plans (open question
  69). Whether 3 months is right goes to the lawyer with the calendar question.

## 7. Testing requirements

- **Unit tests for the rules** (`plan.ts`):
  - each kind of step, and the order of importance;
  - the time budget (5, 10, 15, 20 and 25 minutes);
  - two-thirds for "Get ready" when a test is close;
  - the balance rule;
  - revision intervals;
  - no repeats, and variety between subjects;
  - test day, non-study days, and a brand-new child;
  - Grade 1 and Grade 7 children;
  - an Afrikaans child.
- **Database tests:**
  - the mission is kept for the day;
  - steps count as done from any route in the app;
  - swaps (and their limit);
  - the bonus XP is given once and stays within the daily cap;
  - the next day brings a new mission;
  - export, delete and the 3-month clean-up;
  - **another family cannot see, swap or finish a child's mission**, plus another child.
- **Browser test:** a child sees "Today's adventure", does a short "Remember" round, sees the
  tick and the animal's reaction, swaps a step, finishes and gets the bonus. The parent sees
  the Daily missions section.
- **Accessibility** checks and 48 px touch targets on the new screens.
- **Screenshots** for the founder.
- The full `npm run ci` must pass.

## 8. New content needed

- **No new questions.** Missions use the existing questions, lessons and check-ups.
- **New wording only:** about 30 short lines in English and Afrikaans, covering step names, the
  animal's reactions and the parent's reasons. They need an Afrikaans speaker's check.
- **Grades 1-3 have fewer questions** than Grades 4-7 (open question 74). Their missions will
  often be "In class now" or "Something new" until more content exists.

## 9. For the founder to decide

1. **Mission length:** the study minutes on study days, and about 5 minutes on other days.
   Recommended: yes.
2. **Revision intervals:** 2, 5, 14 and 30 days by level. Recommended: yes for now, with a
   teacher's review later.
3. **Bonus:** 10 XP for finishing the whole mission, within the daily cap. Recommended: yes.
4. **Swaps:** up to 2 per step. Recommended: yes.
5. **A parent switch to turn missions off** for a child. Recommended: yes. It's a small job and
   respects families who prefer to choose.
6. **"Today's session" folded into the mission** as its "Get ready" step. Recommended: yes, so
   there is one plan, not two.
7. **Keep each day's mission for 3 months**, then delete it. Recommended: yes, the same as
   study-plan days.

## 10. Acceptance criteria

- [ ] A child with a test coming up gets a mission led by "Get ready", with at least one
      revision step when one is due and there is time.
- [ ] A child without a test gets revision due, "In class now" and "Something new" in that
      order, within their study minutes.
- [ ] A test day shows only the warm-up; a non-study day shows at most a 5-minute step; a
      brand-new child gets a sensible first mission; a child with nothing to practise gets none.
- [ ] The mission does not change during the day; steps tick themselves whichever way the
      child does the activity.
- [ ] Every topic and subject stays open; the mission never blocks anything.
- [ ] Swapping works and is limited; the order is free.
- [ ] The bonus XP is given once, and the daily cap is never passed.
- [ ] Missing a day shows no warning, loses nothing, and nothing about it is shown to the child.
- [ ] The animal's lines match what happened and never judge.
- [ ] The parent sees 14 days of missions and why each step was chosen.
- [ ] Another family and another child can neither see nor change a mission (tests).
- [ ] Missions are in the data download, deleted with the child and after 3 months; listed in
      the data inventory.
- [ ] English and Afrikaans; accessibility checks pass; touch targets at least 48 px.
- [ ] The parent dashboard, calendar, study plans, practice tests and check-ups work as before.
- [ ] `npm run ci` passes.

## 11. Build steps (each ends with checks; one report at the end of the stage)

- **32a:** the rules (`plan.ts`) with unit tests; short rounds.
- **32b:** the `daily_missions` table, keeping the day's mission, done steps, swaps and bonus
  XP; database and security tests; export and data inventory.
- **32c:** the child's home card and mission screen, the companion lines in English and
  Afrikaans, and the parent's section.
- **32d:** browser and accessibility tests, demo data (Lindi gets a mission), screenshots,
  docs, full CI, report.
