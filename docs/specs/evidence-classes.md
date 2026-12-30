# What one answer can show (FD-0098, gap 7)

One classification for every claim made from a child's answers: `src/evidence/classes.ts` (the rules) and
`src/evidence/child.ts` (reads one child's stored facts). It is worked out each time it is read. Nothing is
stored, no mark, answer or stored level changes. It uses no time-per-answer and adds no number of its own.
**Draft: not reviewed by a teacher or an assessment specialist.**

| Class                      | When                                                                                                                     | Counts as "alone" |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| Supported                  | A hint, an example, a try after help, practice with hints, or a question met before                                      | no                |
| Right after teaching       | No help on this question, but teaching of the same objective or skill shortly before                                     | no                |
| On its own                 | None of the above, and the records can tell                                                                              | yes               |
| After a break              | As "on its own", shown alone before, and then no work on it for the Brain's 6 days. Right: "remembered"                  | yes               |
| Used in a new kind of task | Never given. Only an engine that is not switched on asks such questions. The parent reads "Wraggies cannot see this yet" | -                 |
| School result              | Never given. There is no place to enter one. The parent reads "Wraggies has none"                                        | -                 |
| Not known                  | An old round that kept no record of help, a question no longer stored, or a lesson opened at a moment nobody stored      | no                |

**How long is "right after"?** The Brain's existing window (`BRAIN_RULES.afterTeaching`): the rest of that South
African day, or 6 hours. A lesson, "Show me how", the steps on the board, practice with hints and a teaching
sitting cover it on every device. Help with one question (after a wrong answer, which is always explained)
covers the rest of its own round only. A plain hint counts for its own question only, as in the Brain.

**Same work** means the same check-up skill where both answers have one, else the same objective.

## Every place that says or uses it

"Frozen" is code inside the content version. It cannot change until the next approved one.

| Place                                                                                                          | Before                                                                  | Now                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Child: My Progress, website and phone (`child-progress.ts`)                                                    | Stored level, held to answers without hint, example or repeat           | Held to own answers only                                                                                                                                                                                   |
| Child: skill by skill for Grade 6 fractions                                                                    | The Brain                                                               | The Brain, held back where answers came straight after a lesson it cannot see (`as-worded.ts`)                                                                                                             |
| Child: Homework Helper, a second sum done after the explanation                                                | "by yourself"                                                           | "with no example this time". It keeps no record, so nothing else reads it (question 540)                                                                                                                   |
| Child: words after the second question in a round                                                              | "You did that one on your own"                                          | Phone: "You got the second one right". Website (`en.ts`, `af.ts`): frozen, unchanged                                                                                                                       |
| Parent: answers alone and with help, bars, week, month, each topic, highlights                                 | Practice without hint or example; tests on new questions                | Own answers only. Under the bars at most two lines: "straight after a lesson or an explanation" and "alone after a break". The rest is behind the fold                                                     |
| Parent: "still remembered"                                                                                     | The Brain's or the teaching sitting's later check                       | Also no practice of the skill in the days before that check; else "shown alone"                                                                                                                            |
| Parent: "What Wraggies knows"                                                                                  | The Brain's level and counts                                            | Level, counts and steps held back in the same way (`as-worded.ts`); the word "remembers" as above                                                                                                          |
| Parent: child page labels, "Strong" (`dashboard.ts`)                                                           | Stored level                                                            | Held to own answers only; the line "straight after a lesson or an explanation" stands beside the label                                                                                                     |
| Parent: "Ready for the test?", website and phone (`ready.ts`)                                                  | Repeats left out (with `INTELLIGENT_HOME`)                              | Own answers only, with the marks left out named. Without the switch as Stage 47 (question 542)                                                                                                             |
| Parent: test results                                                                                           | Marks as given                                                          | Marks as given; "met before" as it was                                                                                                                                                                     |
| Phone API (`mobile-parent.ts`)                                                                                 | The website's numbers                                                   | The same, plus the lines as text (`kinds`: shown and folded). Older apps leave them out                                                                                                                    |
| Daily mission, "keep it strong" (`mission.ts`)                                                                 | Stored level                                                            | Held to own answers only                                                                                                                                                                                   |
| Level and difficulty within practice, "improved" points (`session.ts`)                                         | A right answer straight after a lesson counts                           | Frozen: unchanged                                                                                                                                                                                          |
| Practice with `INTELLIGENT_HOME` on (#117): "Level up!" after a question                                       | Two right in a row, also straight after teaching                        | Not said. The questions get harder without an announcement                                                                                                                                                 |
| The same: "getting better" at the end of a round, website and phone; the 5 points; the mastery challenge offer | Stored flag, which also ends with answers straight after teaching       | `difficultiesEndedBy` and `difficultyIn`: own answers only. The same day is enough. Decided when the round is done; later work never changes it, a withdrawn answer does. Never "mastered" or "remembered" |
| Study plan (`study.ts`)                                                                                        | `own-work.ts`                                                           | Frozen: unchanged                                                                                                                                                                                          |
| Other points, stickers, shop games, topic star                                                                 | For taking part or passing a challenge, not for "alone"                 | Unchanged                                                                                                                                                                                                  |
| The Brain and the planner                                                                                      | Their own rule, which already knows "after teaching" of check-up skills | Unchanged. The planner can ask `ownAnswerIds` (below)                                                                                                                                                      |
| Data download (`child-data.ts`)                                                                                | The stored facts                                                        | The stored facts, with a note that they are working notes and no conclusion, and each answer's objective (#117)                                                                                            |

## Words about a skill the Brain follows

The Brain does not see "Show me how" in everyday practice. So for the **words on a page only** its own function
(`understandSkill`) is asked again, with the answers that are not the child's own marked as "not new". No rule,
number or switch of the Brain changes. The result can only be lower: the level is never higher than the Brain's,
and a pattern of mistakes or a mix-up it saw always stays.

Not changed, because the code is frozen until the next approved content version: the check-up report
(`src/diagnosis/report.ts`: its words "strong" and "alone") and the study plan's reading of the Brain
(`brain-states.ts` `brainStudyNeed`). Both can still count such an answer as the child's own. The child's stickers
(`stickers.ts`) also ask the Brain directly.

## For the planner and other code

`ownAnswerIds(db, learnerId, topicIds?)` in `src/evidence/child.ts` gives the ids of the attempts that are the
child's own work. Use it instead of a rule of your own:

    const own = await ownAnswerIds(db, child.id, topicIds);
    const alone = attempts.filter((a) => own.has(a.id));

- Check the family first (`getChild`), as for every query.
- An attempt that is not in the set was helped, came straight after teaching, was met before or is not known. It is
  no proof of "alone". A **wrong** one is still a sign that something is hard: never drop it from a difficulty.
- Do not import it into a file of the content version: that changes the fingerprint.
- A page that asks for more than one thing makes one `evidenceReader(db)` and passes it on, so it is read once.

## "Needs help" and "too early to say" (#117, WP01)

`difficultyIn` in `src/evidence/child.ts` answers one question: is there a difficulty now? It uses the numbers
that were already in the code (6 answers, 2 rounds, under half of the newest 10 right). It has three answers:

- **established**: enough answers in at least two rounds, and under half right in two of the newest rounds that
  together hold those six answers, or under half right whichever one round is left out.
  Good or easier work beside them does not hide it.
- **not established**: the usable records do not show one, or the child has since shown enough own right work,
  **as hard as** what was difficult.
- **cannot tell**: a difficulty was stored, but no usable record supports or ends it. Never read as "over".

Right answers with help, straight after teaching, on a question met before or on easier questions do not end a
difficulty. "As hard" means the level kept with the answer. The app has no approved list of which question forms
test the same idea (WP03, WP05), so another form of question at the same level still counts. Where neither the
difficulty nor the right answer kept a level, the answer counts too. Both points are **provisional**.

"Strong" needs the top level on record. Where every answer was alone but none kept its level, the stored "strong"
is not repeated.

How the rule compares with the old one, and what it still gets wrong: `docs/review/difficulty-histories/`.

## When a question had a mistake

`src/evidence/corrections.ts` is a list in code that is only ever added to. No stored answer, mark or total changes.

| What was wrong                         | The mark | The mix-up it named |
| -------------------------------------- | -------- | ------------------- |
| Marking (wrong key, held)              | not used | not used            |
| Work of another grade                  | not used | not used            |
| Only the name of the mix-up            | used     | not used            |
| Only wording, same question and answer | used     | used                |

`usable()` there is the one definition for every reader: practice, tests, plans, "Ready", "Help tonight", the parent's
pages, the check-up report, the Learning Brain and the start of a teaching journey. Every entry says where its reason is written down and the day it was added,
and is never changed: a later finding is a new entry.

An answer whose question can no longer be named has no usable mark either. That is not the same as **unknown help**:
there the mark stands, but it is no proof of "alone". A question that is asked again after its review counts from
that date on; its older answers stay out.

**The Brain and the check-up report** (WP05, #51) leave such answers out where the child's history is read
(`fractions-brain.ts`, `report.ts`), before any rule of the Brain is asked; the rules themselves are unchanged. Three
things stay, because they happened: the question was seen (it is not new later), the help was given (it still counts as
teaching), and "what they did" on the parent's page still counts it. An old check-up answer that did not keep its kind
of question is looked up in the bank. A teaching journey that has already started keeps its own record and is not
changed.

## The change of 27 December 2026

A parent whose child has older answers that stood as "alone", and do not now, gets one folded line with that date
on the family page and the progress pages (website and phone). No other parent sees it.

## Known limits

- A lesson opened and never answered has no time. Answers elsewhere are "not known" for one window after the
  last moment we do know; a page left open longer than that is not seen.
- One objective can hold more than one kind of question. All of them then count as "taught", the careful side.
- An explained mistake covers its own round only. A new round one minute later counts as "alone" (question 545).
- The dated line looks at counted answers. Where only the word "remembers" was held back, it does not appear.
- After one explained mistake, more answers in the same round are "with help". In the demo family 101 answers alone
  became 82, and 2 of 19 levels read one step lower.
- **"Show what you learnt" keeps its stored score.** A skill's next step and its later check start from a pass of 4 out
  of 5, counted when the round was done. If one of the five was a faulty question, that score still stands: no rule
  says what a pass is out of four. It can only concern rounds before 10 December 2026. The same score is read by the
  stickers. A later check (a week on) that held a faulty question is asked again, whole.
- A faulty question answered in practice with hints, on a day the child also worked alone, restarts the wait for the
  later check; an ordinary one does not. The careful side: "remembers" can come later, never sooner.
- The stop after a practice with nothing right (B51 slice, off) also reads the marks as given: a safety stop is never
  lifted by a correction.
- The list has the questions known to be wrong. A mistake not found yet, or an old question that was replaced
  without a note, is not on it.
- `src/practice/activities.ts` (which challenges open) and the "improved" points in `session.ts` still read the
  stored flag. They are reward rules and were left alone.
