# UEI1 Mathematics: what the app can really find out, teach and check

Baseline commit `71b1937fb65ef412e6d3d2c96686146e361378e8`. Read only; no repository file changed.
Rows: `mathematics.csv`, 1,037 objectives, each once. Nothing here is teacher-reviewed. "AI-checked" is not "verified".

**In one line:** practice is broad (899 of 1,037 objectives have a question), but only Grade 6 common fractions can
name a likely mix-up, teach it two ways and check again. The best next area is Grade 6 decimal fractions: comparing and place value.

## 1. Totals

Mark: computed (`uei/work-maths/build.py`; the script stops if a row is missing, doubled or extra).

| Grade   | Objectives | C0      | C1      | C4, skill gap only | C4, mix-up can be named | Full    | Partial | None    |
| ------- | ---------- | ------- | ------- | ------------------ | ----------------------- | ------- | ------- | ------- |
| 1       | 238        | 28      | 206     | 4                  | 0                       | 135     | 75      | 28      |
| 2       | 230        | 20      | 204     | 6                  | 0                       | 153     | 57      | 20      |
| 3       | 237        | 21      | 209     | 7                  | 0                       | 147     | 69      | 21      |
| 4       | 77         | 14      | 57      | 6                  | 0                       | 43      | 20      | 14      |
| 5       | 77         | 16      | 56      | 5                  | 0                       | 42      | 19      | 16      |
| 6       | 100        | 17      | 68      | 7                  | 8                       | 60      | 23      | 17      |
| 7       | 78         | 22      | 49      | 7                  | 0                       | 39      | 17      | 22      |
| **All** | **1,037**  | **138** | **849** | **42**             | **8**                   | **619** | **280** | **138** |

No row stops at C2 or C3, and none reaches C5 (no transfer check is switched on).
**This depends on one reading.** The 42 have: check-up, lesson, guided and independent questions, a next-day re-check
and a 7-day re-check, but no competing explanation is ever told apart. If C4 must come after C3, those 42 are C2 and
only 8 objectives are C4. I recommend reporting "8 with a named mix-up, 42 skill gap only" and never one sum of 50.

All tiers describe an environment where draft content may be shown. What is approved or switched on in the hosted
preview database is **unknown** (not opened).

## 2. Rules used for the CSV (each stated once)

| Column               | Rule                                                                                                                                                                                                                                                                                                              | Mark                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| assessable           | `none` = no template. `partial` = the objective's text also asks for describing or explaining, drawing or making, measuring or collecting, estimating, or choosing a named method, and no template asks that; or "order" is asked only as a pair; or a context objective has no story (3 rows). Otherwise `full`. | computed from wording                  |
| tier                 | C0 no template. C4 linked to a check-up target skill, or (G6-T2-05-05) the source of fraction check-up items. Otherwise C1.                                                                                                                                                                                       | computed                               |
| misconceptions       | Codes that fraction check-up items attach to wrong answers (60 draws per item), plus IDs in the draft catalogues and taxonomy r2. Otherwise `none supported`.                                                                                                                                                     | computed                               |
| secondTeaching       | How-to help on 6 level-3 draws per template row, plus lesson 2 of a pack or journey.                                                                                                                                                                                                                              | computed, English steps only           |
| prerequisites        | `proposed` = the objective is the later side of a link the AI review called a genuine dependency; `uncertain only` is separate. None is verified.                                                                                                                                                                 | computed                               |
| laterCheck, transfer | What can be reached, not what is drafted.                                                                                                                                                                                                                                                                         | computed from links, rule read in code |
| basis                | `sampled` is added where one question for that objective was read by hand (93 objectives, 99 question kinds).                                                                                                                                                                                                     |                                        |

`full` means "every part named in the text has a question". It does **not** mean the numbers, range or difficulty were
judged for all 619. I read 45 `full` and 30 `partial` rows: the partial reasons held, and about 5 of the 45 full rows look generous
(G6-T3-05-02 and G4-T4-03-03 among them). Treat 619 as an upper limit.

Source note: `version` is always "2026 ATP", but the real document is the 2023/24 ATP for Grades 1-3, 6 and 7, and the
2026 ATP for Grades 4 and 5. 194 of 1,054 template settings say their number range is not from the plan.

## 3. Findings, ranked by value to a child

1. **Fourteen drafted teaching journeys cannot start by default.** They need engine v4.4
   (`src/learning/engine/store.ts:684-687`); `RETEACH_V44` defaults to false (`src/lib/config.ts:425`) and production refuses it
   (`config.ts:302`). The improved engine (B51) has rules only for fractions. So children get the older check-up loop, not the
   step-back journeys. _Founder: which engine line carries non-fraction journeys?_
2. **A wrong answer in ordinary practice says nothing about why.** 0 of 376 multiple-choice template rows store a reason for a
   wrong option (`GeneratedQuestion.choices` is a plain list, `src/practice/template-kit.ts`). The 14 journeys also label none
   (143 forms, 200 draws each). This is the main reason 849 objectives stay at C1.
3. **No transfer question is reachable anywhere.** Forms are drafted for 27 objectives (8 fractions, 19 under 6 journey skills);
   the switches are off. 759 of 899 objectives have one question form only, so a right answer may mean "knows this form".
4. **24 objectives have no question kind, 15 in Grade 7** (section 4). G7-T1-03-04 (mixed to improper) matters most: it sits under
   Grade 7 fraction multiplication and division.
5. **Two fraction "second explanations" are held, though the hold list says the text was already corrected.** FR6-EQUIV/2 and
   FR6-MIXED/2 were rewritten on 10 December 2026 and only wait for an independent re-check (`data/approval/hold-list.json`).
   This is the cheapest improvement to an area already working.
6. **114 home activities are written down but shown nowhere.** `src/practice/import-templates.ts:37` and `:154` call them cards for
   "later"; I found no screen that reads them.
7. **Some questions miss the point of the objective.** "Solve problems in context" gets bare sums in G6-T2-06-06, G7-T1-04-10 and
   G7-T1-03-09. 27 "order" objectives are practised only as "which is bigger". "Draw" and "collect data" become
   "work out" and "read" (G7-T3-04-03, G4-T3-03-01).
8. **Easy decimal practice cannot show the best-known decimal error.** At level 1 every pair has the same number of decimals
   (4,000 draws); at level 3, 49% do. A child who thinks "longer is larger" can get all of level 1 right.
9. **Journey questions are sometimes far below the grade.** In `grade4-add-subtract-4-digit`, 101 of 500 `j-g4-mixed` and 124 of 500
   `j-g4-box` questions stay below 1 000, for example "1 + 4 = □". Grade 6: about 1%.
10. **Small pools.** 23 template rows give fewer than 10 different questions (section 5). In a check-up this is remembering.
11. **No prerequisite is verified.** 222 objectives have a proposed link, 80 only an uncertain one, 91 teacher questions wait.
12. **The Grade 6-7 curriculum version is open now that it is 2027** (section 9).

## 4. The 138 objectives without a question

Computed: exactly the `activities` and `later` lists in `data/curriculum/grade{1..7}_maths_question_templates.json`; no mismatch.

|                                 | G1  | G2  | G3  | G4  | G5  | G6  | G7  | All |
| ------------------------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| Done with people or real things | 28  | 20  | 21  | 12  | 13  | 13  | 7   | 114 |
| No question yet                 | 0   | 0   | 0   | 2   | 3   | 4   | 15  | 24  |

The 114 are mostly measuring with real things (25), making or drawing (17 and 10), collecting and sorting (14), real
instruments (9) and moving in directions (8). "None" is the right answer for these; do not force a screen question.

The 24 gaps: G4-T3-02-03, G4-T4-01-05 · G5-T2-03-01, G5-T2-03-06, G5-T4-01-05 · G6-T2-06-01, G6-T3-06-06, G6-T3-06-07,
G6-T4-02-05 · G7-T1-03-01 (wording unclear, for a teacher), G7-T1-03-04, G7-T1-04-01, G7-T1-04-08, G7-T2-02-04, G7-T2-03-01,
G7-T2-03-04, G7-T3-03-03, G7-T4-01-04, G7-T4-01-05, G7-T4-02-02, G7-T4-02-04, G7-T4-02-05, G7-T4-03-03, G7-T4-03-06.

## 5. Templates: generated and read

**Generated (computed, all 1,054 template rows, 260 draws each at levels 1-3, both languages):** no errors, no doubled
options, no English/Afrikaans difference in numbers, answer or answer position. This shows that the two versions ask the same
sum. It does not show that the Afrikaans is good.

**Read by hand (sample: 99 of 99 question kinds in use, 1 question each, so 99 of 1,054 rows):** all 99 keys right; English and
Afrikaans meant the same. Small points: "1 year(s)" in simple interest; a plural question for one line in `name-lines`. No first-language
Afrikaans reader has checked any of it. The Afrikaans term for highest common factor ("GGD") could not be checked: the
Grade 7 KABV is not in `docs/sources`, and the Grade 4-6 KABV does not contain it.

**Variety:** 678 rows are typed, 376 multiple choice. 859 rows give 50 or more different questions in 200 draws; 129 give fewer
than 50, 43 fewer than 20, 23 fewer than 10. Under 10: solid names and properties (G2-T1-14-01, G2-T4-11-01, G4-T2-06-01/-02,
G5-T3-02-02/-03, G6-T3-05-01/-02), equivalent fractions (G3-T3-09-01, G3-T4-09-01), time units (G3-T3-10-02, G3-T4-10-03), outcomes
(G4-T3-03-06, G5-T3-03-08), transformations (G5-T4-04-01, G6-T3-04-02, G7-T3-04-01), table rules (G4-T2-03-04, G5-T2-04-04, G6-T2-04-04),
G1-T1-08-01, G1-T2-08-03, G2-T1-08-07.

**Help:** of 899 objectives, 814 open a how-to lesson with a second way on every draw checked, 64 on some, 21 on none (those
show the first steps). Lessons are AI-drafted. I read 16 pairs: the second way was a real change of picture or method in all
16 (for example fold or mirror; count back or split into tens). Whether they teach is unknown. The board covers only 21 rows (fraction-of 15, ratio and rate 6).

## 6. Grade 6 fractions as the working model

`data/diagnostics/grade6_fractions.json`: 6 target and 4 earlier skills, 18 mix-ups, 60 items, 40 lessons.

- **What makes it work:** each wrong answer, tapped or typed, maps to a mix-up code (`src/diagnosis/generators.ts:306` on); several
  kinds of question can show the same code; a code is only "likely" after repeats on different days and kinds
  (`src/diagnosis/evidence.ts:54-60`).
- **Uneven strength:** PERCENT_FROM_DIGITS comes from 3 kinds and WHOLE_NUMBER_THINKING from 6, but PART_TO_PART and FRACTION_UPSIDE_DOWN
  only from one earlier-skill kind, and OF-codes cannot be tested with a misconception-check item.
- **Not finished:** every threshold is called a first guess in the code; no teacher review; transfer off; two second
  lessons held; G6-T2-05-05 supplies 8 story items but is not listed under any skill, so skill-based counts miss it.
- The 18 codes carry no citation in this file. `grade6_fractions_ideas.json` cites CAPS pages for its ideas.

Copy the method, not the numbers, to other areas.

## 7. Journeys and draft difficulty catalogues

14 journeys, 143 forms (117 typed, 26 multiple choice); 200 draws each, no English/Afrikaans mismatch. All are draft. Two lessons for every
target. Two earlier skills have one lesson, so no step back: DEC6-TENTHS and CNT2-COUNT. OPS7-ORDER has no earlier skill.

| Journey           | Target / earlier           | Target objectives                   |
| ----------------- | -------------------------- | ----------------------------------- |
| G1 to 5           | ADD1-TO5 / CNT1-TO10       | G1-T1-02-02, -07-01, -08-05, -08-06 |
| G2 to 20          | ADD2-TO20 / BOND2-TO10     | G2-T1-02-05, -07-01, -07-02, -08-06 |
| G2 place value    | PV2-TENS / CNT2-COUNT      | G2-T2-06-02, -04                    |
| G3 to 400         | ADD3-TO400 / ADD3-TO99     | G3-T2-07-02, -07-04, -08-05         |
| G3 tables         | MUL3-TABLES / REP3-ADD     | G3-T1-01-02, -07-03, -08-03, -08-04 |
| G4 add, subtract  | ADD4-4DIGIT / PV4-PLACE    | G4-T1-03-01, -02, -03               |
| G4 division       | DIV4-2BY1 / DIV4-FACTS     | G4-T2-02-01, -03, -04               |
| G5 multiplication | MUL5-3BY2 / MUL4-2BY1      | G5-T1-05-01, -02, -05               |
| G5 fraction of    | FRA5-OFNUM / DIV5-SHARE    | G5-T2-03-05, -07                    |
| G6 add, subtract  | ADD6-6DIGIT / PV6-PLACE    | G6-T1-02-01, -02, -03, -05          |
| G6 decimals       | DEC6-COMPARE / DEC6-TENTHS | G6-T2-06-02, -03, -06               |
| G7 operations     | OPS7-ORDER / none          | G7-T1-01-01                         |
| G7 percentages    | PCT7-CHANGE / FRA7-OF      | G7-T1-03-07, -08, -10               |
| G7 rules          | FUN7-RULE / PAT7-STEP      | G7-T2-04-01, G7-T2-05-01, -02       |

**Catalogues** (`data/curriculum/difficulties/`): draft, AI-written, read by no app code. Linked to 44 objectives.
Labelled research-supported: PV-001, PV-002, DEC-001, DEC-002. CAPS-guided: DEC-006, DEC-008. Experimental: PV-003 to -005, DEC-003, -004, -005, -007,
WN-001 to -004, FR-012, OP-001. Taxonomy r2 adds EQ-001/-002 (equals sign), SUB-001 (smaller digit from larger), WP-001, CNT-001, FLU-001, MEAS-001.
Many sources were read only as an abstract or a publisher record; the files say so. Five probe groups are held by the curriculum rule
(`catalogues/curriculum-holds.json`), among them column subtraction in Grade 4 and number lines for decimals.

**981 objectives have no recorded misconception at all** (`none supported`); the other 56 have a check-up code or a draft catalogue entry, some only
experimental. That is the honest position, not a list to be filled in.

## 8. Skill map and prerequisites

- The database table is empty in a seed.
- `data/curriculum/skill-map/maths-skill-map.json`: 715 links, mostly the plan's own "prior knowledge" lists. Its skill list has only the
  10 fraction skills, not the journeys' skills: out of date.
- `docs/review/prerequisites/dispositions.json`: 747 rows checked by AI. Of the 715: 318 needed, 139 order only, 258
  uncertain. Of 28 extra proposals: 26 needed. **Teacher-approved: 0.** The app rightly uses none.
- So "the plan teaches it earlier" is a real dependency in fewer than half of the links. Do not load the map as prerequisites.

## 9. CAPS and ATP differences, and conflicts between records

`data/curriculum/caps-atp-discrepancies.json` lists 26 (AI-checked only). Those that matter here:

- **D-22:** the Circular S19 of 2025 exception leaves the status of the 2023/24 maths ATPs for Grades 6-7 unconfirmed. 2027
  ATPs for both grades are in `docs/sources/2027`. Adopting them is a founder decision. The 2027 Grade 6 plan still has comparing and ordering decimals.
- D-01 to D-06: Grade 7 term placement. D-13, D-14: Grades 4 and 6. D-20: angles missing in Grade 5 but assumed in Grade 6.
- Percentages in Grade 6: Term 3 in CAPS, Term 2 in the ATP. Decided: existing authority governs (open question 261).

Conflicts between records:

1. `src/learning/packs/skill-gap-pack.ts:9-11` says the switch for v4.4 is on "by default everywhere". `config.ts:425` and
   `feature-switches.md` say off. The code is right; the comment is stale.
2. The skeleton shows 0 questions with a lesson for maths because it does not see the how-to lessons. `docs/review/lesson-inventory.md` does.
3. The reasons on the two held fraction lessons describe text that has since been replaced.
4. The skill map lists 10 diagnostic skills; the fractions file and journeys hold many more.

**Repeated wording, for information only.** 102 groups (256 objectives) have identical text inside one grade, nearly all Grades 1-3,
where the plan repeats work with a larger range. Worth a look: the Grade 6 pairs G6-T1-02-03/-03-07, G6-T1-03-02/-05-02, G6-T1-03-08/-05-05, G6-T2-03-02/-04-02,
-03-03/-04-03, -03-04/-04-04, and Grade 2-3 time (G2-T1-09/-11, G3-T1-10/-14), which repeat within a term. Nothing merged.

## 10. The next maths area for the UEI2 pilot

|                           | **G6 decimals**                                       | G2 place value                                       | Whole numbers (subtraction; order of operations)             | Percentages                                                |
| ------------------------- | ----------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| Existing content          | 7 target forms, 5 earlier, 2 lessons                  | 7 target forms, 5 earlier, 2 lessons                 | 3 journeys: G4, G6, G7                                       | G7 journey; G6 inside fractions                            |
| Sourced misconceptions    | DEC-001, -002 (two opposite rules); DEC-006 from CAPS | PV-001, -002                                         | SUB-001 (abstracts only); WN-004 experimental                | none in the catalogues; two codes in the G6 fractions pack |
| Questions that tell apart | **already present, unlabelled**                       | partly; best ones need bundles to be hidden or moved | typed answers could show SUB-001; the probes are held        | G6 yes, G7 none                                            |
| Two teaching methods      | grid; same-length writing                             | yes                                                  | yes                                                          | yes                                                        |
| Prerequisites             | tenths and hundredths, one lesson                     | counting, one lesson                                 | place value; none for G7                                     | fraction of an amount                                      |
| Main risk                 | two-option taps, comma typing missing                 | reading load, needs read-aloud, pool of 33           | column subtraction is Grade 5 in the ATP (open question 255) | no source; CAPS/ATP term dispute                           |
| Rank                      | **1**                                                 | 2                                                    | 3                                                            | 4                                                          |

A fifth option, the equals sign (EQ-001/-002), has good sources but no journey or lessons. Keep it for later.

### First choice: Grade 6 decimals, comparing and place value

**For:** two documented rules predict _opposite_ mistakes, so one well-chosen pair separates them. Lessons, forms and catalogue
exist. It follows the fractions pilot and the same age group, and comparing decimals supports the later decimal and measurement work.
**Against:** the engine question (finding 1); the Grade 6 plan version; most questions are taps; no teacher or Afrikaans review.

**Objectives:** G6-T2-06-02 (compare and order), G6-T2-06-03 (place value), G6-T2-06-06 (in context). Earlier: G6-T2-05-01 (tenths and hundredths).
Leave out G6-T2-06-04 and -05 at first: their difficulties are experimental.
**Skill keys:** DEC6-COMPARE, DEC6-TENTHS. Proposed prerequisites (AI-checked only): G6-T2-05-01 → -06-03 → -06-02.

**Files:** `data/journeys/grade6-decimals.json` · `src/diagnosis/generators-d.ts` · `src/diagnosis/decimals.ts` ·
`src/learning/packs/skill-gap-pack.ts` · `src/learning/packs/grade6-decimals.db.test.ts` · `src/i18n/dpack` ·
`data/curriculum/difficulties/catalogues/d2-grade6-decimals.json` · `data/curriculum/difficulties/r2/maths-difficulty-taxonomy-r2.json` ·
`data/curriculum/teaching/mif3-records/d2-records.json` · `src/practice/maths/fractions.ts:621, 668, 707`.

**Explanations to tell apart**

| Explanation                         | Status                            | What points to it                                                | What points away         |
| ----------------------------------- | --------------------------------- | ---------------------------------------------------------------- | ------------------------ |
| Longer is larger (0,25 > 0,5)       | DEC-001, research-supported label | wrong when the longer number is smaller, right when it is larger | wrong in both directions |
| Shorter is larger (0,3 > 0,45)      | DEC-002, research-supported label | the opposite pattern                                             | as above                 |
| Zeros ignored or misplaced          | DEC-003, experimental             | errors only on 0,5 / 0,50 or 0,05 / 0,5                          | fails without zeros too  |
| Place names confused                | DEC-006, CAPS IP p.252            | errors on writing and digit value, not on size                   | the reverse              |
| Tenths and hundredths not yet known | proposed prerequisite             | DEC6-TENTHS also weak                                            | DEC6-TENTHS strong       |
| Guessing, a slip, or the wording    | always possible                   | no steady pattern; only story items wrong                        | steady pattern over days |

**Questions that exist**

- `dec-compare-pair`: both directions, about even (50% longer is bigger, 50% longer is smaller, 4,000 draws). Strong, unlabelled.
- `dec-order`: one wrong option is the DEC-001 order, another the DEC-002 order (`generators-d.ts:104-111`). The best single question; unlabelled.
- `dec-compare-story`: the same pairs in a story. `dec-hundredths`: typed, so 0,5 → 5 or 50 shows. `dec-digit-value`, `dec-between`, `dec-grid-decimal`.

**Missing**

1. Codes on those wrong options, and the direction of each pair kept as evidence.
2. A fixed balance of both directions in each check-up. A few random taps are not enough.
3. Same-length pairs as a control (0 of 4,000 draws now).
4. Zero and equal-value pairs (0,5 and 0,50): no form, so DEC-003 cannot be tested.
5. Typed decimals: the check-up card has no comma key (`generators-d.ts:14-18`). Needed for DEC-006.
6. A second lesson for DEC6-TENTHS, so that a step back is possible.
7. A transfer form. `dec-compare-story` is used in the check-up, so it is not new to the child.
8. Ordering and story questions in ordinary practice (G6-T2-06-02, -06-06).

**Teaching.** Lesson 1 shades a hundredths grid and compares how much is covered. Lesson 2 writes both numbers with two decimals and
compares hundredths. Two different methods, but lesson 2 says "compare them like whole numbers", close to the very idea
behind DEC-001. A teacher should judge this before use. After teaching, check **both** directions: a child can swap one rule for the other.

**Thresholds:** use the existing evidence rules unchanged. I propose none. Whether "3 times if only tapped" suits questions
with two options, where a guess is right half the time, is a question for a maths teacher.

### The other three

- **Grade 2 place value, second.** PV2-TENS, objectives G2-T2-06-02, -04. Mostly typed answers and sourced difficulties; reaches children earlier.
  Against: a screen question cannot fully separate "counts in ones" from "does not read the words", and response time was ruled out by the founder.
- **Whole numbers, third.** ADD6-6DIGIT (G6-T1-02-01) is the cleanest place to test SUB-001: column subtraction is already taught by then.
- **Percentages, fourth.** Grade 6 percentages already work inside fractions. Grade 7 would first need sources.

## 11. Could not be established

- Statuses, approvals and switches in any hosted database; behaviour on a real phone. I read the reach of each loop from code; I did not run the app.
- Whether any lesson or diagnosis helps a real child. Nothing here is proof of learning.
- Quality of the Afrikaans. How-to lessons were generated in English only.
- Whether ranges and difficulty fit the grade for each `full` objective.
- The sources behind DEC-003 to -005 and others that the catalogues mark as not read.
- Official status of the Grade 6-7 maths ATPs for 2027 (D-22); Grade 7 KABV terms.
- Private research, reconciled under #125, was not used for any figure here.

## 12. Next owners

| Owner                           | Item                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Founder                         | Engine line for non-fraction journeys; 2027 Grade 6-7 plans; show home activities or not; agree the pilot              |
| Independent reviewer            | Re-check FR6-EQUIV/2 and FR6-MIXED/2                                                                                   |
| Maths teacher                   | G6 decimal lessons and pair questions; 91 prerequisite questions; G7-T1-03-01                                          |
| First-language Afrikaans reader | The pilot's questions and lessons first                                                                                |
| Claude                          | Labels and balanced pairs for decimals; G7-T1-03-04; story questions for 3 objectives; G4 journey range; stale comment |
