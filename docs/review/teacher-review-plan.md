# Teacher review: costed plan

Written 7 December 2026 for the founder. **Status: proposal; nothing here is decided.** All
hours and rand amounts are **estimates** (how they were worked out is in section 6), to be
checked with a small paid pilot before anything bigger is agreed.

## 1. Why this matters now

- The coverage target before launch has two parts (`docs/specs/learning-experience-plan.md`):
  (1) Grades 4-7 practice questions in every subject, and (2) a teacher has reviewed a first
  batch. Part 1 is done (after Stage 38), apart from the 27 sensitive Life Skills objectives
  waiting for the founder (open question 77). **Part 2 is now the main thing between the app and
  real families.**
- **In production, children only see approved content.** Drafts are hidden unless the
  `ALLOW_DRAFT_CONTENT` override is switched on (which the rules discourage). So the first batch
  that teachers approve **is** what families can practise on day one. Choosing the batch is
  choosing the launch offer.

## 2. What there is to review (Grades 4-7)

Counted from the files on 7 December 2026.

| Subject (Grades 4-7)                               |   Practice questions | Reading passages | Objectives to check against the plan\* | Kind of teacher                          |
| -------------------------------------------------- | -------------------: | ---------------: | -------------------------------------: | ---------------------------------------- |
| Mathematics                                        |    87 question kinds |                - |                                   ~290 | Intermediate / Senior Phase maths        |
| (code works out every answer)                      |    318 links to aims |                  |                                        |                                          |
| English Home Language                              |                  437 |               70 |                                    276 | English teacher                          |
| English First Additional Language                  |                  417 |               67 |                                    276 | English teacher                          |
| Afrikaans Huistaal                                 |                  506 |               68 |                                    287 | Afrikaans teacher                        |
| Afrikaans Eerste Addisionele Taal                  |                  615 |               67 |                                    284 | Afrikaans teacher                        |
| Natural Sciences and Technology / NS / Tech        |                1,119 |                - |                                    390 | Natural Sciences teacher                 |
| Social Sciences (History and Geography)            |                  656 |                - |                                    243 | Social Sciences teacher                  |
| Life Skills (4-6) and Life Orientation (7)         |                  353 |                - |                                    282 | Life Skills / LO teacher                 |
| Economic and Management Sciences (7)               |                   97 |                - |                                     35 | EMS teacher                              |
| Creative Arts theory (7)                           |                  120 |                - |                                    134 | Creative Arts teacher                    |
| **Afrikaans wording** of all non-language subjects | 2,345 (second check) |                - |                                      - | Afrikaans speaker who knows the subjects |

\* Objectives with practice questions plus those marked "classroom only" (each with its reason):
the reviewer checks they were copied correctly, with the right page and term, and agrees which
are classroom only.

Also waiting for a reviewer (already in `teacher-checklist.md` and the open questions): the
Flags sheets in each topic map (places where CAPS and the ATP disagree or the plan looks
misprinted), the fractions check-up and learning loop, parent progress words, and about 390
Afrikaans lines on the app's own screens (open question 76).

**Grades 1-3** (not needed for the launch target): 1,034 English questions with 56 short
stories, 1,169 objectives, and 32 maths question kinds with 714 links.

## 3. Estimated hours and cost

Three hourly rates, because I could not find a published rate for this kind of work in South
Africa (section 6). **The rate is the founder's call.**

| Batch                                          |   Hours |   at R250/h |    at R400/h |    at R600/h |
| ---------------------------------------------- | ------: | ----------: | -----------: | -----------: |
| Mathematics 4-7 (incl. fractions loop, flags)  |      30 |      R7,500 |      R12,000 |      R18,000 |
| English HL + FAL 4-7                           |      73 |     R18,250 |      R29,200 |      R43,800 |
| Afrikaans HT + EAT 4-7                         |      83 |     R20,750 |      R33,200 |      R49,800 |
| Natural Sciences and Technology 4-7            |      53 |     R13,250 |      R21,200 |      R31,800 |
| Social Sciences 4-7                            |      31 |      R7,750 |      R12,400 |      R18,600 |
| Life Skills 4-6, Life Orientation 7            |      20 |      R5,000 |       R8,000 |      R12,000 |
| EMS 7                                          |       5 |      R1,250 |       R2,000 |       R3,000 |
| Creative Arts theory 7                         |       8 |      R2,000 |       R3,200 |       R4,800 |
| Afrikaans wording of the non-language subjects |      47 |     R11,750 |      R18,800 |      R28,200 |
| **All of Grades 4-7**                          | **350** | **R87,500** | **R140,000** | **R210,000** |
| Grades 1-3 later (English and Maths)           |     110 |     R27,500 |      R44,000 |      R66,000 |

Not included: VAT if the reviewer is registered; my time to make the changes they ask for
(no extra cost); the founder's time to find and brief reviewers; a second review round where a
reviewer asks for many changes (budget about 10-15% extra if that happens).

## 4. Order (my proposal)

1. **Pilot, about 12 hours (R3,000-R7,200): Grade 4 Mathematics plus 50 Grade 4 Natural
   Sciences questions.** The Grade 4 maths checklist already exists. The pilot shows how long a
   question really takes, whether the review sheets and admin screen work for a teacher, and how
   many changes come back. After it, I redo the table in section 3 with real numbers.
2. **Launch batch A: Mathematics Grades 4-7 (about 30 hours).** Maths is the heart of the app
   (check-ups, the fractions loop, puzzles), every answer is worked out by code, so review is
   mostly about wording, ranges and placement: the cheapest subject per hour of children's
   practice.
3. **Launch batch B: one language pair.** For English-medium families, English HL and Afrikaans
   FAL (about 37 + 44 hours); for Afrikaans-medium families, Afrikaans HT and English FAL. Which
   families come first is the founder's call.
4. **Then the content subjects**, one at a time: Natural Sciences and Technology, Social
   Sciences, Life Skills / LO, EMS, Creative Arts, each with its Afrikaans wording check.
5. **Grades 1-3** after Grades 4-7.

Until a subject is approved, it stays hidden for real families. Parents would need a short note
saying which subjects are teacher-checked so far (a small addition, with the build in section 5).

## 5. How a review works

- **Word documents to send to reviewers:** `docs/review/word/`, one per subject (all grades),
  with every question, its objective's wording and page, and a tick box (OK / Change / Discuss)
  per question. Made by `npm run review:word` (needs pandoc); run it again after questions
  change.

- Each reviewer gets the review sheet for their subject and grade (`docs/review/questions/`, one
  page per grade, every question with its answer, hint, explanation and mix-ups in both
  languages) and marks each item **OK**, **change (what)** or **discuss**.
- I make the changes in the question files (while still drafts, wording can be changed safely).
- The reviewer then approves in the admin area (two-step login). Approved questions are never
  changed by later imports.
- Reviewers see curriculum and questions only, never children's or parents' data.

**Gaps I would close before the pilot (a small build, needs your approval):**

1. **Approve many at once.** Today the admin screen approves one question at a time; with 5,000
   questions a reviewer needs "approve all OK items in this topic" (and an audit-log line for it).
2. **A reviewer account limited to its subject.** Today every admin can approve everything.
3. **The review sheets as a printable or spreadsheet file** the teacher can fill in, so their
   marks come back in one piece.

## 6. How the numbers were worked out (assumptions)

- **Per item:** a written question 2 minutes (read, check the answer, hint, explanation and
  mix-ups); its Afrikaans version 1 more minute; a reading passage 10 minutes; a maths question
  kind 6 minutes (three examples, number ranges, wording in both languages); a maths link to an
  objective 1 minute; an objective checked against the plan 1 minute; a flags-sheet item 3
  minutes; the fractions loop content 4 hours. Plus 20% for setting up, questions and
  discussion. **These are my guesses; the pilot replaces them with real times.**
- **Rates:** I found no published South African rate for teachers reviewing curriculum
  content. Nearby figures: primary-school private tutoring averages about R258 an hour
  (Daily Maverick, September 2026, 750 adverts); SAFREA's freelance guide (2021/22) gives about
  R450-R550 an hour for specialist editing; employed moderators average about R394 an hour
  (Salary Expert, 2025). Hence R250, R400 and R600.

## 7. Flags for the founder (I will not decide these)

1. **Budget and rate:** which rate, and how much to spend before launch.
2. **Who reviews:** a working or retired teacher, SACE registration, which subjects together
   (one Intermediate Phase teacher can often do several), whether one bilingual teacher can do
   the Afrikaans wording too. A teacher in a public school may need their employer's
   permission for paid outside work (check with them).
3. **Contract (lawyer):** who owns the reviewer's changes (they should become ours),
   confidentiality, that they are a contractor, payment terms, and that they never see learner
   data. Added to the lawyer checklist (item 21).
4. **Launch offer:** Maths only first, or wait for one language pair too; English-medium or
   Afrikaans-medium families first.
5. **The small build in section 5** before the pilot: yes or no.

Sources for the rates:
[Daily Maverick, private tutoring market (2026)](https://www.dailymaverick.co.za/article/2026-09-25-r6600-a-month-to-catch-up-inside-sas-costly-private-tutoring-market/),
[SAFREA rates (via Voxate, 2022)](https://www.voxate.co.za/freelance-rates-south-africa-2022-safrea/),
[Salary Expert, moderator (2025)](https://www.salaryexpert.com/salary/job/moderator/south-africa).
