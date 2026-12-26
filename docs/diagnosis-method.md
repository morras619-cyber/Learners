# How the check-ups work (Stage 22)

A plain-language description of the Grade 6 fractions check-up: what it asks, how it decides,
and what it cannot do yet. Everything here is a **first version**. Neither a teacher nor real
results have checked it.

## What it is for

A practice score says _how many_ answers were right. A check-up tries to find out **which
part** of a topic is hard, and **why**. It looks at whether the child misunderstands the idea,
makes calculation mistakes, struggles with word problems, or is missing an earlier-grade step.
Then it suggests a short, concrete next step. It must also be willing to say **"we don't have
enough evidence yet"**.

## The skill map

The topic (Grade 6 Term 2 "Common fractions", 2026 ATP) is split into six **skills**. Each one
is linked to the ATP objectives it comes from (`data/diagnostics/grade6_fractions.json`):
comparing, equivalent fractions, adding and subtracting, mixed numbers, "fraction of" a
number, and percentages. Each skill also points to the **earlier-grade skills** it builds on
(Grades 4-5, also linked to their ATP objectives). We did not invent any curriculum: skills
only group objectives that are already in the database.

Since Stage 24 a skill can also list skills of the same topic to **learn first** (`learnAfter`
in the file): adding and subtracting after equivalent fractions, mixed numbers after adding and
subtracting. A skill waits while the skill it builds on is being worked on. The import refuses a
learning order that goes round in a circle.

## The questions

Every skill has questions in four **kinds**:

| Kind              | What it checks                                                |
| ----------------- | ------------------------------------------------------------- |
| Idea (conceptual) | Does the child understand what a fraction means?              |
| Calculation       | Can they do the steps?                                        |
| Word problem      | Can they use it in a short story?                             |
| Mix-up check      | A question built so that a common mix-up gives a known answer |

The numbers are made by code, and so is the answer. Code also works out the typical **wrong**
answers and which mix-up each one points to. For example, 1/2 + 1/3 = 2/5 points to "adds the
top numbers and the bottom numbers". There are 18 named mix-ups. Each has a short explanation
for parents and something to "try together".

## A check-up

- 2 questions per Grade 6 skill (12), in a mix of kinds.
- **No marks.** The child is never told right or wrong in a check-up. They can tap
  **"I'm not sure yet"**, which is recorded honestly and is better than a guess.
- **Digging deeper.** When an answer matches a mix-up, one extra question checks that mix-up
  again. When a wrong answer matches no mix-up, one extra question checks the earlier-grade
  skill. At most 4 extra questions.
- At most **one check-up per day**, so evidence comes from different days.
- The child gets the usual 10 XP for finishing (within the daily cap). Check-ups never change
  the practice progress labels.

## How it decides (the rules)

All the numbers are in one place, `RULES` in `src/diagnosis/evidence.ts`, so they can be
changed after a teacher's review. Nothing is stored as a label: it is worked out from the answers
every time a page is shown.

- **Confidence is separate from the score.** Enough evidence means at least 5 answers on a skill,
  on at least 2 different days, of at least 2 kinds. Strong evidence means 10 answers, 3 days and
  3 kinds. Below that, the parent sees **"Not enough evidence yet"**, whatever the answers were.
  **One check-up never gives a label.**
- With enough evidence, the share right in the most recent 12 answers gives **Strong** (80% or
  more), **Still learning** (50% or more) or **Needs help** (below 50%). Parents see the number
  of answers and days, never a percentage.
- A **mix-up** is "likely" only if the same kind of wrong answer appears at least twice, on 2
  different days, in 2 different questions. It needs 3 times if it only ever came from tapping
  a choice, because tapping can be a guess. After 3 right answers on questions that could
  show it, it is marked "seems to have grown out of it".
- **Word problems.** These are flagged only when the child gets plain calculations right (75% or
  more) but the same maths in stories wrong (below 50%), over at least 4 of each and 2 days. Then
  the advice is about reading the question, not more sums.
- **Where the gap starts.** These questions are asked only when a skill needs help. If the
  earlier-grade skill is also below 50% (3 or more answers), "the gap seems to start earlier",
  and the practice starts there.

## Next steps

For at most 2 skills (needs help first, then the learning order), the child sees a short list:

1. **Learn it**: a short lesson with pictures (5 to 7 screens). Since Stage 24 every skill has
   one, plus a second explanation with a different method ("Learn it another way"), in English
   and Afrikaans. Each ends with something to try and the answer on the next screen.
2. **Practise with hints**: 6 questions, with a hint and the worked answer after each. A wrong
   answer that matches a common mix-up also gets a short "Look again:" explanation of that
   mix-up. This is not counted as evidence, because the hints help.
3. **Practise on my own**: 6 questions with the worked answer after each (counted).
4. **Show what you learnt**: a 5-question retest without marks, **from the next day**, so it
   shows what stuck.

Steps open one at a time, and the server checks that a step really is the next one. After a
retest the parent sees "before practising: x of y right; in the retests after: x of y right".
If the skill still needs help, a new round starts.

Stage 24 adds the rules for what happens after "show what you learnt" (pass marks, learning it
another way, going back a step, pausing, the re-check a week later, and when parents see
numbers). They are written in plain words, with example children, in
`docs/specs/stage-24-rules.md`.

## What it cannot do (yet)

- The rules are **first guesses**. They have not been checked against real children's results.
  Doing that needs real families, which needs South African hosting and a lawyer-checked consent
  process first (see open questions 36-41).
- No teacher has reviewed the questions, the mix-ups, the lessons or the Afrikaans.
- Mixed-number questions only use fractions with the same bottom number.
- It covers one topic. Other topics need their own skill map, questions and lessons.
- It is a hint for parents, not a diagnosis of a learning difficulty. The report says so.
