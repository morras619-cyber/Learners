# 01 Inventory: Grades 1-7 subjects, and what Learners holds

Learners Grades 1-7 Curriculum Accuracy Project, deliverable 01. Written by CA-5 (consolidation) on 10 December 2026.
Finding-id key used in all deliverables: CA1-xx (CA-1), CA2-Ox (CA-2), 3a-Nxx / 3a-Cxx (CA-3a), CA3b-xx, CA3c-xx, CA3d-xx, 3e-Fxx (CA-3e), CA3f-xx, 3g-Gxx / 3g-Kx (CA-3g), 3h-Hxx / 3h-K-Hx (CA-3h), CA3i-xx, CA3j-xx, CA4a-xx, CA4b-xx, CA4c-xx.
Sources: CA-1 section A (official subject structure), CA-2 (scripted count of every content file). Evidence label:
**AI-checked** for the official structure (an agent read NPPPR and CAPS); **Code-verified (counts only)** for what Learners
holds (a script counted the files; counts say nothing about correctness). Nothing here is teacher-reviewed.

## In plain language

- South African schools must offer 4 subjects in Grades 1-3, 6 in Grades 4-6 and 9 in Grade 7. Learners has content for
  every compulsory subject in every grade, **except**: no Grade 3 English First Additional Language (FAL), no Grade 3
  Afrikaans Home Language (HL), no Grade 2 English HL Term 3 and no Grade 1 Afrikaans FAL Term 4.
- Learners holds 6,625 curriculum objectives, 8,134 questions (7,421 tap and 713 written) (plus maths questions made by code from 100
  templates) and one teaching pack (Grade 6 common fractions). Every objective is still **draft**.
- About half of all objectives (3,328) have no question of any kind. Almost all of these are things an app cannot test
  well (listening and speaking, handwriting, physical education, making art, whole-text writing); each one carries a
  reason in the data.
- Outside Grade 6 fractions, "teaching" is a hint and a "why" line on each question (maths also has worked steps).

## 1. Official subjects per grade (NPPPR GN 1115/1116 as amended to 2015; CAPS 2011 section 1.4)

| Grade | Compulsory subjects (official)                                                                                                                                                                                    | Hours/week (NPPPR table)                                                               | Learners subject codes                                                                               |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1-2   | Home Language; First Additional Language; Mathematics; Life Skills (Beginning Knowledge, Creative Arts, Physical Education, Personal and Social Well-being)                                                       | HL 7/8, FAL 2/3, Maths 7, LS 6 (Table 5, NPPPR printed p.11)                           | MATH, LS, ENGHL, ENGFAL, AFRHL, AFRFAL                                                               |
| 3     | same four                                                                                                                                                                                                         | HL 7/8, FAL 3/4, Maths 7, LS 7                                                         | MATH, LS, ENGHL, AFRFAL (**no ENGFAL, no AFRHL**)                                                    |
| 4-6   | HL; FAL (or second HL); Mathematics; Natural Sciences and Technology; Social Sciences (History and Geography, both every term); Life Skills (PSW, PE, Creative Arts)                                              | HL 6, FAL 5, Maths 6, NST 3,5, SS 3, LS 4 (Table 10, printed p.19)                     | MATH, NST, SSG, SSH, LS, ENGHL, ENGFAL, AFRHL, AFRFAL                                                |
| 7     | HL; FAL (or HL); Mathematics; Natural Sciences; Social Sciences; Technology; EMS; Life Orientation; "Arts and Culture" (CAPS title: Creative Arts, learners study **two of four** art forms chosen by the school) | HL 5, FAL 4, Maths 4,5, NS 3, SS 3, Tech 2, EMS 2, LO 2, CA 2 (Table 18, printed p.28) | MATH, NS, SSG, SSH, EMS, LO, TECH, CADANCE, CADRAMA, CAMUSIC, CAVISUAL, ENGHL, ENGFAL, AFRHL, AFRFAL |

Notes: a Second Additional Language is optional (not in Learners; not required). Coding and Robotics CAPS documents are
posted on the DBE site (files of 27 Oct 2025) but no implementation instrument was found (CA1-12): not in Learners, and
not to be built until the founder decides. Creative Arts naming differs between NPPPR ("Arts and Culture") and CAPS
("Creative Arts") (CA1-13, naming only). Grade 7 CA: parents choose the two art forms the school teaches (CA3j-14;
the map flag text saying "a Grade 7 child sees all four" is stale).

## 2. What Learners holds (CA-2, scripted)

Totals: 80 topic maps, 6,625 objectives (all `draft`), 8,134 authored questions (7,421 tap, 713 written in Grades 6-7),
100 maths/EMS template kinds (98 used; `solve-equation` and `chance` unused), 1,038 template links, 133 off-screen maths
activity cards, 96 practice-test blueprints (Grades 4-7 only; none for Grades 1-3 or Grade 7 Creative Arts), 1 diagnostic
(Grade 6 fractions: 10 skills, 18 misconceptions, 60 items, 40 lessons), 1 teaching pack (Grade 6 common fractions).

| G   | Subject                                                                                                       | Obj                                                                       | With template           | With tap q                                                                    | Classroom-only                                  | Tap q                                                                                 | Written q                                                        |
| --- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | MATH / LS / ENGHL / ENGFAL / AFRHL / AFRFAL                                                                   | 238 / 201 / 187 / 342 / 321 / 303                                         | 206 / - / - / - / - / - | - / 56 / 61 / 107 / 120 / 82                                                  | - / 145 / 126 / 235 / 201 / 221                 | 0 / 168 / 183 / 242 / 360 / 246                                                       | 0                                                                |
| 2   | same order                                                                                                    | 230 / 185 / 135 / 327 / 316 / 317                                         | 201                     | - / 48 / 50 / 109 / 121 / 87                                                  | - / 137 / 85 / 218 / 195 / 230                  | 0 / 144 / 150 / 246 / 363 / 261                                                       | 0                                                                |
| 3   | MATH / LS / ENGHL / AFRFAL                                                                                    | 237 / 210 / 178 / 359                                                     | 212                     | - / 45 / 72 / 130                                                             | - / 165 / 106 / 229                             | 0 / 135 / 213 / 390                                                                   | 0                                                                |
| 4   | MATH / NST / SSG / SSH / LS / ENGHL / ENGFAL / AFRHL / AFRFAL                                                 | 77 / 61 / 32 / 24 / 75 / 68 / 68 / 72 / 72                                | 63                      | - / 60 / 31 / 19 / 39 / 33 / 33 / 33 / 33                                     | - / 1 / 1 / 5 / 36 / 35 / 35 / 39 / 39          | 0 / 180 / 93 / 58 / 117 / 100 / 104 / 117 / 122                                       | 0                                                                |
| 5   | same order                                                                                                    | 77 / 74 / 31 / 31 / 88 / 68 / 68 / 72 / 72                                | 61                      | - / 74 / 26 / 27 / 34 / 33 / 33 / 33 / 33                                     | - / 0 / 5 / 4 / 54 / 35 / 35 / 39 / 39          | 0 / 222 / 78 / 85 / 102 / 99 / 101 / 110 / 160                                        | 0                                                                |
| 6   | same order                                                                                                    | 100 / 78 / 31 / 32 / 85 / 68 / 68 / 71 / 68                               | 83                      | - / 78 / 27 / 28 / 35 / 33 / 33 / 32 / 33                                     | - / 0 / 4 / 4 / 50 / 33 / 33 / 38 / 34          | 0 / 234 / 82 / 86 / 105 / 104 / 101 / 136 / 160                                       | NST 43, SSG 34, SSH 36, ENGHL 45, ENGFAL 41, AFRHL 40, AFRFAL 40 |
| 7   | MATH / NS / SSG / SSH / EMS / LO / TECH / CA Dance / Drama / Music / Visual / ENGHL / ENGFAL / AFRHL / AFRFAL | 78 / 140 / 32 / 30 / 35 / 34 / 37 / 25 / 34 / 31 / 44 / 72 / 72 / 72 / 72 | MATH 56, EMS 7          | NS 129, SSG 30, SSH 28, EMS 25, LO 8, TECH 32, CA 9/14/7/9, langs 36/36/35/35 | NS 11, LO 20, CA 16/20/24/35, langs 36/36/37/37 | NS 387, SSG 90, SSH 84, EMS 97, LO 29, TECH 96, CA 27/42/24/27, langs 134/111/143/173 | NS 51, SSG 38, SSH 41, EMS 44, LO 31, TECH 35, langs 57/46/48/43 |

(Full per-cell table: CA-2 section 3 and work/CA-2/matrix_grade_subject.csv.)

Other facts from CA-2:

- Bilingual subjects (non-language) carry English and Afrikaans for every question (3,145 questions, 100% pairs). Language
  subjects are single-language by design.
- No question carries its own source page; each points to an objective, which carries the ATP/CAPS page (O10).
- No question file has a status field; import sets new rows to `draft`. Database status was not read by any agent.
- Grade 7 Dance, Music and Visual Arts Term 4: objectives exist, 0 questions (O6; see CA3j-15).
- Afrikaans official objective wording exists only for G4 Maths (54/77), NST G4-6 (209/213), NS G7 (138/140) and LS G1-3
  (331/596); all others show English (CA4b-43). There is no Afrikaans names file for Life Skills Grades 4-6 because the
  KABV for it is incomplete on the DBE site (CA1-14).

## 3. Version label on everything

All 80 maps, all question, template and diagnostic files and all 19 Afrikaans names files say `curriculumVersion = "2026
ATP"`. Only 6 of the 80 maps are built on a document titled "2026 Annual Teaching Plan" (Maths G4, G5; NST G4, G5, G6;
NS G7). The other 74 are built on the 2023/24 ATP (39 maps), the 2021 revised ATP (32 maps, all Grade 1-3 languages) or
CAPS 2011 (3 maps, Life Skills G1-3). The maps' README/Flags sheets name the real document; the label does not
(CA1-02, CA-2 O1). See 02-source-register.md and the correction plan (P1-01).

## 4. Inventory gaps (each has an owner and outcome in 10-correction-plan.md)

| Gap                                          | Official position                                                                 | Finding ids              | Outcome                          |
| -------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------ | -------------------------------- |
| Grade 3 English FAL: no map, no questions    | CAPS FP FAL 2011 sets compulsory Gr 3 content; ATP status disputed (see 09, U-05) | 3e-F01, CA1-08, CA4a-25  | founder decision + open-question |
| Grade 3 Afrikaans HL: no map, no questions   | KABV GF HT 2011 Gr 3 printed pp.102-125; no Gr 3 ATP found                        | CA3f-04, CA4a-26         | founder decision                 |
| Grade 2 English HL Term 3                    | DBE link serves the FAL file; CAPS FP HL Gr 2 T3 printed pp.92-97                 | CA3d-01, CA1-07, CA4a-27 | founder decision                 |
| Grade 1 Afrikaans FAL Term 4                 | DBE link serves the Term 2 file; KABV GF EAT Gr 1 T4 printed pp.40-44             | 3g-G01, CA1-06, CA4a-28  | founder decision                 |
| No practice tests for Grades 1-3, Grade 7 CA | FP is 100% school-based assessment; CA has written tests in T2/T4                 | CA3d-27, CA3j-15         | open-question                    |
| Coding and Robotics                          | not shown to be in force                                                          | CA1-12                   | founder decision (do not build)  |
