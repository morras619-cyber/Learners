# Homework Helper: typed sums (LE6)

Status: **built, draft, not approved.** Only with the `INTELLIGENT_HOME` switch (off by default,
refused in production) **and** where draft content may be shown. A teacher has not reviewed the
methods or words; the Afrikaans needs a language reviewer. Registry version `hw-1`.

## What a child does

1. Types one sum from their homework (`/kids/homework`, from the home page).
2. Says whether the app read it correctly.
3. Sees **one like it with other numbers**, worked out step by step. Another example is one tap away.
4. Works out their own sum and checks it. After a wrong answer: a hint, then how to start their own
   sum, then "show your teacher or a grown-up how far you got".
5. When finished, may go to the topic in their own grade that practises this kind of sum.

## What it never does

- **Never gives the answer.** The child's own answer is not shown and not sent to the phone or
  browser. Checking an answer says right or not yet, never what it should be.
- **Never counts as learning evidence.** Nothing is stored: no progress, mastery, XP, Learning
  Brain or report. A test counts the rows of every table before and after a whole visit.
- **Never during a check.** It does not help while something the child must do alone is open today
  (check-up, own-work round, memory or mastery check, teaching journey, practice test), nor with a
  sum that is waiting in the child's open practice round, which has its own recorded help.
- No photographs, no AI marking, no outside service.

## What it can read

Whole numbers, fractions, decimals and percentages in one step. Each kind is offered from the first
grade whose own question links already teach it (`data/curriculum/gradeN_maths_question_templates.json`;
a test compares every number). Anything else gets an honest message: a later grade, too big, more
than one step, or "I can't help with this kind of sum yet". Word problems, algebra, measurement,
shape and all other subjects are **not supported yet**.

| Kind                                                                     | From grade |
| ------------------------------------------------------------------------ | ---------- |
| Add, subtract                                                            | 1          |
| Multiply                                                                 | 2          |
| Divide                                                                   | 3          |
| Divide with something left over; add fractions, same bottom; fraction of | 4          |
| Subtract fractions, same bottom                                          | 5          |
| Fractions with related bottoms; percentage of; add, subtract decimals    | 6          |
| Fractions with any bottoms; multiply fractions; decimal times whole      | 7          |

## Checks

`src/homework/homework.test.ts` (reading, limits, exact answers, examples, hints),
`src/homework/homework.db.test.ts` (switches, refusals, no answer leak, nothing stored, own grade,
Afrikaans), `e2e/intelligent-home.spec.ts` ("Homework Helper"). Code: `src/homework/`.

## Not done

Teacher and Afrikaans review; the phone app version; word problems and other subjects; the questions
in open question 362.
