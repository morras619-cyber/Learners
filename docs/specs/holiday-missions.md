# Daily missions: the "every subject" investigation and a design for holiday missions

Written 17 December 2026 (a school holiday), CRA workstream, after the founder's request. Section 1
is verified; sections 2 to 4 are a **design for approval**, nothing in them is built.

## 1. Why the adventure card seemed to disappear (verified)

**What was reported.** During CRA5E.3 I noted that when the parent chose an "in class now" topic
for every subject, the child's home showed no "Today's adventure" card, while four subjects worked.

**What was really happening.** The fault was in my own test, not in the app. The test counted the
subject boxes on the "Choose what Ama is doing in class" page before the browser had finished
drawing them. The count was 0, so the test chose nothing, pressed Save, and the page still said
"Saved." (saving an empty choice is allowed). With nothing in class, no history and no new content
in the holidays, the planner correctly had nothing to offer, so the card was hidden. With four
subjects the test happened to be slower to start, which is why it seemed to work.

**How this was confirmed.**

- The same test, waiting for the form before counting, chose all seven subjects of the Grade 4
  test child (Afrikaans FAL, English HL, Life Skills, Maths, Natural Sciences and Technology,
  History, Geography): the card appeared with four "in class" steps, and "Something else" swapped
  one for the spare topics.
- The planner (`src/missions/plan.ts`) has no limit on subjects. It takes at most 4 steps a day
  (`RULES.maxSteps`), keeps the rest as choices for "Something else", and nothing gets lost.
- Three new planner tests (`src/missions/plan.test.ts`, "school holidays and 'in class now' in
  every subject") cover exactly this: seven subjects in class and nothing new allowed gives 1 to 4
  unique in-class steps; a spare topic is offered by "Something else"; and a topic due for revision
  still comes first, as "Remember", with no "Something new" step.
- `e2e/daily-missions.spec.ts` now chooses **every** subject the child takes (and checks that at
  least four were found), instead of a fixed number. Nothing was restricted to make it pass.

**No application change was needed.** The underlying date issue is real and correct behaviour:
since CRA5A a child is offered nothing new on holidays, so a brand-new child with no history and
nothing marked "in class" gets an empty mission in the holidays. Section 3 closes that gap.

## 2. What the school calendar governs today (verified, code read)

> **26 December 2026:** no longer true. No screen reads the school calendar today (`src/curriculum/cra-inactive.test.ts`). It waits for the founder (question 375).

The school calendar (`src/lib/school-calendar`) is used in exactly two places:

1. `src/missions/mission.ts`: the "Something new" step (first unstarted topic of the current term,
   per subject) is offered only on a school day.
2. `src/curriculum/version-registry.ts`: which curriculum version applies on a date.

Nothing else is date-gated. Subject pages, practice of any topic, check-ups, teaching journeys,
quick challenges and games, "in class now" choices and parent-chosen topics all work every day of
the year, holidays included. This already matches founder principles 4 and 5 (the calendar
governs automatic pacing, never access to support).

## 3. Design: what a holiday mission should offer (for approval)

Rule: **on a day with no new content (holidays, public holidays, administrative days), the mission
never introduces a topic the class has not reached.** It is built only from what the child already
met, what the parent chose, and what the child struggles with. In order of priority:

| Order | Step                                        | Where it comes from (existing data)                                                                                | New code needed                                                     |
| ----- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| 1     | **Fix**: a known learning difficulty        | check-up results already flagged (today); later the MTL recurring-difficulty findings, at integration              | none now; MTL link at the Educational Systems Integration milestone |
| 2     | **Remember**: revision that is due          | topics practised before whose revision date has come (`RULES.dueAfterDays`)                                        | none                                                                |
| 3     | **Keep strong**: mastered topics, light     | mastered topics due again                                                                                          | none                                                                |
| 4     | **In class now / parent's choice**          | the parent's choices (may be any topic; the parent decides)                                                        | none                                                                |
| 5     | **Looking back**: previously taught content | topics of **terms already finished** this school year for the child's grade, which the child has not practised yet | yes: a new step kind, labelled as review, never as new              |
| 6     | a game or quick challenge                   | existing quick challenges for already-reached topics                                                               | optional                                                            |

"Looking back" (step 5) is what fills the gap for a new child. Its rules:

- Only topics whose ATP term is **before** the current position in the school year. In the
  December holiday that is all four terms of the year just finished; in the April holiday,
  Term 1 only; and so on. During a term it is never used for that term's own topics.
- Shown to the child and parent as revision ("Looking back: something from Term 2"), never as
  "Something new". It does not move automatic pacing forward.
- Lighter than a normal step (a short round), at most one a day, and only when steps 1 to 4 leave
  room. Steps 1 to 4 always win.
- 7- and 21-day memory checks stay optional opportunities. A holiday mission may offer a due check
  as a choice, never require it before any other step (principle 6).

Nothing here changes stored data or the database: the mission is worked out from what is already
recorded, as today.

## 4. Questions for the founder (flag, don't decide)

1. **The year-end holiday and the next grade.** From mid-December the child's grade in Learners
   stays the old grade until the parent changes it. Should "Looking back" in the December holiday
   use the year just finished (my proposal), and should we ask the parent in January to move the
   child up? (No automatic grade change: that is the parent's decision.)
2. **Is a gentle preview ever wanted?** Some parents may want "a peek at next term" in the last
   week of a holiday. My proposal: only if the parent chooses it explicitly (a parent-selected
   topic, step 4), never automatically.
3. **Where 2012 CAPS and the 2026 ATP place a topic in different terms**, "Looking back" follows the
   active curriculum version (2026 ATP) only. Any topic whose term placement differs is a teacher-
   review item, not something the app decides.

## 5. If approved, how it would be built (a later, separate stage)

A new step kind `look_back` in `src/missions/plan.ts` (after `in_class`, before nothing new), its
topic list in `missionFacts` (finished terms of the active version, unstarted, with questions,
holidays only), child and parent wording in English and Afrikaans, planner tests (never on a school
day; never a topic of the current or a later term; always after fix, remember, keep strong and in
class), and an e2e test dated in a holiday for a brand-new child. No schema change.
