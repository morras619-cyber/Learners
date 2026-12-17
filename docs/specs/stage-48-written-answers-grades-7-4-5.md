# Stage 48: Written answers for Grades 7, 4 and 5

Status: **approved by the founder with all suggestions (8 December 2026); 48a (Grade 7) built (section 9) and approved 8 December 2026; 48b and 48c paused while Stage 49 (the Learning Brain) is built.**

Founder decision (8 December 2026): after Stage 47, add written answers to practice tests for
Grades 7, 4 and 5, in that order, as Stage 46 did for Grade 6. Grades 1-3 get none (they are
still learning to write).

## 1. What changes

- **No new screens and no new rules.** The formats, the marking, the parent's checking screens
  and the privacy rules all come from Stage 46 and stay exactly as they are:
  - The app marks a typed answer only when it is certain.
  - Everything else waits for the parent, who uses the marking guide.
  - Typed answers stay in the test history (lawyer: open question 82).
- **What is new:** written questions with marking guides ("memos") for three more grades, so
  their practice tests look more like the real school tests.
- **Sections that change:**
  - The "mixed" sections (short and longer answers) in Natural Sciences, Technology, History,
    Geography, EMS and Life Skills.
  - The summary written on paper in the language tests (June and year-end).
  - The paper sections of Grade 7 Life Orientation.
- **Maths does not change.** Numbers are already typed and marked by the code.

## 2. The grades and subjects

Built **one grade at a time**, in your order. Each grade is reported, and **I stop for your
approval before starting the next one** (suggestion, question 1).

| Grade            | Subjects                                                                                                                  | About how many questions |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **48a: Grade 7** | English HL and FAL, Afrikaans HL and FAL, Natural Sciences, Technology, History, Geography, EMS, Life Orientation (see 4) | 380                      |
| **48b: Grade 4** | English HL and FAL, Afrikaans HL and FAL, Natural Sciences and Technology, History, Geography, Life Skills (see 4)        | 250                      |
| **48c: Grade 5** | the same as Grade 4                                                                                                       | 270                      |

- **Grade 7 is the biggest.** It has the most subjects with written sections (EMS and
  Technology are new compared with Grade 6), and its school tests are the longest.
- **Creative Arts (Grade 7) gets none.** There is no written test pattern for it in our test
  plans, so I would be guessing.
- **All four terms**, from the Annual Teaching Plan objectives already in the database. Each
  question keeps its source (document and page), and everything starts as a draft.
- **Language subjects are in their own language**, with the marking points in English for the
  parent, as in Grade 6.

## 3. Fitting each grade

- **Grade 7:** like Grade 6, with slightly longer answers (the national papers give more marks
  to "explain" and "give a reason" questions). The language summary is 10 marks instead of 5.
- **Grade 4 (the first year of school tests):** shorter and gentler.
  - Mostly a word or a short answer.
  - At most one question per test asking for a few sentences.
  - Anything longer is written on paper (one at most, as now).
  - The typing box allows fewer letters (suggestion, question 2).
  - The words in the questions stay at the Grade 4 level we already use in their tap questions.
- **Grade 5:** between the two.
- **Summaries:** only in the terms where that grade's Annual Teaching Plan asks for one. As in
  Grade 6, I check each plan, English and Afrikaans separately. Where they differ, I tell you and
  don't fill the gap myself.

## 4. Life Orientation and Life Skills: a safety rule (please check)

These subjects cover personal topics, such as feelings, the body, puberty, family, safety,
substance abuse and peer pressure. Grade 7 Life Orientation even has a whole section on paper
for "scenario" questions.

**Suggestion:** the child is **never asked to type anything about themselves, their family or
their feelings.**

- Written questions in these subjects ask only for **knowledge about a made-up person or a
  general fact**, for example "Name two ways Thabo could say no to his friends."
- They never ask "How do you feel when…" or "What happens in your home…".
- Puberty and abuse topics get **no written questions at all**. They keep the tap questions
  they have today.
- **Why:** a child's typed words about their own life are sensitive personal information under
  POPIA. They would also land in front of a parent who might be the very subject of the answer.
  This also keeps clear of the safeguarding question already on the lawyer's list (82).

## 5. How it will be built

Each grade goes through the same steps (48a, then 48b, then 48c):

1. **Questions and marking guides**, written by Claude from the objectives, in the Stage 46
   file format (`data/questions/<subject>/grade<N>-written.json`). The code's file checks run
   on every file: marks add up, accepted answers fit the limits, no duplicates.
2. **Review sheets for a teacher** (Markdown and Word), like Grade 6.
3. **Tests:**
   - Import counts.
   - A practice test for each subject of that grade uses written questions where the school
     test has them.
   - Never more than 8 answers waiting for the parent, and at most 1 on paper.
   - The safety rule in section 4: a test that searches the Life Orientation and Life Skills
     questions for "you", "your family" and similar wording about the child.
4. **A browser test:** a child of that grade takes a practice test with typed answers, and the
   parent checks them. Plus screenshots and docs.
5. **The full checks (`npm run ci`), the report, and STOP for your approval.**

**No code changes are expected** beyond a few small ones: the Grade 4 typing limit, if you
agree, and perhaps letting EMS and Life Orientation sections use written questions, if the
current code leaves them out. Any other change I will tell you about first.

## 6. What is uncertain

- **All questions and marking guides are written by Claude.** Until a teacher reviews them,
  they may be stricter or looser than a real teacher. The prototype banner stays on.
- **Accepted-answer lists will miss some right answers** at first. Those go to the parent, so
  the cost is more checking, not wrong marks.
- **Grade 4 children typing on a phone** may find it slow. If parents say so, we can move more
  answers to "on paper" or use fewer written questions for Grade 4.
- **EMS (Grade 7):** the money sums are already worked out by the code. Written questions cover
  only words and reasons, such as "What is a need?" or "Give one reason a business keeps
  records." Calculations that need written working are not part of this stage.

## 7. Decisions for you

1. **One grade at a time**, with a report and your approval after each (suggested), or all
   three grades in one go with one report at the end?
2. **Grade 4 typing limit:** fewer letters allowed (about 2 short sentences) and at most one
   "few sentences" question per test (suggested)?
3. **Life Orientation and Life Skills safety rule** (section 4): no questions about the child's
   own life or feelings, and no written questions on puberty and abuse (suggested). Please also
   add this to the lawyer's list with question 82.
4. **Creative Arts:** leave out, because there is no written test pattern for it (suggested)?
5. **Cost:** none. No paid services; the questions are written here.

## 8. The founder's answers (8 December 2026)

"Yes" to all suggestions:

1. One grade at a time, with a report and approval after each.
2. Grade 4: a shorter typing limit and at most one "few sentences" question per test.
3. The Life Orientation and Life Skills safety rule (section 4), and it goes on the lawyer's
   list with question 82.
4. Creative Arts left out.

## 9. As built: 48a, Grade 7 (8 December 2026)

- **Questions:** 434 drafts with marking guides, all four terms, in
  `data/questions/<subject>/grade7-written.json`:

  | Subject          | Questions | Marks | Notes                                                          |
  | ---------------- | --------- | ----- | -------------------------------------------------------------- |
  | Natural Sciences | 51        | 99    | Leaves out the human reproduction and puberty objectives       |
  | Technology       | 35        | 72    | Two drawings on paper (oblique box, circuit diagram)           |
  | History          | 41        | 79    | One short essay on paper (slavery at the Cape)                 |
  | Geography        | 38        | 77    | One sketch map on paper                                        |
  | EMS              | 44        | 89    | Words and reasons only; money sums stay with the templates     |
  | Life Orientation | 31        | 69    | Made-up people only; two scenario answers on paper             |
  | English HL       | 57        | 115   | Three summaries on paper (Terms 1, 2 and 4)                    |
  | English FAL      | 46        | 99    | Three summaries on paper                                       |
  | Afrikaans HL     | 48        | 102   | Three summaries; marking points also in English for the parent |
  | Afrikaans FAL    | 43        | 97    | Three summaries; marking points also in English                |

- **Summaries:** 10 marks each, as in the Grade 7 tests: 7 content points plus 3 for language
  (full sentences, own words, numbered and about 70 words). The Grade 7 English and Afrikaans
  plans agree this year: both have a summary in Term 1 (short story week), Term 2 (information
  text) and Term 4 (revision). A summary is only offered in the June and year-end tests, which
  have a summary section.
- **Life Orientation safety rule:** no question says "you" or "jy" to the child or asks about
  feelings; no written question on puberty, abuse or substance abuse (substance abuse left out
  to be safe: please confirm). A unit test checks every Life Orientation and Life Skills file,
  and the browser test checks the questions on screen.
- **No code changes** were needed: the practice-test builder already treats every subject the
  same. EMS and Life Orientation sections use written questions as they are.
- **Review:** `docs/review/questions/*-grade7-written.md` and the Word documents in
  `docs/review/word/`.
- **Tests:** unit (`src/questions/written.test.ts`: every file, the safety rule), database
  (`src/exams/written-answers.db.test.ts`: all 434 questions imported as drafts; a June exam
  in seven Grade 7 subjects mixes in written questions within the limits), browser
  (`e2e/stage48.spec.ts`: a Grade 7 Life Orientation test on two phones), screenshots
  `docs/screenshots/stage48-*.png`.
- **Flagged:** the History plan says slavery was abolished in 1836; history books give 1834
  (with "apprenticeship" until 1838). No question asks for the year.

## 10. The founder's answers on 48a (8 December 2026)

- 48a approved as built.
- Substance abuse stays out of Life Orientation written questions.
- The 1836 / 1834 date for the abolition of slavery goes to the History teacher reviewer (no
  question asks for the year).
- 48b (Grade 4) and 48c (Grade 5) are paused: the founder's new direction (the Learning Brain,
  `stage-49-learning-brain.md`) comes first.
