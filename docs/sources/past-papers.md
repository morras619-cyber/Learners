# Official past papers, memos and diagnostic material (Stage 31)

Downloaded on 6 December 2026 from the Department of Basic Education (DBE) website,
www.education.gov.za, section "Annual National Assessments (ANA)". The files are kept locally in
`docs/sources/past-papers/` and are **never committed** (see `.gitignore`): the copyright stays
with the DBE.

**How we use them.** To learn what school assessments look like: how long they are, how many
marks they carry, how they are split into sections, which kinds of questions they use, how much
weight each topic gets, and which mistakes learners commonly make. **We do not copy questions
from them into the app.** Our practice tests are built from the app's own questions, following
the patterns we find here. Whether we may also show or link these papers to parents is a
question for the founder and a lawyer (see the Stage 31 spec).

## What is there

Annual National Assessments: the tests every public school wrote in September (2012-2015), with
memos. Mathematics and languages only; the DBE did not set ANA tests for other subjects.

| Year           | Grades | Subjects (each with a memo)                                                     |
| -------------- | ------ | ------------------------------------------------------------------------------- |
| 2012 exemplars | 4-6    | English HL and FAL, Afrikaans HL and FAL (some Grade 5 papers have only a memo) |
| 2013           | 4-6    | English HL and FAL, Afrikaans HL and FAL, Mathematics (English and Afrikaans)   |
| 2014           | 4-6    | English HL and FAL, Afrikaans HL and FAL, Mathematics (English and Afrikaans)   |
| 2015           | 4-7    | English HL and FAL, Afrikaans HL and FAL, Mathematics (English and Afrikaans)   |

DBE Diagnostic Test Items (2021, 2023 and 2024): question banks with memos and notes on what each
item tests. For Grade 6, English HL and FAL, Afrikaans HL and FAL and Mathematics (English and
Afrikaans) are all there for 2024 only; 2021 and 2023 are incomplete. (Grades 3 and 9 were downloaded too, for later.)

ANA reports: the 2012, 2013 and 2014 diagnostic reports (2014 in two parts: Intermediate and
Senior Phase, and First Additional Language). They describe, question by question, what
learners got wrong and why: a source for the app's mix-up (misconception) lists.

193 papers and memos in all. 31 were scanned images; their text was recovered with Tesseract OCR
(English and Afrikaans), on this machine, into `docs/sources/past-papers/txt/` (also not
committed). What we learned from them, and the flags for the founder, are in
`docs/research/exam-blueprints.md`.

Some files are mislabelled on the DBE site: the 2015 "Grade 6 Afrikaans HL" paper is the English
HL paper; the 2015 "Grade 6 English HL memo" is the Grade 7 memo; the 2015 "Grade 5 Afrikaans HL"
paper is its memo; the 2015 "Grade 7 Afrikaans FAL" paper is the HL paper; the 2013 "Grade 5
Afrikaans HL" paper is the FAL paper.

Seven more were found on 26 December 2026 (list and check: `docs/review/le4-exam-analysis.md`):
the 2012 Grade 4 Afrikaans HL memo is Grade 5's; the 2013 Grade 4 Afrikaans Mathematics paper is
its memo; the 2013 Grade 5 Afrikaans FAL memo is English FAL's; the 2013 Grade 5 Afrikaans HL memo
is Grade 6's; the 2015 Grade 4 English Mathematics memo is the Afrikaans one; the 2015 Grade 6
Afrikaans FAL memo is English FAL's; the 2015 Grade 6 Afrikaans HL memo is English HL's.

## What is not there (yet)

- **Natural Sciences and Technology, Social Sciences, Life Skills, EMS, Life Orientation,
  Technology, Creative Arts:** the DBE site has no papers for these grades. Provincial
  departments publish exemplar examinations (for example the Western Cape Education
  Department's ePortal, wcedeportal.westerncape.gov.za, has a Grade 7 Natural Sciences Term 4
  examination exemplar), but the ePortal blocks automated downloads with a "prove you are human"
  check. The founder can download papers from it in a browser and add them here.
- **Recent school examinations:** school and district exams are set by schools and are not
  published officially. Commercial sites sell past papers (for example testpapers.co.za and
  Twinkl); these are copyrighted products and are not used.
- **The official programme of assessment** is already in the database: each ATP term lists its
  formal assessment tasks with marks (for example "Formele assesseringstaak 3: Respons op tekste
  (40 punte)"). This is the main guide to what a school's test or exam for that term covers.
