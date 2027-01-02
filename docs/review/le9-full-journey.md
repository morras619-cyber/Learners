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

## Result, 1 January 2027 (`language-terms`, `B51_JOINED=true`)

9 of 9 passed on commit 3b67254 after the test learned two lines of the shorter parent page (WP10): "Went well" names at
most two skills, so the same fact may stand under "Now shown alone" or on the details page. What the parent may never
read did not change.

Seen and not changed: between "shown alone" and the last later check, Lerato's overview still says "needs more
teaching" while the details say "Now we wait, to see whether it stays". The rest of open question 580, on card #167.

## Result, 31 December 2026 (the consolidated Brain, `B51_JOINED=true` for the server and the test)

9 of 9 passed, and 9 of 9 with the switch off, each with its own new family. The switch changes one child's words: Zinzi
practised between the checks, so the page says Zinzi can do it alone while practising and that we do not know yet whether
it stays without practice. With the switch off, the teaching part says "still there at the later checks" while the
overview does not. The test was also behind on the approved request for a chat with the teacher; corrected.

Seen with the switch on and off, not changed: Lerato's overview still says "needs more teaching" for a skill the
teaching sittings have shown alone (open question 580).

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

## The youngest children and other subjects, 26 December 2026

`src/lib/mobile-family-young.db.test.ts` (21 tests) lets a second made-up family live six weeks
through the phone's server, and reads the website's real pages beside it. Same limits as above:
**simulated** children, no proof of learning, and switches that are off by default (`RETEACH_V44`,
`INTELLIGENT_HOME`, `MOBILE_PARENT_AREA`, drafts allowed).

| Child                      | Does                                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Zola, Grade 1              | learns after the first explanation; Life Skills; the short check for a test at school                            |
| Mieke, Grade 2 (Afrikaans) | right only with help; a grown-up is asked, the skill rests, it is taught again; Life Skills                      |
| Kagiso, Grade 6            | Natural Sciences and Technology, Geography; a practice test the parent helps to mark; a practice exam in History |
| Vusi, Grade 6              | another family's child, on the same topic: neither family sees the other                                         |

The test keeps its own list of every answer (new or met before, helped or not) and works out from
the approved rules what may be said; My Progress and the parent's pages must say exactly that.

It found two untrue sentences on the parent's page. Both are corrected; each test failed first:

1. A coming test read "Not started yet" for a topic taught on five days, with a grown-up already
   asked. Lessons and check-ups now count as started: "Too early to tell" (`src/exams/ready.ts`).
2. "We follow skills step by step only in Grade 6 fractions for now" stood on the page of Grade 1
   and 2 children who were being taught step by step. It is now left out there (website and phone).

It also found three things that need a decision (open questions 449, 450 and 451, in this order).
No rule was changed for them. The child's sentence in the first now reads "New questions will help us see.":

1. **"A little more practice will show us" can be untrue** (`src/i18n/child-progress.ts`,
   `unknownWhy`). Only answers to new questions count. In a topic where one round asks every question
   (Life Skills Grade 1, "At school": eight), nothing new is left after the first round. Zola got
   all eight right, and 136 more later, and still reads "We don't know yet". On 26 December 2026
   this was so for 76 of 738 practisable topics, 51 of them in Grade 7. Nearly every objective with
   hand-written questions has exactly eight, and "on my own" needs eight new ones, so one of them
   met first as the second question after help also closes that door. **Teacher and founder:** more
   questions, other words, or may a question count again after some time?
2. **The home repeats practice for a recorded test without end.** For that same topic it offered
   Zola the same eight questions up to three times an afternoon, until the test day. **Teacher:**
   how often is enough? No number is proposed.
3. **Two records disagree about Grades 1 to 3.** `src/exams/exam-format.draft.json` says the most
   they get is the short check of six questions with no marks. For a test the parent records, the app
   also offers the ordinary practice test (Stage 47, "dress rehearsal"). **Founder:** which one?

## Not covered

- Homework Helper: with drafts off its tile says "Coming soon", on purpose (its words are drafts).
  It has its own browser test.
- The phone app, Afrikaans children, other grades and other subjects. (Since 25 December 2026 another
  test, `src/lib/mobile-family-journey.db.test.ts`, covers the phone's server for Grades 3 to 7, two
  children in Afrikaans, with `RETEACH_V44` and other switches that are off by default. Six weeks,
  made-up children: no proof that real children learn. Since 26 December 2026 the test above adds
  Grades 1 and 2, Life Skills, Natural Sciences and Technology, and Social Sciences. Still not
  covered: the phone app's own screens; languages, Life Orientation, EMS, Technology and Creative
  Arts; other subjects in Afrikaans above Grade 2; and the website lived day by day in other grades.)
- Marike answers nothing right from day 3 to day 23, before the request comes (the parent is told on
  day 7 that it is still hard). The Brain follows its approved rules; whether that is too long is
  question 354, for a teacher.
