# A-B51-4 demonstration: one simulated child (25 December 2026)

**SIMULATED.** "Zinzi" is made up. The program plays the child: it gives the "adds the tops and
the bottoms" answers until the second explanation reaches it, and right answers after that. This
shows that the software follows the approved behaviour for this story. It is **not** evidence
that Wraggies helps real children learn. The wording is a draft and no teacher has reviewed it.

Rules label `v4.3-b51` (switch `B51_SLICE1`, off by default, not activated). Drafts off, Grade 6
"adding and subtracting fractions", 60 simulated days. Test:
`src/learning/engine-regression/b51-demo.engine-regression.test.ts` (seed 20270301):
**8 passed** after the corrections of 25 December (the first run: 7 passed, step 5b failed).

| Step                                   | What was observed                                                                                                                                                                                                                        | Result                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1-2 Difficulty and diagnosis           | Days 1-3, check-up: 4 answers show the same mix-up. A journey starts for that mix-up.                                                                                                                                                    | Passed                   |
| 3-4 Teaching, still struggling         | Days 3 and 5: the first explanation. All 8 answers on days 3 to 6 are wrong.                                                                                                                                                             | Passed                   |
| 5a Teaching changes                    | Day 7: a different, second explanation. The child answers questions that day (both wrong), then gets both right on day 8.                                                                                                                | Passed                   |
| 5b The change is recorded and reported | It is stored as "taken part in" (the mixed-number questions after it serve the same teaching: FD-0085), and the parent page lists both explanations.                                                                                     | Passed (corrected)       |
| 6 Independent on fresh questions       | Days 10 to 12: six check questions, no help, none shown before, all right. "Can do it alone" is recorded on day 12, after 5 of 5.                                                                                                        | Passed                   |
| 7 Retention                            | Days 19 and 33: later checks, 4 of 4 each time.                                                                                                                                                                                          | Passed                   |
| 8 Transfer                             | **Not available** in v4.3-b51 (only v4.4 has a transfer check). None is claimed.                                                                                                                                                         | Passed (nothing claimed) |
| 9 Parent page                          | It says "Too early to tell" until there is enough evidence, gives a gentle heads-up on day 7, says "Getting better, with help" on day 9, and says the child can do it alone only from day 12. It never says "Nothing for you to do now". | Passed                   |

## The failure in step 5b, corrected

After the second explanation this journey asks mixed-number questions only. The old rule counted an
answer as taking part only when the question carried the journey's own skill, so the lesson that
helped was stored as "read" and left off the parent page. You decided question 343 (FD-0085): a
question on a related skill counts when the approved links show it serves the same teaching. An
unrelated question still never counts, and taking part never means mastery (both tested).

## Eight different simulated children

You asked for children who answer differently, so that the Brain must follow the evidence and not a
fixed order. Each child has its own invented rule. The Brain is not told the rule. Test:
`src/learning/engine-regression/b51-learners.engine-regression.test.ts` (seed 20270301): all passed.

| Child  | How this child behaves                          | What the Brain did                                                                                                                                                                                                                                    |
| ------ | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zinzi  | Improves at once after a different explanation  | First explanation on days 3 and 5, a different one on day 7. Can do it alone on day 12. Remembered on days 19 and 33.                                                                                                                                 |
| Bongi  | Improves slowly                                 | Same explanations, but more practice and checks: alone only on day 15. Remembered on days 22 and 36. No request.                                                                                                                                      |
| Marike | Keeps struggling                                | Both explanations given, then guided practice. Asks for a grown-up on day 20. Nothing is claimed.                                                                                                                                                     |
| Lerato | Misses an earlier idea (equal fractions)        | Teaches the earlier idea on day 3, before more of the harder skill. Both right alone on day 4. No request.                                                                                                                                            |
| Fikile | Understands, then forgets (no mix-up)           | Alone on day 9, forgotten on day 16, the explanation that worked is taught again on day 17, alone again on day 20, remembered on days 27 and 41.                                                                                                      |
| Hanna  | Right only with a hint or an example            | Never called "can do it alone". Asks for a grown-up on day 20, and says that the child can follow an example but not do a new question alone.                                                                                                         |
| Sam    | Chooses to stop on two days                     | Each stop is respected that day, with nothing recorded against the child. Comes back and learns.                                                                                                                                                      |
| Rudi   | The old mix-up truly comes back two weeks later | Seen at the check on day 16. The explanation that worked is given once more on day 17. The mix-up stays, so a different explanation follows on day 20. Alone on day 24, remembered on days 31 and 45. The parent page says that the mix-up came back. |

These children found two real faults, now corrected (failing tests first):

- when a mix-up came back, the Brain gave 12 days of questions that all went wrong before it changed
  the explanation. It now changes after that lesson's own fair try;
- a lesson taught again ended with no questions that day, so the parent page left it out.

One thing for a teacher to judge: once help fades to its lightest form it never comes back, so Hanna
gets about ten days of wrong answers before the request (open question 354).

## Limits

- One skill and mostly one mix-up, in English. The children and their rules are invented.
- With drafts off there is no "another way" activity for this skill, so the only change of
  approach available was the second explanation.
- The page is the parent box as the app renders it, not a photographed screen.

To write the full story (answers, decisions, parent text): run the test in the
`engine-regression` project with `B51_DEMO_OUT=<file>`.
