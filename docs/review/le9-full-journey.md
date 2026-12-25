# LE9: the whole learner experience as one connected journey

What it is: six **simulated** Grade 6 children live 12 to 45 days with the app, day by day, through
the same server functions the screens call. Then a browser opens the real child and parent screens
and checks the sentences named below, and that no forbidden or contradictory word appears. It shows that the software works together. It is
**not** evidence that the app helps real children learn: the children's rules are invented.

| Child  | Brings                               | What the test reads on the screens               |
| ------ | ------------------------------------ | ------------------------------------------------ |
| Zinzi  | learns after a different explanation | can do it alone, and still knew it later         |
| Bongi  | improves gradually                   | still practising, with help; nothing claimed yet |
| Marike | keeps struggling                     | a request for help                               |
| Lerato | misses an earlier idea               | an outcome on the earlier idea; no request       |
| Fikile | understands, then forgets            | "Now we wait" (to see if it stays)               |
| Hanna  | right only after a hint              | said as help, never as "alone"; a request        |

The screens test does not see the order of the teaching (two explanations first, the earlier idea
first, taught again after forgetting). The order is checked separately, in the database tests of
the Brain (`src/learning/engine/b51/earlier-first.db.test.ts`, `routes.db.test.ts`) and in the
eight simulated learners of the regression rig.

A further test follows one connected day: the parent records a test, the child's one invitation
opens the planner's step (teaching, a check-up or practice), My Calendar shows the test and its plan, the Exam Centre gives a
practice test, and Wraggies World opens. The last test checks that a topic resting after a request
is not tested.

## How to run it

On a throwaway local database only (the name must contain "test"; content is approved there only):

1. Create the database, `npx prisma migrate deploy`, `npx tsx scripts/db/seed.ts`, `npx next build`.
2. Start the app on a free port with `TEST_ENVIRONMENT=temporary INTELLIGENT_HOME=true
B51_SLICE1=true TEACHING_ENGINE=true ALLOW_DRAFT_CONTENT=false PIZZA_SHOP=true` and `APP_URL`.
3. `FULL_JOURNEY_URL=<that address> FULL_JOURNEY_SHOTS=<folder> npx playwright test
e2e/full-journey.spec.ts --workers=1` with the same database settings. Pictures go to the folder.

Every run makes a new family (a run changes Bongi's day, so one family does not fit twice).
GitHub's checks skip it, because it needs its own server with switches that are off by default.

## Result, 25 December 2026

9 of 9 passed on commit d422aa5 (branch `night-2-candidate`; all switches still off by default).

Reading the screens found three untrue or contradictory things that no earlier test had seen. All
are corrected, each with a test that failed first or that fails without the correction:

1. "How it is going" and the week left out every answer given in a teaching sitting. Hanna, taught
   for weeks with hints, read "With help: no answers yet".
2. "What Wraggies knows" gave a number of questions without saying that teaching sittings are not
   in it.
3. The same page gave two next steps for one skill: "No new lessons on this for now" beside "teach
   it another way".

## Not covered

- Homework Helper: with drafts off its tile says "Coming soon", on purpose (its words are drafts).
  It has its own browser test.
- The phone app, Afrikaans children, other grades and other subjects. (Since 25 December 2026 another
  test, `src/lib/mobile-family-journey.db.test.ts`, covers the phone's server for Grades 3 to 7, two
  children in Afrikaans, with `RETEACH_V44` and other switches that are off by default. Six weeks,
  made-up children: no proof that real children learn. Not the app's own screens,
  Grades 1 and 2, or other subjects.)
- Marike answers nothing right from day 3 to day 23, before the request comes (the parent is told on
  day 7 that it is still hard). The Brain follows its approved rules; whether that is too long is
  question 354, for a teacher.
