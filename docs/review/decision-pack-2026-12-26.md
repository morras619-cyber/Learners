# Decisions waiting for the founder (26 December 2026)

One row per decision, from `docs/open-questions.md` (the number is the question there). Nothing
here has been decided by Claude Code. "Work goes on" says what does not have to wait.

## 1. For the founder now

| No.               | Exact question                                                                               | Why it is needed                                                                              | Options                            | Recommendation                                                             | What follows                                                                                                           | Work goes on? |
| ----------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------- |
| Brain versions    | Is v4.3-b51 the only Brain line we build on, with v4.4 and v4.5 kept as records only?        | Three half-finished lines cost triple testing and could disagree.                             | (a) one line; (b) finish all three | (a)                                                                        | Transfer check moves first, then skill-gap journeys, then same-day teaching (`docs/specs/`, consolidation assessment). | Yes           |
| 356               | May a right answer alone in a check-up or re-test end the wait after a bad practice?         | The Brain now uses the stricter reading.                                                      | yes / no                           | Yes: it is the same kind of evidence.                                      | One small rule change in v4.3-b51, still off.                                                                          | Yes           |
| 334               | On the day a claim is made, should the Brain look at every answer of that day?               | A wrong answer given the same day can be missed (found by reading code, not seen in any run). | yes for v4.3-b51 / leave           | Yes, after a test proves it.                                               | Stricter claims in the new Brain. v4.3 unchanged.                                                                      | Yes           |
| 339               | Must the second day and second kind of question come from right answers only?                | One wrong answer can supply the only "second day".                                            | right answers only / leave         | Right answers only, new Brain only.                                        | A few claims come later.                                                                                               | Yes           |
| 350               | After both explanations failed, may fresh good work open the skill again?                    | Today it stays closed for good, with the parent asked.                                        | yes, on evidence / no              | Yes, with a teacher setting how much evidence.                             | Children who learnt it elsewhere are seen.                                                                             | Yes           |
| 359               | A child stops for the day, and a memory check goes late because of it. Accept?               | It is a choice the child is allowed.                                                          | accept / give an extra day         | Accept: it is called late, never forgotten.                                | None.                                                                                                                  | Yes           |
| 363               | While an earlier idea is taught first, should the later topic be left out of practice tests? | Today only a request for a grown-up holds a topic.                                            | yes / no                           | Yes. A one-day stop: no.                                                   | One rule, shared by tests and study.                                                                                   | Yes           |
| 361 (Q6-c)        | "Ready for the test" now counts only the child's own answers to new questions. Keep this?    | It corrects an approved rule and has no off switch.                                           | keep / put back                    | Keep.                                                                      | Fewer topics say "Ready", and more honestly.                                                                           | Yes           |
| Holidays (Q7-c)   | May the app read the gazetted school term dates, and may holiday missions be offered?        | The holiday behaviour is built but does nothing without dates.                                | yes / no, each                     | Dates: yes, once the Term 4 end date is confirmed. Missions: decide later. | One line switches the dates on.                                                                                        | Yes           |
| 362               | Should a parent see that homework help was used?                                             | Nothing is stored now.                                                                        | nothing / a yes-no per day         | Nothing for the trial; ask the privacy review.                             | A stored field would need approval.                                                                                    | Yes           |
| Parent's language | May we store one setting, the parent's language?                                             | Without it the parent chooses again on each device.                                           | yes / no                           | Yes.                                                                       | One new field, listed in the data inventory.                                                                           | Yes           |

## 2. For a qualified teacher (through the founder)

| No. | Exact question                                                                                                                                                 | Recommendation                                          | Blocks                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------- |
| 355 | Are these numbers right in their second use: 5 answers on 2 days, 4 answers alone after a mix-up returns, 2 showing it, 6 alone before a request, 7 days away? | Keep until confirmed.                                   | Switching the Brain on       |
| 348 | After forgetting, revise with what worked, or try the other explanation?                                                                                       | Revise first; change only when the same mix-up is seen. | Switching the Brain on       |
| 360 | A child practises every 9 days or less and gets everything wrong. When is the parent told?                                                                     | The parent must be told; the teacher sets when.         | **Switching the Brain on**   |
| 354 | When help has faded, when should more come back?                                                                                                               | It should come back; the teacher sets when.             | Nothing now                  |
| 349 | An explanation once worked and then fails several times. Does it count as failed?                                                                              | Ask.                                                    | Nothing now                  |
| 358 | At a memory check another mix-up shows. Teach it at once?                                                                                                      | No: confirm it first.                                   | Nothing now                  |
| 335 | After a fully right sitting, what later evidence justifies a request?                                                                                          | Keep the approved "likely" rule.                        | Switching the Brain on       |
| 361 | Is one practice test with 70% of 3 marks enough for "Ready"?                                                                                                   | No: a second day or more marks.                         | Release                      |
| 362 | Are the written methods right for each grade?                                                                                                                  | Review before children use it.                          | Homework Helper beyond trial |

## 3. For a lawyer

| No.      | Exact question                                                                                                                               | Blocks  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 353      | After consent is withdrawn, may the journey's status and history still show to the parent?                                                   | Release |
| 319, 320 | Per-answer times that are stored but never used as evidence; how long retired data and backups are kept; whether notices need a new version. | Release |

## 4. Technical, no decision needed (listed so nothing is hidden)

| No. | What                                                              | State                                            |
| --- | ----------------------------------------------------------------- | ------------------------------------------------ |
| 333 | Stored records cannot order a decision and an answer on one day.  | Known limit; every scenario runs in both orders. |
| 336 | Extra practice was refused in every route run.                    | Not observed, so not counted as verified.        |
| 340 | The checker does not ask for an unbroken run on all-right claims. | To do with 334.                                  |
| 342 | A scene step can be shown twice if saved during an answer.        | Fix before switching on.                         |
| 351 | A sitting closed by a request counts as finished in missions.     | Check before switching on.                       |
| 352 | Going back from v4.3-b51 must use the switch, never older code.   | On the activation list.                          |
| 357 | Transfer to unfamiliar questions is not checked.                  | Outstanding requirement (FD-0086).               |

## 5. Approvals that only the founder can give, unchanged

Merging into integration or main; switching v4.3-b51 on; any hosted database change; any release.
