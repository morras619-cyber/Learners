# UEI3: known differences and pilot B

Made-up children only. Nothing here shows that a child learns, and nothing in the app reads the pilot (question 609).

## Where the table (specification, 4.1) and the app differ

| #   | Table                                                                      | App today                                                                                                                      | State                                                                                                                              |
| --- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | A doubted question (content findings) is never a reason                    | It could reach the parent page, the evening note, a test report and the plan as "a mix-up that came back"                      | **Closed.** `usable` (`src/evidence/corrections.ts`) leaves the mix-up out for every reader. Its mark, difficulty and "alone" stay |
| 2   | A question seen before shows no difficulty                                 | In practice a wrong one still counts. Leaving it out would change 1 of the 88 stored histories (H18, arguable)                 | Open: founder or teacher                                                                                                           |
| 3   | A wrong check-up answer straight after teaching is never a reason          | The frozen Brain counts it towards a mix-up (founder approval, 20 December 2026)                                               | Open: founder. The Brain is not changed                                                                                            |
| 4   | A check-up question seen before counts for nothing, also not as "teaching" | The frozen Brain keeps it among the answers with help: never "can do it alone", but a right one can count towards "Getting it" | The contract follows the table; the Brain is not changed                                                                           |

Closing 1 has one effect besides the reason: a topic that was on the plan **only** because such a mix-up came back is no
longer offered for that. Where the topic is hard for another reason it stays; the part that only the mix-up had added
is then no longer among the parts the lesson is chosen from.

**A limit of the reader.** Asked for some topics only, `evidenceOf` does not mark a check-up question as seen before when it
was first met under a skill of another topic. The contract then says "teaching happened" where the table says "no". The
answer is still read as "with help", so never as the child's own.

## Pilot B: what it showed

- A child who never doubles, adds -s, does not know the word or guesses is seen as "still hard" in 24 or 25 of 25 runs. A
  child who always doubles, or keeps both vowels, in **0 of 25**, if the child takes no help. With help after each wrong
  answer: always doubles **6 of 25**, keeps both vowels still **0 of 25**. (No slips in any of these runs.) A child who
  spells well is never called hard.
- **Why the two are missed.** On AFRFAL-G3-T1-07-03 alone they are mostly under half right. But each round draws about two
  questions from each objective, and the existing rule wants the mistakes in several bad rounds of some size. Rounds
  WW, CC, WC, WW are not established; the same eight answers as WWC, WWWCC are. Over the whole skill such a child is right
  on most questions. No rule was changed.
- **22 questions are too few.** A later check that could be asked was not observed: it was always refused, and it says
  whether none or too few were left. No new question is left after the second explanation, so nobody can see if it helped.
  A child who takes help uses them up sooner, because the second question after help is then met too.
