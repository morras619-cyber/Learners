# UEI1 Afrikaans: First Additional Language (AFRFAL) and Home Language (AFRHL)

Baseline: commit 71b1937fb65ef412e6d3d2c96686146e361378e8, a clean worktree. Read only. The two subjects are
counted apart throughout. Row-level file: `afrikaans.csv` (2,436 rows, each objective once).

Basis words: **computed** = by script over the files; **read** = read by me; **sampled** = n of N read.
"Reachable" below means the code path exists and was read. **I did not run the app, a database or any test.**

**Review state, for everything here.** Founder-approved for the release candidate on 22 December 2026 (except three held
questions); AI-checked; seed status `draft`. **No first-language reader (#29) and no teacher (#26) has reviewed this content.**
I am an AI reader too: the language points in section 7 are suspicions for a first-language reader, not rulings.

## 1. Answer in short

1. Practice exists for 917 of 2,436 objectives (HL 460 of 1,139; FAL 457 of 1,297). The other 1,519 are classroom-only.
2. Today the app can say at most _that_ a child finds a small Grade 1-3 sound or grammar point hard (228 objectives). It can
   never say _why_. **No Afrikaans objective reaches C3, C4 or C5**, in either subject.
3. There is no Afrikaans diagnostic skill, teaching pack, check-up or journey. All are Mathematics.
4. Most wrong-answer notes are one-off notes, not a reliable signal. Home Language Grade 3 has none (0 of 690 questions).
5. In Grades 4-7 one language objective bundles many structures into about eight questions, so a low score there names no skill.
6. Recommended pilot: **Grade 3 plural spelling (boot-bote, pot-potte)**, same skill in HL and FAL, after filling the gaps in
   section 6.

## 2. Totals

### 2.1 Tier by grade and subject (computed; rule in 2.3)

|                    | G1  | G2  | G3  | G4  | G5  | G6  | G7  | Total     |
| ------------------ | --- | --- | --- | --- | --- | --- | --- | --------- |
| **HL** objectives  | 321 | 316 | 215 | 72  | 72  | 71  | 72  | **1,139** |
| C0                 | 201 | 195 | 129 | 39  | 39  | 39  | 37  | 679       |
| C1                 | 85  | 80  | 47  | 33  | 33  | 32  | 35  | 345       |
| C2                 | 35  | 41  | 39  | 0   | 0   | 0   | 0   | 115       |
| **FAL** objectives | 337 | 317 | 359 | 72  | 72  | 68  | 72  | **1,297** |
| C0                 | 247 | 220 | 223 | 39  | 39  | 35  | 37  | 840       |
| C1                 | 61  | 77  | 72  | 33  | 33  | 33  | 35  | 344       |
| C2                 | 29  | 20  | 64  | 0   | 0   | 0   | 0   | 113       |

Both: C0 1,519, C1 689, C2 228, C3-C5 none.

### 2.2 Questions (computed)

|                  | G1  | G2  | G3    | G4  | G5  | G6  | G7  | Total |
| ---------------- | --- | --- | ----- | --- | --- | --- | --- | ----- |
| HL tap           | 960 | 968 | 690   | 264 | 264 | 256 | 280 | 3,682 |
| HL written file  | 0   | 0   | 0     | 0   | 0   | 40  | 48  | 88    |
| FAL tap          | 733 | 776 | 1,160 | 264 | 264 | 264 | 280 | 3,741 |
| FAL written file | 0   | 0   | 0     | 1   | 2   | 40  | 43  | 86    |

- Nearly every practised objective has exactly 8 tap questions (HL 446 of 460; FAL 431 of 457). That is one look and one
  repeat, not enough for teach, independent check and later check with fresh questions.
- Guessing: of 5,373 choose-one, word-bank and best-explanation questions, 3,873 have three options and 131 have two; another
  848 are true/false.
- **Skeleton correction:** `skeleton.csv` counts the 26 typed-word questions (`type_word`) as tap (HL G6 8, HL G7 5, FAL G6 9,
  FAL G7 4). The table above uses the files. Objective totals are not affected.

### 2.3 Rules used in the CSV

- **assessable = none, C0:** the question file lists it as classroom-only. Three of these also have a paper summary task:
  AFRFAL-G4-T4-03-03, AFRFAL-G6-T4-03-02, AFRHL-G6-T4-03-02 (depends on #130).
- **assessable = partial:** every objective with tap questions (917). None is "full": tapping shows recognising, never
  hearing, reading aloud, speaking, or writing one's own text.
- **C2:** Grade 1-3 rows under KLANKE or TAALGEBRUIK, each about one sound, word or grammar point. Repeated difficulty can be
  established (6 or more answers, 2 or more sessions, under 50%; `src/practice/mastery.ts:17`) and the code itself says this
  shows "that teaching is needed, not why" (`src/evidence/child.ts:623`). The planner uses it (`src/learning/planner/difficulty.ts:131`).
- **C1:** all other practised rows. The same generic signal can fire, but the objective is a theme word list, a mixed reading or
  writing row, or a Grade 4-7 bundle, so it names no skill. This is a judgement; a looser reading would make all 917 C2.
- **misconceptions:** "weak area only" where a Grade 4-6 question carries a code listed in `data/exams/national-mistakes.json`
  (186 objectives: HL 95, FAL 91). That source describes learners nationally, never one child. Elsewhere "none supported".
- **secondTeaching:** lessons found by the app's own rule (`src/practice/words/choose.ts`), run by script.
- **laterCheck:** the generic memory challenge (7 or more days, 6 questions, at least 3 objectives;
  `src/practice/activities.ts:36`). **transfer:** none is authored for any objective.
- **prerequisites:** none recorded in the data for Afrikaans. Five pilot rows carry a proposed one.

### 2.4 Official source, stated honestly (computed)

All rows are labelled version "2026 ATP", but the documents behind them are older:

| Rows                                    | Real source                                                     |
| --------------------------------------- | --------------------------------------------------------------- |
| HL G1, G2; FAL G2, G3; FAL G1 terms 1-3 | 2021 revised ATP                                                |
| HL G3 (215)                             | KABV Huistaal Grondslagfase 2011 (no ATP found on the DBE site) |
| FAL G1 term 4 (34)                      | KABV 2011                                                       |
| HL and FAL G4-G7                        | 2023/24 ATP                                                     |

Open question 278 records that DBE Circular S19 of 2025 keeps the 2023/24 ATPs for 2026.

## 3. What tap answers can and cannot tell apart

Question types (computed by prompt wording and topic; approximate, about right rather than exact):

| Strand                              | HL    | FAL   | What a wrong tap can honestly show                        | What it cannot show                                                      |
| ----------------------------------- | ----- | ----- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Phonics / sounds                    | 871   | 593   | which printed letters or picture word were chosen         | whether the child _hears_ the sound or can decode aloud (no audio)       |
| Sight words ("Soek dié woord")      | 0     | 475   | visual matching of letters                                | reading or understanding the word: the target is printed in the question |
| Theme vocabulary                    | 8     | 1,037 | word not fitted to the sentence                           | unknown word, unread sentence or guess                                   |
| Spelling, recognised or built       | 253   | 96    | which spelling was preferred                              | producing it unaided (8 typed "spell" questions in all)                  |
| Sentence, punctuation, writing rows | 560   | 16    | which convention was chosen                               | own writing                                                              |
| Grammar                             | 528   | 769   | which form was chosen, where the options are built for it | rule not known, versus sentence not understood                           |
| Passage comprehension               | 1,163 | 718   | answer not supported by the text                          | decoding, vocabulary, memory or inference as the cause                   |
| Other reading-row items             | 299   | 37    | as above                                                  | as above                                                                 |

- **Can be told apart:** chosen plural form, tense form, one missing "nie", part of sentence. Only with repeated evidence.
- **Cannot be told apart:** phonics versus hearing; vocabulary versus reading versus grammar in a gap sentence; comprehension
  versus decoding. In FAL there is one more: not knowing the _skill_ versus not knowing the _language_ of the question.
- 87 of 188 practised FAL "LUISTER EN PRAAT" objectives are mostly sight-word matching (3 or more such questions). A right
  answer there must not be reported as listening, speaking or reading. Open question 115 already asks about these rows.

## 4. Wrong-answer notes (mixUps)

Computed: 373 codes, 8,015 labelled options, on 3,843 of 7,423 tap questions (HL 1,745, FAL 2,098). HL Grade 3: 0 of 690.

Sampled, 80 of 8,015 labels (random, read):

| Class                                                                             | n of 80 |
| --------------------------------------------------------------------------------- | ------- |
| Names one specific wrong form that the option really shows                        | 32      |
| Restates "wrong" in general (SIN_PAS_NIE, SENTENCE_SENSE, GROEP_VERWAR)           | 29      |
| Reading label meaning only "the text does not say this" (NOT_IN_TEXT and similar) | 13      |
| Loose, or does not match the code's own meaning                                   | 6       |

So roughly two in five could be a building block; the small sample gives a rough share, not a precise one.

- **Mostly one-off:** about half the codes occur on five or fewer questions, and the same idea has different codes per grade
  (MEERVOUD_S_E, PLURAL_S, MEERVOUD_UITGANG), so evidence cannot add up across grades.
- **Little effect today:** the codes choose a similar follow-up question (`src/practice/same-idea.ts`) and a parent's "Help tonight"
  line (`src/exams/help-tonight.ts:165-171`). They never lead to a named misconception. That is right at this evidence level.
- **Only one-tap formats report a code** (`src/questions/formats.ts:211`). Match, order, build-a-word and choose-all do not.
- Loose labels in the sample: AFRFAL-G5-T4-02-03-Q6, AFRHL-G1-T4-03-06-Q8, AFRHL-G7-T4-04-04-Q2, AFRFAL-G3-T1-07-04-Q4,
  AFRHL-G1-T3-03-01-Q7, AFRHL-G4-T4-02-03-Q7.
- NEGATION_ONE_NIE sits on options that contain both "nie" words or are another error: AFRHL-G5-T3-04-02-Q1,
  AFRHL-G5-T4-04-03-Q1 and -Q5, AFRHL-G7-T4-04-04-Q5; loose on AFRHL-G4-T3-04-02-Q8.

**Sources for error patterns.** Only one is recorded: the DBE ANA 2014 diagnostic report, Languages, Grades 4-6 (English and
Afrikaans together). It supports weak _areas_ (main idea, tense, negative form, reported speech and others), not the exact wrong
rule. The link from area to code is the project's own. I found no recorded source for Grades 1-3 or 7. Private research was
not used for any claim here; it is reconciled under #125.

## 5. Teaching

Computed: 328 Afrikaans-language lessons exist (all subjects), 132 with a second way. All are drafts, and appear only where
drafts are allowed (`src/practice/show-me-how.ts:142`, `src/practice/help-round.ts:11`).

| Tap questions with a lesson | G1      | G2      | G3        | G4      | G5      | G6      | G7      |
| --------------------------- | ------- | ------- | --------- | ------- | ------- | ------- | ------- |
| HL                          | 436/960 | 538/968 | 224/690   | 188/264 | 179/264 | 157/256 | 157/280 |
| FAL                         | 399/733 | 459/776 | 566/1,160 | 178/264 | 186/264 | 175/264 | 171/280 |

- Grade 1-3: where a lesson exists, nearly all kinds have a second way (small forms are the exception). Those I read are genuinely
  different, for example clap-and-listen versus compare with a known word.
- Grade 4-7: no second way for plural forms, small forms, shortened forms, time helpers, word order, place words, adjective forms,
  text kinds, theme, rhyme and non-literal meaning. Negative, tense, passive, reported speech, figures, sentence parts and the main
  reading kinds have one.
- **64 of 917 practised objectives have no second way for any of their questions.**
- HL Grade 3 is weakest in both respects: lessons on 224 of 690 questions, and no wrong-answer notes.
- Board: no Afrikaans board-step claim was checked. Unknown.

**Generic help that does exist** (code read, not run): hint or "Show me how", try again, a similar question, a second way, look again,
planner help rounds, and a weekly memory challenge. It is useful teaching. It is not a targeted intervention with an independent check.

**Classroom-only reasons (sampled, 80 of 1,519 read).** Sound in nearly all: speaking, handwriting, themes, reading aloud and own
writing do need a person. Worth a second look:

- Partly practicable: AFRFAL-G2-T4-06-09 and AFRFAL-G3-T4-05-07 (complete a graph), AFRFAL-G3-T3-05-06 (editing for capitals and
  punctuation), AFRHL-G3-T3-04-04 (mind maps and tables).
- Already practised under KLANKE, so a cross-reference would be more honest: AFRHL-G2-T1-04-15, AFRHL-G2-T2-04-32, AFRHL-G2-T3-04-17.
- "The app has no listening yet" is a product choice (audio), not a property of the objective.

**Written answers (174 file items: HL 88, FAL 86).** They appear in practice tests, not daily practice. Recorded as a dependency on
#130 and not scored. What #130 must cover:

- Only one sentence accepted where others are normal: AFRHL-G6-T2-04-02-W2 accepts "Ek sal piesangbrood bak." but not "Ek gaan
  piesangbrood bak."
- Uneven variants: HL G7-T2-04-02-W1 and FAL G7-T2-04-02-W1 accept the order "word gesien deur Sipho"; HL G6-T3-04-01-W1 and
  FAL G6-T3-04-01-W1 do not. HL G7-T4-04-04-W1 rightly accepts two places for the first "nie".
- English memo text in the Afrikaans points field ("Writes ..."), 17 items, for example AFRHL-G6-T1-04-01-W1, AFRFAL-G6-T4-04-01-W1.

## 6. Pilot candidates

|                                         | A. Plural spelling, G3                         | B. Tense, FAL G3                                                       | C. Negative "nie ... nie", G4-7                            |
| --------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------- |
| Objectives                              | 5 core (FAL 3, HL 2)                           | 11                                                                     | 14, each only partly                                       |
| Tap questions                           | 40 core                                        | 88, about 79 on tense                                                  | 22 (FAL 10, HL 12); 21 carry the code                      |
| Most in one grade and subject           | FAL 24, HL 16                                  | 88                                                                     | 5                                                          |
| Outside source for the error            | none; the rule itself is in the ATP and KABV   | none for G3 (ANA is G4-6)                                              | yes, ANA "Negative form", G4-6; area only                  |
| Options that show different wrong rules | yes, most questions                            | yes, four codes (33 questions)                                         | partly: one "nie" versus word order                        |
| Two different methods                   | yes, both already drafted                      | partly: only about 9 questions qualify; none for "het ... ge-" in G1-3 | yes, drafted                                               |
| Main risk                               | irregular plurals; recognition is not spelling | time word, verb form and reading mixed up                              | far too few questions; inside bundles; word-order variants |

### A. Plural spelling (recommended)

- **Objectives.** FAL: AFRFAL-G3-T1-07-03 (p 8), AFRFAL-G3-T3-04-08 and AFRFAL-G3-T3-04-09 (p 6). HL: AFRHL-G3-T3-02-02 and
  AFRHL-G3-T3-02-03 (KABV p 121). Q1 to Q8 of each.
- **Supporting.** AFRHL-G3-T4-02-02 (open and closed syllables, p 127), AFRHL-G3-T1-02-07 (dividing syllables). Keep for contrast only:
  AFRFAL-G3-T4-04-06, AFRFAL-G3-T4-04-08 (-e or -s), AFRFAL-G3-T2-06-10 (irregular).
- **Four explanations the options separate (authored, not yet validated):**
  1. keeps the double vowel: maane, boote, muure
  2. does not double the consonant: rote, pope, tase
  3. doubles where it should not: manne for mane, murre, skappe
  4. adds -s: rots, pops, kops
- **Best separating questions:** AFRFAL-G3-T1-07-03-Q2, Q4, Q5, Q6, Q8; AFRFAL-G3-T3-04-08-Q4, Q5, Q8; AFRFAL-G3-T3-04-09-Q5;
  AFRHL-G3-T3-02-02-Q1, Q2, Q3, Q8; AFRHL-G3-T3-02-03-Q3. Reasons asked: AFRHL-G3-T3-02-02-Q7, AFRHL-G3-T3-02-03-Q7.
- **Two methods:** clap the syllables and hear long or short; or compare with a known word (roos-rose, sok-sokke). Both in the
  `plural-af` lessons; shown on 26 of the 40 core questions.
- **For:** small, same rule in both subjects, the official documents state the rule, short prompts, unambiguous keys.
- **Against, and must be fixed first:**
  - _Blocked sets hide the error._ AFRFAL-G3-T3-04-08 and AFRHL-G3-T3-02-03 always need doubling and AFRHL-G3-T3-02-02 never does. A
    child who "always doubles" scores full marks on the first two. Only AFRFAL-G3-T1-07-03 really mixes them. Checks must draw across objectives.
  - Codes exist on only 11 of 40 questions (three of them true/false), all FAL. HL has the same kinds of options but no codes.
  - Fresh questions: about 16 to 24 per subject cover teaching once, not teaching plus independent, later and transfer checks.
    New words, mixed sets and a produced spelling are needed.
  - Irregulars must stay out of the rule's evidence: AFRFAL-G3-T3-04-09-Q4 (glas-glase).
  - No outside evidence says how common these errors are in Grade 3. Treat them as hypotheses to test, not findings.

### B. Tense, FAL Grade 3 (second)

- **Objectives:** AFRFAL-G3-T1-07-04; AFRFAL-G3-T2-06-01, -02, -07, -08; AFRFAL-G3-T3-06-01, -02, -03, -04; AFRFAL-G3-T4-06-01, -05.
- **Half-built past tense (TYD_HALF):** AFRFAL-G3-T2-06-01-Q8; AFRFAL-G3-T3-06-01-Q4; AFRFAL-G3-T3-06-02-Q4, Q5, Q7;
  AFRFAL-G3-T3-06-04-Q5; AFRFAL-G3-T4-06-01-Q4, Q7.
- **No time word, so the verb form must carry it:** AFRFAL-G3-T3-06-02-Q5, AFRFAL-G3-T3-06-04-Q5, AFRFAL-G3-T4-06-01-Q7,
  AFRFAL-G3-T2-06-07-Q5. **With a time word:** AFRFAL-G3-T2-06-02-Q4, AFRFAL-G3-T3-06-03-Q4.
- **For:** most questions; the best set of codes in Afrikaans. **Against:** FAL only; needs a new Grade 3 lesson for "het ... ge-"; many
  true/false questions; a second-language reader may miss the time word rather than the tense.

### C. Negative form, Grades 4-7 (not yet)

- **FAL:** G4-T1-04-05-Q2, Q5; G4-T3-04-01-Q3; G4-T4-04-02-Q7; G5-T3-04-02-Q4; G5-T4-04-03-Q2; G6-T3-04-01-Q3, Q6; G7-T4-04-04-Q1, Q7.
- **HL:** G4-T1-04-05-Q2, Q6; G4-T2-04-04-Q7; G4-T3-04-02-Q2, Q8; G5-T3-04-02-Q1; G5-T4-04-03-Q1, Q5; G6-T3-04-01-Q2, Q5;
  G7-T4-04-04-Q1, Q5. (IDs carry the AFRFAL- or AFRHL- prefix.)
- **For:** the only candidate with an outside source, and a real classroom problem area. **Against:** 2 to 5 questions per grade and
  subject; five HL labels do not fit (section 4); the first "nie" can stand in more than one place.

## 7. Suspected errors (nothing changed; for #29 and #26)

Read: 118 pronoun and preposition gaps, all FAL G3 language rows, all plural, tense and negative questions, and all 158
word/step-ordering questions without a passage. Sampled: 210 of 1,080 Grade 4-7 language questions, 230 of 4,051 passage-free Grade 1-3
tap questions, 170 of 7,423 at random, and 89 questions on 30 of 401 passages. In the 30 passages I found every key supported by its text.

**Another answer is also correct (fix first: a child could be marked wrong for good Afrikaans)**

- AFRHL-G2-T4-05-03-Q1: order Eers, Toe, Daarna, Uiteindelik. "Daarna" before "Toe" is equally possible.
- AFRFAL-G3-T1-07-01-Q2 "Sipho het ___ hond gewas": sy; haar and ons also fit. Q3 "Lerato soek ___ skoen": haar; another owner fits too.
- AFRHL-G6-T2-04-01-Q7 "Thandi het ___ fiets ... vergeet": haar; sy also fits. AFRHL-G6-T2-04-01-Q2: hom; hulle arguable.
- Sentence order with a second natural order: AFRHL-G5-T3-04-03-Q4, AFRHL-G7-T3-04-02-Q1, AFRFAL-G4-T1-04-05-Q3 (Ons speel buite vandag).
- AFRFAL-G7-T3-04-04-Q3: "most to least important reason" is partly opinion.
- AFRFAL-G3-T2-06-09-Q3 "Ons stap ___ die park": deur; "op" is weak but offered. Less certain.

**Depends on knowing that a name is a boy's or a girl's:** AFRFAL-G3-T1-07-02-Q4, AFRHL-G3-T3-04-07-Q3 and the other pronoun questions built
on names. In FAL this can look like a grammar error.

**Wording or tone for a reader**

- AFRHL Grade 7 passage `t3-twiets` uses the hashtag #GatvolInNoordwyk (crude slang; repeated in a written memo). Suitable for the app?
- AFRFAL-G3-T3-04-09-Q3: the wrong option "pene" may read as an unsuitable word.
- AFRFAL-G7-T2-04-04-Q4: "wyd - weid" as homophones; "weid" is rare. A clearer pair may be better.
- AFRFAL-G5-T1-04-05-Q4: foto from "fotografie", with fotograaf and fotokopie as wrong options. Needs a reader.
- AFRFAL-G3-T3-06-04-Q7: "Het gewas is verlede tyd" reads as a fragment.
- AFRHL-G3-T2-02-03: "-lm" with warm and skelm; the source book's own slip, already open question 120.

**Source transcription**

- AFRHL-G1-T1-04-10: text garbled by extraction. English or broken topic titles: "READING", "HANDWRITING", "VOORGSETELDE".
- AFRFAL-G4-T2-04-02 says "byvoeglike werkwoorde"; the HL row says "byvoeglike naamwoorde, werkwoorde". Check against the page.

**Held already:** AFRFAL-G7-T1-02-01-Q6, AFRFAL-G7-T3-02-01-Q7, AFRFAL-G7-T3-02-02-Q8 (questions, not objectives).

## 8. Possible duplicates (none merged)

- Same or near-same objective text: AFRFAL-G3-T2-06-05 and -06; T2-06-07 and -08; T3-06-01 and -02; T3-06-03 and -04; T4-04-06 and -08;
  AFRHL-G2-T1-03-01 to -06. FAL G3 T2-04-01 to -05 and T3-04-01 to -05 use the same sound lists. They are separate weeks in the source.
- Questions: 82 groups (169 questions) share the same prompt and options within a subject. Most are sight words repeated across grades. Some
  within an objective differ only by picture (AFRHL-G1-T2-03-09-Q1, Q4, Q5); do not count them as copies without looking.

## 9. Findings ranked by value to a child

1. Correct answers that may be marked wrong (section 7, first list). Small, quick and protects trust.
2. Nobody who speaks Afrikaans as a first language, and no teacher, has checked 7,597 questions (#29, #26).
3. Grade 4-7 language objectives are bundles. Record the part practised per question before any difficulty is named.
4. Sight-word matching must not be reported as reading or listening.
5. HL Grade 3 has no wrong-answer notes and the thinnest lesson cover, and its source is KABV 2011, not an ATP.
6. Too few fresh questions per objective for teach, check and later check.
7. Missing second ways: 64 objectives, mostly needed for Grade 4-7 forms.
8. No audio, so 1,464 sound questions test print, not hearing.

## 10. Conflicts with other records

- Skeleton tap count is 26 too high (2.2).
- "2026 ATP" label against the real documents (2.4).
- "Founder-approved" and seed `draft` are both true in different places; neither means teacher-reviewed.
- A tier of C2 here is generic. If another subject report gives C2 to mixed objectives, align the rule before adding totals.

## 11. Not established

- Whether any path works in the running app, on phone or web: not run.
- Whether children make these errors, and how often: no evidence in the repository.
- Whether the hosted approval status matches the files.
- Passages: 371 of 401 with tap questions unread. Classroom-only reasons: 1,439 unread. Most questions outside the samples unread.
- Whether codes may be added to published questions without a new version (marking lock): ask the content owner.
- Whether smart-board steps exist for any Afrikaans question.
