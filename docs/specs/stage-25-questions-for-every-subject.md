# Stage 25 onwards: questions for every subject and grade

**Status: draft plan for the founder's approval. Nothing in it is built yet.**

## 1. What the founder decided (5 December 2026)

1. **Other subjects first.** Maths already has practice questions for all 1,037 objectives
   (Stage 23, made by code). Next: every other subject, Grades 1-7. Taking the full
   fractions-style learning loop to every maths topic comes after.
2. **Claude drafts the questions** for subjects where code cannot work out the answer: the
   question, its answer key and its tempting wrong answers, from the CAPS/ATP objectives. All
   marked **draft**, with the Prototype banner. No teacher review for now.
3. **Children answer by tapping**, plus one typed word for spelling in language subjects. No
   typed sentences, so still no free text from children.
4. **English and Afrikaans together**: every question in both languages from the start.
5. Already decided: **no AI marking**; our own code marks every answer against the stored key.

**Before real families:** drafts are hidden in production by default (`ALLOW_DRAFT_CONTENT`).
Before launch someone qualified should review the content, or the founder consciously allows
drafts in production. This plan does not change that.

## 2. What exists today

| Subject area                                              | Curriculum loaded      | Questions                    |
| --------------------------------------------------------- | ---------------------- | ---------------------------- |
| Mathematics Gr 1-7                                        | 1,037 objectives       | All, made by code (Stage 23) |
| Natural Sciences (and Technology) Gr 4-7, Technology Gr 7 | about 390 objectives   | None                         |
| Social Sciences: History and Geography Gr 4-7             | about 250 objectives   | None                         |
| Life Skills Gr 1-6, Life Orientation Gr 7                 | about 880 objectives   | None                         |
| EMS Gr 7, Creative Arts Gr 7                              | about 170 objectives   | None                         |
| English and Afrikaans, Home Language and FAL, Gr 1-7      | about 4,200 objectives | None                         |

The grade-6 fractions check-up and learning loop (Stages 22-24) stay as they are.

## 3. The shared parts (built once, in Stage 25)

### 3.1 Question formats (all by tapping)

| Format                    | What the child does                                      | Marked as right when                                  |
| ------------------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| Choose one                | Taps one of 2-4 answers (already exists)                 | The right one                                         |
| Choose all that apply     | Taps every right answer, then "Check"                    | Exactly the right set                                 |
| Best explanation          | Chooses the best of 3-4 reasons                          | The right one; each wrong one names a mix-up          |
| Put in order              | Taps the items in order (no dragging: easier on a phone) | The stored order                                      |
| Match                     | Taps a left item, then its partner                       | Every pair right                                      |
| Word bank                 | Taps the missing word for a gap in a sentence            | The right word                                        |
| True or false             | Taps one of two                                          | The right one                                         |
| Spell it (languages only) | Types one word on an on-screen letter keyboard           | Exactly the stored spelling (or a listed alternative) |

Not now: "label a picture" (needs pictures we would have to draw for every question); typed
sentences, paragraphs and creative work (classroom only).

### 3.2 A marking plan stored with every question

Each question stores, for **both** languages: the prompt, the options, the answer key, accepted
alternatives, a hint, a short "why" shown after answering, and for each tempting wrong answer
the mix-up it shows (a code with a parent explanation, as for fractions). The key is the same
in both languages (options have fixed keys), so a translation can never change what is right.
The importer refuses a question whose two languages do not match in shape.

Marking is code: compare the child's taps (or the one spelled word) with the key. Nothing is
guessed. An answer the code cannot mark is never counted (the "never pretend to know" rule).

### 3.3 Where questions live

- One file per subject and grade, for example `data/questions/nst/grade6.json`, imported like
  the fractions content, every question linked to its objective (so its source document, year
  and page come from the objective), status **draft**.
- Imports never change a stored question: a correction is a new version through review (as
  today), so nobody's history changes under them.
- A review sheet per file (like `docs/review/fractions-loop-content.md`) so anyone can read every
  question and answer without opening the app.

### 3.4 What children's data changes

- The answer stored for a tap question is the keys tapped (for example `b,d`), as today.
- **Spelling** stores the one word typed (letters only, at most 20). That is new child input,
  checked on the server (letters only), listed in the data inventory. It cannot hold a sentence.
- No other new fields about children.

### 3.5 Objectives that cannot be practised by tapping

Some objectives are practical: "performs a dance", "writes a paragraph", "investigates",
"plays a ball game". They are marked **classroom only** (no questions) and listed per subject
for the founder, so nobody wonders why they have no practice.

### 3.6 Young children (Grades 1-3)

Grade 1-3 children often cannot read a question yet. Questions for them are short, use
pictures made by our code where possible, and use very few words. **Decision needed (25.1):**
a "read it to me" button. On-device speech (the phone's own voice, no outside service) is free
but sounds different on each phone, and Afrikaans voices are often missing; recorded audio
costs money and data. Until decided, Grades 1-3 languages and Life Skills come last.

## 4. How many questions

To start: **3 practice questions per objective that can be practised by tapping**, each in
both languages, using at least 2 formats per topic. Re-check forms and lessons (the full
learning loop) come later, subject by subject, as for fractions.

Rough size: about 5,900 objectives outside maths, perhaps 4,000 that can be practised by
tapping, so about 12,000 questions, each in 2 languages. That is many stages of writing.

## 5. Stages (each: build, check, report, stop for approval)

| Stage   | Work                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| **25a** | Question formats and marking plan: schema, importer, marking code, child screens for each format, EN and AF        |
| **25b** | Pilot: Grade 6 Natural Sciences and Technology, Term 1 (photosynthesis, nutrients, nutrition, food webs)           |
| 26      | Natural Sciences and Technology Gr 4-6 (rest), Natural Sciences Gr 7, Technology Gr 7                              |
| 27      | Social Sciences Gr 4-7: History, then Geography                                                                    |
| 28      | English Home Language and FAL Gr 4-7 (spelling, language structures, comprehension with short original texts)      |
| 29      | Afrikaans Huistaal and EAT Gr 4-7                                                                                  |
| 30      | Life Skills Gr 4-6 and Life Orientation Gr 7; EMS Gr 7; Creative Arts Gr 7 (the theory parts)                      |
| 31      | Grades 1-3: Life Skills, English and Afrikaans (after decision 25.1)                                               |
| 32+     | The full learning loop (check-up, lessons, re-checks, report over time) for more maths topics, then other subjects |

Each stage has a review sheet, the content checks below, and screenshots.

## 6. Checks (automated, run with `npm run ci`)

- Every question: both languages present and the same shape; the key points at a real option;
  every wrong option is a different text from the right one; no duplicate questions; linked to
  a real objective; draft.
- Every format: marked right only for the key, wrong for every other answer; nothing else
  (free text, unknown keys) is accepted.
- Wording: the same child-screen rules as Stage 24 (no labels, no "wrong" about the child).
- Coverage per stage: every objective of the stage has questions or is marked classroom only.
- Authorization: as today, one family can never see another's answers.

## 7. Never invent CAPS

Questions are written **from** the objectives, never add new objectives, and keep the
objective's source reference. Where an objective is unclear, or the 2012 CAPS and the ATP
disagree, it is flagged for the founder, not guessed. Facts in questions (science, history,
geography) are kept to what a Grade-level textbook would state; anything uncertain is left out
and flagged.

## 8. Decisions needed

- **25.1** "Read it to me" for Grades 1-3: phone's own voice (free), recorded audio (cost), or
  none for now.
- **25.2** Content quality before launch: a qualified review later, or allow drafts in
  production (a conscious choice; not recommended for real families).
- **25.3 (for a lawyer)** Spelling stores one typed word from a child. Fine as listed in the
  data inventory?
