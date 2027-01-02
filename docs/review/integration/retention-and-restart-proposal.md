# Proposal: retention schedule and restarting a finished journey

Founder request, 10 December 2026, after reviewing the I1/I2 corrections report. **This is a
design proposal only. Nothing described here is implemented.** I3 has not started; nothing has
been committed, pushed or deployed.

## 1. The problem with what is built now

In the corrections built for decision D, practice before a later check **moves** the check to a
week after that practice. A child who practises every day therefore never reaches the check.
Memory is never assessed. You have ruled this out. This proposal replaces that rule.

## 2. Proposed design: a milestone fixes the schedule

### 2.1 The milestone

The milestone is **the day the engine confirms "can do it alone"**: the decision
`independent-confirmed`. This is version 4's own verification rule, unchanged:

- a block of at least 5 new questions answered alone, with no hint, example or feedback;
- spread over at least 2 days and at least 2 question forms;
- including a correct story answer;
- with no sign of the mix-up.

### 2.2 The schedule is fixed on that day

| Assessment          | Due                                                                                       | Window to take it         |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------------- |
| First memory check  | milestone + 7 days                                                                        | until milestone + 14 days |
| Second memory check | milestone + 21 days (three weeks), and at least 7 days after the first was actually taken | 14 days from its due date |

The window lengths are my proposal and need your approval. They are long enough for a week away,
and short enough that the answer still means "a week" and "three weeks".

**Ordinary practice never moves these dates.** The child may practise the skill every day after
the milestone. Every practice session can still teach. Practice answers are recorded, but are
never evidence.

**Only one event sets a new milestone:** a memory check is failed, the engine teaches again, and
"can do it alone" is confirmed again. That is a new learning milestone, so a new schedule follows,
exactly as in version 4.

### 2.3 How the assessment is taken

The assessment is unaided and comes first, so practice that day cannot help:

- It is the **first activity** of the child's first sitting on or after the due date, before any
  practice that day.
- It is 4 new questions, alone:
  - no hint, no example, no right/wrong feedback (your earlier decision);
  - version 4's pass and fail rules, unchanged: 3 or more right with no sign of the mix-up passes;
    1 or fewer right, or the mix-up seen twice, fails;
  - in between, 4 more questions at the child's next sitting.
- That follow-up must also be the first activity of its sitting, and within 3 days. Otherwise
  that assessment is recorded as "insufficient recent evidence".

### 2.4 Not coming back is not forgetting

If the window closes without the assessment:

- The engine records **"insufficient recent evidence"** for that check. It never records
  "forgotten" and never suggests a parent.
- When the child next comes back, the journey offers a **catch-up check** (the same 4 unaided
  questions):
  - **Passed:** recorded as "could still do it alone after N days". The schedule continues from
    there; if this was the first check, the second is due at least 14 days later.
  - **Failed:** the normal "forgotten" path (teach again, then a new milestone). The decision
    notes the long gap, so the parent report can say the child was away. Forgetting after a long
    absence is real forgetting, but the report makes the context clear.

### 2.5 Practice between the milestone and an assessment is recorded, openly

Each memory-check decision will also store:

- the number of practice sessions since the milestone;
- the number of days since the last practice.

Version 4 never allowed practice in this interval. Honesty therefore needs one wording choice,
**for your decision**:

- **(Recommended) Two parent statements.**
  - No practice of this skill in the 7 days before the check: "remembered it a week later
    (without practising)".
  - Otherwise: "could still do it alone a week later (while still practising)".
  - Both count as passing the schedule. Only the first is the strict memory claim.
- **(Alternative) One statement for both**, with the practice count shown underneath.

## 3. How this preserves version 4's evidence rules

| Version 4 rule                                                                                                           | Under this proposal                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only answers given alone (no hint, example, correction or feedback) can show independence or memory                      | Unchanged. Practice and extra practice are never evidence; the assessment comes before any practice that day.                                                                |
| "Can do it alone" needs a block of checks over at least 2 days, 2 forms and a correct story                              | Unchanged. The milestone is exactly this decision.                                                                                                                           |
| Memory is checked a week after teaching, then again (version 4: 14 days after the first check, i.e. day 21 when on time) | Same dates: milestone + 7 and milestone + 21. Version 4 measured from the last teaching day, which is the milestone day, because version 4 stopped teaching at confirmation. |
| 4 questions; pass, fail and follow-up thresholds                                                                         | Unchanged.                                                                                                                                                                   |
| Being away is never forgetting                                                                                           | Unchanged, and made explicit: a missed window gives "insufficient recent evidence", never "forgotten".                                                                       |
| Forgetting means teaching again, then a new confirmation; question 107 (revise before suggesting a parent)               | Unchanged. A new milestone sets a new schedule.                                                                                                                              |

**The one real difference:** version 4 never let a child practise between confirmation and a
memory check. This proposal allows it, and does not hide it. Each decision records how much
practice happened (section 2.5), so no claim is stronger than its evidence.

**Equivalence promise, to be tested:** a child who comes on the due dates and does no extra
practice gets exactly version 4's decisions on all 756 development runs.

## 4. Restarting when a finished journey's mix-up is seen again

### 4.1 Rules

1. **A finished journey is never reopened.**
   - No event is ever added to it. Its record and conclusions stay as they were: the database
     already refuses edits to conclusions.
   - The store will also refuse to add to a finished journey with a clear error, not just a
     replay error.
2. **A new journey ("episode 2") is created instead**, linked to the previous one.
   - It starts with the **current** rules and question-pool versions. A new version therefore
     never rewrites old history.
3. **It starts only on new evidence.** The mix-up must be rated "likely" by the live check-up
   using **only answers given after the previous journey finished**. The evidence that started
   episode 1 can never start episode 2.
4. **What episode 2 knows from episode 1** (proposal):
   - It starts with the explanation that worked last time.
   - If none worked, it starts with the other one.
   - If episode 1 ended with a parent or teacher suggestion, the parent report says the mix-up has
     come back, so the parent is not surprised by a second round.
   - Everything else starts fresh: no answers from episode 1 count as evidence in episode 2.
5. **A journey still in progress is never duplicated.** If the check-up sees the mix-up while a
   journey is still open (for example, waiting for a memory check), nothing new starts. That
   journey's own memory check is the place where forgetting is shown.

### 4.2 Database changes (subject to approval)

The migration is still uncommitted, so it would again be edited in place.

- New column `episode` (whole number, starting at 1).
- New column `previousJourneyId`, linked to the earlier journey. That journey can never be
  deleted on its own; both go with the child.
- Uniqueness changes from (child, skill, mix-up) to **(child, skill, mix-up, episode)**.
- A second rule: **at most one unfinished journey** per (child, skill, mix-up). This is a
  partial unique index on unfinished rows: plain PostgreSQL, no special features.
- The data download lists all episodes. Deleting a child deletes them all.

## 5. Tests I would add once approved

Milestone and schedule:

1. A child who practises every day after the milestone still gets both memory checks, on
   milestone + 7 and + 21.
2. Practice never moves a due date. Only a failed check followed by a new confirmation sets a new
   schedule.
3. Each check is the first activity of its sitting. It has no help and no feedback, and no
   practice answer that day comes before it.
4. A missed window gives "insufficient recent evidence", never "forgotten" and never a parent
   suggestion. A catch-up check then follows the rules in 2.4.
5. Version 4 equivalence on all 756 runs for on-time children with no extra practice.
6. Every memory-check decision records the practice count and the days since practice. The
   wording choice in 2.5 is tested once you have chosen.

Restarting a finished journey:

7. A finished journey refuses new events.
8. A new episode needs "likely" evidence from after the finish. Old evidence alone is refused.
9. Two episodes exist side by side. The first's record and conclusions are byte-for-byte
   unchanged. The database refuses a second unfinished journey.
10. Export and delete include every episode.

## 6. Decisions needed from you

1. Approve the milestone rule (2.1) and the two windows (7 days and 14 days; 2.2).
2. Choose the wording in 2.5: the recommended two statements, or the alternative.
3. Approve the catch-up check after a missed window (2.4), with a long gap noted when a catch-up
   check is failed.
4. Approve the restart rules (4.1) and the database changes (4.2), including starting episode 2
   with the explanation that worked before.
