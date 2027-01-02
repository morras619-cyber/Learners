# 13 Original-content development plan, Grades 1-7

Deliverable 13, educational-director, 10 December 2026. **Planning only. Nothing has been written, generated or inserted.**
Evidence label for every count and judgement here: **AI-checked** (agent reading of deliverables 00-12, CA reports and
the CA-2 CSVs, with my own read-only recounts). Nothing is teacher-reviewed. Every quantity is a planning estimate, not a
commitment. No stage is started by this document: each wave needs founder authorisation (CLAUDE.md "How we work").

Main-session check (10 Dec): recount from CA-2 objectives.csv gives 2,415 objectives with authored items, median 3 items;
top-up shortfall 35,336 items to 18 per objective, 11,187 to 8 per objective. Consistent with the figures below.

Founder requirement (10 December 2026): where Learners content is missing, incomplete or insufficient, Learners creates
**original** content. A lack of outside resources is never a reason to leave a subject or grade incomplete. All new content
must be original, curriculum-aligned, age-appropriate and independently checked.

---

## A. Summary for the founder (plain language)

**Where we are.** Learners has 6,625 curriculum objectives for Grades 1-7. About half (3,173) are things only a classroom
can assess: speaking, reading aloud, handwriting, PE, making art, whole essays, practical investigations. The other half
can be practised in the app: 889 through maths question generators (code works out the answer) and 2,408 through
hand-written questions. 113 have only an off-screen activity card and 42 are marked "later" (no question yet).

**The biggest gap is depth, not topics.** Most written-question objectives have about **3 questions**. Learners' own
rules need about 10 independent answers before saying "can do it alone", then a 5-question re-check, then a 3-question
check a week later. With 3 questions a child sees the same ones again, so Learners can never honestly show learning, only
memory of those items. Topping every objective up to about 18 different questions would mean roughly 35,000 new items.
That is too many to write and have teachers review by hand. So the plan uses (1) code-generated questions wherever the
subject allows it (maths, and language patterns built from teacher-approved word lists), and (2) two levels: "practice-ready"
(8 different questions) first, then "evidence-ready" (18) for the most important skills.

**The second gap is teaching.** Only Grade 6 fractions has real lessons (explanation A and a genuinely different
explanation B, then an independent check). Everything else has a hint and a "why" line, plus worked steps in maths. The
philosophy says Learners must be able to "try another way", so each skill needs a short teaching sequence with two
different ways to explain it.

**Other gaps.** Four grade/term blocks are empty (Gr 3 English FAL, Gr 3 Afrikaans HL, Gr 2 English HL Term 3, Gr 1
Afrikaans FAL Term 4). Some required skills are not practised (remainders and money in Gr 1-3, science process skills,
real summaries). Grades 4-7 questions have no pictures, so map work and data graphs are missing. Reading passages are too
few and too short. Grade 1-3 has no test plan. There is no audio for children who cannot read yet.

**What we will not do.** We will not turn the suggested themes and word lists in the plans into things a child must know.
We will not build CAPS-only topics that the current plan dropped unless you decide to offer them as optional (D6). We will
not copy or closely reword textbooks, workbooks, Siyavula or past papers.

**For classroom-only skills** Learners will offer short home activity cards ("Talk together", "Read with me", "Move",
"Make", "Investigate") and will tell parents plainly that the app does not assess these.

**How each item gets made.** The official page says what to teach. Writer agents draft. Different agents check the answers,
the subject, the language (Afrikaans written in Afrikaans, not translated) and the evidence logic. Tests run. Then a
qualified South African teacher reviews, a first-language Afrikaans teacher reviews all Afrikaans, and only you set
"approved". Agents never approve.

**Order.** First the nine wrong-marking fixes. Then labels and traceability (Deliverable 11). Then Maths Grade 1-3 and
Home Language Grade 1-3, because everything later builds on early reading and number. FP Maths can start first: its plan is
confirmed for 2026 and code works out the answers. FP Home Language waits for your decision on the 2021 language plans (D3).
Each wave ends with checks, a report and your approval.

**What it needs from you.** About 34 decisions (20 from deliverable 10, 14 new here). The biggest are: how many
questions per skill (D22); whether coverage waves may run alongside the Grade 6 fractions work that the philosophy puts
first (D21); and paying for teacher reviewers (roughly 380-500 hours for Wave 1, 2,000-3,000 for everything; estimates
only, no service committed).

---

## B. Coverage matrix (subject x grade)

Sources and pages: deliverable 03 (term map) and 02; counts: CA-2 `objectives.csv`, `questions.csv`, `blueprints.csv`,
recounted read-only. Columns:

- **Obj** = objectives in the maps; **App / Cls** = app-practicable objectives (template, tap, written) / classroom-only.
- **Practice** = template-linked objectives (T) or objectives with authored items; **Q** = authored tap + written items;
  **Med** = median authored items per practised objective; **Pass** = items using a reading passage; **Pic** = items with a picture.
- **Teach** = dedicated teaching sequences (A/B explanations + independent check). "WS" = code worked steps / tutor scene
  (maths templates only); "H" = hint + why line only.
- **Tests** = blueprints in `data/exams/blueprints.json` (formal-assessment coverage).
- **Types needed** = question kinds still missing (tap = choose/order/match/true-false; W = short written with parent
  marking guide; Pic = picture/diagram/map; Pass = passage; Oral = oral-at-home card).

Developmental bands judged against: Foundation (1-3), Intermediate (4-6), Senior (7) (standards 1.1).

### B1. Mathematics (all app-assessable except activity cards)

| Gr  | Source (03)                          | Compulsory reqs           | Obj | T / act / later | Teach                                                                   | Tests               | In range & form (CA-3)           | Types needed                                                        |
| --- | ------------------------------------ | ------------------------- | --- | --------------- | ----------------------------------------------------------------------- | ------------------- | -------------------------------- | ------------------------------------------------------------------- |
| 1   | ATP 2023/24 pp.1-12; CAPS pp.40-55   | 24 groups (CA-3a)         | 238 | 206 / 27 / 5    | WS                                                                      | 0 (FP: 1 task/term) | about 10 of 24                   | Pic (coins, collections), remainders, compare without symbols       |
| 2   | ATP; CAPS pp.56-72                   | 26                        | 230 | 201 / 20 / 9    | WS                                                                      | 0                   | about 13 of 26                   | Pic money, fraction words/pictures, repeated addition               |
| 3   | ATP; CAPS pp.73-91                   | 29                        | 237 | 212 / 21 / 4    | WS                                                                      | 0                   | about 14 of 29                   | remainders, R-c conversion, fractions without symbols               |
| 4   | 2026 ATP; CAPS pp.35-121             | 81 (77 ATP + 4 CAPS-only) | 77  | 63 / 12 / 2     | WS                                                                      | 2                   | partial (CA3b-23, -05)           | measurement conversions, division as fraction                       |
| 5   | 2026 ATP                             | 82                        | 77  | 61 / 13 / 3     | WS                                                                      | 2                   | partial                          | as Gr 4; angles (GAP-29, prerequisite issue)                        |
| 6   | ATP 2023/24 (U-01)                   | 106                       | 100 | 83 / 13 / 4     | WS + **fractions pack: 8 ideas A/B, 40 lesson records, 19 idea checks** | 2                   | partial (CA3b-04)                | fraction answers to "of"; double bar graphs; angles without degrees |
| 7   | ATP 2023/24 (U-01); CAPS SP pp.38-73 | 21 topics (16 ATP)        | 78  | 56 / 7 / **15** | WS                                                                      | 2                   | 16/21 topics; beyond-grade items | decimal x decimal; exponent mixed ops; 15 "later" objectives        |

### B2. Home Language

| Subj Gr   | Source                                    | Obj         | App / Cls       | Q (tap+W)             | Med | Pass        | Pic | Teach | Tests   | Types needed                                                 |
| --------- | ----------------------------------------- | ----------- | --------------- | --------------------- | --- | ----------- | --- | ----- | ------- | ------------------------------------------------------------ |
| ENGHL 1   | 2021 FP plan (U-02); CAPS FP HL PDF 60-84 | 187         | 61 / 126        | 183                   | 3   | 8           | 67  | H     | 0       | audio phonics (D20), Pass, Oral                              |
| ENGHL 2   | as above; **T3 missing**                  | 135         | 50 / 85         | 150                   | 3   | 11          | 24  | H     | 0       | GAP-03; Pass                                                 |
| ENGHL 3   | as above                                  | 178         | 72 / 106        | 213                   | 3   | 21          | 19  | H     | 0       | Pass, W (sentence), Oral                                     |
| ENGHL 4-7 | ATP 2023/24                               | 68/68/68/72 | 33/33/35/36 app | 100 / 99 / 149 / 191  | 3-5 | 16/16/16/22 | 0   | H     | 3/3/3/2 | longer Pass (150-300 words), W in Gr 4-5, Pic (visual texts) |
| AFRHL 1   | 2021 FP plan; KABV GF HT                  | 321         | 120 / 201       | 360                   | 3   | 14          | 146 | H     | 0       | audio, Pass                                                  |
| AFRHL 2   | as above                                  | 316         | 121 / 195       | 363                   | 3   | 28          | 89  | H     | 0       | Pass                                                         |
| AFRHL 3   | **none in DB**; KABV printed pp.102-125   | 0           | -               | 0                     | -   | 0           | 0   | -     | 0       | everything (GAP-02)                                          |
| AFRHL 4-7 | ATP 2023/24; KABV IF/SF                   | 72/72/71/72 | 33/33/33/35     | 117 / 110 / 176 / 191 | 3-5 | 16/16/16/20 | 0   | H     | 3/3/3/2 | longer Pass; opsomming (GAP-19); W Gr 4-5                    |

### B3. First Additional Language

| Subj Gr    | Source                       | Obj         | App / Cls   | Q                     | Med                                 | Pass        | Teach | Tests   | Notes                                                                                  |
| ---------- | ---------------------------- | ----------- | ----------- | --------------------- | ----------------------------------- | ----------- | ----- | ------- | -------------------------------------------------------------------------------------- |
| ENGFAL 1   | 2021 FP plan; CAPS FP FAL    | 342         | 107 / 235   | 242                   | 2 (**72 objectives under 3 items**) | 9           | H     | 0       | CAPS: Gr 1 FAL oral only (U-13); L&S = 60% of FP FAL assessment                        |
| ENGFAL 2   | as above                     | 327         | 109 / 218   | 246                   | 2 (**76 under 3**)                  | 7           | H     | 0       | L&S 50%                                                                                |
| ENGFAL 3   | **none in DB** (U-05)        | 0           | -           | 0                     | -                                   | 0           | -     | 0       | GAP-01; L&S 40%                                                                        |
| ENGFAL 4-7 | ATP 2023/24                  | 68/68/68/72 | 33/33/35/36 | 104 / 101 / 142 / 157 | 3-4                                 | 16/16/16/19 | H     | 3/3/3/2 | summaries (GAP-18); FAL-at-HL level (U-15)                                             |
| AFRFAL 1   | 2021 plan T1-T3; **T4 none** | 303         | 82 / 221    | 246                   | 3                                   | 0           | H     | 0       | GAP-04; ~63-70% of FP "with questions" are ILLUSTRATIVE theme/sight-word rows (3g-G04) |
| AFRFAL 2   | 2021 plan                    | 317         | 87 / 230    | 261                   | 3                                   | 0           | H     | 0       | GAP-21 (no passages)                                                                   |
| AFRFAL 3   | 2021 plan                    | 359         | 130 / 229   | 390                   | 3                                   | 0           | H     | 0       | GAP-21                                                                                 |
| AFRFAL 4-7 | ATP 2023/24                  | 72/72/68/72 | 33/33/34/35 | 122 / 160 / 200 / 216 | 4-6                                 | 16/17/16/18 | H     | 3/3/3/2 | 5-mark summary has no items (GAP-20)                                                   |

### B4. Life Skills (Gr 1-6), Life Orientation and Creative Arts (Gr 7)

| Subj Gr     | Source                      | Obj      | App / Cls                        | Q           | Med | Pic | Teach | Tests  | Types needed                                         |
| ----------- | --------------------------- | -------- | -------------------------------- | ----------- | --- | --- | ----- | ------ | ---------------------------------------------------- |
| LS 1        | CAPS FP LS PDF 35-38 (U-03) | 201      | 56 / 145                         | 168         | 3   | 45  | H     | 0      | Oral/Move/Make cards; Pic                            |
| LS 2        | PDF 47-50                   | 185      | 48 / 137                         | 144         | 3   | 25  | H     | 0      | as above                                             |
| LS 3        | PDF 59-62                   | 210      | 45 / 165                         | 135         | 3   | 15  | H     | 0      | T1 and T4 under-covered (T4: 18 items)               |
| LS 4-6      | ATP 2023/24; CAPS IP LS     | 75/88/85 | 39/34/35                         | 117/102/105 | 3   | 0   | H     | 2 each | Pic; sensitive topics D11; AF names missing (GAP-05) |
| LO 7        | ATP pp.1-4                  | 34       | 14 (8 tap + 6 written-only) / 20 | 60          | 5   | 0   | H     | 2      | 14 objectives contradict classroomOnly flag (06 E)   |
| CA Dance 7  | ATPs                        | 25       | 9 / 16                           | 27          | 3   | 0   | H     | **0**  | T4 theory: 0 items (GAP-17)                          |
| CA Drama 7  |                             | 34       | 14 / 20                          | 42          | 3   | 0   | H     | **0**  | written test 25                                      |
| CA Music 7  |                             | 31       | 7 / 24                           | 24          | 3   | 0   | H     | **0**  | T4: 0 items; sol-fa spelling (CA4a-32)               |
| CA Visual 7 | ATP VA p.7                  | 44       | 9 / 35                           | 27          | 3   | 0   | H     | **0**  | T2-T4 thin; T4: 0 items                              |

### B5. Sciences, Technology, Social Sciences, EMS

| Subj Gr | Source                     | Obj         | App / Cls        | Q (tap+W)     | Med | Pic   | Teach | Tests   | Gaps                                                 |
| ------- | -------------------------- | ----------- | ---------------- | ------------- | --- | ----- | ----- | ------- | ---------------------------------------------------- |
| NST 4   | 2026 ATP; CAPS PDF 16-30   | 61          | 60 / 1           | 180           | 3   | 0     | H     | 3       | process skills 0/17 (GAP-16)                         |
| NST 5   | 2026 ATP                   | 74          | 74 / 0           | 222           | 3   | 0     | H     | 3       | + GAP-32 (CAPS-only)                                 |
| NST 6   | 2026 ATP                   | 78          | 78 / 0           | 234 + 43      | 3   | 0     | H     | 3       | + GAP-33 (CAPS-only)                                 |
| NS 7    | 2026 ATP                   | 140         | 129 / 11         | 387 + 51      | 3   | 0     | H     | 3       | process skills 0/15; GAP-34                          |
| TECH 7  | ATP 2023/24; CAPS pp.13-21 | 37          | 32 / 5           | 96 + 35       | 4   | 0     | H     | 1       | PATs classroom-only; GAP-35; drawings need Pic       |
| SSG 4-7 | ATP 2023/24                | 32/31/31/32 | 31/26/27/31      | 93/78/116/128 | 3-4 | **0** | H     | 1/3/3/3 | **no map items** (map skills G4-7)                   |
| SSH 4-7 | ATP 2023/24                | 24/31/32/30 | 19/27/28/29      | 58/85/122/125 | 3-4 | 0     | H     | 2/3/3/3 | **no source-based items** (no passages, no pictures) |
| EMS 7   | ATP 2023/24; CAPS pp.12-15 | 35          | 7 T + 25 tap / 3 | 97 + 44       | 4   | 0     | H     | 2       | GAP-36 (CAPS-only)                                   |

Not in Learners' scope (founder decision D31, not a gap): HL/FAL in the other nine official languages; Grade R.

### B6. Cross-cutting state (all subjects)

| Element                                        | State                                                                                       | Source                          |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------- |
| Teaching sequences                             | only Gr 6 common fractions (8 ideas with A and B; status draft, awaiting teacher review T3) | PROJECT_STATUS; diagnostics.csv |
| Independent-check / retention / transfer pools | only Gr 6 fractions (19 idea checks); elsewhere the practice pool doubles as check pool     | diagnostics.csv                 |
| Question kinds per objective                   | 1,148 of 2,408 authored objectives have 3 or more formats (rules want 3 kinds for "strong") | questions.csv recount           |
| Pictures                                       | 0 in all Gr 4-7 authored items; FP 620                                                      | questions.csv                   |
| Audio                                          | none                                                                                        | 05; D20                         |
| Written answers                                | 0 in Gr 1-5; 713 in Gr 6-7 (Stage 48b/c for Gr 4-5 paused)                                  | stage-48 spec status line       |
| Blueprints                                     | 96 (Gr 4-7); 0 for Gr 1-3; 0 for CA Gr 7; 52 cite ANA past papers as a source               | blueprints.csv                  |
| Prerequisite links                             | 0 rows in all 80 maps                                                                       | 05 section 3                    |
| Cross-grade duplicates                         | 70 identical prompt groups                                                                  | CA4a-31                         |
| Teacher-reviewed items                         | 0                                                                                           | 12                              |

---

## C. Gap register

Classes: **COMP** = compulsory in the plan in use; **PREREQ** = needed because a later official plan assumes it;
**ILLUS** = illustrative/suggested in the source (never a mastery target, never reported as a gap); **ENRICH** = optional
(CAPS-only content, only if D6 allows, always labelled optional, never counted in progress); **CHOICE** = the ATP lets the
school choose ("or"), so Learners covers each option. Priority: **P-A** (next wave), **P-B**, **P-C**. "Blocked" = may not
start until the named decision or conflict is settled. Quantities are planning estimates (items = distinct questions;
tier 1 = 8 per objective, tier 2 = 18, see G). Kinds: L lesson/teaching sequence, P practice items, Q new question type,
A assessment/blueprint, C offline card.

### C1. Whole grades/terms missing (06 G1)

| Gap                                        | Class          | Create (original)                                                                                                           | Quantity estimate                                                                                                                              | Dependency                                                             | Priority / wave |
| ------------------------------------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------- |
| GAP-01 ENGFAL Gr 3 T1-4                    | COMP           | requirement rows imported verbatim from the chosen source (not content); then L, P, Pass, A (term check-ins), C (L&S cards) | ~300-340 objectives by analogy with Gr 2 (327), ~110 app-assessable; tier 1 ~880 items; ~30-40 short passages; ~25-30 sequences; ~40 L&S cards | **Blocked:** U-05 (which plan exists), D3, D5, D8                      | P-A / Wave 2    |
| GAP-02 AFRHL Gr 3                          | COMP           | as above, from KABV GF HT printed pp.102-125; Afrikaans written natively                                                    | ~300 objectives, ~120 app; tier 1 ~960 items; ~30 passages; ~25-30 sequences; cards                                                            | **Blocked:** D5 (and D3 for whether a plan or KABV only); D19 reviewer | P-A / Wave 1    |
| GAP-03 ENGHL Gr 2 T3                       | COMP           | from CAPS FP HL PDF 97-102                                                                                                  | ~45 objectives, ~17 app; ~140 items tier 1; 4-6 passages; ~6 sequences                                                                         | **Blocked:** D5, D3                                                    | P-A / Wave 1    |
| GAP-04 AFRFAL Gr 1 T4                      | COMP           | from KABV GF EAT printed pp.40-44                                                                                           | ~100 objectives, ~25-30 app; ~220 items; mostly oral cards                                                                                     | **Blocked:** D5, D8/U-13 (KABV: Gr 1 FAL oral only)                    | P-B / Wave 2    |
| GAP-05 LS Gr 4-6 Afrikaans objective names | COMP (wording) | locate KABV IF Lewensvaardighede; do not invent names. Items stay natively written                                          | ~248 names                                                                                                                                     | MISSING-SOURCE; D19                                                    | P-B / Wave 7    |
| GAP-06 2027 plans                          | -              | watch only                                                                                                                  | -                                                                                                                                              | D13                                                                    | ongoing         |

### C2. Required but not or partly practised (06 G2)

| Gap                                                                      | Class                | Create                                                                                                                                                                           | Quantity                                               | Dependency                                                                                     | Priority                      |
| ------------------------------------------------------------------------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------- |
| GAP-07 FP sharing/grouping with remainders                               | COMP                 | 3 template families (share, group, interpret the remainder in context) x term ranges; 2 sequences (objects then picture)                                                         | 3 families, ~200 reviewed samples                      | D7 for how a remainder is written in FP                                                        | P-A / Wave 1                  |
| GAP-08 FP money (coins/notes, cents, R-c Gr 3)                           | COMP                 | 4-5 families with coin/note pictures drawn by code; 3 sequences                                                                                                                  | 5 families; new picture kind                           | **open-question: lawyer on drawing SA coins/notes (D32)**; software-architect for picture kind | P-A / Wave 1                  |
| GAP-09 Gr 1 compare/order collections                                    | COMP                 | 2 families (more/fewer, order 3 collections), words only                                                                                                                         | 2 families; 1-2 sequences                              | none                                                                                           | P-A / Wave 1                  |
| GAP-10 Gr 1-2 repeated addition (+ form)                                 | COMP                 | 1-2 families; relink G2-T1-08-07                                                                                                                                                 | 2 families                                             | none                                                                                           | P-A / Wave 1                  |
| GAP-11 Gr 4-6 fraction conversions in measurement; kl; double bar graphs | COMP                 | 4-6 families; graph picture kind                                                                                                                                                 | 6 families; 3 sequences                                | software-architect (graph kind)                                                                | P-B / Wave 3                  |
| GAP-12 Gr 4-6 division as a fraction (sharing context)                   | COMP                 | 2-3 families; 2 sequences (A: sharing objects; B: number line)                                                                                                                   | 3 families                                             | Gr 6 part joins the Gr 6 track (D21)                                                           | P-B / Wave 3 (Gr 6: Track G6) |
| GAP-13 Gr 6 fractions of amounts with fraction/mixed answers             | COMP                 | extend FR6-OF items and an idea check; one lesson step                                                                                                                           | 20-40 items, 1-2 checks                                | current milestone; T3 teacher review; founder                                                  | P-A / Track G6                |
| GAP-14 Gr 7 decimal x decimal                                            | COMP                 | 1 family                                                                                                                                                                         | 1                                                      | U-01 (non-blocking: plan retained)                                                             | P-B / Wave 3                  |
| GAP-15 Gr 7 mixed operations with exponents                              | COMP                 | 1 family                                                                                                                                                                         | 1                                                      | as above                                                                                       | P-B / Wave 3                  |
| GAP-16 NST/NS process skills                                             | COMP                 | import skills page verbatim (CAPS NST/NS pp.11-12), then items on fair test, variables, predicting, reading/drawing tables and graphs (Pic); 1 investigation card per grade-term | ~32 skills x 12 ≈ 400 items; 10-12 sequences; 16 cards | software-architect (table/graph Pic); NST teacher                                              | P-B / Wave 5                  |
| GAP-17 CA Gr 7 theory (T4 written tests, 25 marks per form)              | COMP                 | theory items per form; 4 blueprints                                                                                                                                              | ~4 x 60 = 240 items; 4 blueprints                      | U-21 (drama placement); D9                                                                     | P-B / Wave 7                  |
| GAP-18 ENGFAL Gr 6-7 real summaries                                      | COMP                 | source texts 180-250 words; summary tasks 40-80 words; parent marking guide (no AI marking)                                                                                      | 10-15 texts                                            | D10                                                                                            | P-B / Wave 4                  |
| GAP-19 AFRHL Gr 7 opsomming                                              | COMP                 | native Afrikaans ~250-word sources; 70-80-word summary tasks                                                                                                                     | 6-10 texts                                             | D10, D19                                                                                       | P-B / Wave 4                  |
| GAP-20 AFRFAL Gr 4-5 5-mark summary                                      | COMP                 | summary items for blueprint sections                                                                                                                                             | ~8 tasks                                               | D19                                                                                            | P-B / Wave 4                  |
| GAP-21 AFRFAL Gr 2-3 reading                                             | COMP                 | short picture-supported passages with 4-5 items each                                                                                                                             | Gr 2 T3-4 ~10; Gr 3 ~24 passages                       | D20 (audio for Gr 2), D8                                                                       | P-A / Wave 2                  |
| GAP-22 ATP prior-knowledge rows                                          | PREREQ (data)        | import rows verbatim (not content)                                                                                                                                               | FP Maths, LS 4-6, Tech 7, EMS 7, CA 7                  | Deliverable 11                                                                                 | Foundation                    |
| GAP-23 language formal tasks on ATP summary pages                        | COMP                 | missing blueprint sections (e.g. Gr 7 "Response to texts" 60)                                                                                                                    | ~30 blueprint additions across 16 grade-languages      | **Blocked:** D9/U-04                                                                           | P-B / Wave 4                  |
| GAP-24 sensitive compulsory topics (LS/LO/NS)                            | COMP (classroom-led) | parent-guided cards only, no app items until decided                                                                                                                             | ~25-40 cards                                           | **Blocked:** D11; lawyer if any data is stored                                                 | P-B (decision first)          |

### C3. CAPS-only content (06 G3): every row **blocked until D6**

If D6 = "ATP only", these are NOT REQUIRED and nothing is built. If D6 = "offer as optional", they become **ENRICH**:
labelled optional, never in progress counts or parent "gaps". Three exceptions are marked because a later official plan
assumes them.

| Gap                                                                                        | Class if built                                                     | Create               | Quantity                                     |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | -------------------- | -------------------------------------------- |
| GAP-25 Gr 1 symmetry, 3-D names, T4 space/measurement                                      | ENRICH                                                             | L P                  | 3 units                                      |
| GAP-26 Gr 2 fractions T3-4                                                                 | ENRICH                                                             | L P (words/pictures) | 1 unit                                       |
| GAP-27 Gr 3 perimeter, area by tiling, ordinals to 31st                                    | ENRICH                                                             | L P                  | 3 units                                      |
| GAP-28 Gr 4-6 viewing objects, position, temperature, history of measurement, mental maths | ENRICH                                                             | L P                  | ~12 units                                    |
| GAP-29 Gr 5 angles (right/smaller/greater)                                                 | **PREREQ** (Gr 6 ATP assumes it, CA4a-10)                          | L P Q                | 1 unit, ~3 families. Recommend P-A within D6 |
| GAP-30 Gr 6 probability to 50 trials                                                       | ENRICH                                                             | L P                  | 1                                            |
| GAP-31 Gr 7 algebra, graphs, 3-D, probability                                              | ENRICH (U-12)                                                      | L P                  | 5                                            |
| GAP-32 Gr 5 wheels and axles                                                               | **PREREQ** (Tech 7 assumes it, CA4a-20)                            | L P                  | 1                                            |
| GAP-33 Gr 6 food processing                                                                | **PREREQ** (Tech 7 T4 "pre-knowledge", CA4a-19)                    | L P                  | 1                                            |
| GAP-34 Gr 7 electricity supply; history of astronomy                                       | ENRICH                                                             | L P                  | 2                                            |
| GAP-35 Gr 7 perspective; T2 model                                                          | ENRICH (drawing/model: cards only)                                 | L C                  | 2                                            |
| GAP-36 Gr 7 EMS businesses, Entrepreneur's Day statement, personal income, banks           | ENRICH (U-18)                                                      | L P                  | 4                                            |
| GAP-37 SS ~30 topics                                                                       | ENRICH (U-19)                                                      | L P                  | ~30                                          |
| GAP-38 SS "or" people (Mandela/Gandhi; Da Vinci/Galileo; Meer/Langa)                       | **CHOICE**: build both so any school choice is covered; not ENRICH | L Q                  | 3 pairs. Recommend D6 treats as COMP-choice  |
| GAP-39 Gr 4 Arbor Day; group work                                                          | ENRICH                                                             | L C                  | 2                                            |
| GAP-40 languages text-type placement                                                       | labels only (no new content)                                       | data                 | -                                            |

### C4. Wrong level: replace, not add (06 G4)

| Gap                                                                  | Create                                              | Quantity     | Dependency | Priority       |
| -------------------------------------------------------------------- | --------------------------------------------------- | ------------ | ---------- | -------------- |
| GAP-41 Gr 1-2 comparison without < = >                               | words-only comparison family; relink 68 links       | 1-2 families | none       | P-A / Wave 0-1 |
| GAP-42 Gr 2-3 fractions in words/pictures                            | fraction-picture family (equal parts drawn by code) | 2 families   | **D7**     | P-A / Wave 1   |
| GAP-43 FP number ranges per term                                     | parameter fixes to existing families + range tests  | ~10 families | none       | P-A / Wave 0-1 |
| GAP-44 Gr 6 angles without degrees                                   | angle-type family without measures                  | 1            | none       | P-A / Track G6 |
| GAP-45 Gr 7 replacements for scientific notation and Gr 8 angle work | 2 Gr 7-level families                               | 2            | SP teacher | P-B / Wave 3   |
| GAP-46 SSG Gr 7 test pool item                                       | 1 examinable replacement item                       | 1            | D11        | P-A / Wave 0   |

### C5. Classroom-only (06 G5): see section D

| Gap                                                                   | Create                                                                          | Quantity                                 | Dependency |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------- | ---------- |
| GAP-47 FP listening and speaking                                      | C (Talk together cards); optional app listening practice only after D20 (audio) | ~60-80 FP cards (reusable routine cards) | D17, D20   |
| GAP-48 handwriting, PE, art, whole-text writing, investigations, PATs | C cards + parent notice                                                         | ~300-450 cards total across subjects     | D17, D29   |

### C6. Systematic gaps (new ids, this plan)

| Id     | Gap                                                         | Evidence                                                                                                                                             | Create                                                                                                                                                                    | Quantity                                                                                                                      | Dependency                                                                                                               | Priority          |
| ------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| SYS-01 | Practice banks too thin to show learning                    | 2,408 authored objectives, median 3 items; 170 under 3; only 1,148 have 3+ formats; RULES strong = 10 answers/3 days/3 kinds; recheck 5; retention 3 | top up to tier 1 (8 distinct, 2+ kinds) then tier 2 (18, 3+ kinds) for priority objectives; prefer code-generated families                                                | tier 2 everywhere ≈ 35,000 items (recount: shortfall to 18 per objective, before removing ILLUS rows); tier 1 ≈ 11,000-12,000 | **D22**; assessment-specialist confirms the derivation (no new thresholds)                                               | per wave          |
| SYS-02 | No teaching sequences outside Gr 6 fractions                | B6                                                                                                                                                   | per teaching unit: concrete/picture/symbol path, explanation A + genuinely different B, worked example, guided, named independent check                                   | ~716 topics with app-assessable objectives; ~350-450 distinct sequences (FP maths topics repeat across terms)                 | **D23** (lesson format beyond `grade6_fractions_ideas.json`; software-architect; no schema change without approval); D21 | per wave          |
| SYS-03 | No separate independent-check, retention and transfer pools | B6                                                                                                                                                   | tag items by role (practice / check / retention / transfer); retention items in a different form (RULES.fresh)                                                            | part of SYS-01 counts                                                                                                         | D23, Deliverable 11 fields                                                                                               | per wave          |
| SYS-04 | Passages too few and too short                              | ~16 per Gr 4-7 grade-language; 0 AFRFAL Gr 1-3; English Gr 7 medians 95/79 words vs official 150-300                                                 | new original passages at official lengths per grade (CAPS IP/SP, KABV), with literal and inferential items                                                                | ~25-30 more per Gr 4-7 grade-language (~450); FP ~150                                                                         | **D10**, U-16                                                                                                            | Wave 1 (FP HL), 4 |
| SYS-05 | No pictures in Gr 4-7                                       | 0 items                                                                                                                                              | code-drawn maps (grid, compass, scale), graphs, tables, simple diagrams                                                                                                   | ~600-900 items                                                                                                                | software-architect; D24 (new picture kinds)                                                                              | Waves 3, 5, 6     |
| SYS-06 | No audio                                                    | 05                                                                                                                                                   | FP phonics/listening items need sound                                                                                                                                     | -                                                                                                                             | **D20** (cost, data use)                                                                                                 | Wave 1 limit      |
| SYS-07 | No written items Gr 1-5                                     | B6                                                                                                                                                   | short written answers with parent marking guides (Stage 48b/c, paused)                                                                                                    | ~40-50 per Gr 4-5 subject-grade                                                                                               | resume Stage 48b/c (founder)                                                                                             | Wave 4-6          |
| SYS-08 | No FP assessment-task practice; CA Gr 7 no blueprints       | blueprints.csv                                                                                                                                       | FP: termly "check-in" per subject (app-assessable part only; FP is 100% SBA); CA 4 blueprints                                                                             | 4 terms x 3 grades x ~4 subjects ≈ 48 check-ins                                                                               | D9                                                                                                                       | Waves 1, 2, 7     |
| SYS-09 | SS: no map or source-based items                            | 0 Pic, 0 Pass in SS                                                                                                                                  | map items (SYS-05); short original "sources" (invented diary extracts are not allowed; use paraphrased facts with cited references, or public-domain documents after D15) | ~8 source sets per SSH grade                                                                                                  | D15, U-20, SS teacher                                                                                                    | Wave 6            |
| SYS-10 | Cross-grade duplicates                                      | 70 groups (CA4a-31)                                                                                                                                  | replace with progressed items or label as revision                                                                                                                        | 70                                                                                                                            | teacher-review                                                                                                           | Wave per subject  |
| SYS-11 | 113 activity-only and 42 later-only maths objectives        | objectives.csv                                                                                                                                       | app items where possible; otherwise C cards                                                                                                                               | ~155                                                                                                                          | none                                                                                                                     | Waves 1, 3        |
| SYS-12 | ILLUSTRATIVE rows counted as objectives                     | AFRFAL FP theme/sight-word rows (534 items; 3g-G04); 219 FP theme rows                                                                               | mark ILLUS (P1 fix); never top up, never report as gaps                                                                                                                   | -                                                                                                                             | D6-style rule; Deliverable 11                                                                                            | Foundation        |
| SYS-13 | Blueprints cite ANA past papers                             | 52 of 96                                                                                                                                             | originality check of existing test items against ANA (all rights reserved, CA-4c R6)                                                                                      | 52 blueprints                                                                                                                 | D15; content-auditor script                                                                                              | Foundation        |
| SYS-14 | Reviewer agents not canaried                                | only content-auditor, assessment-specialist, language-accessibility (Set 1, easy)                                                                    | canary Set 2 (harder) + per-subject canaries for subject-specialist, curriculum-researcher, coverage-auditor                                                              | 1 set per subject family                                                                                                      | main session                                                                                                             | Foundation        |

---

## D. Non-app-assessable compulsory work: offline activities and honest parent wording

**Principle.** The app neither marks nor records these. Cards are ideas for home, not tests. The teacher assesses at
school. Classroom-only stays 3,173 objectives (CA-2), grouped into cards per topic cluster, not per objective.

**Card types** (one format, EN and AF, Afrikaans written natively):

| Card                          | Covers                                                             | Example scope (no content written here)                                                                                                  | Count estimate                |
| ----------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Talk together                 | FP-SP listening and speaking, question of the day, news, retelling | 3-5 talk prompts, what to listen for                                                                                                     | FP ~60-80 reusable; IP/SP ~40 |
| Read with me / Read to me     | reading aloud, paired and guided reading                           | how to share a book, 3 questions to ask, praise wording                                                                                  | ~40                           |
| Write it                      | handwriting, writing frames, whole-text writing process            | letter-formation tips, planning steps; no upload                                                                                         | ~60                           |
| Move                          | PE (locomotion, balance, games)                                    | warm-up, 3 moves, safety note, space needed                                                                                              | ~60                           |
| Make / Perform                | Creative Arts making, singing, drama, dance                        | household materials only, no purchases                                                                                                   | ~80                           |
| Investigate                   | NST/NS investigations, Technology design                           | fair-test steps; **safety: no heat, boiling water, sharp tools or chemicals for Gr 1-3; adult present for any heat in Gr 4-7** (CA3j-02) | ~30                           |
| Talk about it (parent-guided) | sensitive compulsory topics                                        | only after D11; parent decides                                                                                                           | ~25-40                        |

Each card has: objective code(s), source document with real year and page; what to do in 5 steps or fewer; time (5-15
minutes); free household materials; "what you might notice" (observational, no score); a safety note; a link back to the
app skill where one exists. **No photos, uploads, recordings or child free text** (CLAUDE.md, POPIA). Storing even a "we
did it" tick is new child data: docs/data-inventory.md update, privacy-safety review and **founder decision D29**. Default:
store nothing. Pages stay light: text cards, no video (CLAUDE.md "South Africa first").

**Honest parent wording (English draft for review; Afrikaans to be written natively, not translated):**

> "Some important parts of your child's schoolwork cannot be checked by an app: speaking and listening, reading aloud,
> handwriting, physical education, making and performing art, and practical science and technology tasks. Your child's
> teacher assesses these at school. Learners does not mark them, and they are not part of anything Learners tells you about
> your child's progress. If you like, the activity cards give short ideas to try together at home."

For FP FAL add: "In Grades 1 to 3, a large part of the school assessment in this subject is listening and speaking, which
Learners does not assess." (3e-F04; percentages are not shown to parents, standards 5).
Wording owner: parent-experience + language-accessibility review; founder approves (D17).

---

## E. Content production pipeline (per item or per teaching unit)

Writers never review their own work. Agents never approve. Every reviewer run: main session checks `git status` and
discards the run if files changed. Every finding ends as fix, test, or teacher-review / open-question line.

| Step | Who                                                                                       | Output                                                                                                                                                                                                                                                                      | Gate                                 |
| ---- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 0    | educational-director                                                                      | wave scope, agents, order (this plan)                                                                                                                                                                                                                                       | founder authorises the stage         |
| 1    | **curriculum-researcher**                                                                 | scope note per objective group: codes, source doc and real year, page, at most 1-2 short quotes, COMP/ILLUS/PREREQ/ENRICH/LATER/NOT REQUIRED, number ranges and notation limits, EN and KABV AF terms, open U-xx                                                            | blocked items stop here              |
| 2a   | **learning-designer**                                                                     | teaching sequence: concrete-picture-symbol path (band rules), explanation A and a different-method B, worked example, guided step, **named independent check that is not the teaching example with new numbers**                                                            | draft                                |
| 2b   | **visual-learning-designer**                                                              | storyboards using existing scene/picture kinds; code computes every number; one idea per step; six-word bubbles in FP; still version for reduced motion                                                                                                                     | draft                                |
| 2c   | **question-generator**                                                                    | items in existing formats (`data/questions/...`, maths templates); each distractor names its mix-up; accepted-answer lists; role tags (practice/check/retention/transfer); **Afrikaans written as its own pass from the scope note** (KABV), not word-for-word from English | draft                                |
| 3    | **content-auditor**                                                                       | recompute every key; accepted alternatives (SA English, KABV); passage line quoted for comprehension keys; one right option only; **originality check** (below)                                                                                                             | PASS/FAIL/HUMAN REVIEW/INSUFFICIENT  |
| 4    | **subject-specialist**                                                                    | discipline correctness; subject's own marking method (standards 1.2); band fit                                                                                                                                                                                              | AI-checked only                      |
| 5    | **language-accessibility**                                                                | EN and AF grammar, KABV terms, reading level, instruction length                                                                                                                                                                                                            | AI-checked; all AF flagged for human |
| 6    | **assessment-specialist** (when diagnostic, check, retention or mix-up logic is involved) | uses only BRAIN_RULES / RULES; independence; parent wording ("we don't know yet")                                                                                                                                                                                           | AI-checked                           |
| 7    | **qa-engineer**                                                                           | tests: format validators, key in options, 200-set template sweeps, range per term, notation limits (no symbols in FP where CAPS says so), KABV word list, cross-grade duplicate check, accepted-answer tests                                                                | `npm run ci` green (main session)    |
| 8    | **coverage-auditor**                                                                      | counts per objective: items, kinds, roles, teaching, check pools                                                                                                                                                                                                            | report                               |
| 9    | Human: **qualified SA teacher** for the phase and subject                                 | teacher-review pack (risk-based, standards 3) with name, role, date                                                                                                                                                                                                         | "Teacher-reviewed"                   |
| 10   | Human: **first-language Afrikaans teacher**                                               | all Afrikaans                                                                                                                                                                                                                                                               | required for any AF                  |
| 11   | Human: **founder**                                                                        | sets `in_review` / `approved` in the admin screen only                                                                                                                                                                                                                      | only humans approve                  |
| 12   | Optional: **small child try-outs**                                                        | usability observation (can the child read the instruction?) on made-up profiles, parent present, no data stored; any stored data or learning measurement = consented pilot on SA hosting (privacy-safety, lawyer)                                                           | D27                                  |

Not every item uses every agent. Typical runs: maths family = researcher, question-generator, content-auditor,
subject-specialist, qa. Afrikaans text adds language-accessibility. A teaching sequence = researcher, learning-designer
(+ visual), content-auditor, assessment-specialist. Use 1-3 reviewers per run (CLAUDE.md).

**Originality rules (record per item):**

1. Writers work only from the step-1 scope note (official pages and own-words summaries). Do not open textbooks, DBE
   workbooks, ANA/SBA papers, Siyavula practice items or portals while writing.
2. No copying or close paraphrase of third-party text, questions, characters or artwork. Official objective wording is
   imported verbatim only as curriculum data (CLAUDE.md), never as question text.
3. Licences per CA-4c: NC, ND and all-rights-reserved material is never adapted. Siyavula is used only to cross-check
   term placement, never for chapter order (CA4c-03) or item text. Any reuse needs a lawyer (D15).
4. content-auditor runs a similarity script (word n-gram overlap) against the third-party texts held in the audit sources
   folder. Any overlap above an agreed level goes to HUMAN REVIEW. The writer's "no source opened" statement, the script
   result and the date go in the item's originality record (Deliverable 11 field, D28).
5. Invented names, book titles, phone numbers and places must not look real (CA3d-17, CA3d-26). Historical facts are
   cited, never invented. ATP printing errors are not repeated in teaching (U-20, D18).

---

## F. Required expertise and estimated reviewer effort

These are planning estimates. Throughput assumptions (to be corrected after the first pack):

- tap items: 40 per hour;
- written items with marking guide: 15 per hour;
- passage with items: 4 per hour;
- teaching sequence (A and B plus check): 1 per hour;
- template family (logic plus 50 generated samples): 2.5 hours;
- cards: 6 per hour.

An Afrikaans review is a separate pass at similar rates. **Cost is a founder decision (D19, D26). No paid service is
committed.** The ranges include about 25% for re-review after fixes.

| Expertise                                        | Needed for                                                                       | Estimated hours                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------- |
| FP Mathematics teacher (Gr 1-3)                  | Wave 1 maths: ~20 new/changed families, ~79 sequences, check-ins                 | 150-200                                            |
| FP Home Language teacher (English), with phonics | Wave 1: ~1,200 items, ~60 passages, ~40 sequences, word lists                    | 100-140                                            |
| FP Afrikaans HL teacher (first-language, KABV)   | Wave 1: AFRHL Gr 1-3 ~2,200 items, ~80 passages, ~50 sequences, plus AF of maths | 130-160                                            |
| FP FAL teacher (English; Afrikaans)              | Wave 2 (GAP-01, 04, 21, thin ENGFAL)                                             | 200-280                                            |
| FP Life Skills teacher                           | Wave 2 LS FP + cards                                                             | 60-90                                              |
| IP/SP Mathematics teacher                        | Wave 3 (Gr 4-7) + Track G6 (T3 already listed)                                   | 150-220                                            |
| IP/SP language teachers (EN HL/FAL, AF HL/FAL)   | Wave 4 passages, summaries, formal tasks                                         | 300-450                                            |
| NST/NS and Technology teacher                    | Wave 5                                                                           | 150-220                                            |
| SS teacher (History and Geography)               | Wave 6 (maps, sources, "or" pairs)                                               | 120-180                                            |
| LS/LO teacher with child-safeguarding experience | Wave 7, sensitive cards                                                          | 100-150                                            |
| CA teacher (Gr 7; per form as available)         | Wave 7                                                                           | 60-90                                              |
| EMS SP teacher                                   | Wave 7                                                                           | 40-60                                              |
| Reading-level specialist (both languages)        | passage lengths (D10)                                                            | 30-50                                              |
| Lawyer                                           | licences (D15), coin/note pictures (D32), card data (D29), try-outs (D27)        | to be scoped                                       |
| Afrikaans across all waves (non-FP)              | KABV terms in content subjects                                                   | included above; ~20% of each wave                  |
| **Total**                                        |                                                                                  | **about 2,000-3,000 hours** (Wave 1 about 380-500) |

Teachers review AI-drafted items. They are never asked to write content for free, and their review is recorded with name,
role and date.

---

## G. Definition of done and how learning is measured

### G1. Per item (question, passage, family, sequence, card)

1. Linked to an objective code with source document, **real year** and page (Deliverable 11 fields; D1). Its class is
   recorded (COMP/PREREQ/ILLUS/ENRICH/CHOICE).
2. Originality record complete (E rules 1-5).
3. Key independently recomputed (code for maths; content-auditor for others). Accepted alternatives are complete. For
   comprehension, the supporting passage line is quoted. Each distractor names its mix-up.
4. Within the term's range and notation (e.g. no fraction symbols or "<, >" in FP unless D7 says otherwise).
5. Fits the developmental band (FP: six-word instructions, 3-4 choices, picture first).
6. Role tag set (practice / check / retention / transfer). Check items differ in form from teaching examples (standards 1.3).
7. EN and AF where the subject has both. AF written natively in KABV terms.
8. Verdicts recorded: content-auditor, subject-specialist, language-accessibility (and assessment-specialist where
   relevant): PASS, with the method named.
9. Tests exist and `npm run ci` passes.
10. Teacher-reviewed where required (new question types, diagnostic claims, written answers, all Afrikaans, HUMAN REVIEW
    flags, plus a sample of every grade-subject).
11. Status stays `draft` until a human changes it. `<PrototypeBanner />` shows while it is not approved.

### G2. Per subject-grade

- Every COMP and PREREQ app-assessable requirement has:
  - an objective with source;
  - **tier 1** (8 distinct items, at least 2 kinds) as a minimum;
  - **tier 2** (18 distinct items, at least 3 kinds: about 10 for "can do alone", 5 for the re-check, 3 for the later
    check, per RULES.strong, recheck and retention) for objectives the wave marks priority;
  - a teaching sequence with A and B and a named independent check;
  - a retention pool;
  - transfer items, or a "later" marker for level 4.
- Formal-assessment coverage matches the model chosen in D9 (blueprints or FP check-ins).
- Every classroom-only requirement has a card or is in a card cluster. The parent notice is present.
- ILLUS rows are never counted as gaps. ENRICH is labelled optional and never counted in progress.
- The coverage-auditor report shows the numbers. Teacher-reviewed sample recorded. Founder approval in admin.

### G3. How measurable learning is checked (philosophy section 7)

- Content readiness (above) is **not** learning evidence. It only makes evidence possible.
- The existing BRAIN_RULES levels are used unchanged:
  - "Getting it" (3 different right answers over 2 days);
  - "Can do it alone" (independent answers, RULES.strong);
  - "Remembers it" (a later check with no teaching in between: 3 questions, 2 right, after 6 or more days);
  - "Can use it" (transfer, which needs transfer items).
- Agents never invent thresholds. The tier sizes in G2 are derived from these rules and need confirmation (D22).
- Below these thresholds, parents see "we don't know yet". No percentages. Never "mastered", "proven", "diagnosed" or
  "struggling".
- Evidence labels by stage:
  - answers: Code-verified or AI-checked;
  - pipeline behaviour: Simulated (made-up learners, never in real tables);
  - content: Teacher-reviewed;
  - learning: **Real-child evidence only** from a consented pilot with teacher oversight on South African hosting,
    authorised by the founder.
- No wave claims that children learn from it until that evidence exists.

---

## H. Phased roadmap

Each wave runs as one or more stages. At the end of each: `npm run ci`; a coverage-auditor report; a consolidated status
(work done, waiting for review, failed checks, open questions, human needs, risks); then **stop for founder approval**.

| Phase                                                    | Content                                                                                                                                                                                                                                                                                                                                                           | Rough size                                                    | Depends on                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| **P0**                                                   | the 9 wrong-marking fixes, each with a test, independent reviewer (deliverable 10)                                                                                                                                                                                                                                                                                | S (1-2 days)                                                  | founder approval of the batch                                        |
| **Foundation**                                           | D1 labels; Deliverable 11 traceability fields incl. class, role tag and originality record; ILLUS marking (SYS-12); GAP-22 prerequisite rows; P1 relinks (06 E); canary Set 2 plus subject canaries (SYS-14); lesson and card formats (D23, D29, software-architect plan); ANA originality check (SYS-13); 06 D replacements that are pure fixes (GAP-41, 43, 46) | M-L (2-4 weeks)                                               | D1, D6 rule for labels, D23                                          |
| **Track G6** (parallel, existing milestone)              | Gr 6 fractions to completion: T3 teacher review, GAP-13, GAP-44, then other Gr 6 maths topics (philosophy section 8 steps 1-3); pilot planning                                                                                                                                                                                                                    | per PROJECT_STATUS                                            | T3, founder decisions 100-108                                        |
| **Wave 1: Maths Gr 1-3 + Home Language Gr 1-3 (EN, AF)** | Maths: GAP-07..10, 41-43, SYS-11; ~20 families; ~79 sequences; FP check-ins. HL: tier 1 for ENGHL/AFRHL Gr 1-3 (~3,400 items, mostly from word-list families); ~140 passages; ~90 sequences; GAP-02, GAP-03; Talk/Read cards                                                                                                                                      | L (about 2-3 months of agent work plus 380-500 teacher hours) | Maths: none blocking. HL: **D3** (2021 plans), D5, D8, D10, D20, D19 |
| **Wave 2: FAL Gr 1-3 + LS Gr 1-3**                       | GAP-01, 04, 21; thin ENGFAL Gr 1-2 (148 objectives under 3 items); LS FP tier 1; cards                                                                                                                                                                                                                                                                            | L                                                             | U-05, D3, D4, D5, D8, D20                                            |
| **Wave 3: Maths Gr 4-7**                                 | GAP-11, 12, 14, 15, 45; tier 1/2; sequences reuse the Track G6 pattern once it has been reviewed                                                                                                                                                                                                                                                                  | L                                                             | U-01/D2 (non-blocking), D7                                           |
| **Wave 4: Languages Gr 4-7**                             | SYS-04 passages; GAP-18..20, 23; written items Gr 4-5 (SYS-07)                                                                                                                                                                                                                                                                                                    | L                                                             | D9, D10, U-14..16                                                    |
| **Wave 5: NST/NS/Tech**                                  | GAP-16, pictures, investigation cards; PREREQ GAP-32/33 if D6                                                                                                                                                                                                                                                                                                     | M-L                                                           | D6, D24                                                              |
| **Wave 6: Social Sciences**                              | maps, sources, CHOICE pairs (GAP-38)                                                                                                                                                                                                                                                                                                                              | M-L                                                           | D6, D15, D18, U-20                                                   |
| **Wave 7: LS 4-6, LO, CA, EMS**                          | GAP-05, 17, 24 (cards), 36 (if D6)                                                                                                                                                                                                                                                                                                                                | M                                                             | D11, D16, U-21                                                       |
| **Wave E: enrichment**                                   | GAP-25..40 as optional content                                                                                                                                                                                                                                                                                                                                    | per D6                                                        | D6                                                                   |

**Why Maths and Home Language Gr 1-3 first:**

- Reading and number are the prerequisites for every later subject. 05 shows breaks at the Gr 3 to 4 boundary
  (notation, remainders, missing Gr 3 languages).
- Most later-grade and wrong-range content sits in FP maths (GAP-41..43).
- FP maths is fully app-assessable and code-computed, which is the strongest evidence type, on a plan confirmed for 2026.
- Home Language is how children learn every other subject.

**Honest counterweights:**

- FP language plans have a disputed 2026 status (U-02, 2,785 objectives). Wave 1 HL should begin with skills that CAPS/KABV
  and the 2021 plans share. Term placement waits for D3.
- Without audio (D20), Grade 1 items rely on pictures, which limits what can be checked.
- The philosophy's order puts Grade 6 maths and a real-child pilot before expansion. Hence D21.

### Founder decisions needed

Existing (deliverable 10): D1-D20, especially D3, D5, D6, D7, D8, D9, D10, D11, D15, D17, D19, D20.
New in this plan:

| D   | Decision                                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D21 | May coverage waves run alongside the Gr 6 track that the philosophy puts first, on condition that no wave claims adaptive teaching until the Gr 6 pattern is teacher-reviewed and piloted? |
| D22 | Item-bank sizes: tier 1 (8 per objective) and tier 2 (18, derived from RULES), and which objectives get tier 2                                                                             |
| D23 | Teaching-sequence format for subjects beyond Gr 6 fractions (file format, no schema change without approval)                                                                               |
| D24 | New code-drawn picture kinds (maps, graphs, coins, tables)                                                                                                                                 |
| D25 | Language practice generated by code from teacher-approved word lists (reduces review load)                                                                                                 |
| D26 | Teacher-review budget and recruitment per phase                                                                                                                                            |
| D27 | Small child try-outs: no-data observation only, or a consented pilot (lawyer, SA hosting)                                                                                                  |
| D28 | Originality check method and threshold, and where the record is kept                                                                                                                       |
| D29 | Activity cards: store nothing (recommended), or a "done" tick (data-inventory, privacy review)                                                                                             |
| D30 | Final parent wording for non-assessed skills (with D17)                                                                                                                                    |
| D31 | Scope: other official languages and Grade R are out of scope (confirm)                                                                                                                     |
| D32 | Legal check on drawing SA coins and banknotes                                                                                                                                              |
| D33 | Resume Stage 48b/c (written answers Gr 4-5) as part of Wave 4                                                                                                                              |
| D34 | Who owns wave sign-off when a teacher and an agent disagree (teacher view prevails for content; founder decides scope)                                                                     |

---

## Consolidated status (standards section 9)

Agent: educational-director | Task: Deliverable 13 plan | Inputs read: deliverables 00, 03, 05, 06, 09, 10, 12; CA-3a..3j;
CA-4c; CA-2 CSVs; philosophy; standards; agent definitions; evidence RULES and BRAIN_RULES; PROJECT_STATUS.

Verdicts:

- Coverage depth (SYS-01): FAIL. Median 3 items is below what RULES need to show independent learning. Method: CSV recount against RULES values.
- Teaching coverage (SYS-02): FAIL outside Gr 6 fractions. Method: inventory.
- Gap register completeness: GAP-01..48 all carried with outcomes; 14 systematic gaps added. INSUFFICIENT EVIDENCE for exact
  quantities: these are estimates.
- Missing-grade quantities: INSUFFICIENT EVIDENCE (sources not imported; estimated by analogy).

Proposed outcome per finding:

- GAP and SYS rows: fix (in content waves) or open-question (D-decisions), as tabulated.
- SYS-13: open-question + test (similarity script).
- SYS-14: test (canaries).

Owners: founder (D-decisions and approval); main session (coordination and ci); writer agents (drafts); reviewer agents
(verdicts); teachers (teacher-review).

Not checked / limits: passage word counts per item (taken from 05); originality of the existing 8,134 items; lessons in WIP
commit ee1e67e; whether "activity-only" cards are adequate; real teacher throughput rates; legal questions.
