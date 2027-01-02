# Stage 49b: understanding WHY a child gets fractions wrong, and teaching the idea

Status: **version 2 confirmed by the founder (8 December 2026). Part 49b-2 (the evidence rules)
approved. Part 49b-3 (the draft teaching content) has had two reviews; revision 2 (section 16)
is built and waiting for the founder's review. 49b-4 is not authorised. Nothing new reaches
children or parents.** Version 1 was reviewed the same day: the direction and scope
were approved, with the decisions and corrections now written in (section 0).

Scope: **Grade 6 fractions only.** No other grades or subjects. Other subjects keep today's
help.

> **The central test (founder):** if a Grade 6 child gets a fraction question wrong, can
> Learners work out what they may not understand, teach that concept in a way the child can
> actually follow, and later show independent evidence of improvement?

**The standard:** clear, understandable teaching; useful evidence about the child's reasoning;
supported progress kept apart from independent understanding; a cautious, explainable
diagnosis; honest "not enough evidence"; and evidence of improvement later. **Weak evidence
must never produce a confident conclusion.**

---

## 0. The founder's decisions on version 1 (8 December 2026)

| #   | Point                              | Decision                                                                                                                                     |
| --- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Teaching organised around 8 ideas  | **Approved**, but a mix-up can point to **more than one** idea (section 3.2); the 8 ideas stay drafts until a qualified teacher reviews them |
| 2   | Reasoning Capture in practice only | **Approved.** Friendly, neutral, never feels like a test of the explanation; always skippable                                                |
| 3   | Limits per session (2 / 2 / 1)     | **Approved.** After the limits, respond gently and come back to the idea in a later session                                                  |
| 4   | Teacher review                     | **Required:** a qualified South African Grade 6 Mathematics teacher, not yet named. Nothing new reaches children before their approval       |
| 5   | "Getting it" without a lesson      | **Approved.** A lesson is never a prerequisite for showing understanding                                                                     |

Corrections asked for, and where they are now handled:

- **A.** One right idea check never establishes a calculation slip: section 5.2 and case A in
  3.3.
- **B.** Speed alone never means guessing: sections 4.2 and 3.3 (case D).
- **C.** Overlapping cases: one clear rule, never two explanations to a parent (3.4).
- **D.** No pretending a question can tell two mix-ups apart when it can't (5.3).
- **E.** Explanation B must be a genuinely different way of seeing the idea (6.2).
- **New:** prove the teaching is working: the five-moment evidence record (section 7).

**Release rule (founder):** the developer may build and test with made-up children and
synthetic records. **No new child-facing teaching, Reasoning Capture or parent-facing
diagnosis is released** until its content and rules have been reviewed and approved (8.4).

## 1. Where we start (already built)

- **The one rule** for independent or supported answers (`src/learning/independence.ts`).
- **The Learning Brain foundations** (`src/learning/brain.ts`): per skill, what the child
  did, what the answers show, what we can say (provisional level, what is missing, how sure,
  slips apart from a pattern, a later check, the next step); the parent page "What Learners
  knows"; the "Never gave up" sticker. These stay as they are.
- **Fractions content:** 6 Grade 6 skills plus 4 earlier-grade skills with "needs first"
  links; 18 named mix-ups with parent explanations; 60 question kinds (idea, calculation,
  word problem, mix-up check); 40 picture lessons (fraction strips, hundred grids, dots).
- **Today's help (49a)** gives a sentence about the method. The founder tested it: it did not
  teach the idea. For fractions it is replaced by sections 5 and 6.

## 2. The flow in one picture

_Wrong answer -> (sometimes) "How did you work that out?" -> a short question that tests the
possible missing idea -> if the gap shows, teach the idea with pictures -> check the idea ->
back to the original question -> a new question on another day, with no help -> later again._

## 3. The learning-evidence model

### 3.1 Four things the Learning Brain knows, per skill

| Layer                          | What it holds                                                                          | Counts towards levels? |
| ------------------------------ | -------------------------------------------------------------------------------------- | ---------------------- |
| **What the child does**        | answers, tries, help asked for, explanations seen, lessons, sessions                   | no                     |
| **How the child thinks** (new) | reasons the child chose, idea-check results, repeated answer patterns                  | no (clues only)        |
| **What the child understands** | independent evidence, and conclusions drawn from it: level, and **why it may be hard** | yes (independent only) |
| **What the child needs next**  | the next explanation, check or practice, with the reason                               | no                     |

### 3.2 Ideas, with a flexible link to mix-ups (decision 1)

Teaching is organised by **idea**. A mix-up has **one or more possible ideas** behind it,
each marked _main_ or _also possible_; the diagnostic question tries to tell them apart.
**All of this is a draft for the teacher to check for accuracy and completeness.**

| Idea                                                    | Main for                                                                  | Also possible for                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **I1 What the top and bottom numbers mean**             | adds tops and bottoms; bigger bottom = bigger fraction; upside down       | part to part; per cent from the digits                            |
| **I2 Same amount, different pieces** (equivalence)      | adds the same number to top and bottom; changes only one number           | no common bottom number; comparing by the numbers only            |
| **I3 Only same-size pieces can be added or taken away** | no common bottom number                                                   | adds tops and bottoms                                             |
| **I4 A mixed number is wholes and parts**               | drops the whole; converting wrongly; takes away backwards                 | -                                                                 |
| **I5 A fraction of an amount**                          | only divides; multiplies by the bottom; swaps the numbers                 | upside down                                                       |
| **I6 Per cent means out of 100**                        | per cent from the digits; per cent as a plain number                      | -                                                                 |
| **I7 A part of the whole, not part to part**            | part to part                                                              | adds tops and bottoms                                             |
| **I8 What the story asks** (word problems)              | stops after the first step; answers a different question; wrong operation | any mix-up in a word problem (it may be the story, not the maths) |

Example: 1/2 + 1/4 = 2/6 may mean the child doesn't know what the numbers mean (I1), or knows
that but thinks fractions add like whole numbers (I3). The diagnostic question is chosen to
separate them (5.3).

### 3.3 Why it may be hard: four possible cases

Worked out per skill from **independent** evidence and idea checks, **across several questions
and days**, never from one answer or one check. Each needs **all** its conditions; first
guesses, to be calibrated and checked by the teacher.

| Case                                                 | Rule                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Understands the idea, makes calculation slips** | 3+ wrong answers that match no mix-up, on 2+ days; **and** 3+ idea answers or idea checks on that skill's ideas, on 2+ days, at least 3 in 4 right; **and** no likely mix-up. (One right idea check is never enough: see 5.2.)                                               |
| **B. The meaning of the numbers is not there yet**   | a mix-up whose main idea is I1 or I7 is "likely" (existing rule: 2+ times, 2+ kinds, 2+ days); **and** 2+ idea checks for I1/I7 wrong, on 2 different days                                                                                                                   |
| **C. Can do the steps, not yet why they work**       | 4+ independent calculation answers, at least 3 in 4 right; **and** 3+ independent idea answers or idea checks, under half right; over 2+ days; **and** the wrong idea answers do **not** fit case B                                                                          |
| **D. Guessing or unsure**                            | in recent independent answers, on 2+ days: 3+ "I'm not sure yet" or "I guessed", **or** wrong taps spread over 3+ different mix-ups with none repeating. **Speed is only a supporting signal** (decision B): a fast answer never counts on its own and never triggers case D |

A reason the child chose can **start** an idea being checked. It never **confirms** a case.

### 3.4 When cases overlap (decision C)

- **Exactly one case met:** it is shown (with how sure and the evidence).
- **More than one met, or the evidence fits more than one** (for example C's "steps right,
  ideas wrong" also partly fits B): **nothing is shown as the reason**. The parent sees "Not
  enough evidence yet to say why"; Learners plans a check that could tell them apart (5.3).
- **None met:** "Not enough evidence yet to say why."
- A parent never sees two explanations for one skill. A test walks every combination.

### 3.5 Independent, supported and delayed evidence

| What happened                                                   | Kind                     | Counts for levels / cases?                                             |
| --------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------- |
| First try, no help, new question                                | independent              | yes                                                                    |
| A reason the child chose                                        | **said** (a clue)        | **never**                                                              |
| Idea check **before** any teaching, in "practise on my own"     | independent              | yes (as an idea answer)                                                |
| Idea check in "practise with hints", or **after** teaching      | supported                | no (shows learning)                                                    |
| Retry of the original question after teaching                   | supported                | no                                                                     |
| New question on **another day**, no teaching of that idea since | independent, **delayed** | yes; needed for "remembers it", for improvement and for "grown out of" |

- "Said" is added to the one rule in `independence.ts` as a kind that is never independent.
- **Getting it** (decision 5): right on 3 different questions on 2 days, with or without
  help; **no lesson needed**. Levels: _getting it_ (can do it with guidance), _can do it
  alone_ (right on new questions alone), _remembers it_ (alone after a delay), _can use it_
  (alone in a different kind of problem; needs transfer questions, a later part).

## 4. Reasoning Capture (decision 2)

### 4.1 What the child sees

> **How did you work it out?**
> Every way of thinking helps me explain things better.
>
> - I added the top numbers and the bottom numbers.
> - I thought the bottom number had to stay the same.
> - I counted the pieces I could see.
> - I guessed.
> - I worked it out another way.
>
> [Skip]

- Neutral and friendly: no "wrong" on this screen, no red, no score, **no reaction to the
  choice** (Learners never says whether the reason was right). The next screen just carries on.
- **Tap choices only** (3-5, written for the kind of question), large buttons, "Read to me",
  English and Afrikaans. No typing, no voice, no chatbot.
- **Skip is always there**, costs nothing, and is recorded only so the question isn't asked
  again soon.

### 4.2 When it is asked

Only in **"practise with hints" and "practise on my own"**, after a wrong first try, when one
of these holds:

1. the answer fits **two or more mix-ups**, or a mix-up with **two possible ideas**;
2. it fits **no known mix-up**;
3. the **same mix-up the second time** on this skill;
4. a mix-up **not asked about** on this skill in the last 14 days.

Speed is **not** a reason to ask (decision B). **Never:** more than 2 per session, twice in
a row, after "I'm not sure yet", in check-ups or "show what you learnt", or about the same
idea twice in 3 days.

## 5. The diagnostic flow (after a wrong first try in practice)

### 5.1 Steps

1. Maybe ask "How did you work it out?" (4.2); the child may skip.
2. List the **possible ideas**: from the answer's mix-up(s) (main and also-possible), the
   reason, and this child's history.
3. Give **one idea check** that can tell them apart (5.3): a short question, usually with a
   picture, no help before it.
4. What happens next (5.2).

### 5.2 What one idea check can and cannot show (decision A)

- **Wrong, with the answer the suspected idea predicts:** "the gap showed in this check". The
  idea is taught (section 6). This is still **one** piece of evidence: a case needs the rules
  in 3.3.
- **Right:** "**the suspected gap was not shown in this check**". Nothing more. It is **not**
  called a slip (the child may have guessed the check). The child sees the worked step for the
  original question and retries it; the idea stays open and is checked again in a later
  session. It is set aside only after **2+ right idea checks on 2 days**.
- **Wrong in another way:** recorded, nothing concluded, the short help.
- **Guessing or unsure** (the child said so, or chose "I guessed"): we do not yet know why.
  Learners first **checks** the earlier skills this one needs (a short question each, no help
  before it). An earlier skill is taught only if that check shows a gap; otherwise Learners
  goes back to the original with a picture explanation. It never assumes an earlier skill is
  the problem (founder review of 49b-3).

### 5.3 Telling mix-ups apart honestly (decision D)

- Before a check is shown, the code works out what **each** candidate idea's mix-up would
  answer, for these exact numbers. The check is used only if the candidates give **different**
  answers. One of them may be the right answer (49b-3): a child missing only that idea would get
  the check right, so a wrong answer still says which idea and a right one rules the other out.
- If two candidates give the same answer: try new numbers (up to 40 times), then **another
  kind of check or another representation** (a picture instead of numbers, a number line
  instead of strips).
- If nothing can separate them: **the check is not used to choose**. The record says "could not
  tell which idea", the child gets the explanation that covers both (or the more basic one,
  I1 before I3), and no case is concluded from it.
- Automated sweep (extends 49a): every check kind, 200 sets of numbers, with the share of
  sets that separate each pair listed for the teacher.

### 5.4 Limits (decision 3)

At most **2** reasoning questions, **2** idea checks and **1** full teaching sequence per
session. After that, a wrong answer gets the gentle short version ("That's a tricky one. Here's
how it works; we'll look at the idea again next time."), the worked step, and the idea is put
first in the next session. The child can always tap "Show me the answer".

## 6. Teaching the idea

### 6.1 The sequence

1. **Explain the idea** in 3-5 short screens: one sentence each, with a picture or number line.
2. **Check the idea** with a new idea-check question (not the sum).
3. Right: **apply it** to the original question (supported). Wrong: **explanation B** (6.2),
   then another check.
4. Still wrong after B: a kind stop ("This one is tricky. Let's come back to it tomorrow."),
   the answer shown, and the idea goes first in the next session, where the earlier skill is
   checked.
5. **On another day:** a new question on that idea, no help (section 7).

Word problems (I8) get story steps instead of "Read the story again": what happens in the
story (put together / taken away / shared / a part of something), what the question asks,
then the sum with a picture.

### 6.2 Explanation B must be genuinely different (decision E)

B approaches the idea from **another point of view**, not the same lesson with new artwork or
reworded sentences. Each idea's A and B are planned as two different ways of reasoning:

| Idea | Explanation A                                                                | Explanation B (a different way of seeing it)                                                                                 |
| ---- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| I1   | A bar cut into equal parts: the bottom says how many, the top how many taken | Sharing: 1 pizza among 4 friends gives quarters; more friends, smaller pieces (why a bigger bottom number is smaller)        |
| I2   | Strips: cut each half into 2 equal pieces, 1/2 becomes 2/4                   | A number line: 1/2 and 2/4 land on the **same point**                                                                        |
| I3   | Strips: make the pieces the same size, then count them                       | Units: "2 quarters + 1 quarter = 3 quarters", like 2 apples + 1 apple; halves and quarters are different units until changed |
| I4   | Pictures of whole bars and a part bar                                        | A number line counting on in wholes and parts; borrowing a whole as 4 quarters                                               |
| I5   | Share 12 sweets into 4 equal groups, take 3 groups                           | A bar model of the amount, cut into equal parts                                                                              |
| I6   | A hundred grid: 25 of 100 squares                                            | Money: 25c out of R1                                                                                                         |
| I7   | A picture of the whole group, the part circled                               | The same group as a bar: the part out of **all** the parts                                                                   |
| I8   | Act out the story with pictures                                              | Fill in a simple story frame: what we start with, what happens, what we are asked                                            |

The teacher judges whether each B really is a different way in (review point 6). Code can only
check that A and B use different representations and different screens; it cannot judge
"genuinely different", so this is a teacher check, said plainly.

## 7. Proving the teaching is working (founder's additional requirement)

Every time an idea is taught, Learners keeps a **teaching record** for that idea, with five
moments, so "shown a lesson, then got the next one right" is never mistaken for improvement:

| Moment                 | What is recorded                                                                                             | Kind of evidence           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------- |
| **1. Before teaching** | what the child could show **alone** on this idea before (independent answers and idea checks, with dates)    | independent (the baseline) |
| **2. During teaching** | which explanation (A, B), the idea checks and their results, whether the child stopped                       | supported                  |
| **3. Straight after**  | the retry of the original question                                                                           | **supported**              |
| **4. On another day**  | the first new questions on this idea, alone, with no teaching of it since                                    | independent, delayed       |
| **5. Later**           | a check 6+ days on (the "remembers it" rule), and later a different kind of problem (transfer, a later part) | independent, delayed       |

- **"Improved after teaching"** is only said when: moment 1 shows the gap (2+ independent
  wrong on the idea), **and** moment 4 shows 2 of the first 3 new questions right alone, on
  a different day from the teaching. Moment 5 then adds "and still could a week later".
- Moment 3 alone is never called improvement. If moments 4-5 are missing: "Taught on 3 Mar;
  not checked on another day yet."
- Always "after teaching", never "because of Learners".
- **Which explanation helped:** recorded per child and idea (A or B before moment-4 success).
  Across children it can later show which explanations work, once there are real children
  (the pilot, not now).

## 8. The parent page, privacy, and release

### 8.1 Parent-facing changes ("What Learners knows")

- **"How [child] seems to think":** reasons chosen and idea-check results, as counts. Clues,
  never labels.
- **"Why it may be hard":** at most **one** case (3.4), only when its rule is met, with how
  sure. Always in three separate parts, so the parent can tell what the app **observed** from
  what it **believes might be happening** (founder review of 49b-3):
  1. **What we saw** (facts only: counts and days);
  2. **What we think may be happening** (always tentative: "the answers so far suggest", "may",
     "appears to"; never the whole topic);
  3. **What Learners will do next.**
     Otherwise "Not enough evidence yet to say why. We have not yet seen enough to explain the
     wrong answers."
- **"What we taught and what happened":** the teaching record (section 7) in plain words, e.g.
  "Taught why the pieces must be the same size (pictures) on 3 Mar. On 5 Mar, on his own: 2 of
  3 new questions right. Not checked a week later yet."
- Wording rules (tested on every sentence the page can show): never "struggling",
  "mastered", "proven", "diagnosed", "we have identified"; no percentages; "we think",
  "often", "so far". No comparison with other children. A guide, not a diagnosis.

### 8.2 Privacy

- New stored data: the reason chosen (a fixed code or "skipped"), idea checks, teaching steps
  shown (idea, explanation A or B, results) and the teaching record. **No free text, no voice,
  no new personal details**, nothing sent outside our server, no AI service. All in
  `docs/data-inventory.md`, the data download, and deleted with the child.
- **For the lawyer (open question 84, now more pressing):** "how the child thinks" is a closer
  profile of a child's learning. It is used only to teach; parents can see, download and
  delete it; nothing outside the app is decided from it. Privacy notice wording and consent
  for a pilot need the lawyer.

### 8.3 Security

- Every new step is checked on the server: the session belongs to this child; a reason, idea
  check or teaching step is accepted only when that step is open for that question (kept on
  the server, as the 49a help is); one reason per answer (a database rule); right answers
  never reach the phone before the child has answered.
- Family tests: another family can neither see nor answer any of it; the parent page shows
  only their own child.

### 8.4 Release only after review (founder)

- All new content (ideas, explanations, idea checks, reasons, story steps) is stored as
  **draft**. In production, draft content is hidden (`ALLOW_DRAFT_CONTENT` is off, and the
  server refuses to start with it on unless deliberately overridden), so children see none of
  it until the teacher's approval moves it to approved.
- The new behaviour (Reasoning Capture, the diagnostic flow, the new teaching) and the new
  parent sections ("How [child] seems to think", "Why it may be hard", the teaching record)
  switch on **only where the content they use is approved**. With draft content they appear
  only in development and tests, with the prototype banner.
- Building and testing use **made-up children and synthetic records only**.

## 9. Content to write and the teacher review

| Content                                                              | Amount (about)                |
| -------------------------------------------------------------------- | ----------------------------- |
| The 8 ideas, one or two child-friendly sentences each                | 8 x 2 languages               |
| Mix-up to idea links (main / also possible)                          | 18 mix-ups                    |
| Explanations A and B per idea, 3-5 picture screens each (6.2)        | 16 x 2 languages              |
| Idea-check kinds (code makes the numbers and works out every answer) | 2-3 per idea, about 20        |
| Reasons in child language                                            | 18 + 2 general, x 2 languages |
| Story steps for word problems                                        | 15 word-problem kinds         |

The teacher review document (`docs/review/stage-49b-teacher-review.md`) covers the six review
points: the ideas are mathematically correct; the explanations are understandable to Grade 6
learners; the pictures communicate the concept; the diagnostic questions tell the mix-ups
apart; the Afrikaans is mathematically and linguistically right; the parent conclusions are
justified by the evidence. It is ready now as a frame with the rules and wording; the
explanations, pictures and checks are added to it as they are drafted, made from the content
files by a script (like the existing fractions review sheet), and given to the teacher as a
Word document.

## 10. Tests and acceptance criteria

### 10.1 Made-up children

| Child  | What they do                                                           | Learners must conclude                                                              |
| ------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Lindi  | Arithmetic slips on 3 days; idea checks right on 2 days                | case A only after both conditions; **not** after one right check                    |
| Lerato | One wrong sum, one right idea check                                    | "gap not shown in this check"; **no** case A                                        |
| Sipho  | 1/2 + 1/4 = 2/6 on 2 days, 2 kinds; fails I1 checks on 2 days          | case B, fairly sure; teaches I1                                                     |
| Ayanda | Sums right, idea questions wrong, 3 days, not fitting B                | case C; teaches the idea behind the step                                            |
| Naledi | Evidence fits both B and C                                             | **no** case shown; "not enough evidence yet to say why"; a separating check planned |
| Musa   | Many "not sure" and "I guessed", scattered wrong taps                  | case D; starts with the earlier skill                                               |
| Tumi   | Very fast answers, all right                                           | **no** case D (speed alone never counts)                                            |
| Thandi | Says "I added the tops and bottoms", passes the I1 check               | no case B; the idea stays open, not concluded                                       |
| Kea    | Taught I3; right on the check after teaching; wrong alone 2 days later | moment 3 is not improvement; "not improved yet"; I3 first next session              |
| Palesa | Taught I3 with A, wrong; B, right; alone on another day 2 of 3 right   | "improved after teaching"; B recorded as the explanation before success             |
| Bongi  | Skips every reasoning question                                         | never penalised; at most 2 per session; diagnosis from answers only                 |
| Zola   | One wrong answer in one session                                        | no case; "not enough evidence yet to say why"                                       |
| Kgosi  | A check where two mix-ups give the same answer for every number set    | check not used to choose; "could not tell which idea"; no case from it              |

### 10.2 Acceptance criteria (automated unless marked)

1. A reason never counts as independent evidence and never confirms a case.
2. Reasoning questions follow 4.2 exactly; skip always possible and costs nothing; no reaction
   to the reason chosen.
3. One right idea check never gives case A; one wrong idea check never gives case B on its own.
4. Speed never triggers a reasoning question or case D by itself.
5. At most one case per skill; overlapping evidence gives "not enough evidence yet to say why".
6. A check is used to choose between ideas only when it separates them for those numbers.
7. A failed check leads to explanation A, a new check, then the original question; a second
   failure to explanation B, which uses a different representation and different screens.
8. Limits per session hold (2 / 2 / 1), with the gentle wording after them.
9. "Improved after teaching" needs moments 1 and 4 as defined in section 7; moment 3 is never
   called improvement.
10. Parent wording: no banned words, no percentages, over every sentence the page can show.
11. Rewards unchanged: XP and the sticker never depend on reasons, checks or teaching.
12. With draft content and `ALLOW_DRAFT_CONTENT` off, none of the new screens or parent
    sections appear (release rule).
13. Family tests, data download and delete cover every new record.
14. Browser test of the whole flow with made-up data, with screenshots.
15. **By hand:** the founder, then the teacher, work through each idea's teaching and judge
    whether it actually explains the idea and whether B is a different way in.
16. **On a phone (49b-4, founder instruction):** the I3 explanation B number lines (eighth-jumps
    with small labels) and the I4 number lines to 4 are checked on a real phone screen: every
    label readable and no jump hidden. Recorded now; not started.
17. Only a wrong idea check that shows the suspected mix-up counts as evidence; a check from a
    review-only kind never counts; case D says "unsure" or "guessed" only when recorded.

## 11. Built in parts, with a report and a stop after each

| Part      | What                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **49b-2** | The evidence model: ideas with flexible links, "said" evidence, idea checks, the four cases, overlaps, the teaching record (rules + tests) |
| **49b-3** | Content drafts (section 9); the separation sweep; the teacher review document filled in and made into Word                                 |
| **49b-4** | Reasoning Capture and the diagnostic flow on the child's screens (EN/AF), records, inventory, family tests                                 |
| **49b-5** | Teaching the idea (A, B, checks, limits), replacing today's fractions help; delayed checks in later sessions                               |
| **49b-6** | Parent page changes; the release rule; acceptance tests; browser test and screenshots; full checks                                         |

The later Stage 49 parts (main plan section 19.7) come after this.

## 12. For the founder's final review

Nothing new to decide; please confirm this version so the build can start with 49b-2. Two
things to know:

- **Finding the teacher** is on the critical path: everything can be built and tested before
  the review, but children see nothing new until it is done. The costed teacher plan
  (`docs/review/teacher-review-plan.md`) can be reused for this smaller review.
- **The lawyer question** (profiling, 8.2) should go to the lawyer with the next batch.

## 13. As built: part 49b-2, the evidence rules (8 December 2026)

Rules and tests only. No screens, no database changes, nothing shown to a child or a parent.

| File                              | What it holds                                                                                                                                                                             |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/learning/fractions-ideas.ts` | The 8 ideas (draft), the main / also-possible link for all 18 mix-ups, reason codes and the ideas they point to, `possibleIdeas`                                                          |
| `src/learning/independence.ts`    | The one rule gains "said" (a reason chosen) and "after teaching": neither is ever independent                                                                                             |
| `src/learning/why.ts`             | The four cases and the overlap rule (`whyHard`), what one idea check means, when a suspected idea is set aside, honest separation, when to ask "How did you work it out?", session limits |
| `src/learning/teaching-record.ts` | The five-moment teaching record and "improved after teaching"                                                                                                                             |

Every number is in `WHY_RULES` or `TEACHING_RULES` with the date it was set. Tests use the made-up
children of 10.1 (Lindi, Lerato, Sipho, Ayanda, Naledi, Musa, Tumi, Thandi, Kea, Palesa, Bongi,
Zola, Kgosi) and cover acceptance criteria 1-6, 8 and 9 at the level of rules; the rest need the
screens (49b-4 to 49b-6).

**Every combination of four children** (one per case) was run through the overlap rule. The
results, kept in a test so any change shows up:

| Evidence from                    | Shown                       | Why                                                                     |
| -------------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| one child alone                  | that child's case           |                                                                         |
| slips + meaning                  | meaning                     | a likely mix-up rules out "slips"                                       |
| slips + steps                    | not enough evidence         | the right and wrong idea answers mix to about half: neither rule is met |
| meaning + steps                  | meaning                     | the wrong sums mean the steps are no longer mostly right                |
| steps + unsure                   | unsure                      | "not sure" answers count as not right, so the steps rule is not met     |
| slips + unsure, meaning + unsure | not enough evidence (mixed) | two rules met: neither shown                                            |

Two behaviours for the teacher to judge: an "I'm not sure yet" answer counts as a not-right answer
in the other rules; and with no speed input at all, a very fast child is never called a guesser.

## 14. As built: part 49b-3, the draft teaching content (8 December 2026)

Content and review documents only. No child screens, no database changes, nothing released: the
content file's status is `draft`, and `releasable()` says no until it is `approved`.

| What                                                                                                                                   | Where                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| The 8 ideas in child language; explanations A and B (35 screens); idea-check wording; reason choices; messages, EN and AF              | `data/diagnostics/grade6_fractions_ideas.json` (checked by `src/learning/idea-content.ts`) |
| Pictures (strips, number lines, pizzas, groups, marbles, bar models, hundred grid, story frames), drawn as plain SVG on our own server | `src/learning/idea-pictures.ts`                                                            |
| 17 kinds of idea check: code makes the numbers, the right answer, and each mix-up's answer                                             | `src/learning/idea-checks.ts`                                                              |
| The separation sweep (200 sets of numbers per check)                                                                                   | `separationSweep` in `idea-checks.ts`; results in the content review sheet, section 4      |
| Content review sheet with every picture (generated)                                                                                    | `docs/review/stage-49b-content.md`, `docs/review/stage-49b-pictures/`                      |
| Teacher review document in Word (frame, decisions, content)                                                                            | `docs/review/word/13-grade6-fractions-ideas.docx` (`npm run review:ideas`)                 |

Changes to 49b-2 made here: a check may separate two ideas when one of them predicts the right
answer (5.3); three reason codes were added for mixed numbers, per cent and word problems.

**What the tests check:** both languages everywhere; B never uses the same kind of picture as A;
every fraction label matches its picture; every check's right answer is worked out a second,
separate way over 200 sets of numbers; no wrong choice equals the right answer; every check can
show its own idea's gap in at least 8 of 10 sets; the honest limits below; no reason or message
judges the child; the review sheet is up to date.

**Honest limits found by the sweep (draft 1; see section 15 for the revision):** no check yet
tells I3 from I7, or I1 from I6; I1 and I5 were told apart in about 6 of 10 sets of numbers; in
the left-over word problem, the story mix-up and the "fraction of" mix-up gave the same answer in
about a third of the sets. In those cases Learners says it could not tell which idea and teaches
the more basic one.

**Not drafted:** separate story steps for each of the 15 word-problem kinds (section 9): one
general way (I8) is drafted instead, and the teacher is asked whether that is enough.

## 15. 49b-3 revision after the founder's review (8 December 2026)

The founder reviewed the Word document: a worthwhile draft, **not approved for 49b-4**. Changes:

| Founder point                                                                      | What changed                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `I3_which_change` cannot separate I2 from I3 (changing the pieces needs I2 itself) | Its I2 prediction is removed. A wrong answer there is recorded as unclear between I2 and I3. The sweep now lists I2 and I3 as "cannot tell apart yet". A teacher may add a validated prediction later.                     |
| `I8_left_over` example where "given away" equals "left"                            | The question maker now throws away any numbers where a predicted wrong answer equals the right answer, or two predictions give the same answer (every check, not only I8). Tests check this over 200 sets per check.       |
| I6 taught "make the bottom number 100" as if universal                             | Screen 4 now shows how (5 × 20 = 100); a new screen 5 says it only works when the bottom number can be multiplied to make 100, and not for 1/3.                                                                            |
| I1 needs improper fractions                                                        | A and B both end with 5/4 = 1 1/4 (one whole and one quarter more); the child wording says the top number can be bigger.                                                                                                   |
| Parent conclusions (cases A and D)                                                 | Three separate parts: what we saw, what we think may be happening (tentative), what Learners will do next (8.1, teacher review G). Case D no longer assumes an earlier skill is the problem: it checks first (5.2).        |
| I3 B apples analogy                                                                | Replaced by unit fractions as jumps on a number line (3/8 is three 1/8 jumps; only same-size jumps can be counted together).                                                                                               |
| I5 A and B looked like one strategy                                                | I5 B is now a different strategy: 3/4 = a half and a quarter (halve R20, halve again). Every B now states how it differs (representation, strategy or both); the teacher sees this in the content.                         |
| I8 too narrow                                                                      | I8 B ends by asking which kind of story it is (put together, taken away, shared, fraction of). It is stated that I8 does not cover all word-problem types; decision 11 asks the teacher which kinds need their own checks. |
| Keep the limits explicit                                                           | The sweep section of the content says it tests our model, not children; predictions are unvalidated assumptions; thresholds are provisional. The same in the teacher frame (section E).                                    |

Also: the "fraction of" checks now use only numbers where the swapped answer is a whole number,
so I1 and I5 are told apart in every set shown (the old "about 6 in 10" note no longer applies).
Content version: "2026-12 draft 2". Still draft; nothing is shown to children.

## 16. 49b-3 revision 2 after the second review (8 December 2026)

The second review (an independent read of the code on this branch) found that the evidence
rules could count answers that do not support a conclusion, and some content did not match the
Grade 6 curriculum. Approved to implement by the founder the same day. Checked against the
documents in `docs/sources/`: **CAPS Mathematics Intermediate Phase Grades 4-6 (2011)** and the
**Grade 6 Mathematics ATP 2023/24**. The 2026 Grade 6 ATP has not been checked (not in the
project).

| Finding                                                     | What changed                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Case B counted every wrong I1/I7 check                      | `why.ts`: only a check whose wrong answer shows the suspected mix-up (`gap_shown`) counts; `wrong_other` concludes nothing, not even a partial fit. Regression tests for I1, I7, a real match, and many unrelated errors.                                                                    |
| Case D could tell parents a child guessed when they had not | `whyHard` now says how case D was reached (`said`, `scattered`, `both`). `src/learning/why-wording.ts` holds the draft parent wording with a separate message for each; only "said" and "both" mention being unsure or guessing. Test for the scattered route.                               |
| Case B wording covered only the top and bottom numbers      | "What a fraction represents: the whole, its equal parts, and the part we are talking about" (covers I1 and I7).                                                                                                                                                                              |
| I4 tested conversion to improper fractions                  | CAPS Grade 6 p. 227: not expected. `I4_to_improper` removed. New `I4_add_mixed` and `I4_subtract_mixed` need regrouping, the CAPS way (2 3/5 + 3 4/5 = 5 7/5 = 6 2/5). I4 A and B rewritten: wholes and parts, swapping 4 quarters for a whole; no conversion rule anywhere.                 |
| I5 only had whole-number answers                            | CAPS pp. 226-227: answers can be whole, fraction or mixed. I5 A and B now show 1/4 of 18 = 4 1/2; the child wording names all three. New check `I5_mixed_answer` (fraction or mixed answers), **review only**: made and shown, never evidence or used to choose, until a teacher reviews it. |
| Unsimplified answers                                        | CAPS p. 227: no rules for simplifying expected. `isRightAnswer` accepts any equal value (4 2/4 = 4 1/2; 5 7/5 = 6 2/5); generated checks never show an equal value as a wrong choice (tested over 200 sets per check).                                                                       |
| I6 screen 5                                                 | The shortcut, not the per cent, fails for 1/3: "1/3 can still be written as a per cent, just not with this shortcut." Checks stay within CAPS p. 266 (denominators 2, 4, 5, 10, 20, 25, 50).                                                                                                 |
| I3 scope                                                    | Kept: one denominator a multiple of the other (CAPS p. 226, ATP).                                                                                                                                                                                                                            |
| I7 B screen 4                                               | Split: screen 4 shows part + part = whole; new screen 5 says what 2/3 and 3/2 compare and why neither answers "what part of all the marbles".                                                                                                                                                |
| I8 B encouraged key words                                   | Rewritten: the story frame plus a bar drawing (the whole rope, the piece cut off, the missing piece). "With any story, ask: what is the whole, what are the parts, and which one is missing?" The limit (few word-problem types) stays stated.                                               |

Also: the content file lists its curriculum sources with pages (`sources`), shown at the top of
the review sheet; content version "2026-12 draft 3"; the parent wording is in the review sheet
(section 7). **Flagged, not changed (outside 49b-3):** today's Grade 6 fractions check-up
(`data/diagnostics/grade6_fractions.json`) still has a "simplify" question that accepts only the
simplest form and two conversion questions (mixed to improper and back), and one of its
mix-up texts says "Struggles". CAPS p. 227 bears on these; the founder decides whether and when
to change them. CAPS (p. 226) puts Grade 6 common fractions in Term 1; the 2023/24 ATP in Term 2.
