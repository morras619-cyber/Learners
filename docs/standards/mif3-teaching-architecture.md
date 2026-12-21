# MIF3 intelligent teaching: architecture, strategy library and demonstration plan

**Status:** MIF3.1 proposal for founder approval (approved to start in simulation, 21 December 2026).
Nothing here is active. Nothing is read by the app. No teaching content is approved.

Related: [pedagogical framework](wraggies-pedagogical-framework.md) (sections 6, 7, 10.11),
[learners philosophy](../learners-philosophy.md), [MIF2 r2 assessment](../review/mif2-r2-architectural-assessment.md),
[Smart Teaching Board](../specs/wraggies-smart-teaching-board.md), [Master Teaching Library](../specs/master-teaching-library/README.md).

## 0. What stays in charge

| Authority                                                       | Owns                                                       | MIF3 changes it?                                                                         |
| --------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Master Teaching Library (MTL)**                               | the teaching itself: lessons, steps, frames, wording EN/AF | No. MIF3 adds new MTL lessons through the same compiler, fingerprints and boundary guard |
| **Brain** (`src/learning/brain.ts`, `independence.ts`)          | marking, evidence, levels, mastery                         | No. Teaching never counts evidence                                                       |
| **Smart Teaching Board / TeachingScene**                        | how a frame is shown and what the child can do             | Extended only with new models Astra designs                                              |
| **Difficulty taxonomy r2**                                      | names of difficulties and mix-ups                          | No. Frozen and inactive; MIF3 refers to its IDs                                          |
| **Intervention record** (`src/teaching/intervention-record.ts`) | why a lesson should work, its checks, its reviews          | Extended (section 2), the existing checks stay                                           |

There is no second teaching system and no second evidence system. A **strategy** (section 5) is a
reusable teaching idea; it becomes teaching only as an MTL lesson plus an intervention record.

## 1. How the pieces fit

```
 difficulty (r2 ID, e.g. DEC-001)          what is probably wrong        (MIF2, frozen, inactive)
        │
 strategy (ST-DEC-01)                       a way of teaching that idea   (MIF3 library, proposed)
        │
 intervention record (INT-DEC-001-A)        why it should work, checks,   (record schema, extended)
        │                                   alternatives, reviews
 MTL lesson (LESSON-DEC-001-A)              the frames the child sees     (MTL compiler, unchanged)
        │
 Smart Teaching Board frames                look / do / why / check       (TeachingScene)
        │
 child's answers  ──►  Brain                guided, immediate, later independent, retention, transfer
```

## 2. Every intervention specifies the founder's eleven elements

| #   | Founder requirement                              | Where it lives                                                                                                                    | Already checked by code? |
| --- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | Underlying mathematical difficulty               | record `difficultyId` → r2 manifestation and its underlying difficulty                                                            | yes (registry check)     |
| 2   | Conceptual understanding to develop              | record `shows` (concept or operation form) + **new** `understanding` sentence                                                     | partly (new field)       |
| 3   | Prerequisite knowledge                           | **new** `prerequisites`: r2 prerequisite IDs with skill-map path, and the step-back intervention                                  | new                      |
| 4   | Developmental and curriculum suitability         | `developmentalFit` (band, reading load) + **new** `curriculum`: objective IDs and CAPS/ATP page                                   | partly                   |
| 5   | Educational rationale                            | `rationale` (learner thinking, why this confronts it) + `evidence` (basis, citations)                                             | yes                      |
| 6   | Structured interactive explanation               | the MTL lesson's frames, each with a moment: look, do, why, check                                                                 | in the MTL compiler      |
| 7   | Mathematical highlighting                        | frame `attention` (focus "Look", hold "Keep") + **new** record `highlighting`: each number, quantity or operation marked, and why | new                      |
| 8   | Meaningful participation                         | frame `action` + **new** rule: the child acts on the model in most frames; never three watch-only frames in a row                 | new                      |
| 9   | Genuinely different alternatives                 | `role: alternative`, `alternativeTo`, `changes`, whole-chain check                                                                | yes                      |
| 10  | Guided understanding checks                      | **new** `guidedChecks`: "why" and prediction questions inside teaching (guided evidence only)                                     | new                      |
| 11  | Independent, retention and transfer requirements | `immediateCheck`, `laterIndependentCheck`, `retention`, `transfer`; meaning fixed by `CHECK_EVIDENCE`                             | yes                      |

Two more rows the record already carries and MIF3 keeps: **fading** (how support is withdrawn
before the independent check) and **NOT_FOR** (who the lesson is wrong for, e.g. a child whose
difficulty is reading, not maths). The strategy library adds a `curriculum` field (source, page,
note) so every grade claim is either cited or labelled a Wraggies default.

Model names map to the record's coarser list (`RECORD_MODEL`): counters and groups both become
"set", the grid and pieces become "area", the ruler becomes "length". This loses detail; whether
the record should keep the finer name is an open question (section 11).

The new fields are a proposal for MIF3.2. They will be added to the record schema with tests and
leave every existing check in place.

## 3. Design rules for every teaching experience

1. **Meaning and method together.** Each lesson ends with the written method the curriculum uses,
   reached from the picture ("procedure from meaning"), never a method without a reason.
2. **The mix-up meets the evidence.** Each lesson has one confrontation moment where the child's
   probable thinking is tried and visibly does not fit (the balance tips, 0,25 covers less).
   It is shown as information, never as failure.
3. **Highlighting has a reason.** At most one gold "Look" focus and one lavender "Keep" hold per
   frame. Each says why it matters. No decorative highlighting.
4. **The child works.** Watching is allowed for a worked example only; then the child moves,
   splits, groups, places or predicts. Tapping "Continue" is not participation.
5. **Little reading.** Words per frame start from the grade's presentation profile
   (`src/teaching/presentation-profiles.ts`); Read to me is offered first in Grades 1-3.
6. **Animation only for a mathematical change** (cutting, exchanging, moving a point). No
   decoration, no celebration animations, and reduced motion is always respected.
7. **No generic hints.** Help names the numbers and the idea of this question.
8. **Grade-appropriate.** Foundation starts concrete or with a picture; no fraction symbols in
   Grades 1-3 (framework 9.3). Grade claims cite CAPS or the ATP with a page, or are marked a
   Wraggies default.

## 4. The adaptive teaching loop

1. The Brain says what it knows and how sure it is (MIF2 r2 stays inactive: the live check-up
   remains the only diagnosis).
2. First teaching: the strategy the record names for the difficulty and grade.
3. Guided checks inside teaching (guided evidence: "Getting it" at most).
4. Optional immediate check (after teaching: never independent).
5. Later independent check in another sitting: the only teaching outcome that can count towards
   "Can do it alone", and only by the Brain's rule.
6. If the later check fails, the teaching changes: an **alternative** with another model or
   reasoning, or a **step back** to the prerequisite named in r2. Never the same lesson again.
7. If immediate success keeps appearing without later independence, the loop treats this as a
   reason to change explanation, representation or prerequisite (framework 10.11).
8. The existing limits (`RULES.rounds`, early help, referral) decide when a parent or teacher is
   called in. MIF3 adds no new threshold.
9. Retention after days, then transfer to an unfamiliar context.

Outside Grade 6 fractions, the difficulty IDs come only from the frozen r2 taxonomy, which is
inactive. So every non-fraction strategy is **preview and simulation only** until a live check
exists for that topic. Step 7's "keeps appearing" needs a number; MIF3 does not set it (it is an
open question for the founder and assessment review, section 11).

## 5. Proposed strategy library (MIF3-strategies-1)

Data: `data/curriculum/teaching/mif3-strategy-library-1.json`. Schema and consistency checks:
`src/teaching/mif3/strategies.ts` (tested in `strategies.test.ts`). Each strategy records the
understanding, the child's probable thinking, the model, the child's actions, highlighting with
reasons, the confrontation moment, the method reached from meaning, a guided check, genuinely
different alternatives, a prerequisite step back, evidence basis, citations and its risks.

The checks require: every target and mix-up is in the frozen r2 taxonomy; grades fit the target;
Foundation starts concrete or with a picture; every taught difficulty has at least two strategies
with a different model or reasoning; each alternative differs in model or reasoning; each step
back is an r2 prerequisite; evidence rules as in framework section 2. **All citations are
unverified** (no person has yet checked them against the source), so none can be approved.

| ID         | Strategy                                              | Teaches          | Grades | Model      | Reasoning              | Basis              | Board today?                  | Curriculum source            |
| ---------- | ----------------------------------------------------- | ---------------- | ------ | ---------- | ---------------------- | ------------------ | ----------------------------- | ---------------------------- |
| ST-CNT-01  | Count, stop, say how many                             | CNT-001          | 1-2    | counters   | quantity               | research-supported | yes                           | Wraggies default             |
| ST-CNT-02  | See it at a glance in a ten frame                     | CNT-001          | 1-2    | tenFrame   | structure              | experimental       | needs tenFrame                | Wraggies default             |
| ST-PV-01   | Bundle into tens                                      | PV-001           | 2-3    | groups     | structure              | research-supported | yes                           | CAPS FP (DBE, 2011) p.163    |
| ST-PV-02   | Place-value chart and the zero                        | PV-001           | 4-6    | baseTen    | structure              | experimental       | needs baseTen, exchange       | Wraggies default             |
| ST-PV-03   | Tens as jumps on a number line                        | PV-001           | 2-6    | numberLine | quantity               | experimental       | yes                           | Wraggies default             |
| ST-SUB-01  | Exchange a ten, then write it                         | SUB-001          | 4-6    | baseTen    | procedure-from-meaning | experimental       | needs baseTen, exchange       | Wraggies default             |
| ST-SUB-02  | Count up on an empty number line                      | SUB-001          | 4-6    | numberLine | quantity               | research-supported | yes                           | Wraggies default             |
| ST-DEC-01  | Hundredths grid: same whole, compare the shaded parts | DEC-001, DEC-002 | 6-7    | grid       | quantity               | research-supported | yes                           | CAPS IP (DBE, 2011) p.252    |
| ST-DEC-02  | Zoom in on the number line                            | DEC-001, DEC-002 | 6-7    | numberLine | structure              | experimental       | yes                           | CAPS IP (DBE, 2011) p.252    |
| ST-DEC-03  | Rands and cents                                       | DEC-001, DEC-002 | 6-7    | counters   | quantity               | experimental       | yes                           | CAPS IP (DBE, 2011) p.252    |
| ST-OP-01   | Same story, shrinking amount                          | OP-001           | 7      | table      | relation               | research-supported | needs table, explain          | CAPS SP (DBE, 2011) PDF p.56 |
| ST-OP-02   | Double number line                                    | OP-001           | 7      | numberLine | structure              | experimental       | yes                           | CAPS SP (DBE, 2011) PDF p.56 |
| ST-EQ-01   | Balance: both sides the same                          | EQ-001, EQ-002   | 1-7    | balance    | relation               | research-supported | needs balance, placeOnBalance | Wraggies default             |
| ST-EQ-02   | True or false number sentences                        | EQ-001, EQ-002   | 4-7    | bar        | relation               | research-supported | needs bar, explain            | Wraggies default             |
| ST-EQ-03   | Same or not, without working it out                   | EQ-001, EQ-002   | 1-3    | counters   | structure              | experimental       | yes                           | Wraggies default             |
| ST-WP-01   | Match one to one, find the extra                      | WP-001           | 2-4    | counters   | language-to-structure  | research-supported | yes                           | Wraggies default             |
| ST-WP-02   | Compare two trains of cubes, then two bars            | WP-001           | 2-4    | bar        | structure              | research-supported | needs bar                     | Wraggies default             |
| ST-FLU-01  | Make ten                                              | FLU-001          | 1-3    | tenFrame   | transformation         | research-supported | needs tenFrame                | CAPS FP (DBE, 2011) p.167    |
| ST-FLU-02  | Doubles and near doubles                              | FLU-001          | 1-3    | counters   | structure              | research-supported | yes                           | Wraggies default             |
| ST-MEAS-01 | Units end to end                                      | MEAS-001         | 3-5    | ruler      | structure              | research-supported | needs ruler, measure          | CAPS FP (DBE, 2011) p.407    |
| ST-MEAS-02 | The broken ruler                                      | MEAS-001         | 3-5    | numberLine | quantity               | research-supported | yes                           | CAPS FP (DBE, 2011) p.407    |
| ST-OPS-01  | Act the story out                                     | OPS-001          | 2-4    | counters   | language-to-structure  | experimental       | yes                           | Wraggies default             |
| ST-OPS-02  | Part and whole                                        | OPS-001          | 2-4    | bar        | structure              | research-supported | needs bar                     | Wraggies default             |
| ST-LANG-01 | Picture first, then fewer words                       | LANG-001         | 1-7    | none       | language-to-structure  | research-supported | yes                           | Wraggies default             |
| ST-LANG-02 | Act the words out, in both languages                  | LANG-001         | 1-7    | counters   | language-to-structure  | experimental       | yes                           | Wraggies default             |

15 of 25 strategies can be shown on today's board ("predict" is drawn as a choose frame). The
other 10 need new models (ten frame, base-ten blocks, balance, bar, ruler, table) or actions
(exchange, place on balance, measure, explain). "Explain" is always a tap choice of reasons, never
typed. Where a grade claim cites CAPS it gives the page; everything else is labelled
"Wraggies default" and needs the curriculum-researcher check (section 11). **Astra designs those pictures** (issue #2); Claude does not.

Grade 6 fractions keep the existing MTL lessons FR-001 to FR-011; MIF3 gives them intervention
records rather than new strategies.

## 6. Simulated learner journeys (honest by design)

A journey simulator (MIF3.5, inactive, `src/teaching/mif3/`) runs made-up learners through the
loop. Each learner has a hidden state: the difficulty, whether a prerequisite is missing, and, per
skill, the programmed outcome of each kind of teaching (a scripted result, not a "learning style":
Wraggies does not model learning styles). The required journeys:

| Journey                                            | What it tests                                           |
| -------------------------------------------------- | ------------------------------------------------------- |
| First explanation works, later independent success | the loop stops teaching and waits for evidence          |
| First explanation fails, alternative works         | the alternative really differs (model or reasoning)     |
| Immediate success, later failure (the "mimic")     | no mastery claim; the explanation is changed            |
| Missing prerequisite                               | the loop steps back instead of repeating                |
| Language, not maths                                | Read to me and picture-first, not more maths teaching   |
| Slip or guess                                      | one wrong answer never starts teaching                  |
| Nothing works                                      | the parent or teacher is called in, with what was tried |

**What the simulation can and cannot show.** A synthetic learner improves only because we
programmed it to. So the simulation checks the **routing and evidence logic** (does Wraggies
change the teaching, step back, refuse to count guided answers, call in an adult), **never whether
the teaching works**. Results are reported that way. The scenarios are written by an agent that
did not write the loop, and a held-out set is run once, as in MIF2.

## 7. Previews

Each demonstration is built as draft MTL frames and rendered by the existing review harness
(`review/teaching/`, Expo web and phone), in English and Afrikaans, phone to desktop, with the
approved lion guide, colours and highlight layers. It has no marking, sign-in, learner data or
service connection, and stays out of learner builds (the boundary guard). The founder reviews
the teaching experience at each step.

## 8. Initial demonstration plan: three complete experiences

| Demo   | Phase                 | Difficulty                         | First way                                                                                          | Alternative                             | Step back                                                                       | Board ready?                                                                |
| ------ | --------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **D1** | Foundation, Grade 2   | PV-001: 46 read as 4 and 6         | ST-PV-01 bundle into tens (groups)                                                                 | ST-PV-03 tens as jumps on a number line | CNT-001 count, stop, say how many (counters)                                    | yes                                                                         |
| **D2** | Intermediate, Grade 6 | DEC-001/002: 0,25 > 0,5            | ST-DEC-01 hundredths grid                                                                          | ST-DEC-02 zoom in on the number line    | PV-001 place value (chart: needs Astra's model; until then the bundling lesson) | yes                                                                         |
| **D3** | Senior, Grade 7       | OP-001: "multiplying makes bigger" | ST-OP-01 same story, shrinking amount (table; predict first: 0,8 kg costs more or less than 1 kg?) | ST-OP-02 double number line             | DEC-001 decimal size (D2)                                                       | alternative yes; first way needs Astra's table model and the explain choice |

Each demo contains: the intervention record (all eleven elements), the MTL lesson frames, a
storyboard of the confrontation moment, guided checks, the later independent, retention and
transfer questions (new forms, not new numbers), three simulated journeys (works first time;
alternative needed; prerequisite missing) and the preview link. Reviews: content-auditor
(maths), learning-designer is the writer, subject-specialist and language-accessibility review,
ux-reviewer on screenshots. Then a qualified teacher.

D1 and D2 use only today's board. D3's first way waits for Astra's table model; its alternative
(double number line) can be previewed now. D2's step back is a question: r2 lists only PV-001 as
the prerequisite, but decimals need tenths and hundredths, which the existing fraction lessons
teach (section 11).

## 9. Proposed MIF3 rollout

| Stage      | Content                                                                                         | Stops for approval |
| ---------- | ----------------------------------------------------------------------------------------------- | ------------------ |
| **MIF3.1** | This architecture, the strategy library, the demonstration plan                                 | now                |
| MIF3.2     | Record schema extension (section 2) with tests; D1 Foundation demo and preview                  | yes                |
| MIF3.3     | D2 Intermediate demo; records for the existing fraction lessons FR-001 to FR-011                | yes                |
| MIF3.4     | D3 Senior demo, after Astra's new models                                                        | yes                |
| MIF3.5     | Journey simulator, independent scenarios, one held-out run                                      | yes                |
| MIF3.6     | Foundation Phase breadth: counting, facts, comparison stories, equality, measurement            | yes                |
| MIF3.7     | Intermediate Phase breadth: column subtraction, place value with zero, equality, decimals       | yes                |
| MIF3.8     | Senior Phase breadth: operations with decimals, ratio and rate (with the fraction board)        | yes                |
| then       | Human teacher review, website teaching-scene parity, MIF4 real-child evidence (consented pilot) | founder            |

Each phase covers fewer difficulties well rather than many thinly.

## 10. MIF2 r2 stays frozen, inactive, and its limits stay visible

MIF3 does not use r2 to choose teaching for a real child. Its outstanding limits are unchanged
(`docs/review/mif2-r2-architectural-assessment.md`):

- agreement with educational judgement is not sufficient (blinded human adjudication still needed);
- next-question selection is limited;
- efficiency testing was inadequate (the Set 5 efficiency test was invalid by design).

Gaps in r2 that the demos make visible: no Grade 6 decimal probe; no Grade 6 operation probe;
no probe checked in Afrikaans; no Grade 1 place-value or equality probe. Some grades where a
strategy is offered are grades where r2 calls the error normal for the age; a rule or test for
that comes later.

## 11. Open questions and limits

- All citations are unverified; a person must read each source before any approval.
- Grade placements for the new strategies come from r2's objective IDs; a curriculum-researcher
  check against CAPS and the ATP pages is part of each demo.
- New board models need Astra's designs before demos D3 and the later breadth stages.
- Strategies for other languages are limited to English and Afrikaans.
- Nothing here shows that any strategy helps children. That needs a consented pilot with teachers.
- D2 step back: may a decimal strategy step back to the fraction lessons (tenths, hundredths)
  although r2 lists only PV-001?
- Grades where r2 calls an error normal: teach, or wait?
- Loop step 7: how many immediate-success-then-later-failure rounds before the explanation changes?
- Model mapping: should the record keep finer model names (counters vs groups)?
- Each alternative's "differs by" sentence needs a teacher's review.

## 12. Reviews of MIF3.1

- **content-auditor (maths)**: checked every number, example and check. Fixes applied, e.g. the
  rands-and-cents strategy uses coin-makeable amounts; checks now ask a missing number or a single
  true sentence; added and corrected citations (still unverified).
- **subject-specialist (pedagogy and grades)**: grade ranges narrowed or widened to the r2
  targets; predict-first added to four strategies; the equality strategy for older learners is a
  bar model; the operation strategy leads with a table and a predict-first (0,8 kg); the keyword
  trick removed from the language strategy. The checks in `strategies.ts` now enforce two
  different ways per difficulty and grade, a page for every CAPS claim, and at least one action on
  the model.

Both reviewers left the files unchanged (checked with `git status`).
