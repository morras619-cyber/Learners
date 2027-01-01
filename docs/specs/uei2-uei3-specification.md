# UEI2 and UEI3: the shared Brain and one evidence contract

**Status: proposed on 1 January 2027 for ChatGPT's independent review (#6). Nothing here is built, switched on or approved.**
It follows from the [UEI1 register](../review/uei1/README.md). One Brain, one planner, one evidence reader: this extends them and adds
no second one. No threshold is proposed or changed. v4.3 stays the default.

## 1. What changes for a child, in plain words

Today only Grade 6 fractions uses the Brain fully. The obvious step, removing that limit, would do harm: one well-known skill
could then hide a real difficulty in the rest of the topic. So the order is: first close four safety gaps, then let the Brain speak
**only about the skills it has really looked at**, then try it on two small areas with made-up children.

## 2. S: safety gaps first

Each is its own small change, starts with a test that fails today, and needs no new number.

| #   | Gap                                                                                                | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Needs                                                    |
| --- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| S0  | Three places say the draft journeys can start; they cannot                                         | `docs/release/feature-switches.md` is corrected. Still to do: the comments in `skill-gap-pack.ts`, `sitting.ts`                                                                                                                                                                                                                                                                                                                                                         | nothing (the comments wait for the next content version) |
| S1  | A code about conduct, belief, family or self-image can reach a parent as "a mix-up that came back" | **Built on `feature/uei-founder-safeguards` (FD-0124), not in the preview.** Life Skills and Life Orientation: no label at all. Elsewhere: a listed set, after every label in the question files was read. Not kept with new answers, and not read where an older answer kept one. One rule, `src/evidence/about-the-person.ts`, inside the one reader every surface asks. A test stops a new label that could judge a child. The child still gets the kind explanation | done: founder, question 610                              |
| S2  | Three readers decide "the same mix-up came back" differently; the evening help note is the loosest | All three call one function with the planner's existing rule: own work, latest 10, twice, in two rounds                                                                                                                                                                                                                                                                                                                                                                 | nothing                                                  |
| S3  | The later check may get stuck: the scheduler counts answers the report does not                    | **Reproduced** in play for Grade 1 adding to 5 (register, `reachLater`). Pass the same own-work set to both (`checkup.ts:499`), with a failing test first                                                                                                                                                                                                                                                                                                               | nothing if reproduced; else dropped                      |
| S4  | The report pools all earlier skills; the journey check judges each                                 | Reproduce first. Then both use the per-skill verdict that `report.ts:208-233` already has                                                                                                                                                                                                                                                                                                                                                                               | nothing if reproduced; else dropped                      |
| S5  | Explanation 2 is given a third time                                                                | After explanation 2 has failed: practice and the earlier skill, without the same telling; the grown-up is told as now                                                                                                                                                                                                                                                                                                                                                   | teacher: question 611. Until then unchanged and visible  |

## 3. UEI2: the shared Brain

### 3.1 Interfaces

| Part                                   | What it does                                                                                                                                                                                                                                                 | Falls back to                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| **P1 Scope register** `brain-scope.ts` | For a grade, topic and curriculum version: supported or not, which skills, whether they cover the **whole topic** or only **named objectives**, and whether a switch is needed. Covered objectives come from the stored skill links, not a hand-written list | Unsupported gives exactly today's empty result        |
| **P2 `topicBrain`**                    | Today's `fractionsBrain` behind P1. The three present functions stay as thin wrappers with the same results                                                                                                                                                  | as P1                                                 |
| **P3 Question traits**                 | One place that says "this is a tap question" and "this can show mix-up X", over the existing registry. Replaces five direct uses of the frozen fractions list                                                                                                | Unknown: not a tap question, shows nothing (as today) |
| **P4 Coverage rule**                   | With only named objectives covered the Brain may **add** a skill item or a difficulty. It may never replace the topic's practice item, delete a difficulty found in practice, or make a topic "strong" or "ready"                                            | Whole-topic scope (fractions): unchanged              |
| **P5 Switch** `UEI_PILOT`              | Off by default, refused in production, made-up children only, listed in the switch register and tested on and off. Parent screens stay fractions only                                                                                                        | Off is today's app                                    |
| **P6 Mix-up contract**                 | See 3.2. Specified and tested with a made-up example only                                                                                                                                                                                                    | No contract: "a gap, the reason is not known"         |

P4 is applied in `child-progress.ts`, `planner/difficulty.ts`, `brain-states.ts` and `exams/ready.ts`. Frozen files are not touched:
`brain.ts` is already neutral about subjects; new words go in a new file with an English and Afrikaans parity test; new mix-up codes go
in a second list that the importer joins to the frozen one.

### 3.2 Mix-up contract, version 1 (proposal)

One record per mix-up, belonging to one skill:

`id`, `version`, `skill`, `statement`, `source` (or "none"), `status` (hypothesis, teacher-reviewed, retired), `shownBy` (question kind and the
option or answer that shows it), `mustBeToldApartFrom` (other reasons, a slip, guessing, not knowing the word), `separatingQuestions`,
`neverAbout` (must be empty: conduct, belief, family, self), `words` in both languages, `teaching` (lesson ids), `reviewer` and date.

- A hypothesis may be used in simulation only. It is never said to a child or parent.
- It can become "likely" only by the existing check-up rule (`misconceptionFindings`). No new rule for other surfaces.
- No `separatingQuestions`: it can never be "likely".
- It changes only by a new version, so an old conclusion can still be explained.

### 3.3 What UEI2 does not do

No journeys for the 14 draft packs (#51 decides which engine carries them), no v4.4, no parent screen, no schema change, no new questions.

## 4. UEI3: one evidence contract

Extends `src/evidence/classes.ts` and its one reader.

### 4.1 What an answer may count for

"Own work" means a new question, no help before it, not straight after teaching.

| Answer                                        | Difficulty                 | Likely reason      | "Can do it alone"   | Remembered               | May enter the Brain                   |
| --------------------------------------------- | -------------------------- | ------------------ | ------------------- | ------------------------ | ------------------------------------- |
| Check-up, own work                            | yes                        | yes, existing rule | yes                 | if it is the later check | yes, as now                           |
| Practice, own work                            | yes, existing rule         | no                 | as now, for a topic | no                       | **no** until question 609 is answered |
| After a hint, example, lesson or board        | wrong: as now; right: no   | no                 | no                  | no                       | only as "teaching happened"           |
| Seen before                                   | no                         | no                 | no                  | no                       | no                                    |
| Journey                                       | its own journey            | its own journey    | by the journey      | 7 and 21 days            | through the journey's result          |
| Practice test, marked by the app              | no; leads to a fresh check | no                 | no                  | no                       | no                                    |
| Written, marked by a parent                   | as a test                  | no                 | no                  | no                       | no (question 612 for "Ready")         |
| Waiting, cannot be marked, corrected question | not known                  | no                 | no                  | no                       | no                                    |
| A question on the content-findings list       | as now                     | **never**          | as now              | as now                   | no change                             |
| Game itself, homework helper, time taken      | no                         | no                 | no                  | no                       | no                                    |

Rows that say "as now" are today's behaviour, pinned by the tests named in the
[evidence audit](../review/uei1/audits/evidence-teaching.md), section 1B. "Transfer" stays "not seen" everywhere.

### 4.2 Rules

1. **One answer, one piece of evidence.** Its identity is the stored attempt. A journey's answers belong to the journey.
2. **Missing information is never filled in.** No skill, no help record or no marking result gives "not known".
3. **Newer own work that contradicts a conclusion is kept beside it,** never averaged away.
4. **The skill belongs to the question,** through one reviewed map, not to each answer. No schema change.
5. **Home Language and First Additional Language are never pooled.**
6. **The rules version is named with every conclusion.** It is worked out by the reader. Storing it outside journeys changes what is kept
   about a child, so that waits for a separate decision and the data inventory.
7. **One owner for each fact:**

| Fact                      | Owner                                                        | Who stops working it out                                   |
| ------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| Own work or not           | `src/evidence/child.ts`                                      | nobody new                                                 |
| Difficulty in a topic     | `difficultyIn`                                               | readers of the stored "needs practice" mark (question 549) |
| Difficulty in a skill     | the Brain, through P2                                        | nobody new                                                 |
| The same mix-up came back | the planner's rule, one function (S2)                        | the parent page, the evening help note                     |
| Where the gap starts      | per earlier skill (S4)                                       | the pooled report verdict                                  |
| Seen before               | `questionKey`                                                | `sameQuestionKey`, after a test that both agree            |
| Ready for a test          | `exams/ready.ts`; order of test and difficulty: question 361 | nobody new                                                 |

## 5. The smallest cross-subject pilot

Made-up children, local database, switch on. It tests the **connections**, not whether children learn.

|                      | Control            | Pilot A: maths                                                   | Pilot B: language                                                                            |
| -------------------- | ------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Area                 | Grade 6 fractions  | Grade 6 comparing decimals                                       | Afrikaans First Additional Language Grade 3: spelling plurals (boot–bote, pot–potte)         |
| Objectives           | G6-T2-05-01 to -08 | G6-T2-06-02, -03, -06; earlier step G6-T2-05-01                  | AFRFAL-G3-T1-07-03, AFRFAL-G3-T3-04-08, AFRFAL-G3-T3-04-09                                   |
| Skill                | as now             | DEC6-COMPARE; earlier DEC6-TENTHS                                | `AF-FAL3-PLURAL`, in a small review file outside the app's content: 22 question ids          |
| Evidence             | as now             | the existing check-up                                            | ordinary practice through the contract, **in simulation only**, because question 609 is open |
| May say              | as now             | "a gap in comparing decimals, the reason is not known"           | "plural spelling is still hard, the reason is not known"                                     |
| Teaching             | as now             | the two lessons there are; one for the earlier step              | the two methods there are (hear long or short; compare with a known word)                    |
| Mix-ups              | as now             | DEC-001 and DEC-002 as hypotheses, compared in simulation only   | the four spelling patterns as hypotheses, in simulation only                                 |
| Must honestly refuse | nothing new        | a second way for the earlier step; a check in a new kind of task | a later check once the 22 questions have been met                                            |
| Left out             |                    | G6-T2-06-04 and -05                                              | AFRFAL-G3-T3-04-09-Q4 (glas–glase breaks the rule) and -Q3 (an unsuitable wrong option)      |

**Why these.** Both have rival explanations that predict different mistakes, and two methods of teaching. Pilot B is deliberately not
maths and not a check-up: if the contract only works for numbers, it will fail here. Two of its three objectives always need a doubled
letter, so a child who always doubles would look perfect; the pilot must draw across all three.

**Not needed for the pilot, needed before any child:** a maths teacher on lesson 2's "compare them like whole numbers"; a first-language
Afrikaans reader; new plural words; codes on the wrong options; the curriculum version for Grade 6 in 2027.

**Reserves:** Grade 4 division; English First Additional Language Grade 3, the time of the verb. **Next subjects:** seasons (Grade 7), map scale and
coordinates (Grade 6), electric circuits (Grade 6).

## 6. Tests that decide acceptance

**Must stay green, unchanged:** every test and lock listed in the [architecture audit](../review/uei1/audits/architecture.md), sections 6 and 7.

**New, each failing if the safeguard is removed:**

1. Fractions: results identical before and after, switch on and off; journeys stored under each rules version replay the same.
2. Every unsupported or held topic: results identical to today's with the switch on and off.
3. A difficulty found in practice on an uncovered objective survives a good Brain result; its practice item still shows; the topic is never "strong" or "ready".
4. A code on the S1 list reaches no parent text, evening note, planner reason or finding, in both languages.
5. Supported, seen-before, waiting, corrected and unmarkable answers never raise a level, in both pilots.
6. One answer read by two surfaces counts once.
7. Newer contradicting own work shows, in both directions.
8. A hypothesis is never worded for a child or parent; no contract gives "the reason is not known".
9. Pilot B refuses a later check when no new question is left, and says so.
10. Home Language answers never count for First Additional Language.
11. Another family's child is refused on every new path.
12. Website and phone give the same state. Production refuses the switch.

A test that cannot reach its moment is reported as not observed, never as passed.

## 7. Comparator to freeze first (UEI11)

- Commit `71b1937`, content `5425d6ab…`, and three settings written out: recorded preview, code defaults, drafts off.
- Existing measures: the S1 simulation (97 known failures), DX v2.3, 88 stored difficulty histories, the 45-day engine regression.
- **Why before building:** in simulation today's fractions rules name 263 of 615 mix-ups a made-up child really had, and also make 1,334 wrong
  "likely" claims, mostly about children who guess (`docs/review/simulation/dx-investigation.md`). Widening the rules would widen that.
- To add: a made-up child that is not built on fractions, with its truth written apart from the rules, and a fresh holdout written by
  someone who has seen neither the rules nor the development cases. Sealed sets stay closed.
- Report by subject, grade band and language with the number of cases: time to first help, time to a difficulty, missed and wrong claims, "don't know
  yet", wrong lesson, repeated explanation, work per day. Never one average. No pass mark is proposed.

## 8. Order of work

| Batch | Content                                                                     | Result for the app                  |
| ----- | --------------------------------------------------------------------------- | ----------------------------------- |
| 1     | Comparator and the neutral made-up child; S1 to S4 each with a failing test | S1 and S2 safer; the rest unchanged |
| 2     | P3, then P1 and P2 with fractions only                                      | none, proven by test 1              |
| 3     | P4, P5 and pilot A                                                          | none with the switch off            |
| 4     | UEI3 reader and pilot B in simulation; P6 with a made-up example            | none                                |

Parallel agents can start subject batches only after batches 2 to 4 are accepted. P1, P2, P3 and P5 touch files that belong to the content version,
so the shared preview would need **one** new version and the founder's approval of it. No migration, hosted write, cost or new permission is needed to build
and test locally. #166, #168, #170 and #51 stay open and are not pre-empted.

## 9. Questions this raises

Recorded in [open questions](../open-questions.md), not decided here: 609 (already open), **610** conduct and belief codes (answered, FD-0124: never), **611** explanation 2 a third time
(teacher), **612** a parent's mark as proof for "Ready" (answered, FD-0124: it counts, the card says so), **613** two weak rounds on one day (teacher), **614** whether a repeated mix-up in ordinary practice may ever
be called "likely" (teacher, then founder). None of them blocks batches 1 to 4; 610 blocks nothing if the safer choice is built and the founder can undo it.
