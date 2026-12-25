# A-B51-4 demonstration: one simulated child (25 December 2026)

**SIMULATED.** "Zinzi" is made up. The program plays the child: it gives the "adds the tops and
the bottoms" answers until the second explanation reaches it, and right answers after that. This
shows that the software follows the approved behaviour for this story. It is **not** evidence
that Wraggies helps real children learn. The wording is a draft and no teacher has reviewed it.

Rules label `v4.3-b51` (switch `B51_SLICE1`, off by default, not activated). Drafts off, Grade 6
"adding and subtracting fractions", 60 simulated days. Test:
`src/learning/engine-regression/b51-demo.engine-regression.test.ts` (seed 20270301):
**7 passed, 1 failed**.

| Step                                   | What was observed                                                                                                                                                                                                                        | Result                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 1-2 Difficulty and diagnosis           | Days 1-3, check-up: 4 answers show the same mix-up. A journey starts for that mix-up.                                                                                                                                                    | Passed                        |
| 3-4 Teaching, still struggling         | Days 3 and 5: the first explanation. All 8 answers on days 3 to 6 are wrong.                                                                                                                                                             | Passed                        |
| 5a Teaching changes                    | Day 7: a different, second explanation. The child answers questions that day (both wrong), then gets both right on day 8.                                                                                                                | Passed                        |
| 5b The change is recorded and reported | It is stored as "read", not "taken part in", and the parent page never lists it.                                                                                                                                                         | **Failed: open question 343** |
| 6 Independent on fresh questions       | Days 10 to 12: six check questions, no help, none shown before, all right. "Can do it alone" is recorded on day 12, after 5 of 5.                                                                                                        | Passed                        |
| 7 Retention                            | Days 19 and 33: later checks, 4 of 4 each time.                                                                                                                                                                                          | Passed                        |
| 8 Transfer                             | **Not available** in v4.3-b51 (only v4.4 has a transfer check). None is claimed.                                                                                                                                                         | Passed (nothing claimed)      |
| 9 Parent page                          | It says "Too early to tell" until there is enough evidence, gives a gentle heads-up on day 7, says "Getting better, with help" on day 9, and says the child can do it alone only from day 12. It never says "Nothing for you to do now". | Passed, except 5b             |

## The failure in step 5b

After the second explanation this journey asks mixed-number questions only. Today's rule
counts an answer as "taking part" only when the question is tagged with the journey's own skill,
and mixed numbers carry another tag. So:

- the parent page says only "A first explanation", and a parent could wrongly conclude that the
  first explanation is what helped;
- had the second explanation failed, it would not have counted as failed, and could be given
  again.

It happened on both question orders tried (seeds 20270301 and 20270302), so it is not chance. The
rule is how A-B51-2 applied your approved words "connected to the educational objective"
(FD-0078). You have not approved this exact way of counting, so nothing has been changed: see open
question 343.

## Limits

- One child, one skill, one mix-up, in English.
- With drafts off there is no "another way" activity for this skill, so the only change of
  approach available was the second explanation.
- The page is the parent box as the app renders it, not a photographed screen.

To write the full story (answers, decisions, parent text): run the test in the
`engine-regression` project with `B51_DEMO_OUT=<file>`.
