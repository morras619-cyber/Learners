# UEI1 English audit: Home Language (ENGHL) and First Additional Language (ENGFAL)

Read-only audit of commit 71b1937fb65ef412e6d3d2c96686146e361378e8, a clean worktree. Nothing in the repository was changed.
The app was not run: reachability is judged from the code. One row per objective: `english.csv` (2,123 rows).
Each judgement is marked **computed**, **read** or **sampled (n of N)**. Item IDs are in `data/questions/<enghl|engfal>/grade<N>.json`.
No English teacher has reviewed any of this content (#26). All 2,123 objectives are `draft` in the local seed. The hosted approval state was not checked.

## 1. Totals

Home Language and First Additional Language are separate subjects and are never added together here.

| Subject, grade | Objectives |      C0 |      C1 |      C2 | C3 to C5 | Tap questions | Written questions |
| -------------- | ---------: | ------: | ------: | ------: | -------: | ------------: | ----------------: |
| ENGHL 1        |        187 |     126 |      61 |       0 |        0 |           488 |                 0 |
| ENGHL 2        |        192 |     120 |      59 |      13 |        0 |           576 |                 0 |
| ENGHL 3        |        178 |     106 |      72 |       0 |        0 |           576 |                 0 |
| ENGHL 4        |         68 |      35 |      33 |       0 |        0 |           264 |                 0 |
| ENGHL 5        |         68 |      35 |      33 |       0 |        0 |           264 |                 0 |
| ENGHL 6        |         68 |      35 |      33 |       0 |        0 |           264 |                45 |
| ENGHL 7        |         72 |      36 |      36 |       0 |        0 |           289 |                57 |
| **ENGHL**      |    **833** | **493** | **327** |  **13** |    **0** |     **2,721** |           **102** |
| ENGFAL 1       |        342 |     235 |      78 |      29 |        0 |           856 |                 0 |
| ENGFAL 2       |        327 |     218 |      73 |      36 |        0 |           872 |                 0 |
| ENGFAL 3       |        345 |     200 |      77 |      68 |        0 |         1,160 |                 0 |
| ENGFAL 4       |         68 |      35 |      33 |       0 |        0 |           264 |                 0 |
| ENGFAL 5       |         68 |      35 |      33 |       0 |        0 |           264 |                 0 |
| ENGFAL 6       |         68 |      35 |      33 |       0 |        0 |           264 |                41 |
| ENGFAL 7       |         72 |      36 |      36 |       0 |        0 |           288 |                46 |
| **ENGFAL**     |  **1,290** | **794** | **363** | **133** |    **0** |     **3,968** |            **87** |

### Rules used (each stated once)

1. **Assessable.** A classroom-only reason means `none`. Any tap question means `partial`. No English objective is `full`: a tap shows the child can recognise or build a form, not hear, say or write it. None is on hold.
2. **C0.** No tap question. Four of these rows also have one paper writing task in a practice test, marked by a parent: ENGHL-G6-T1-03-01, ENGHL-G6-T4-03-02, ENGFAL-G6-T1-03-01, ENGFAL-G6-T4-03-02. They stay C0 and depend on #130.
3. **C1 or C2.** The app can call any of the 836 tapped objectives "weak" after 6 answers over 2 sessions below 50% (`src/practice/mastery.ts:17,46`). That only identifies a _skill_ when the objective names one skill. So C2 goes to objectives naming one sound, spelling or grammar point; bundled objectives, word lists and reading sets stay C1. On the looser reading ("any cautious weak status"), all 836 would be C2. The split is by topic title plus my own list of exceptions; a teacher has not checked it.
4. **Why nothing is C3.** A wrong option's mix-up label is saved with the answer, but is used only for a parent "watch out" line (`src/exams/help-tonight.ts`) and for picking a similar question (`same-idea.ts`). No English rule confirms a misconception.
5. **Why nothing is C4.** There is no English journey, diagnostic skill or teaching pack for any of the 2,123 rows. The Brain is limited to Grade 6 (`src/learning/fractions-brain.ts` BRAIN_GRADES) and to G6-T2-05.
6. **Why nothing is C5.** The memory challenge (6 questions, 7 or more days later, `src/practice/activities.ts:36`) exists for all subjects. It is ordinary later practice, not a verified check of the original difficulty. There is no 21-day or transfer check for English.
7. **Prerequisites.** None is recorded for English. The only proposals are mine, for the pilot rows, and are unverified.

Partial pieces do exist: a draft "Show me how" lesson, a second way where written, a twin question afterwards, and help recorded so the answer does not count as independent. Lessons open only where draft content is allowed (`src/practice/words/open.ts`).

## 2. Findings, ranked by value to a child

1. **The lesson follows the kind of question, not the child's mistake.** A child who picks "eated" gets no lesson at all. A child who picks the wrong time gets the time-word lesson only if the time word is on a short list. (read)
2. **Many tense questions miss the lesson that already teaches them.** All 8 questions of ENGHL-G2-T3-04-07 get no lesson, though the time-word lesson teaches exactly this. Two causes in `src/practice/words/kinds.ts` (WHEN_EN at line 94, and the gap rule): two-word options such as "will ride" are not recognised, nor are "two days ago", "last Monday" or "Look!". Examples: ENGFAL-G3-T3-07-04-Q2 and Q7. Small code gap, no new content needed. (read)
3. **English FAL Grade 3 has no mix-up labels at all**: 0 of 1,160 questions. It is also where the objectives are narrowest and most useful for diagnosis. (computed)
4. **Grades 4 to 7 language objectives are too broad to name a difficulty.** Each is a two-week block mixing, for example, tense, plurals, idioms and punctuation. In ENGHL-G4-T1-04-01, one objective covers articles, plurals, a simile, a question and an idiom. A weak result there says nothing specific. Any diagnosis needs a skill level below the objective. (read)
5. **Mix-up labels are authored guesses, not reliable signals.** See section 4.
6. **About 22 word lists are marked classroom-only for a reason that does not hold.** See section 5.
7. **Most questions still have no second way of teaching.** Questions with a lesson: ENGHL 1,456 of 2,721, ENGFAL 2,381 of 3,968. With a second way: ENGHL 1,200, ENGFAL 2,109. 21 ENGHL and 22 ENGFAL tapped objectives have no lesson on any question. (computed)
8. **Some questions have a second defensible answer.** See section 8. These could mark a correct child wrong.

## 3. What tap answers can and cannot tell apart

| Strand                                          | Tapped objectives HL / FAL | Questions HL / FAL |
| ----------------------------------------------- | -------------------------: | -----------------: |
| Phonics, decoding, word spelling                |                   80 / 113 |          640 / 904 |
| Vocabulary (theme and sight words)              |                    0 / 179 |          0 / 1,432 |
| Language structures                             |                   69 / 102 |          553 / 816 |
| Reading comprehension                           |                   127 / 98 |        1,016 / 784 |
| Writing strand (sentences, marks, grammar only) |                     64 / 4 |           512 / 32 |

Computed from topic titles, so a row's questions can belong partly to another strand. ENGHL has no separate vocabulary topic.

**Can partly be told apart, given enough varied questions:**

- wrong time ("walks" after "yesterday"), over-applied rule ("eated") and agreement ("they walks");
- plural endings: -s, -es and -ies;
- a sound-alike or look-alike word against an unrelated word;
- a literal reading of an idiom against the figurative one;
- a detail chosen as the main idea against a statement not in the text.

**Cannot honestly be told apart today:**

- not hearing a sound, not knowing the letter and not knowing the word: there is no audio, so sound questions use a picture or print;
- decoding and vocabulary in gap sentences: a child may not be able to read the sentence, or may not know the word;
- comprehension, vocabulary and decoding in passages;
- spelling a word and recognising its spelling;
- a slip, a guess and a belief from one answer, above all in the 593 true or false questions.

Speaking, listening, reading aloud, handwriting and the quality of a written text are not assessable by tapping. For FAL, "the words were too hard" must be checked first, and a Home Language result must never be carried over to FAL or the other way (`docs/review/le9-subject-methods.md:53-57`).

**Passages.** (computed)

|                     |  G1 |  G2 |  G3 |  G4 |  G5 |  G6 |  G7 |
| ------------------- | --: | --: | --: | --: | --: | --: | --: |
| ENGHL passages      |  24 |  35 |  45 |  32 |  32 |  32 |  47 |
| ENGHL median words  |  19 |  31 |  27 |  64 |  79 | 117 | 116 |
| ENGFAL passages     |  23 |  14 |   9 |  32 |  33 |  32 |  46 |
| ENGFAL median words |  20 |  35 |  67 |  54 |  73 |  90 |  85 |

Every passage is used by at least one question. Each serves about four questions (seven or eight in FAL Grades 2 and 3), so a fresh comprehension check needs a fresh passage. FAL Grade 3 has only 9. `docs/review` curriculum audit 05 already records that passages are shorter than the CAPS lengths.

**Written answers.** 189 items, Grades 6 and 7 practice tests only. Code marks exact accepted answers; the rest goes to a parent. This depends on marking intelligence (#130) and is not scored here.

## 4. Mix-up labels: systematic signals or one-off notes?

- 7,523 wrong options carry a label, using 444 code names across 13 files. About 90 codes occur on one question only. (computed)
- The same idea has many names. Tense alone uses TENSE_MIXED, TENSE_TIME, TENSE_TIME_WORD, TENSE_MIX, VERB_FORM, VERB_FORM_MIXED and several IRREGULAR_PAST names. Results cannot be added up across grades.
- `same-idea.ts` knows NOT_IN_TEXT and SUBJECT_VERB_AGREEMENT but not their equivalents DETAIL_NOT_IN_TEXT, NOT_IN_STORY, DETAIL_MISREAD and VERB_AGREEMENT, so matching fails in some grades.

**Sample, 70 of 7,523, read by me:** 28 describe a repeatable error pattern. 14 name only a broad confusion. 28 mean little more than "wrong answer". Six or seven labels do not fit their own option (section 8).

**Sourced error patterns.** The only source in the repository is the DBE ANA 2014 diagnostic report, Languages, Grades 4 to 6, with English and Afrikaans together (`data/exams/national-mistakes.json`, `docs/research/exam-blueprints.md:102-120`). It lists broad weak areas such as changing tense, reported speech, main idea and figures of speech. It names no misconceptions and covers neither Grades 1 to 3 nor Grade 7. 184 Grade 4 to 6 objectives (94 HL, 90 FAL) carry a label matching one of these areas; the CSV says "weak area only". For every other objective the honest entry is "none supported".

## 5. Classroom-only reasons

1,287 rows (493 HL, 794 FAL) use 57 distinct reasons. Sampled: 100 of 1,287, at least one per reason; plus all 31 rows with the two "words taught aloud" reasons, read in full.

Most reasons are sound: listening and speaking without audio, songs, greetings, themes, handwriting, guided reading aloud, teacher notes and whole-text writing.

**Reasons that do not hold (changed nothing, reported for a decision):**

- **14 Grade 1 FAL word lists**, "the words this week have no clear picture". Sibling lists in the same grade are tested with gap sentences and need no picture. ENGFAL-G1-T3-02-31 starts with taxi, town, bus stop, school and clinic.
  T1-02-26; T2-02-31, -32, -37; T3-02-31, -32, -33, -37, -40; T4-02-28, -30, -31, -32, -34 (all ENGFAL-G1).
- **8 Grade 2 FAL word lists** labelled "same, different, more, fewer, or revision", which are ordinary theme words: ENGFAL-G2-T2-02-35; T3-02-31, -32, -35, -40; T4-02-20, -23, -27.
  Some contain sensitive words (shebeen, vaccine, slaughter, protest), so a teacher should choose the words.
- **ENGHL-G2-T3-03-02** "Uses the cover of a book for prediction" is classroom-only, but Grade 1 taps the same skill (ENGHL-G1-T2-03-08-Q5, Q6).
- **ENGFAL-G4-T3-03-04** is excluded as whole-text writing, but its rhyme and letter-sound part can be tapped.

These 24 rows stay C0 in the CSV. If all became assessable, FAL would gain 23 objectives and HL 1.

## 6. Teaching

335 draft English lessons exist, 138 with a second way. Kinds I read where the second way is genuinely different:

| Kind                     | First way                             | Second way                            |
| ------------------------ | ------------------------------------- | ------------------------------------- |
| Time word, Grades 1 to 3 | find the time word and test each verb | place it on a time line               |
| is / are                 | count who                             | swap in "it" or "they"                |
| Tense, Grades 4 to 7     | look at the verb                      | say it in a "Last week" frame         |
| Reported speech          | rule checklist                        | act as the messenger                  |
| Main idea                | too small, too wide, not there        | cover a sentence and see what is lost |

Gaps: no lesson for "What is the past of eat?"; no second way for the "verb gets s" lessons; one way only for apostrophes, commas, colons, semicolons and direct speech. The lessons have been read by AI only, never by a teacher (OQ590, 596, 605). Whether the other second ways are truly different is unknown.

## 7. Pilot comparison

Question counts are existing bank questions. A child who has already practised the objective has seen them, so "fresh" is an upper limit.

### A. Verb time, English FAL Grade 3 (recommended)

Objectives: ENGFAL-G3-T1-07-04 (p.8), ENGFAL-G3-T2-07-01 (p.22), ENGFAL-G3-T3-07-03 and -04 (p.32), ENGFAL-G3-T4-07-01 and -05 (p.43). Source: 2021 revised ATP.

48 questions, of which 39 test the skill (read):

| What it tests                                     | Question IDs (prefix ENGFAL-G3-)                                                                                         | Count |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----: |
| Matching the verb to the time                     | T1-07-04-Q1, Q3, Q4, Q5; T2-07-01-Q1, Q3, Q4; T3-07-03-Q1, Q2, Q5, Q6; T3-07-04-Q1, Q2, Q7; T4-07-01-Q7; T4-07-05-Q3, Q7 |    17 |
| Irregular past, with an over-applied "-ed" option | T2-07-01-Q6, Q7, Q8; T3-07-03-Q3, Q4; T3-07-04-Q3, Q4, Q5; T4-07-01-Q3                                                   |     9 |
| Regular "-ed"                                     | T3-07-03-Q7; T3-07-04-Q6; T4-07-01-Q1, Q2                                                                                |     4 |
| Plain verb after "will"                           | T1-07-04-Q2, Q7, Q8; T4-07-05-Q1, Q2, Q4                                                                                 |     6 |
| "Every day" with agreement                        | T1-07-04-Q6; T2-07-01-Q2, Q5                                                                                             |     3 |

Leave out 5 punctuation questions (T4-07-01-Q4, Q5, Q6; T4-07-05-Q5, Q6) and 4 word-order questions (Q8 of T3-07-03, T3-07-04, T4-07-01, T4-07-05).
Extra mixed-set questions: T3-07-10-Q1, Q6; T4-07-09-Q1, Q7. Contrast sets: T3-07-01, T3-07-02 (present), T2-07-07, T2-07-08 (happening now).

**For.** The wrong options separate explanations: in "What is the past of eat?", "eats" suggests the time was not changed, while "eated" suggests the rule was over-applied. Objectives are narrow. Two different lessons for time words exist. It works without audio.
**Against.** There are no labels, so they must be written and reviewed. Only 20 of the 48 questions reach any lesson and 18 a second way. Irregular past has no lesson. The ANA "changing tense" source is for Grades 4 to 6, not Grade 3. "Will" has only 6 questions. A child may simply not know the verb.
**Risk:** low to medium. Wrong help is mild, and the app can fall back to "we don't know yet".

### B. Short vowels in three-letter words, English FAL Grade 2

Objectives: ENGFAL-G2-T1-05-05, -06, -07, -08, -09, -10 and ENGFAL-G2-T2-05-01; 56 questions, 35 with a second way.
Best separating questions, where only the vowel changes: T1-05-07-Q5, Q6; T1-05-08-Q5, Q6; T1-05-09-Q5, Q8; T1-05-10-Q5, Q6; T2-05-01-Q5.

**For.** Narrow weekly objectives; labels already exist; the vowel can be separated from the first or last letter.
**Against.** Without audio the app cannot tell hearing, letter knowledge and vocabulary apart. Accent and home language matter. There is no sourced South African error pattern in the repository. I did not verify that these second ways are genuinely different.
**Risk:** medium to high without a Foundation Phase teacher.

### C. Direct to reported speech, Grades 4 to 7

30 questions ask for direct or reported speech (14 HL, 16 FAL); HL and FAL would need separate pilots.

- ENGHL: G4-T4-04-02-Q5; G5-T2-04-03-Q2; G5-T2-04-04-Q6; G5-T3-04-01-Q3; G6-T1-04-03-Q7; G6-T1-04-05-Q6; G6-T3-04-04-Q3, Q7; G6-T3-04-05-Q6; G7-T2-04-01-Q1, Q8; G7-T3-04-01-Q2, Q8; G7-T4-04-02-Q4.
- ENGFAL: G4-T2-04-03-Q7; G4-T4-04-02-Q1, Q4; G5-T2-04-03-Q1; G5-T2-04-04-Q6; G6-T1-04-03-Q1, Q7; G6-T1-04-05-Q2; G6-T3-04-04-Q2, Q8; G6-T3-04-05-Q1; G6-T4-04-03-Q8; G7-T2-04-01-Q2, Q6; G7-T4-04-02-Q3, Q4.

The list comes from the question wording, so a few worded differently are missing (for example ENGHL-G4-T4-04-02-Q3, Q4 and ENGHL-G6-T1-04-03-Q3).
**For.** A sourced national weak area for Grades 4 to 6, and two good lessons for statements.
**Against.** Only one or two questions per objective, inside broad objectives. Most wrong options change pronoun, tense and punctuation together, so they cannot show which step failed. Some unchanged-tense answers are acceptable English.
**Risk:** medium, mainly marking a correct variant wrong.

**Also considered.** Main idea against detail (84 questions over 62 objectives, sourced) needs a new passage for every fresh check. Figures of speech (about 57 questions, sourced) mostly tests naming the term.

**Recommendation: A**, with two explanations only at first: "time not matched" and "'-ed' rule over-applied", and "not sure" for everything else. Before it starts: a teacher reviews the labels, the irregular past gets a lesson with two ways, and the lesson rule is widened. How many answers count as a pattern needs approval; this report proposes no number.

## 8. Suspected errors (nothing changed)

**A second answer is defensible** (read, from about 1,200 questions; not a full check):

| Item                                        | Problem                                                                                                                     |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| ENGFAL-G3-T1-02-36-Q3                       | "Papa can ___ the broken chair": "donate" and "ignore" also fit                                                             |
| ENGFAL-G3-T2-02-28-Q3                       | "kicked the ball into the ___": "crowd" also fits                                                                           |
| ENGFAL-G2-T3-02-38-Q1                       | "We cook in the ___": "yard" is true for many families                                                                      |
| ENGFAL-G2-T2-02-31-Q1                       | "I give my friend a big ___": "snack" and "secret" also fit                                                                 |
| ENGHL-G4-T3-04-05-Q2, ENGFAL-G7-T4-04-03-Q2 | "The team / class ___": "are" is accepted in British-style English. ENGHL-G7-T2-04-03-Q2 already avoids this by adding "it" |
| ENGHL-G6-T1-04-02-Q3                        | "Tomorrow we visit the museum" is acceptable for a plan                                                                     |
| ENGHL-G3-T1-04-02-Q1                        | "Next, wash your hands. Then..." is possible                                                                                |
| ENGHL-G7-T4-04-02-Q4, ENGFAL-G6-T3-04-05-Q1 | unchanged "will" can be correct in reported speech                                                                          |
| ENGHL-G7-T3-04-01-Q8                        | option b differs only in where the full stop sits, a style choice                                                           |

**Answer depends on guessing gender from a name.** ENGHL-G1-T3-04-06-Q1, Q2; G1-T4-04-02-Q1; G2-T3-04-09-Q1, Q2; G3-T3-04-04-Q6; ENGFAL-G3-T1-07-02-Q6, Q7; G3-T4-07-03-Q1, Q2; G3-T4-07-07-Q5; G4-T4-04-01-Q7. The bank already has the fix: "Lerato is a girl." (ENGFAL-G3-T4-07-03-Q7).

**Disputed rule.** ENGFAL-G4-T3-04-01-Q3 marks "I need: a pen, a book and a ruler." correct. Many style guides do not allow a colon straight after the verb. ENGHL-G4-T3-04-03-Q8 calls "I need: to go home." wrong, which may confuse.

**Labels that do not describe the option:**

- LITERAL_READING: ENGHL-G7-T3-02-01-Q4 b; ENGFAL-G4-T2-04-01-Q3 b; G4-T3-04-04-Q1 b; G5-T1-04-01-Q2 b; G5-T2-02-01-Q1 b; G7-T1-02-02-Q2 b.
- SIMILE_METAPHOR_MIXED: ENGHL-G6-T2-02-03-Q1 b; ENGFAL-G5-T3-04-02-Q3 c.
- DETAIL_FOR_MAIN_IDEA on a question about setting: ENGHL-G4-T4-02-01-Q2 b.
- SAME_THEME_WORD on unrelated words: ENGFAL-G2-T4-02-33-Q4; T3-02-36-Q4; T2-02-49-Q4; T4-02-31-Q8; T3-02-34-Q3.
- Others: ENGHL-G2-T3-04-08-Q3 c; ENGFAL-G5-T1-02-01-Q7 c.

**Other.**

- ENGHL-G5-T2-04-01-Q2 is almost a well-known film lyric ("The rain in Spain..."): originality concern.
- Made-up forms ("eated", "singged", "jumpt") are shown to Grade 3 FAL learners; "seed" is a real word (ENGFAL-G3-T3-07-03-Q4). Same concern as OQ150(b).

## 9. Duplicates and conflicts with other records

- **Repeated questions.** 20 groups (41 items) are the same question, options and picture within one subject, mostly across grades, e.g. ENGHL-G2-T2-04-04-Q1 and ENGHL-G4-T1-04-02-Q1; ENGFAL-G3-T2-07-02-Q6 and ENGFAL-G4-T4-04-02-Q8. None repeats inside one objective. They must not count as fresh evidence twice. Near-copies also exist ("The old car coughed and groaned up the hill" in four objectives). (computed)
- **Skeleton miscount.** `skeleton.csv` counts 28 typed-word items as tap questions: ENGHL G6 7 and G7 8, ENGFAL G6 7 and G7 6. The table in section 1 has the corrected numbers.
- **Lesson inventory is older.** `lesson-inventory.md` gives 1,210 (HL) and 2,217 (FAL) questions with a lesson; I count 1,456 and 2,381.
- **Version label.** Every row says "2026 ATP", but no English row comes from a 2026 document:

| Rows                                                   | Actual source                                       |
| ------------------------------------------------------ | --------------------------------------------------- |
| ENGFAL Grades 1 to 3; ENGHL Grades 1 to 3 except below | 2021 revised ATP                                    |
| ENGHL Grade 2 Term 3 (57 objectives)                   | CAPS 2011 (no 2021 plan for that term, OQ32, OQ114) |
| ENGHL and ENGFAL Grades 4 to 7                         | 2023/24 ATP                                         |

- **Overlapping objectives.** ENGFAL-G3-T2-07-05 and -06 (countable nouns), T2-07-07 and -08 (progressive), T3-07-01 and -02 (present) and T3-07-03 and -04 (past) have the same wording in consecutive weeks. The source repeats them; I suggest no merge.
- **Curriculum conflict already recorded:** FAL Grade 1 phonics differs between CAPS and the 2021 ATP (curriculum audit 05).

## 10. What I could not establish

- Whether any label matches what real South African children do. No real-child evidence exists.
- Whether the hosted app shows the same lessons and approvals as the local seed.
- Whether all second ways are genuinely different: I read about six kinds.
- How many more questions have a second answer: I read roughly 1,200 of 6,689 closely.
- Whether the C1/C2 split matches a teacher's view of "one skill".
- CAPS and ATP wording against the original PDFs: not re-checked.
