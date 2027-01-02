# UEI1: remaining subjects (1,680 objectives)

Baseline 71b1937. Denominator: `skeleton.csv`. Every objective appears once in `other-subjects.csv`. Nothing in the repository was changed.
Marks: **[c]** computed over all rows, **[r]** read by me, **[s n/N]** sampled.

## 1. Short answer

- 940 objectives reach **C1** (ordinary practice). 740 are **C0**. None reaches C2 to C5 in a validated sense. [c]
- No objective here has a check-up skill or a teaching pack (`diagnosticSkills` and `teachingPacks` are 0 in all 1,680 rows). The Brain covers one maths topic only (`src/practice/brain-states.ts`, `G6-T2-05`). [c, r]
- Nearly every assessable objective already has 8 tap questions (one has 7: TECH-G7-T3-06-02). Quantity is not the gap. The gaps are sourced misconceptions, questions that separate explanations, prerequisites, and a second way of teaching. [c]
- Mix-up codes already reach parents, in every subject. In Life Skills some of them describe a child's conduct or beliefs. This needs a founder decision before anything is built on it (finding 1).
- Start UEI7 with **seasons, NS-G7-T4-01-06 to 11**; second heat direction and insulation; third circuits. Start UEI8 with **map skills and scale**.

## 2. Rules used in the CSV

| Column         | Rule                                                                                                                                                                                                                                                                                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| assessable     | `held` = plan reason says sensitive, or human reproduction. `none` = any other classroom-only reason. `partial` = Creative Arts, LO, LS art/drama, LS social and personal topics, or wording with practical/own-work words (keyword rule; not hand-checked per row). `full` = the rest: a knowledge objective with fresh taps. Clause-by-clause cover was **not** checked. |
| tier           | C1 = tap questions exist. C0 = classroom-only, even where a written question exists.                                                                                                                                                                                                                                                                                       |
| misconceptions | The codes on wrong tap options, commonest four, with the number of questions. All are drafts with **no source recorded**.                                                                                                                                                                                                                                                  |
| secondTeaching | `yes` only when an idea lesson or drawn lesson has a second way. General strategy lessons ("why" questions, putting in order, true/false) are named as such.                                                                                                                                                                                                               |
| prerequisites  | `none recorded` everywhere: `data/curriculum/skill-map` and `difficulties` are maths only. I propose none.                                                                                                                                                                                                                                                                 |
| laterCheck     | The optional memory challenge (`src/practice/activities.ts:36-41`, at least 7 days). It is not tied to a skill or mix-up.                                                                                                                                                                                                                                                  |
| transfer       | `not observed`: never given as evidence (`src/evidence/classes.ts`).                                                                                                                                                                                                                                                                                                       |
| basis          | `read` = I read the English tap questions (65 rows). Everything else `computed`.                                                                                                                                                                                                                                                                                           |

**Why not C2?** The ordinary "needs practice" flag (`src/practice/mastery.ts:16-19`: 6 attempts, 2 sessions, under 50%) technically works for all 940. I did not count it as C2, because it is not a validated skill difficulty and the policy is open (OQ 609, UEI3). If the coordinator counts that flag, the same 940 move together.

## 3. Totals by subject

| Subject        | Rows      | C0      | C1      | Held   | None    | Partial | Full    | Tap questions     | Written-file questions | Source year of the plan              |
| -------------- | --------- | ------- | ------- | ------ | ------- | ------- | ------- | ----------------- | ---------------------- | ------------------------------------ |
| NST (Gr 4-6)   | 213       | 1       | 212     | 0      | 1       | 31      | 181     | 1,696             | 43                     | 2026 ATP                             |
| NS (Gr 7)      | 140       | 11      | 129     | 11     | 0       | 12      | 117     | 1,032             | 51                     | 2026 ATP                             |
| TECH (Gr 7)    | 37        | 5       | 32      | 0      | 5       | 27      | 5       | 255               | 35                     | 2023/24 ATP                          |
| SSG Geography  | 126       | 12      | 114     | 0      | 12      | 18      | 96      | 912               | 72                     | 2023/24 ATP                          |
| SSH History    | 117       | 15      | 102     | 0      | 15      | 6       | 96      | 816               | 77                     | 2023/24 ATP                          |
| EMS (Gr 7)     | 35        | 3       | 32      | 0      | 3       | 3       | 29      | 256 + 7 templates | 44                     | 2023/24 ATP                          |
| LS Life Skills | 844       | 587     | 257     | 34     | 553     | 110     | 147     | 2,056             | 0                      | Gr 1-3 CAPS 2011; Gr 4-6 2023/24 ATP |
| LO (Gr 7)      | 34        | 26      | 8       | 5      | 21      | 8       | 0       | 64                | 31                     | 2023/24 ATP                          |
| Dance          | 25        | 13      | 12      | 0      | 13      | 12      | 0       | 96                | 0                      | 2023/24 ATP                          |
| Drama          | 34        | 17      | 17      | 0      | 17      | 17      | 0       | 136               | 0                      | 2023/24 ATP                          |
| Music          | 31        | 19      | 12      | 0      | 19      | 12      | 0       | 96                | 0                      | 2023/24 ATP                          |
| Visual Arts    | 44        | 31      | 13      | 0      | 31      | 13      | 0       | 104               | 0                      | 2023/24 ATP                          |
| **Total**      | **1,680** | **740** | **940** | **50** | **690** | **269** | **671** |                   |                        |                                      |

All rows are `draft` in the seed; content is founder-approved for the private release candidate and AI-checked. No teacher review is recorded. Afrikaans has had no first-language review.

By grade (C1 / C0):

| Subject               | 1      | 2      | 3      | 4     | 5     | 6     | 7        |
| --------------------- | ------ | ------ | ------ | ----- | ----- | ----- | -------- |
| LS                    | 56/145 | 48/137 | 45/165 | 39/36 | 34/54 | 35/50 |          |
| NST                   |        |        |        | 60/1  | 74/0  | 78/0  |          |
| SSG                   |        |        |        | 31/1  | 26/5  | 27/4  | 30/2     |
| SSH                   |        |        |        | 19/5  | 27/4  | 28/4  | 28/2     |
| NS, TECH, EMS, LO, CA |        |        |        |       |       |       | as above |

## 4. Findings, ranked by value to a child

**1. Conduct and belief codes can reach a parent as a repeated mix-up.** [r]
When the same code comes back twice, in two rounds, on the child's own work, the parent page says "A mix-up that came back: ..." (`src/dashboard/parent-parts.ts:112-121`, `src/i18n/parent/topic-says.ts:94`) and the planner marks the topic (`src/learning/planner/difficulty.ts:137`). I found no subject exclusion in the code I read.

- I hand-picked 35 codes that could recur within one topic and describe conduct, attitude or belief. They sit on 48 objectives, marked in the CSV. This list is my judgement and is a minimum.
- Examples: `LS_CULTURE_RANKING`, `LS_SEXISM_FAIR`, `LS_AGGRESSIVE_RESPONSE`, `LS_LOOKS_DEFINE_WORTH` (Gr 6); `GENDER_ROLE_FIXED`, `EMOTION_BOTTLED` (Gr 5); `NOT_HONEST`, `UNKIND_ACTION`, `FAMILY_ONE_TYPE` (Gr 1); `LO_SELF_IMAGE_FROM_OTHERS` (Gr 7).
- Two wrong taps on made-up stories say nothing about the child's character, family or beliefs. I recommend that these codes never produce a line to a parent and never enter a diagnosis. Decision: founder, under UEI3. Not seen on a running screen.

**2. No mix-up code has a recorded source.** [c]
There are 1,613 codes. The file notes say they were written from the objectives' own words. They are plausible, but they are hypotheses.

**3. Many codes cannot do diagnostic work.** [c]
599 of 1,613 codes sit on one question or none, so they cannot recur on a fresh question. In Life Skills it is 360 of 635. Others are catch-alls: `PLACE_MIXED` (SSH Gr 7, 34 questions) and `PERSON_ROLE_MIXED` (32) gather unrelated facts.

**4. About a third of assessable objectives have no question that separates two explanations.** [c]
"Separates" here means wrong options carry at least two different codes. Table in section 5.

**5. A real second way is rare outside science.** [c]

- Idea lessons exist only in NST and NS. 32 of their 111 kinds have a second way.
- Drawn lessons exist on 45 objectives: NST 15, SSH 12, SSG 10, EMS 5, TECH 3.
- LS, LO and the four arts have no idea or drawn lesson at all: only general strategies or a clue from the question itself.
- So a second way about the idea itself reaches 146 of 940 objectives (NS 67, NST 49, SSH 12, SSG 10, EMS 5, TECH 3). All are drafts, shown only with drafts on. OQ 607 is open.
- `questionsWithALesson` in the skeleton overstates teaching, because it counts clue-only help.

**6. Wrong labels also misdirect follow-up.** The next question after help is chosen by the shared code (`src/practice/same-idea.ts`). Mislabels found are in section 9.

## 5. Recall and conceptual understanding

Proxy, not a judgement: a question "asks for reasoning" if it is a best-explanation item or its wording asks why, how, if or what happens. I looked at 40 random items; the rule missed some application items (for example NST-G5-T1-04-05-Q7, SSG map scale) and caught a few recall items. Treat it as a rough ordering. A choice of the right reason is still recognition: no tap item shows that a child can explain.

| Subject     | Reasoning items    | Objectives with none | Objectives with 3+ | No separating question | 2+ separating questions |
| ----------- | ------------------ | -------------------- | ------------------ | ---------------------- | ----------------------- |
| NST         | 355 of 1,696 (21%) | 24 of 212            | 44                 | 66                     | 68                      |
| NS          | 221 of 1,032 (21%) | 18 of 129            | 32                 | 35                     | 42                      |
| TECH        | 51 of 255 (20%)    | 5 of 32              | 5                  | 8                      | 7                       |
| SSG         | 162 of 912 (18%)   | 24 of 114            | 19                 | 27                     | 51                      |
| SSH         | 178 of 816 (22%)   | 3 of 102             | 17                 | 15                     | 48                      |
| EMS         | 34 of 256 (13%)    | 8 of 32              | 1                  | 9                      | 11                      |
| LS Gr 1-3   | 110 of 1,192 (9%)  | LS total 98 of 257   | LS 20              | LS 125                 | LS 54                   |
| LS Gr 4-6   | 146 of 864 (17%)   |                      |                    |                        |                         |
| LO          | 7 of 64 (11%)      | 3 of 8               | 0                  | 6                      | 1                       |
| Dance       | 9 of 96 (9%)       | 6 of 12              | 1                  | 4                      | 5                       |
| Drama       | 12 of 136 (9%)     | 9 of 17              | 1                  | 1                      | 11                      |
| Music       | 6 of 96 (6%)       | 7 of 12              | 0                  | 1                      | 9                       |
| Visual Arts | 6 of 104 (6%)      | 9 of 13              | 0                  | 2                      | 7                       |

True/false is 20 to 30% of taps in every subject. A wrong true/false answer cannot tell a mix-up from a guess.

## 6. What the wrong options really show

Hand-judged sample of wrong options carrying a code. [s, seed 1]

| Subject     | n of N   | Conceptual | Fact not known | Conduct/value |
| ----------- | -------- | ---------- | -------------- | ------------- |
| NST         | 15/1,551 | 10         | 5              | 0             |
| NS          | 15/1,003 | 7          | 8              | 0             |
| TECH        | 15/250   | 7          | 8              | 0             |
| SSG         | 15/1,080 | 5          | 10             | 0             |
| SSH         | 12/943   | 0 to 1     | 11             | 0             |
| EMS         | 12/261   | 5          | 7              | 0             |
| LS          | 12/2,067 | 3          | 8              | 1             |
| LO          | 12/65    | 4          | 6              | 2             |
| Dance       | 12/132   | 3          | 9              | 0             |
| Drama       | 12/176   | 3          | 9              | 0             |
| Music       | 12/141   | 2          | 10             | 0             |
| Visual Arts | 12/159   | 1          | 11             | 0             |

- History, geography facts and the arts are mostly facts and vocabulary. "Likely misconception" is usually the wrong frame there: reteach the fact, or teach how to use a source.
- No misreading option came up in the sample. A few codes name reading or slips openly: `READ_NOT_IN_TEXT` (LS Gr 5, 11 questions), `EVIDENCE_MISREAD`, `GRAPH_READING_SLIP`, `SCALE_MATHS_SLIP`, `UNIT_SLIP`. For all other codes, misreading cannot be ruled out from the answer.
- Samples of 12 to 15 show a pattern only. They are not rates.

## 7. Classroom-only objectives

740 rows; I read all the reasons, and the objective text of every row outside Foundation Phase except LS Gr 4-6 Physical Education. In Foundation Phase I read a random 48 and a keyword selection. [r, s]

- **Sound:** physical education (260 in LS, 13 in LO), making and performing, live listening, orientation and assessment rows, the child's own life, home and family.
- **Held, 50 rows:** LS 34, LO 5, NS 11 (human reproduction, NS-G7-T1-03-13 to 23). Waiting for the founder, and possibly a teacher and a lawyer. They must stay out of every diagnostic count.
- **Possibly too wide.** A small knowledge part may be assessable, but the whole row is called "making". I suggest a teacher looks; I do not propose changing them:
  - Naming art elements or principles: LS-G3-T1-07-08, LS-G3-T4-06-07, LS-G3-T4-06-08, LS-G3-T3-06-06.
  - Mixing primary into secondary colours: LS-G1-T2-06-01. Geometric and organic shapes: LS-G2-T2-06-02.
  - Identifying South African instruments: LS-G3-T4-05-07 (would need real sound).
  - Three picture-map rows in Grade 1, for example LS-G1-T4-02-03, and the province part of LS-G2-T4-01-01. Drawn map lessons now exist in the app for older grades.

**Classroom-only but with questions** (8 objectives, 16 questions; all written or on-paper, practice tests only):

| Objective                         | Questions                      | Marked not-in-tests | Note                                   |
| --------------------------------- | ------------------------------ | ------------------- | -------------------------------------- |
| LO-G7-T1-01-03 peer pressure      | W1-W4                          | all                 | held; the mark keeps them out of tests |
| LO-G7-T4-02-01 diseases incl. HIV | W1-W3 (TB, diabetes, epilepsy) | all                 | held; same                             |
| LO-G7-T1-03-01 fitness            | W1, W2                         | no                  | safety knowledge; can appear           |
| LO-G7-T2-04-01 invasion games     | W1, W2                         | no                  | can appear                             |
| LO-G7-T3-03-01 rotation, balance  | W1                             | no                  | can appear                             |
| LO-G7-T4-05-01 outdoor safety     | W1                             | no                  | can appear                             |
| SSG-G7-T1-01-05 sketch maps       | W1, W2                         | no                  | made-up place; can appear              |
| SSH-G7-T3-01-01 essay on slavery  | W1                             | no                  | can appear; its tier stays C0          |

The bank and the classroom-only label disagree for the last six. Someone should say which is intended.

## 8. Where UEI7 should begin: candidate areas compared

Questions of A to D read in full in English, including the lessons named. E was counted and only partly read.

|                                   | A. Circuits, Gr 6                                                   | B. Seasons, Gr 7                                                            | C. Solutions, Gr 6                                                   | D. Heat direction and insulation, Gr 7                                                            | E. Plants make food, Gr 5-7                                                   |
| --------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Objectives                        | 9: NST-G6-T3-01-01 to 05, T3-02-01 to 03, T3-03-02                  | 6: NS-G7-T4-01-06 to 11                                                     | 11: NST-G6-T2-03-01 to 09, T2-04-01, 02                              | 5: NS-G7-T3-03-01, 02, 08; T3-04-03, 04                                                           | 9: NST-G5-T1-04-01; NST-G6-T1-01-01 to 05; NS-G7-T1-02-05; NS-G7-T4-01-12, 13 |
| Tap questions                     | 72                                                                  | 48                                                                          | 88                                                                   | 40                                                                                                | 72                                                                            |
| Separating questions              | 11                                                                  | **13**                                                                      | 19                                                                   | 7                                                                                                 | 13                                                                            |
| Main codes (questions)            | conductor/insulator swap 16; gap still works 4; one end is enough 3 | distance 14; direct/spread light 11; tilt changes 7; Sun's output changes 6 | dissolved means gone 10; filter separates 7; dissolved sinks 6       | heat flows cold to hot 11; conductors/insulators 10; insulators make heat 9; one-way insulation 4 | food from soil, split over 4 codes, 18                                        |
| External source for the main idea | yes                                                                 | yes, strongest                                                              | yes                                                                  | partly                                                                                            | not checked                                                                   |
| Two different teaching ways       | **yes, drawn**: follow the path; change one thing                   | yes: tilt reasoning; torch and paper                                        | `idea-dissolve`, `idea-get-back`, `idea-dissolve-speed` have one way | yes: ice in hand / two joined jars; jersey on a stone / jersey on ice                             | partly                                                                        |
| Main risk                         | few questions on the key idea                                       | abstract; much reading                                                      | needs new teaching                                                   | everyday words ("cold comes in")                                                                  | four codes for one idea, across grades                                        |

**First: B, seasons.**

- For: the questions set rival explanations side by side: distance, Sun's output, tilt changing, spin. NS-G7-T4-01-07-Q6, 07-Q8, 08-Q5, 08-Q8, 10-Q4 and 10-Q8 each offer two rivals against the right reason. The distance idea can be checked on fresh questions in five other objectives. The torch lesson is a different method, not a rewording.
- Against: Grade 7 Term 4 content; long English. The rival options repeat in the same words, so a child may learn to avoid "closer to the Sun". Code overlap needs repair (07-Q1 option c). The torch lesson has to be withheld where a question is itself about torches (`choose.ts:111`), which the code does.

**Second: D, heat direction and insulation.**

- For: three ideas, each on several questions and objectives; NS-G7-T3-04-03-Q6 separates "makes cold" from "works one way only" well. Concrete, everyday, two good analogies.
- Against: only 7 separating questions; "cold came into my hand" may be everyday speech and not a wrong idea. No primary source was opened for "insulators make heat".

**Third: A, circuits.**

- For: the best teaching in these subjects. The child changes a circuit and sees the result; the second way is a fair test or following the path. Eight of the nine objectives have a drawn lesson. It is also Grade 6.
- Against: the best-known wrong idea, one wire is enough, is on 3 questions in one objective (NST-G6-T3-01-03-Q4, Q5, Q8). No question covers "current is used up" or "currents clash", and the plan's rows do not ask for them, so flag and do not add. `MISSES_A_CIRCUIT_PART` is a catch-all (04-Q1, 05-Q3). New separating questions are needed first.

**C** has the most separating questions but would need second ways written first. **E** matters across three grades, but its codes must be merged first (section 10).

"Fresh" means 8 per objective. A round is 5 or 10 questions, so after practice and a check there is little left for a later independent check. Every pilot needs reserved questions.

**External sources** (found by web search and seen only as search summaries; papers not opened, so a person must check them before use):

- One wire is enough ("unipolar") and clashing currents: [Victoria Department of Education teaching resource](https://www.education.vic.gov.au/school/teachers/teachingresources/discipline/science/continuum/Pages/electriccircuit.aspx), crediting Osborne (1980), Osborne and Freyberg (1985), Shipstone (1985).
- Distance from the Sun causes seasons: Baxter (1989), Int. J. Science Education 11, 502-513, as described in secondary sources.
- A dissolved solid has disappeared: [Royal Society of Chemistry, mass and dissolving](https://edu.rsc.org/resources/mass-and-dissolving/1084.article).
- Blankets make their own heat: [Ohio State, Beyond Penguins](https://beyondpenguins.ehe.osu.edu/?p=2919) (early grades). "Coldness" moves: a 2016 physics education conference paper, [arXiv 1603.06024](https://www.arxiv.org/pdf/1603.06024).
- South African evidence for Grades 6-7: one summary mentions a seasons study, which I could not identify or open. Nothing found for heat.

## 9. Order of work

**UEI7**

1. NS-G7-T4-01-06 to 11 (seasons)
2. NS-G7-T3-03-01, 02, 08 and T3-04-03, 04 (heat)
3. NST-G6-T3-01 and T3-02 (circuits), after new separating questions
4. NST-G6-T2-03 (solutions), after second ways are written
5. Plants make food, after code repair
6. TECH-G7-T1-02-01, 02 (levers), which already have drawn lessons

**UEI8**

1. **SSG map skills and scale:** SSG-G6-T1-01-04 to 08, SSG-G7-T1-01-02, 03, 07 to 09, with SSG-G4-T2-01-04, 05 and SSG-G5-T1-01-02 below them. Skills, not facts; the right answer can be worked out; drawn grid, compass and scale lessons exist on 10 objectives. SSG-G6-T1-01-08-Q6 separates scale concept, operation and reading errors. Risk: a scale error may be an arithmetic error, so maths evidence is needed beside it.
2. **EMS money concepts:** EMS-G7-T2-02-02, T2-03-02, T2-04-01, 02, T3-02-06. Drawn budget lessons and seven computed templates. Settle "buying stock" first (section 10).
3. **SSH working with time and sources:** the 12 objectives with drawn lessons, for example SSH-G4-T1-01-02, 03, 05. Keep separate from fact recall.
4. SSG population density, SSG-G6-T4-01-05: calculation and meaning.
5. Life Skills Beginning Knowledge (weather, sky, plants, animals): recall and early concepts; needs adult reading support.
6. Creative Arts vocabulary: recall only. Ordinary practice is enough; no diagnosis proposed.
7. **Last, or never as diagnosis:** LS personal and social topics, religion, and all of LO.

## 10. Suspected errors, mislabels, conflicts and duplicates

Nothing changed. Key checks: I read answers and explanations of 164 random items and about 400 candidate-area items in English. I found no wrong key. [s]

**Content points for a teacher**

| Item                            | Point                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| LS-G1-T4-04-01-Q3               | "The sun shines at night" is false. This feeds the idea that the Sun stops, which NS-G7-T4-01-01-Q8 later marks as wrong. |
| SSG-G6-T3-01-02-Q1              | "Hottest climates near the equator": the highest temperatures are in subtropical deserts.                                 |
| NS-G7-T1-01-04-Q1               | Respiration as "producing energy" clashes with energy being transferred (Term 3).                                         |
| NS-G7-T4-01-12                  | Plan wording "produce energy containing food" looks reversed; the questions use sound wording.                            |
| NST-G5-T2-01-04-Q3              | Wood, plastic and glass called "non-metals". Plan wording, loose science.                                                 |
| NST-G5-T3-01-05-Q2              | Candle in a jar: the oxygen is "used up"; not all of it is.                                                               |
| NS-G7-T2-04-01                  | Plan says four tastes; umami is now recognised.                                                                           |
| NS-G7-T1-02-06                  | Family and Order reversed (OQ 132).                                                                                       |
| NS-G7-T3-05-03                  | Output "always less" than input (OQ 592).                                                                                 |
| LS-G3-T4-02-02-Q3               | Lists an earthquake as weather.                                                                                           |
| EMS-G7-T2-03-02-Q2, T2-02-01-Q3 | Buying stock is an expense in one, stock an asset in the other.                                                           |
| SSG-G6-T1-01-04-Q2              | "Every place is in two hemispheres" follows the plan, but ignores places on the dividing lines.                           |
| LS-G1-T1-03-05-Q1               | Option is still "tooth"; should be "teeth".                                                                               |
| LS-G3-T1-02-04-Q2 (Afrikaans)   | "goeie verskoning" can read as "good excuse".                                                                             |
| SSH-G7-T1-01-02-W1              | Model answer names only salt and gold.                                                                                    |

Earlier audit errors now fixed: LS-G3-T4-01-02-Q3, LS-G1-T4-03-04-Q3, LS-G1-T2-04-04-Q3, LS-G2-T1-04-02-Q1 and Q2, LS-G3-T3-01-05-Q3, TECH-G7-T2-02-01-W2, CAMUSIC-G7-T3-01-03-Q3, NS-G7-T1-02-07-W1, SSG-G7-T4-01-07-W2, SSH-G6-T3-01-04-W1. [r]

**Options that carry the wrong code**

| Item and option                                     | Code given                  | Better fit                       |
| --------------------------------------------------- | --------------------------- | -------------------------------- |
| NS-G7-T4-01-07-Q1 "Sun getting brighter and dimmer" | SEASONS_FROM_DISTANCE       | SUN_OUTPUT_CHANGES               |
| NS-G7-T4-01-03-Q3 "Sun switches off"                | MIXES_UP_SPIN_AND_ORBIT     | SUN_SWITCHES_OFF                 |
| NS-G7-T3-03-11-Q2 "The Sun is not hot"              | MIXES_UP_HEAT_TRANSFER      | none                             |
| NST-G6-T2-03-03-Q3 "It sank"                        | MIXES_UP_SEPARATING_METHODS | DISSOLVED_SINKS                  |
| NST-G6-T3-01-04-Q1, NST-G6-T3-01-05-Q3              | MISSES_A_CIRCUIT_PART       | none, or the switch/symbol codes |
| SSH-G5-T3-01-02-Q1 "desert was good for farming"    | STATIC_SOCIETY              | none                             |
| CAVISUAL-G7-T4-02-01-Q8 "A collage"                 | ART_TERM_EVERYDAY           | none                             |

**Conflicts between records**

- `data/questions/ems/grade7.json` and `lo/grade7.json` say "2026 ATP" in their notes; the source is the 2023/24 ATP. Every row carries the version name "2026 ATP", including CAPS 2011 rows (OQ 321).
- The NST question file note says 3 questions per objective; there are 8.
- The skeleton counts typed-word items as taps (NST 9, NS 11, EMS 2, TECH 1). My tap totals exclude them.
- NST and NS plans print no term numbers; the terms in the IDs are an assumption (OQ 28).

**Possible duplicates** (reported only)

- Same objective wording: LS-G4-T3-01-04, 05, 06; LS-G5-T3-01-01, 02; SSG-G6-T3-01-04, 06, 08. These may be successive plan weeks.
- One idea, several codes: `PLANTS_FEED_FROM_SOIL`, `PLANTS_FOOD_FROM_SOIL`, `PLANTS_EAT_FROM_SOIL`, `PLANTS_EAT_SOIL`. Music and art terms also repeat across LS Gr 4, 5, 6 under different names.
- No exact duplicate questions within a subject and grade. [c]

## 11. Three best pilots

|                                                     | For                                                                                       | Against                                                              |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1. Seasons, NS-G7-T4-01-06 to 11                    | Most rival explanations per objective; best-known misconception; two different ways exist | Reading load; repeated option wording; Grade 7 Term 4                |
| 2. Map scale and coordinates, SSG-G6-T1-01-04 to 08 | Not science, so it tests the shared design; answers can be worked out; drawn lessons      | Arithmetic may be the real cause; only part of the lessons are drawn |
| 3. Circuits, NST-G6-T3-01 and 02                    | Best interactive teaching; Grade 6                                                        | Needs more separating questions first                                |

Heat (D) is the reserve, and the better choice if the pilot must be small: 5 objectives.

## 12. Not established

- Whether any code matches a real child's thinking. There is no evidence from real children.
- Whether the parent line appears as I read it on screen: read in code, not run.
- Clause-by-clause cover of the 671 "full" objectives, and the keyword-based "partial" label for each row.
- Afrikaans quality, and Afrikaans separation of the options: computed only.
- Historical accuracy beyond the sample (35 history and 20 geography items).
- Prerequisites for any of these subjects: none recorded, none proposed.
- The primary research papers, and South African evidence for Grades 6-7.
- Foundation Phase classroom-only texts beyond the sample.
