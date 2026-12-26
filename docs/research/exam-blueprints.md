# Test blueprints: what school tests look like (Stage 31a)

**Status: draft research, 6 December 2026. For the founder and, later, a teacher reviewer.**
The data is in `data/exams/blueprints.json` (96 blueprints), checked by
`src/exams/blueprints.ts` and its tests. Nothing here is shown to children yet: practice tests
that use it come in Stage 31d.

## 1. What a blueprint is

For each subject and grade: which tests and examinations a school writes, in which term, how
many marks, how long, which sections (with their marks), and what each section is about. Every
number points to where it comes from:

1. **The ATP formal assessment tasks** (already in our database, one row per task, for example
   `ENGHL-G6-T2-07` "Formal assessment task 5: June controlled test, response to texts (50
   marks): literary/non-literary text 20, visual text 10, summary 5, language 15"). This is the
   main source: it is what schools follow today.
2. **The CAPS/KABV assessment sections** (also in our database as source documents): content-area
   weights for mathematics, minimum marks for Natural Sciences and Technology, examination layouts
   for EMS, Technology and Life Orientation, cognitive levels. Cited with page numbers.
3. **The DBE's Annual National Assessment papers** (2012-2015, kept locally, never committed):
   used for the _style_ of a paper (kinds of texts, kinds of questions) and, where the ATP gives
   no number, for length and time. No question is copied.

Where no source gives a number, the file says so: the time is marked "app suggestion" with the
reasoning, or a note explains the choice. These are listed in section 6 for the founder.

## 2. What the tests look like, by subject

| Subject                                      | Grades | Tests in the blueprint file                                     | Marks (source)                                                                                                                                                                                    |
| -------------------------------------------- | ------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| English and Afrikaans HL and FAL             | 4-5    | Term 1 response to texts; June and end-of-year controlled tests | 40: text 15, visual text 10, (summary 5), language 10-15 (ATP)                                                                                                                                    |
|                                              | 6      | the same                                                        | 50: text 20, visual 10, (summary 5), language 15-20 (ATP)                                                                                                                                         |
|                                              | 7      | June controlled test; end-of-year Paper 2                       | 60: text 20, visual 10, summary 10, language 20 (ATP)                                                                                                                                             |
| Mathematics                                  | 4-7    | Term test; examination                                          | Content-area weights: Grades 4-6 Numbers 50, Patterns 10, Space and shape 15, Measurement 15, Data 10 (CAPS p. 12); Grade 7 30/25/25/10/10 (KABV p. 12). Exam length from ANA: 50/60/75/100 marks |
| Natural Sciences and Technology              | 4-6    | Term test; June; end-of-year (60 min)                           | Gr 4: 15 and 40; Gr 5: 15 and 45; Gr 6: 20 and 50 (KABV pp. 70-72)                                                                                                                                |
| Natural Sciences                             | 7      | Term test; June; end-of-year                                    | 30 and 60 (KABV p. 96)                                                                                                                                                                            |
| Geography, History                           | 4-7    | Term tests; June and end-of-year controlled tests               | 25 / 30 / 40 / 50 by grade; controlled tests split earlier term and this term (e.g. 15 + 25) (ATP)                                                                                                |
| Life Skills (personal and social well-being) | 4-6    | June and end-of-year controlled tests                           | 30 (ATP)                                                                                                                                                                                          |
| EMS                                          | 7      | Controlled test; end-of-year exam                               | Exam 150: A 40 short questions, B 30 economy, C 50 financial literacy, D 30 entrepreneurship (KABV pp. 24-26); tests 60 minutes                                                                   |
| Technology                                   | 7      | End-of-year exam                                                | 60 marks, 60 minutes (KABV p. 47)                                                                                                                                                                 |
| Life Orientation                             | 7      | June and end-of-year exams                                      | 70: A 25, B 25, C 20; at least 60 minutes (KABV p. 28)                                                                                                                                            |

Creative Arts and the practical parts of Life Skills (Physical Education, Performing and Visual
Arts) are assessed by doing, not by written tests, so they have no blueprint.

**Sections the app cannot mark yet.** Summaries, paragraphs, essays and the longer written
sections are marked `"paper"` (or listed under `onPaper`): a practice test will say "do this part
on paper" until the marking decision (`docs/decisions/marking-other-subjects.md`) is made.
Sections that schools write as a mix of short and written answers are `"mixed"`: the app's
practice test uses its tap questions for them.

## 3. What the ANA papers show

| Grade | Language papers (HL and FAL)              | Mathematics                    |
| ----- | ----------------------------------------- | ------------------------------ |
| 4     | 50 marks, 1½ hours                        | 50 marks, 90 minutes           |
| 5     | 60 marks, 1½ hours                        | 60 marks, 90 minutes           |
| 6     | 75 marks (2013), 70 (2014-2015), 1½ hours | 75 marks, 90 minutes           |
| 7     | 80 marks, 2 hours (2015 only)             | 100 marks, 2 hours (2015 only) |

**Language papers.** 2013-2014: three sections, Reading and viewing, Language structures and
conventions, Writing (for example Grade 6 HL 2014: 29 + 26 + 15 = 70; Grade 4 FAL: 25 + 15 + 10 =
50). 2015: two to four texts, each followed by a mix of comprehension and language questions,
then a writing task (10 marks in Grade 4, 15 in Grades 5-7; Grade 7 HL adds a 5-mark summary and
a 20-mark essay). The texts are: a story, folktale or newspaper article; an advertisement,
poster, cartoon or graph (the "visual text"); an information text; a poem from Grade 5. Questions
mix multiple choice (about a quarter of the marks in Grade 4, less later), one-word answers,
"rewrite the sentence" tasks (tense, direct/indirect speech, negative form, joining sentences),
and short opinion questions with a reason. This matches the ATP's response-to-texts tests and
the formats our question files already use.

**Mathematics papers.** A long run of short questions in the order of the content areas, most
worth 1 or 2 marks, rising to multi-step word problems at the end. The CAPS cognitive levels for
tests and examinations are about 25% knowledge, 45% routine procedures, 20% complex procedures and
10% problem solving (CAPS p. 296; KABV p. 164); our templates do not yet record a level per
question, so the blueprint stores the target for later.

## 4. Common mistakes (ANA diagnostic reports)

From the DBE's reports on the 2012-2014 ANA (question-by-question analysis of real scripts).
Where the app already has a mix-up code for the mistake, it is named; the others are candidates
for new codes when those topics' questions are written. **These are national patterns, not
judgements about any child**: the planner may give these topics a little more time, but a child
is only ever described from their own work (Stage 22 rules).

### Mathematics

| Grade | Weak areas named in the 2014 report (Tables 1.1-1.3)                                                                                                                                                                                                         | Specific mistakes described                                                                                                                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4     | Time intervals; symmetry; capacity problems; money problems; comparing fractions; grouping and sharing; division; input and output values; number sentences; properties of 2-D shapes and 3-D objects; converting units                                      | Wrote a division problem as an addition; gave the answer instead of completing the number sentence; continued a growing pattern as a repeating one; counted sides instead of naming the shape; named faces instead of counting them                  |
| 5     | Open number sentences; multiples; number patterns; division by the factor method; transformations; rounding to the nearest 5; 3-digit × 2-digit multiplication; properties of 2-D and 3-D shapes; hours and minutes; ordering units; perimeter of rectangles | Multiplied the tens digit as if it were units ("64" split into 6 and 4, not 60 and 4); rounded to the nearest 10 when asked for the nearest 5; called a triangular prism a triangle; forgot that opposite sides of a rectangle are equal (perimeter) |
| 6     | Time zones; rectangle vs parallelogram; converting units; pattern problems; multiples; sharing with remainders; long division; numeric patterns; 2-D and 3-D properties; 4-digit × 2-digit multiplication                                                    | 56,8 kg written as 5 680 g instead of 56 800 g; could not decide what to do with a remainder (947 sweets into packets); guessed "× 2" when the input-output rule was not obvious                                                                     |
| 3-4   | Fractions (2012 report, Grade 3, page 11; 2013 report, Grade 4, page 24)                                                                                                                                                                                     | Thinking a fraction is bigger when its denominator is bigger (`WHOLE_NUMBER_THINKING`). Not found in the 2014 report                                                                                                                                 |
| 4     | Fractions (2014 report)                                                                                                                                                                                                                                      | Not recognising equivalent fractions drawn in different diagrams (no exact code; related: `EQUIV_CHANGES_ONE_PART`, `EQUIV_ADDS_SAME_NUMBER`)                                                                                                        |

Candidate new mix-up codes (for later stages, not created now): place value split in long
multiplication, rounding to the wrong multiple, unit conversion by the wrong power of ten,
repeating vs growing pattern, remainder ignored or misused, 2-D name for a 3-D object,
equivalent fractions in different diagrams.

### Languages (English HL and FAL; the reports cover English and Afrikaans papers together)

| Weak area (2014 report, Tables 1-3, Grades 4-6)                  | Existing mix-up code                                                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Finding the main idea of an information text                     | `DETAIL_FOR_MAIN_IDEA`                                                       |
| Answering from the text (sourcing information)                   | `NOT_IN_TEXT`                                                                |
| Words in context; synonyms and antonyms                          | Afrikaans `SYNONYM_ANTONYM_MIXED`; English: candidate                        |
| Changing tense                                                   | `TENSE_MIXED`                                                                |
| Direct to indirect speech                                        | `REPORTED_SPEECH_UNCHANGED`                                                  |
| Figures of speech (simile, metaphor, personification)            | `SIMILE_METAPHOR_MIXED` (English), `FIGURE_OF_SPEECH_MIXED` (Afrikaans)      |
| Parts of speech (adjectives, adverbs)                            | `PART_OF_SPEECH_MIXED`                                                       |
| Negative form                                                    | Afrikaans `NEGATION_ONE_NIE`; English: candidate                             |
| Spelling and punctuation rules; capital letters for proper nouns | Afrikaans `SPELLING_PATTERN_MIXED`, `WRITING_MARK_MIXED`; English: candidate |
| True/false with a reason; opinion with a reason                  | `FACT_OPINION` (partly); the reason itself is written work                   |
| Superlatives (degrees of comparison)                             | Afrikaans `DEGREE_INTENSIVE_MIXED`; English: candidate                       |
| Splitting a complex sentence into two simple ones                | Afrikaans `SENTENCE_TYPE_MIXED`; English: candidate                          |
| Prefixes and suffixes                                            | Afrikaans `COMPOUND_DERIVATIVE_MIXED` (partly)                               |
| Rhyme; characters and setting; responding to an advertisement    | No code: these are covered by the reading questions themselves               |
| Story writing, dialogue, summaries                               | Written work: on paper for now                                               |

## 5. How Stage 31d will use the blueprints

1. The parent picks the subject, the test (for example "June controlled test") and the topics.
2. The app finds the blueprint (`blueprintsFor(subject, grade, term)`), keeps the sections that
   the chosen topics feed (`scaleToTopics`), and shares the marks in the same proportions.
   Mathematics topics are placed in their CAPS content area by `mathsContentArea()`; a database
   test checks that every Grades 4-7 mathematics topic has one.
3. It fills each section with the app's own draft questions (tap questions and maths templates),
   one mark per tap question unless the format is worth more, and lists the paper-only parts.
4. The time limit is the blueprint's, scaled with the marks, and shown as a guide, not enforced.

## 6. For the founder (flagged, not decided)

1. **A gap in our ATP import.** The English HL and FAL Grade 4 ATPs have a June controlled test
   (Task 5, 40 marks, PDF p. 11), but our database has no row for it. The blueprint cites the PDF
   page directly. Fixing the import is a small separate job; it changes no content.
2. **CAPS 2011 and the 2026 Grade 4-5 Mathematics ATPs disagree.** CAPS (Table 4.1, p. 294) has a
   Term 2 examination and an end-of-year examination, an assignment in Terms 1 and 4 and the
   investigation in Term 4. The 2026 ATPs list a Term 1 assignment and test, a Term 2
   investigation and a Term 3 project, and no examinations. The blueprint keeps a Grade 4-5
   examination (from CAPS) in case a school writes one. **Which does your target school follow?**
3. **An ATP typo.** Geography Grade 5 Term 4's controlled test says "Term 1: 10 marks, Term 2: 20
   marks". The blueprint reads it as "earlier term 10, this term 20" (like History Grade 5 Term 4).
4. **Missing numbers.** History Grade 5 Term 1 gives no mark total (30 is used, from Term 3). The
   ATPs and KABV give no time for language, Social Sciences and Life Skills tests, and no marks
   for maths term tests, EMS tests or Technology term tests. The file marks these as the app's
   suggestion with the reasoning.
5. **Mislabelled DBE files** (noted so nobody is misled later): the 2015 "Grade 6 Afrikaans HL"
   paper is the English HL paper; the 2015 "Grade 6 English HL memo" is the Grade 7 memo; the
   2015 "Grade 5 Afrikaans HL" paper is its memo; the 2015 "Grade 7 Afrikaans FAL" paper is the HL
   paper; the 2013 "Grade 5 Afrikaans HL" paper is the FAL paper.
6. **Age of the papers.** The ANA papers are from 2012-2015 and the reports from 2012-2014. The
   ATPs (2023/24 and 2026) are newer and win wherever they disagree; the papers are used for style
   only. Newer official papers for these grades are not published; provincial exemplars could be
   added by hand (`docs/sources/past-papers.md`).
7. **Teacher review.** All blueprints are drafts, like the questions. A teacher should confirm
   that they match what schools actually write.
