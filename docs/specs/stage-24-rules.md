# The learning loop rules, in plain words (Stage 24a)

**Draft. These are first guesses for a Grade 6 maths teacher to review.** They are in code in
`src/diagnosis/progression.ts`, with every number in one place (`RULES` in
`src/diagnosis/evidence.ts`). The examples below are checked by automated tests
(`src/diagnosis/progression.test.ts`), so this page and the code cannot quietly drift apart.

The loop: **check-up → learn it → practise with help → practise on my own → show what you
learnt (from the next day) → a quiet re-check about a week later.**

## 1. Which skills a child works on

- At most **2 skills** at a time.
- Only skills that **need help** or are **still being learnt**, and only once there is enough
  evidence (5+ answers on 2+ days, of 2+ kinds). With less, the check-up asks more first.
- "Needs help" comes before "still learning"; otherwise the order of the topic's skill list.
- **Learn first.** Some skills build on another skill of the same topic. A skill waits while
  the skill it builds on is itself being worked on. For fractions (to be confirmed by the
  teacher):
  - adding and subtracting waits for equivalent fractions;
  - mixed numbers wait for adding and subtracting.

  If we do not know yet how the child does on the "learn first" skill, the skill does **not**
  wait (we do not hold a child back on a guess).

## 2. After "show what you learnt" (5 questions, no marks during it)

| Right out of 5 | What happens                                                                    |
| -------------- | ------------------------------------------------------------------------------- |
| 4 or 5         | **Learnt for now.** A re-check about a week later is booked.                    |
| 3              | **Nearly.** One more "practise on my own", then another "show what you learnt". |
| 0, 1 or 2      | **Not yet.** A new round starts (below).                                        |

**A new round** (counting the rounds in a row that ended "not yet"):

| Round | What happens                                                                                                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1st   | **Learn it another way**: the second explanation, then the practice steps again.                                                                                                 |
| 2nd   | **Go back a step** if the skill still needs help **and** the earlier-grade skill is below half right (3+ answers). Otherwise another way again.                                  |
| 3rd   | **Pause and tell the parent**: "This is taking longer than usual. A teacher could help find out why." No more rounds for that skill for **2 weeks** (free practice still works). |

## 3. The re-check about a week later (3 questions, mixed into a later check-up or practice)

- Due from **6 days** after the skill was learnt for now (aim: 7).
- **2 or 3 right**: the skill is **Learnt**.
- **0 or 1 right**: back to **Still developing**, and a short round (practise on my own, then
  show what you learnt) is offered.

## 4. The word a parent sees for each skill

| Word                    | When                                                                            |
| ----------------------- | ------------------------------------------------------------------------------- |
| Not checked yet         | No answers on this skill yet.                                                   |
| Not enough evidence yet | Some answers, but fewer than 5, or all on one day, or all of one kind.          |
| Needs help              | Enough evidence, under half of the last 12 answers right.                       |
| Still developing        | Enough evidence, half or more right (or "strong", but it slipped a week later). |
| Strong                  | Enough evidence, 80% or more right.                                             |
| Learnt                  | Strong, **and** still right at the re-check about a week later.                 |

Answers given in "practise with help" (with hints) **never** count.

Comparing decimals (FD-0126): judged by its questions without a story, and a check-up opens with
those until the skill reads **Strong** and the newest such answer is right; then the stories come too.
After a slip they wait again. So while a child is still learning it, a check-up tells us nothing about
decimal stories, and once it reads Strong the parent reads "we don't know yet" until one is answered.

## 5. Before and after practice (for parents)

- "Before: x of y right → after: x of y right" is shown only with **6+ answers before** practice
  and **6+ after**, the "after" answers on **2+ days**. Otherwise words only.
- The words: **Improved after practice** (at least 20 percentage points more right), **Went back
  a little** (at least 20 points fewer), otherwise **No clear change yet**. Parents never see a
  percentage. We never say "because of Learners".

## 6. Fresh questions for a re-check

A re-check avoids every question form the child had in "practise with help" or "practise on my
own" on that skill in the **last 3 days**. Numbers are always new. If there are not enough
unused forms, the one practised longest ago is used, and the record says so.

## Example children (made up; each line is an automated test)

| Child  | What happened                                                                      | Result                                                         |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Ayanda | Re-check 5 of 5; a week later 3 of 3                                               | **Learnt**                                                     |
| Ben    | Re-check 3 of 5                                                                    | One more "practise on my own"; then 4 of 5: learnt for now     |
| Carmen | Re-check 2 of 5; another way; then 1 of 5, with the Grade 5 skill below half right | First "learn it another way", then **go back a step**          |
| Dineo  | Three rounds in a row ending "not yet"                                             | **Pause** for 2 weeks; the parent is told a teacher could help |
| Eli    | Learnt for now, but 1 of 3 a week later                                            | **Still developing**; a short round is offered                 |
| Fatima | One check-up only (2 questions per skill)                                          | **Not enough evidence yet**; no numbers shown                  |

And in the database test: a child wrong on both equivalent fractions and adding fractions is
given **equivalent fractions only**, because adding waits for it.

## Questions for the teacher

1. Is the learning order right (adding after equivalent fractions; mixed numbers after adding)?
   Are other links missing, for example percentages after equivalent fractions?
2. Are 4 of 5 to pass, 3 rounds before pausing, and a re-check after about a week sensible?
3. Is "at least 20 points more right" a fair line for "improved", given so few answers?
