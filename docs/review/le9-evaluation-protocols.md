# How we would find out whether Wraggies works (LE9.32)

**DRAFT protocols, 26 December 2026.** Written by Claude, who also built the software. For the founder and an independent researcher. **This page does not allow any study.** No real child, parent or teacher may be approached because of it, and it spends no money.

## The four kinds of checking, never mixed

| Part                    | Question it answers                                          | What it can **never** show            | May it run now?                          |
| ----------------------- | ------------------------------------------------------------ | ------------------------------------- | ---------------------------------------- |
| **A. Software checks**  | Does the app do what the rule says?                          | That the rule is good for children    | Yes, it runs already                     |
| **B. Made-up learners** | How do the Brain's rules behave with many invented children? | How real children learn               | Yes, it runs already                     |
| **C. Teacher review**   | Is the content right, and does the teaching make sense?      | That children learn more              | Only when the founder arranges it        |
| **D. Real families**    | Can people use it, and do children learn?                    | More than the study was built to show | **No.** Every gate in part D comes first |

**Rules for all four parts**

1. A result is always reported under its own letter. Passing A or B is never a step "towards" proof in D.
2. The plan is written down, with its date and version, **before** the results are seen.
3. We report everything: bad results, unclear results, people who stopped, and what could not be seen.
4. The writer or builder is never the only one who judges the result.
5. A review by an AI agent is its own kind of evidence. It is never called teacher review.
6. Numbers already in the app (such as the memory-check rules) stay as they are. This page sets no new ones.

## A. Software checks

- **Question:** does the exact version we tested follow the approved rules?
- **Who:** nobody. Invented accounts and a throwaway database. Claude writes the tests; someone else reads them.
- **What we measure:** right answers accepted and wrong ones refused; help never counted as work done alone; one family never seeing another's data; stopping rules kept. Always with the commit, settings and content version.
- **What would count against us:** a right answer marked wrong; a wrong answer accepted; help counted as "alone"; a check that passes although the thing it checks never happened.
- **Privacy and consent:** invented data only.
- **Stop:** a failing check stops that part from going further. A failing test is never skipped or weakened. Wrong marking, or a leak of family data, stops everything until it is fixed.
- **Already there:** `docs/standards/le-verification.md`, `docs/standards/engine-regression-standard.md`.

## B. Made-up learners

- **Question:** what does the Brain do with children who guess, forget, need help every time, miss an earlier idea, or have a bad day?
- **Who:** invented learners only, kept out of the real learner tables. New ones are written by someone who did not write the rule under test, and sealed before the test.
- **What we measure:** how often the Brain is right, wrong, or says "we don't know"; needless teaching; a difficulty that was missed; a grown-up asked for too early or too late. Each with "out of how many".
- **What would count against us:** a confident wrong conclusion; "can do it alone" for a learner built to need help; a mix-up named without enough evidence; a new version that loses something an older one did well.
- **Privacy and consent:** no real child's answers, not even without a name. No outside learner data unless its licence clearly allows it (FD-0030).
- **Stop:** a sealed set that someone has looked at is no longer fresh, and may not be used as a final test. If the invented learners turn out to be built to suit the rule, the run is thrown away.
- **Limit to print beside every result:** "Invented learners. This says nothing about how real children learn."

## C. Teacher review

- **Question:** is this content correct, right for the grade, fairly marked and well explained?
- **Who:** South African teachers with experience in that subject, phase and language; a first-language reader for Afrikaans. Their role and date are recorded. How many, who and at what cost: the founder decides.
- **What we measure:** for each item: right, change or reject, with a reason; the curriculum page; whether the method suits the subject (`le9-subject-methods.md`). Where possible, two teachers judge the same items without seeing each other's answers.
- **What would count against us:** mistakes the tests did not find; teachers who often disagree with the marking, or with each other; "I would not teach it like this"; a wrong grade or wrong term.
- **Privacy and consent:** teachers see content, or invented children's answers. **Never a real child's work.** The teacher agrees beforehand to how their name and comments are kept.
- **Stop:** a wrong answer key is held at once. If a pattern of the same mistake appears, that whole group of items waits, not only the item that was found.
- **Not a measure of learning.** Founder approval and teacher review also stay two separate records (FD-0004).

## D. Real families

### Gates, in this order. All of them, every time

1. **A lawyer first.** Written advice on POPIA and children's data: what may be collected, why, for how long, who sees it, and whether research needs its own consent apart from using the app (#34).
2. **Ethics.** The researcher and lawyer say which ethics approval is needed and arrange it before anyone is invited. If the study touches a school, the school and education department may also have to agree. We do not know the rules; they must tell us.
3. **South African hosting** for the app and database (#33, FD-0013).
4. **Parts A, B and C done** for the exact version and topics in the study, each reported apart.
5. **The Brain's teaching safeguards finished and independently reviewed** (#51), if the study uses a newer Brain.
6. **The founder's separate written yes** for this study, with its cost (LE9.33). Switching on a feature that is off today needs its **own** founder approval. A yes to the study does not switch anything on.
7. **A teacher who oversees the study** from beginning to end (`docs/learners-philosophy.md` section 8, point 4), agreed by name before anyone is invited.
8. **Informed consent from the parent, and a yes from the child** in words the child understands. Saying no, or stopping later, has no cost to the family. Consent is recorded, and can be withdrawn.
9. **The least data that can answer the question.** Every field goes into `docs/data-inventory.md` first. No child names, photos, voices or free text.

### Three separate studies, not one

|                       | D1. Can families use it?                                                                                                                                                                 | D2. Do children learn it, keep it and use it?                                                                                                                        | D3. Does school work change?                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Question**          | Can a child and parent use it, and does the parent read the page correctly?                                                                                                              | After Wraggies, can children do more **alone** than before, still do it later, and use it in new questions?                                                          | Over a longer time, do school results change more than they would have anyway?                                                                          |
| **Who**               | A few families, different phones, grades and languages                                                                                                                                   | Children in one grade, subject and topic, chosen beforehand                                                                                                          | Only if D2 gives a reason to go on. With a fair group to compare with                                                                                   |
| **Measures**          | What people do and where they get stuck. Questions to the parent with a known right answer ("Can your child do this alone?"), not only "Do you like it?" Enjoyment is written down apart | The same kind of new, fair questions before, after and later, without help. A separate check with unfamiliar questions. How much of Wraggies was really used         | School marks, absence, and what was taught at school and for how long. **Each of these** only if the lawyer allows it and the parent chooses to give it |
| **Counts against us** | Parents who think "practised" means "can do it alone". Children who feel tested, pushed or sad. People who cannot finish                                                                 | No change. A change that fades. Better only with help. Better only on questions like ours. The compared group improves just as much. Many children leaving the study | No difference, or a difference that other causes explain                                                                                                |
| **May never be said** | That children learn                                                                                                                                                                      | That Wraggies **caused** it, unless the study was built to show that                                                                                                 | That marks will rise for another child                                                                                                                  |

### Stop rules for part D

Stop for that child at once if the child is upset or says no, or if the parent withdraws. Stop the whole study, and tell the founder, if:

- data is seen by someone who should not see it, or is collected without consent;
- wrong teaching or wrong marking reached a child;
- the Brain's stopping rules did not work, or children seem to be harmed or pushed;
- the version changed during the study in a way that spoils the comparison;
- someone wants to change the plan after seeing the results.

A stopped study is reported, with the reason. What happens to the study's data then follows the consent and the lawyer's advice. **The parent's standing right stays, always:** a parent can download or delete the child's data at any time, during a study, after it stops, or after leaving it. No study rule may take that away or delay it.

**If a child says something worrying about safety:** the lawyer and researcher must write down beforehand who acts, and how. That plan does not exist yet.

## Open: for the founder and the researcher

Every line is a **proposal or a question. Nothing is decided, and no number is suggested as a target.**

| Open question                                                      | Our proposal                                                            | Who decides         |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------- |
| Which topic first in D2?                                           | Grade 6 fractions, because the Brain is most complete there             | Founder, teacher    |
| How many children?                                                 | None proposed. It must be worked out from the design                    | Researcher          |
| How big a change is worth calling improvement?                     | None proposed. Fix it before the study starts                           | Researcher, teacher |
| When is "later"?                                                   | At least as long as the app's own memory checks. The exact time is open | Researcher          |
| Who writes the before and after questions?                         | Not Claude alone, and not the questions children practise with          | Researcher, teacher |
| Is there a group to compare with, and is it fair to them?          | Yes for D2 and D3; they could get Wraggies afterwards                   | Researcher, ethics  |
| Which levels of error or "we don't know" are acceptable in part B? | None proposed                                                           | Founder, researcher |
| How much agreement between teachers is enough in part C?           | None proposed                                                           | Researcher          |
| May the use of the app be measured at all?                         | Only if a named question needs it                                       | Lawyer, founder     |
| Who is independent enough to judge?                                | Someone who did not build Wraggies and earns nothing from a good result | Founder             |

**Sources:** LE9 sections 4, 8, 9 and 10, LE9-AC12 and LE9-AC13; `docs/standards/educational-standards.md` section 2; FD-0004, FD-0013, FD-0030, FD-0068. Private research (#52) was not read for this page. An independent researcher should compare the two.
