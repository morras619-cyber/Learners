# Homework Helper: typed sums and picked questions (LE6)

Status: **built, draft, not approved.** Only with the `INTELLIGENT_HOME` switch (off by default,
refused in production) **and** where draft content may be shown. A teacher has not reviewed the
methods or words; the Afrikaans needs a language reviewer. Registry version `hw-3`.

## What a child does

1. Types one sum from their homework (`/kids/homework`, from the home page), or picks what the
   question looks like and fills in its parts. For a word sum the child picks what happens, fills in
   what we know, and picks what must be found; the app never reads the story.
2. Says whether the app read it correctly.
3. Sees **one like it with other numbers**, worked out step by step. Another example is one tap away.
4. Works out their own sum and checks it. After a wrong answer: a hint, then how to start their own
   sum, then "show your teacher or a grown-up how far you got".
5. When finished, may go to the topic in their own grade that practises this kind of sum, or to the
   app's own lesson when the child's learning plan has that lesson next.
6. When two different sums of one kind go wrong in one visit, the topic is offered. Only the open
   page knows this; nothing is stored.

A parent can read how it works at `/account/children/[childId]/homework`.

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

Each kind is offered from the first grade whose own question links already teach it
(`data/curriculum/gradeN_maths_question_templates.json`; a test compares every number). Four kinds
start earlier, because CAPS Foundation Phase Mathematics (2011) has them earlier: the missing number
with −, × and ÷ (p.22: □ with + and − from Grade 1, × from 2, ÷ from 3) and "How many more?" (p.105,
Grade 1). In Grades 1 to 3 the numbers and tables stay inside the grade's own. Grade 3 multiplies by and shares by 2, 3, 4, 5 and 10 up to 100 (p.22), and its sharing word sums may leave something over (p.79). Anything else gets an honest message: a later grade, too big, too many steps, a part missing, or "I can't help with
this kind of sum yet". Every answer is worked out exactly by code; a sum whose answer has more than
9 digits is refused at the start.

| Kind                                                                                                   | From grade |
| ------------------------------------------------------------------------------------------------------ | ---------- |
| Add, subtract; the missing number with + and −; word sums: put together, go away, how many more        | 1          |
| Multiply; the missing number with ×; word sums: equal groups                                           | 2          |
| Divide; the missing number with ÷; compare numbers; weeks and days; word sums: shared, put into groups | 3          |
| Divide with something left over; add fractions, same bottom; fraction of                               | 4          |
| Equal fractions; compare fractions; rounding; units of length, mass, capacity and time; perimeter      | 4          |
| Subtract fractions, same bottom                                                                        | 5          |
| Two or three steps, with or without brackets; fractions with related bottoms; percentage of            | 6          |
| Add, subtract and compare decimals; decimal × 10 and 100; units with decimals; area; volume            | 6          |
| Fractions with any bottoms; multiply fractions; simplest form; decimal ×, ÷ and rounding               | 7          |
| Powers and roots; numbers below 0; area of a triangle; highest common factor, lowest common multiple   | 7          |

Not helped yet: see open question 423. A design for the first other subject is in
`homework-helper-ems.md`.

## Checks

`src/homework/homework.test.ts` and `src/homework/kinds.test.ts` (reading, limits, exact answers,
examples, hints, odd and random questions), `src/homework/own-answer.test.ts` (thousands of random
sums of every kind: the right answer is marked right, and every fresh sum can be read back),
`src/homework/homework.db.test.ts` (switches, refusals, no answer leak, nothing stored, own grade,
Afrikaans), `e2e/intelligent-home.spec.ts` ("Homework Helper"). Code: `src/homework/`.

## The phone

The server side (`src/lib/mobile-homework.ts`) has the same abilities. The phone app gets them once it
sends `version: 2` and draws the forms (`forms`), the sign buttons and the steps' pictures. An app
without that keeps working as before: a question whose answer it has no boxes for is refused with kind
words.

## Not done

Teacher and Afrikaans review (362, 420 to 425, 427); the phone app's own screens for the new kinds; photos;
other subjects.
