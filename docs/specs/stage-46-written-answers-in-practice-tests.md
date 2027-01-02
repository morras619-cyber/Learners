# Stage 46: Written answers in practice tests

Status: **approved by the founder (7 December 2026); built (section 11) and approved (8 December 2026).** The founder's answers are in
section 10.

Founder request (7 December 2026): in a practice test, children should also be able to write
answers, not only tap. The founder chose steps 1 and 2 of the suggested order:

1. **Typed answers that our own code marks**, but only when it is certain.
2. **A grown-up marks the rest**, using a marking guide (a "memo") shown beside the child's
   answer.

AI marking (step 3) is **left out** of this stage. No answer is ever sent to an outside company.

The number 46 is only a label. The suggestion is to build this stage **next, before Stage 42**
(the world map), because it improves the practice tests that already exist. The founder decides
the order (question 5).

## 1. What changes, in one picture

| Kind of question                                             | Example                                                  | Who marks it                                                                                                                                      |
| ------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. One right answer** (typed)                              | "Write the plural of _child_." "What is 7 × 8?"          | **The app, always.** Numbers are already typed today; this stage adds typed words.                                                                |
| **B. A short answer with a few right wordings** (typed)      | "Why did Sipho run home?" ("because it started to rain") | **The app, if the answer matches an accepted wording.** If not, it is **never marked wrong**: it goes to the grown-up with the memo.              |
| **C. An answer that needs judgement** (typed, 1-3 sentences) | "Do you agree with Lerato? Give a reason."               | **The grown-up**, with the memo's marking points ("1 mark for agree/disagree, 1 mark for a reason from the story").                               |
| **D. Longer writing** (on paper)                             | A summary in 7 points                                    | The child writes **on paper**; nothing is typed or stored. The grown-up marks it in the app with the memo's points, and only the marks are saved. |

**The one rule behind all of it:** the app gives a mark by itself only when the code is sure.
Anything it is not sure about goes to a person, with the memo. It is never guessed.

## 2. The marking rules, taken from the official memos

These rules come from the DBE's Annual National Assessment memos, which are kept locally
(`docs/sources/past-papers.md`). They are **rules of the marking**, not curriculum, and no
question is copied from those papers.

- **Comprehension questions:** a spelling mistake costs no mark unless it changes the meaning.
  Example: Grade 6 FAL memo 2015, "Instructions to markers".
  - **How the app does it:** an answer that is one letter away from an accepted answer is
    **not marked right by the app**. It goes to the grown-up with a note: "Looks like a spelling
    slip of _herbivore_. School memos don't take marks off for spelling in reading questions,
    unless it changes the meaning." The person decides, because "hair" for "hare" changes the
    meaning and code cannot tell.
- **Language questions** (spelling, grammar, punctuation): spelling and grammar must be right.
  The app compares exactly, ignoring only capital letters, extra spaces and a final full stop,
  unless the question tests those.
- **"Accept any other correct answer":** this is why kind B never marks a non-matching answer
  wrong.
- **No half marks.** Every mark is a whole mark.
- **Fact-or-opinion and agree/disagree questions:** the mark for the reason counts only if the
  first part is right. The parent's marking screen follows this rule.
- **A one-word question answered in a full sentence** goes to the grown-up. The app does not try
  to find the word inside the sentence.

## 3. What the child sees (Grades 4-7 only)

Grades 1-3 keep tapping and the single spelled word, because typing sentences is too hard at
that age.

- **A big text box** (at least 48 px high, large text) with the question above it.
  - Kind A uses a one-line box. Kinds B and C use a box of 2-4 lines.
  - A counter shows how much space is left: 30 letters for a word, 120 for a short answer, 300
    for kind C.
- **The phone's own keyboard**, with auto-correct, auto-capitals and spelling suggestions turned
  off, so the phone doesn't do the spelling for the child.
  - **Limit:** some keyboards ignore this (see section 9).
  - **Maths numbers** keep the app's own number keypad.
- **Kind D cards:** "Write this part on paper. Show a grown-up when you're done." There is no
  text box.
- **No right or wrong during the test**, as today.
- **After the test:**
  - App-marked answers show right or wrong, with the explanation.
  - Other answers show "A grown-up will check this one", with the memo's model answer, so the
    child can already see what a good answer looks like.
- **The score** shows: "The app marked 14 of 16. 4 marks are waiting for a grown-up." When the
  parent has checked them: "Total 17 of 20 (app 14, grown-up 3)."

## 4. What the parent sees (on their own phone)

On the existing results page for a practice test (`/account/children/[child]/tests/[test]`):

- **A "To check" list**, with a count on the child's page ("2 tests have answers to check").
- **For each answer:**
  - the question;
  - the child's answer (or "written on paper");
  - the model answer;
  - the marking points as tick boxes, each worth one mark.
  - The total for the answer is filled in from the ticks.
  - The parent can also change an app mark (for example to accept a spelling slip).
- **Saving** changes the test total. The child sees the new total on their phone.
- **Checked answers are kept apart from learning progress.** Practice tests already never feed
  mastery or "needs help" labels (Stage 31d), and that stays true.
- **A note on the page:** "Marking guides are drafts written by the app, not yet checked by a
  teacher", plus the `<PrototypeBanner />`.

## 5. Privacy and safety (children's typed words)

The founder's decision of 5 December 2026 (`docs/decisions/marking-other-subjects.md`) said
children type no sentences. This stage **changes that decision for practice tests only**:

- Typed answers exist **only in practice tests**, Grades 4-7. Everyday practice, missions and
  everything else stay tap-only.
- **Short:** at most 30 letters (kind A), 120 (B) or 300 (C).
- **Blocked characters:** `@` and any run of 5 or more digits, so an email address or phone
  number can't be typed by accident. The child is told gently: "Numbers that long aren't needed
  here."
- **Seen only** by the child (on their own test) and their own parent. Admins and the audit log
  never see typed answers. Every query checks the family on the server, with a test that tries
  to read another family's typed answers.
- **Kept in the child's test history** (founder decision, 7 December 2026: parents see how the
  child did over time). Typed answers are kept with the test until the parent deletes that test or
  the child's profile, and are never deleted automatically. The lawyer should confirm this is
  acceptable (open question 82).
- **In the parent's download**, and deleted with the child's data.
  `docs/data-inventory.md` gets the new fields.
- **Kind D (on paper):** nothing typed is stored, only the parent's marks.
- **Safeguarding:** a child might type something worrying, for example about being hurt at
  home. The app does not scan answers, and only the child's own parent sees them. This needs the
  lawyer's or a child-safeguarding adviser's view (question 4).
- **Still no AI.** Nothing leaves our server.

## 6. The questions

- **New question formats** in the question files:
  - `type_word` (kind A or B), with a list of accepted answers, and whether a non-match is
    wrong ("closed", like the plural of _child_) or goes to the grown-up;
  - `type_short` (kind B), with accepted wordings;
  - `written` (kind C);
  - `on_paper` (kind D).
  - Kinds B-D carry a **memo**: a model answer and marking points, each worth one mark.
  - Everything is in English and Afrikaans, as today. Language subjects are in their own
    language.
- **Each memo is checked by code:**
  - the marks add up to the question's marks;
  - every accepted answer fits the length limits;
  - no accepted answer appears twice;
  - "closed" is used only on kind A, and only for language structure or where spelling counts. In a
    content or reading question an unknown word waits for the grown-up (#144, founder, 31 December
    2026: an interim safeguard until automatic marking is reliable, #130).
- **Accepted answers are compared** after tidying: capital letters, spaces, curly and straight
  quotes, a final full stop, and "isn't" matched with "is not".
  - Never tidied: anything the question is testing (for example punctuation in a punctuation
    question).
- **First content: Grade 6, all four terms.** Grade 6 has the most practice-test blueprints and
  the national papers to compare with. Subjects:
  - English HL and FAL, and Afrikaans HL and FAL (reading, visual text, language, and the
    summary on paper);
  - Natural Sciences and Technology;
  - History and Geography.
  - **About 300 questions,** written by Claude from the ATP objectives, marked draft as before.
  - Grades 4, 5 and 7 follow in later stages, one grade each, if the founder likes the result.
- **Maths:** numbers are already typed and marked by code. "Explain your answer" questions and
  part marks for working are **not** in this stage. They can come later.
- **Practice tests** then use written questions for the sections that today say "do this part
  on paper" or are "mixed" (reading, visual text, summary, and the short-answer parts of the
  other subjects). Sections with no written questions yet stay as today.

## 7. How it will be built (sub-stages)

- **46a:** the formats, the checks, the import and the marking code.
  - Database change for the new question types, the memo, and per-answer marks, status (app /
    waiting / checked), typed text and its delete date.
  - Unit tests with a long table of answers that must and must not be marked right.
- **46b:** the child's test screens (text box, on-paper cards, results with "waiting for a
  grown-up"), in English and Afrikaans.
- **46c:** the parent's checking screens.
  - Family checks, and a test that another family's parent cannot read or mark the answers.
  - The data download (typed answers included), `docs/data-inventory.md`.
- **46d:** the Grade 6 written questions and memos, with review sheets (Word) for a teacher.
- **46e:** a two-phone e2e (child writes, parent checks, child sees the total), the
  accessibility check, screenshots, docs, the full `npm run ci`, and the report.

## 8. How we will know it works

- **The code never marks right an answer it isn't sure of.** Tested with right answers,
  near-misses, other wordings, empty answers, very long answers, emoji, and the other language.
- **A non-matching kind B answer is never marked wrong** by the app.
- **A parent can only see and mark their own children's tests** (server-side checks plus a
  cross-family test).
- **The test total and the "waiting" count always add up.**

## 9. What is uncertain

- **Accepted-answer lists will miss some right answers** at first. Kind B sends those to the
  grown-up, so the cost is more checking for parents, not wrong marks. A teacher review later
  will widen the lists.
- **Phone keyboards:** some Android keyboards still suggest words even when the page asks them
  not to. We can't fully stop it. Tests are practice, so this is acceptable, but worth knowing.
- **Parent effort:** a 20-question test may have 4-8 answers to check. If that's too many, we
  can lower the share of kind C questions.
- **The memos are written by Claude.** Until a teacher reviews them, they may be stricter or
  looser than a real teacher. The prototype banner stays on.

## 10. Decisions for the founder (answered 7 December 2026)

1. **Plan approved.** "The test exams should be as accurate as possible."
2. **Who checks:** the parent (the suggested default; the founder did not ask for child
   self-marking).
3. **Typed answers are kept** in the child's test history, not deleted after 30 days. Lawyer to
   confirm (open question 82).
4. **Safeguarding** (a child typing something worrying): on the lawyer list (open question 82).
5. **Order:** built now, before the world map (Stage 42).
6. **First grade:** Grade 6.
7. **Marking points in English for the parent** too, on Afrikaans language-subject questions
   (suggested in the conversation; parent pages are in English).
8. **The after-test question to parents** ("Was the real test like this?"): not now.

## 11. As built (8 December 2026)

- **Code:** `src/questions/written.ts` (formats, file checks, tidying, marking, ticks),
  `src/questions/import-written.ts` (import), `src/exams/practice-test.ts` (tests, parent
  checking), migration `20270423090000_written_answers`.
- **Limits in a test:** at most 8 answers for the parent to check and at most 1 answer on
  paper; about half of a topic's questions are written where it has both kinds; a summary on
  paper only where the school test has a summary section. Grade 3 and below never get written
  questions; everyday practice and missions never do.
- **Marking:** right only on an exact match after tidying. A one-letter slip goes to the parent
  with a note; a different single word is marked wrong only on "closed" questions (for example
  a plural). Kind C and on-paper answers always go to the parent. The parent can also change an
  app mark.
- **Content:** 279 draft questions for Grade 6 (`data/questions/<subject>/grade6-written.json`):
  NST 43, History 36, Geography 34, English HL 45, English FAL 41, Afrikaans HL 40, Afrikaans
  FAL 40. Review sheets: `docs/review/questions/*-grade6-written.md` and the Word documents in
  `docs/review/word/`.
- **Summaries:** English HL and FAL have summaries for Term 1 (newspaper article) and Term 4
  (instructions), as in the ATP. Afrikaans HL and FAL have one for Term 4 only, because the
  Afrikaans ATP has no summary objective in Terms 1-2 (Term 1 is "Skryf 'n koerantberig").
  The June Afrikaans test therefore has no summary on paper (flagged to the founder).
- **Tests:** unit (`src/questions/written.test.ts`), database
  (`src/exams/written-answers.db.test.ts`, plus `src/authorization.db.test.ts`), browser
  (`e2e/stage46.spec.ts`, two phones), screenshots `docs/screenshots/stage46-*.png`.
