# Stage 49: The Learning Brain, proven on Grade 6 fractions

Status: **plan, waiting for the founder's approval.** Nothing is built yet.

## 0. The founder's direction (8 December 2026)

- **The ambition:** Learners should do much of what parents pay a tutor for: find out what the
  child understands, find the real reason they struggle, explain it in a way that works for
  them, check they can do it alone, check they remember it, prepare them for tests, and tell the
  parent only what matters. "Parents pay a subscription, so it must be worth it."
- **Launch approach:** make the intelligence excellent on one example, Grade 6 fractions, while
  the underlying design works for every subject and Grades 1-7.
- **No AI marking for now.** Marking stays with code (for certain answers) and the parent (with
  the marking guide).
- **Most important to the founder:** "If they struggle with a question and don't get the correct
  answer, we should help them and let them try again. They need to understand."
- **Approved the same day:** Stage 48a (Grade 7 written answers) as built; substance abuse stays
  out of Life Orientation written questions; the 1836 / 1834 slavery date goes to the teacher.
- **48b and 48c (written answers for Grades 4 and 5) are paused** while we go deep (my reading of
  "most of what I suggested should be implemented"; please correct me if you want them first).

## 1. The promise, in one sentence

> Know what to learn. Understand it. Remember it. Master it.

What makes the subscription worth it, in what a parent can see:

1. **"We found it."** What the child could not do, and the likely reason (for fractions: the
   named mix-up or the missing earlier skill).
2. **"We taught it."** Which explanation the child had, and when one did not work, the
   different one we tried.
3. **"They can do it alone."** Right answers with no help, on kinds of questions they had not
   just practised.
4. **"They still remember it."** The same skill checked again a week later.
5. **"They can use it."** The skill used in a different kind of problem (a story, money,
   measuring, a number line).

All of it with "how sure we are" and "after practice", never "because of Learners".

## 2. What already exists (so we build on it, not start again)

| The tutor's job                 | Already built                                                                                | What this stage adds                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Work out what the child knows   | Fractions check-up; a skill map of 10 skills with the earlier skills each depends on         | The same evidence record for every subject (section 4)                                   |
| Find the real reason            | 18 named fraction mix-ups; "go back a step" to an earlier skill                              | Mix-ups used **while the child is answering**, not only in the report                    |
| Explain it                      | Fraction lessons; the step-by-step tutor for maths; a hint and a "why" on every tap question | **Help, then try again** after every wrong answer, in every subject (section 3)          |
| Change the approach             | "Learn it another way" (a second lesson)                                                     | Hands-on fraction pieces and "show me" activities; choosing the approach that worked (5) |
| Check they can do it alone      | "Practise on my own"; help is never counted as evidence                                      | Kept                                                                                     |
| Check they remember             | Re-check the next day and about a week later; memory challenges                              | Kept, and made one of the four levels (section 4)                                        |
| Check they can use it elsewhere | Not yet                                                                                      | **Transfer** questions for fractions (section 6)                                         |
| Plan the learning               | Study plans, daily missions, the calendar, "Ready for the test?"                             | A weekly rhythm in the missions: learn, practise, strengthen, remember, show (section 7) |
| Tell the parent what matters    | Fractions report; test results; "Help tonight"; phone notifications                          | A short weekly report and "this needs you" notes (section 8)                             |

## 3. Help, then try again (every subject, every practice)

**Today:** after a wrong answer in practice the child sees the right answer, the "why", and for
maths a "Show me how" button. Then the next question. The child never gets to try again.

**New:** a wrong answer starts a short help ladder. The child always gets to finish with a
right answer they worked out themselves.

| Step                   | Maths (questions made by code)                                                                                                                                                                                 | Other subjects (tap questions)                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1st wrong answer**   | "Not quite. Let's look again." A hint aimed at **the mistake made**: if the answer points to a named mix-up, its kind explanation and picture; otherwise the question's hint. **Try the same question again.** | The same: if the wrong choice is linked to a mix-up, its explanation; otherwise the question's hint. The wrong choice is greyed out. **Try again.**                |
| **2nd wrong answer**   | The step-by-step tutor shows how to work it out, then a **twin question** (same kind, new numbers made by code) to try on their own.                                                                           | The "why" explanation (and for reading questions, the line of the passage that holds the answer), then a **twin question** on the same objective, if there is one. |
| **Twin wrong as well** | The worked answer, kindly. "This one is tricky. We'll come back to it." The skill is put first for next time.                                                                                                  | The same.                                                                                                                                                          |

Rules:

- **Only the first try counts as evidence** of what the child can do alone. Tries after help are
  recorded as "got it with help", which tells the Learning Brain something different and useful:
  the child is learning, but not independent yet.
- **At most two extra tries per question**, so a child is never stuck in a loop. "Show me the
  answer" is always there for a child who has had enough.
- **No help during "show what you know" moments:** practice tests, mastery challenges and
  re-checks stay without help (that is what makes them honest). Instead, they end with
  **"Let's look at the tricky ones"**: each wrong answer gets the help ladder afterwards.
- **XP:** a right answer after help still earns the usual session XP (effort counts), within the
  daily cap. No extra XP for retries, so there is no reason to guess on purpose.
- **Grades 1-3:** the same ladder with fewer words: the picture and "Try again", read-aloud
  later.
- **Written answers** (typed, marked by the parent) are not part of the ladder: the app cannot
  tell they are wrong. The parent's marking guide already shows the right points.

## 4. The Learning Brain: what the app knows about each child

One record of **evidence** per child and skill, used by every part of the app (practice,
missions, study plans, tests, reports). For fractions a "skill" is one of the 10 fraction
skills; for every other topic it is the ATP objective (until a teacher-reviewed skill map exists
for it).

**What it stores (all facts, no labels):** each answer with the date, the kind of question,
first try or after help, the help shown, the mix-up it points to, the explanation or teaching
approach seen just before, and which step it came from (practice, re-check, test). Almost all of
this is stored already; the new parts are the try number, the help shown and the approach.

**The four levels, worked out from the evidence (words the parent sees):**

| Level                  | Means                                                                      | Evidence needed (first guesses, in one rules file)                                    |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1. **Getting it**      | Understands the explanation; right with help                               | Right after help on at least 3 questions                                              |
| 2. **Can do it alone** | Right on the first try, no hints, on kinds of questions not just practised | The existing "Strong" rule: 5+ first-try answers on 2+ days of 2+ kinds, 80% right    |
| 3. **Remembers it**    | Still right about a week later without being retaught                      | The existing later re-check: 2 of 3 right, at least 6 days after level 2              |
| 4. **Can use it**      | Uses the skill in a different kind of problem                              | 2 of 3 transfer questions right on the first try (fractions only at first, section 6) |

- **Never from one session**, and "Not enough evidence yet" whenever the rules are not met (as
  today).
- **A level can go down** (a forgotten skill goes back to "Can do it alone" and gets a short
  round). The child never sees it go down; they see "Let's keep this one strong".
- **No "learning style" labels.** The app never calls a child "a visual learner". It only notes,
  per skill, which explanation was followed by better first-try answers (section 5).
- **Other subjects:** the same levels, with the questions they have (no mix-up detection where
  the questions have no named mix-ups, and no level 4 until transfer questions exist).

## 5. Teaching in a different way (fractions first)

Four approaches. The app tries another when one does not lead to better first-try answers.

| Approach           | What the child does                                                                                                                              | Exists?                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| A. **Pictures**    | Fraction bars, pieces of bread, a number line, shown step by step                                                                                | Yes (lessons)                                     |
| B. **Hands-on**    | Drag, split and colour fraction pieces; put two fraction strips side by side to compare                                                          | **New**: drawn by our own code, big touch targets |
| C. **Small steps** | The method broken into one idea per screen, the child doing each step                                                                            | Partly (the tutor); made interactive              |
| D. **Show me**     | The child builds the answer: splits a bar into equal parts, shades 3/4, marks 2/3 on a number line. The code checks it (no handwriting reading). | **New**                                           |

Choosing: the first lesson uses A. If the re-check shows the skill still needs work, the next
round uses an approach the child has not had for that skill (B, then C, then D). The record keeps
which approach came before progress, **per skill**, and the next skill starts with the approach
that worked last time; it never stops offering the others.

All new lessons and activities are drafts in English and Afrikaans, for a teacher to review.

## 6. Transfer: using it somewhere new (fractions)

New question kinds for each of the 10 skills, made by code (so the numbers and answers are
always right): stories in South African settings (sharing a loaf, a taxi fare, a soccer match),
measuring and money, number lines, and "which is the odd one out". A transfer question is never
the kind the child just practised. Drafts, for a teacher to review. No CAPS requirement is
invented: these practise the same ATP objectives, in different forms.

## 7. The weekly rhythm (inside the daily missions)

The missions already choose each day's steps. They will follow a flexible rhythm:

| Day       | Usual step                                                        |
| --------- | ----------------------------------------------------------------- |
| Monday    | **Learn:** a new skill or "in class now" topic                    |
| Tuesday   | **Practise:** with help, then alone                               |
| Wednesday | **Strengthen:** the other approach for anything still tricky      |
| Thursday  | **Remember:** short questions on earlier skills that are due      |
| Friday    | **Show what you know:** no help, then "the tricky ones" with help |
| Weekend   | Nothing required. The app updates next week's plan                |

It bends to the child: a quick learner moves on, a test on the calendar comes first, missed days
are never punished, and the parent's study days and minutes still decide how much.

## 8. Telling the parent what matters

- **A weekly report** (a page, plus one free phone notification if the parent wants it):
  "This week: what Lerato learnt, what she can now do alone, what she still remembers, one thing
  to try together." Words first, numbers only with enough evidence, "how sure we are".
- **"This needs you" notes**, only on clear evidence over time:
  - stuck on a skill after three rounds (exists: "a teacher could help find out why");
  - a skill from an earlier grade seems to be the real gap;
  - many "I'm not sure yet" answers or sessions stopped early, **over at least two weeks**, as a
    gentle "you might want to check in", never a label such as "struggling" or "losing
    confidence".
- Nothing is sent by paid email or SMS.

## 9. Proving it works: the pilot (a plan only, not run in this stage)

A written pilot plan, for later: children with a fraction gap, a starting test marked
independently, about four weeks of Learners, a test on unfamiliar questions, a retention test a
few weeks later, a comparison group, and a record of how much parents had to do.

**It cannot start until** (flags, not decisions):

1. **South African hosting** is in place (real children's data; CLAUDE.md rule). This costs
   money: see `docs/decisions/hosting-and-email.md`.
2. **The lawyer** has seen the consent for a study and the Learning Brain (profiling children,
   open question 84).
3. **A teacher** has reviewed the fractions content (the 24g review pack, on hold).

## 10. Built in parts, with a report and a stop after each

| Part    | What                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| **49a** | Help, then try again: the ladder in all practice, every subject, English and Afrikaans; records try number and help shown |
| **49b** | "Let's look at the tricky ones" after practice tests, mastery challenges and re-checks                                    |
| **49c** | The Learning Brain: the four levels from the evidence, for every subject; data inventory, download, delete, family tests  |
| **49d** | Fractions: hands-on pieces (B), interactive small steps (C) and "show me" (D); choosing the approach                      |
| **49e** | Fractions: transfer questions and the "Can use it" level                                                                  |
| **49f** | The weekly rhythm in the missions; the weekly parent report and "this needs you" notes                                    |
| **49g** | Acceptance tests with made-up children (each tutor job above proven by a test), browser tests, the written pilot plan     |

Each part: build, all checks (`npm run ci`), report, **stop for approval**.

## 11. Privacy (POPIA)

- The Learning Brain is a profile of a child's learning. It holds **evidence**, not judgements
  about the child. Parents can see it (the report), download it and delete it, as with all
  child data today.
- New stored fields (try number, help shown, approach seen) go in `docs/data-inventory.md`.
- No free text, no new personal details, nothing sent outside our server, no AI service.
- **For the lawyer (new open question 84):** is a per-child learning profile "profiling" of a
  child under POPIA, and what must the privacy notice say? What consent does a pilot study need?

## 12. Not in this stage

AI marking or AI explanations; handwriting or drawing recognition; learning-style labels; any
comparison with other children; other subjects' skill maps and mix-ups (they come after the
fractions example is proven, one subject at a time, with a teacher); subscription and payments.

## 13. What is uncertain

- **All rule numbers are first guesses** until real children use it (and a teacher looks).
- **The twin question** in non-maths subjects depends on there being another question on the
  same objective; some objectives have only two or three. Where there is none, the ladder ends
  with the explanation.
- **Retrying a tap question** can turn into guessing (with 4 choices, the third try is easy).
  That is why the second try is a different (twin) question, and why only the first try counts.
- **Whether it works** can only be shown by the pilot.

## 14. Decisions for you

1. **The help ladder** (section 3): hint and the same question again, then the explanation and a
   twin question, then the answer and "we'll come back to it" (suggested)?
2. **Only the first try counts** as "can do it alone"; tries after help count as "getting it"
   (suggested)?
3. **The order of parts** (49a first, so every child in every subject gets help straight away)
   (suggested)?
4. **48b and 48c stay paused** until Stage 49 is done (suggested)?
5. **The weekly report:** Sunday evening, as a phone notification the parent can switch off
   (suggested)?
6. **Cost:** none for building. The pilot will need hosting, the lawyer and a teacher (all
   already on your list); I will cost them in the pilot plan.

## 15. Founder's answers (8 December 2026)

"Yes on all. Remember we need insane accuracy. This app should really help kids develop." So:
the help ladder as in section 3, only the first try counts, 49a first, 48b and 48c paused, the
weekly report on Sunday evening.

## 16. As built: 49a, help then try again

**Where it works:** everyday practice in every subject (maths made by code, and tap questions
in every subject, English and Afrikaans), quick practice, puzzles, today's mission, and the
Grade 6 fractions "practise with hints" and "practise on my own". **No help** in memory and
mastery challenges, practice tests, check-ups and "show what you learnt" (they find out; 49b
adds "Let's look at the tricky ones" after them).

**What the child sees after a wrong first answer:**

1. **"Not quite. Have another look."** What they said ("You said 3/8."), then help aimed at the
   mistake: in fractions, the mix-up explanation when the answer shows one (for example "adds
   the tops and the bottoms"), otherwise the question's hint; in tap questions, the hint; in
   maths, "Show me how" (a worked example of a _similar_ question, never this one). A wrong
   one-tap choice is greyed out and crossed through. **The same question again.**
2. Wrong again: **"Here's how it works."** The right answer and the worked step for the first
   question, then **"Now try this one on your own."** A **twin**: the same kind of question with
   new numbers (made by code), or another question on the same objective. A twin is never the
   same question; the app first looks for one with a different answer that is not one of the
   first question's choices, and only relaxes this when none turns up. In fractions a twin is
   never a re-check question (those are kept to see what stuck).
3. Twin right: "Well done! You did that one on your own." Twin wrong: the answer and its
   explanation, kindly: "This one is tricky. Let's keep practising it."

- **"Show me the answer"** is always there during help; it ends the help at once.
- **When a retry would only be a guess** (true or false, one choice left, two things to order
  or match), the app skips step 1 and goes straight to the explanation and a twin.
- **"I'm not sure yet"** in fractions practice also opens help (with nothing greyed out).
- **The answer never reaches the phone while a try is open.** It is kept on the server.
- **Only the first try is evidence.** Mastery, levels, scores, the parent report, stars and XP
  use the first try exactly as before. Tries after help are stored apart (`help_tries`), one
  per step, in the parent's data download, deleted with the child.
- The results screen adds "You worked out 2 more with help." when the child did.

**Different from the plan (section 3), on purpose or for later:**

- "We'll come back to it. The skill is put first for next time" became "Let's keep practising
  it": putting a skill first belongs to the Learning Brain (49c).
- For reading questions, showing _the line of the passage that holds the answer_ is not built:
  the questions do not yet record which line that is. Suggested for 49c or a content pass.
- Grades 1-3 use the same short words as everyone; read-aloud of the help is later (as planned).
- "Got it with help" is recorded but not yet used anywhere (49c uses it).

**Tests:** help rules and safety in `src/practice/help.db.test.ts` (13 tests) and
`src/diagnosis/checkup-help.db.test.ts` (11 tests: no answer leaked, evidence unchanged, fair
twins, "Show me the answer", the last question, another child, a second tap, a greyed-out
choice, check-ups without help); the family security suite (another child can neither see nor
try); the data download; browser tests for maths, tap questions and fractions practice, with
screenshots `docs/screenshots/stage49-*.png`.
