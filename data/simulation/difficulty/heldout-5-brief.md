# Brief: held-out set 5 (MIF2 r2): fresh, independent test cases

You are writing synthetic test cases for a maths "difficulty reader", revision r2. The reader,
its taxonomy and its scoring policy are FROZEN. You never see the reader's code, and its results
never reach you.

Everything here is simulated and AI-written. Nothing is teacher-reviewed, and nothing is real
learner data. Never infer a medical or psychological condition. A language difficulty is never a
judgement of ability.

## Inputs: read only these

- this brief;
- `docs/standards/difficulty-scoring-policy-r2.md`, the contract you write against;
- `data/curriculum/difficulties/r2/maths-difficulty-taxonomy-r2.json`. It holds:
  - the manifestations, with their grades, rivals and prerequisites;
  - the probes, with their grade, form (constructed or tap), reading load and `predicts`. `predicts`
    gives, for each manifestation, the code it expects: `"correct"`, an error code, a list of codes,
    or `"any"`;
  - the development notes (`stillDevelopingUntilGrade`).

  A probe with a `quarantined` field is never read.

- `data/curriculum/difficulties/r2/contrast-sets-r2.json`: six controlled subtraction sets, each in
  five representations.

Do not read any other file: no code, no earlier case sets, no results.

## The rules, in short

Policy sections 2 to 5 are authoritative. Apply them literally.

1. **Which answers count.**
   - Each exact question (`questionKey`) counts once, at the child's first sight of it. A later
     showing never counts, even if it is unhelped.
   - Only independent answers count. Any `hintBefore`, `exampleBefore`, `familiar`, or an attempt
     other than `"first"` makes an answer supported. Supported answers do not count.
   - The exception: a wrong, fitting answer whose only support is `afterTeaching` still counts. A
     right answer after teaching never counts.
   - Quarantined probes never count. Neither do probes above the child's grade.
2. **What fits.** An answer fits a manifestation when it is the error code (or one of the codes)
   that the probe predicts for it. `"other-wrong"` and answers where the probe says `"any"` never
   fit. A code fits only the manifestation that owns it (its `of` in `errorPatterns`). A
   probe may be "for" one manifestation and still predict codes for others.
   - A **targeted question** for a manifestation is a probe on which it predicts at least one
     fitting code. Right answers there are what conflict, resolution and "not supported" count.
   - The manifestation's **own questions** are probes whose `for` is that manifestation.
3. **Weights.** A tap answer weighs 2/3 and a constructed answer weighs 1.
4. **Prerequisites.** An answer that a manifestation's prerequisite predicts with the same code is
   "shared". It counts for the later manifestation only once that prerequisite is in place:
   - 2 right answers on 2 different probes of the prerequisite's own;
   - one of them constructed;
   - all of them after the last answer there that fits the prerequisite's own gap;
   - and the prerequisite does not itself read likely or persistent.
5. **Stages.**
   - **No conclusion**: fewer than 2 fitting answers.
   - **Possible**: 2 fitting answers on different questions.
   - **Likely**: all of these:
     - fitting weight at least 2;
     - at least 2 different probes;
     - every rival separated;
     - no conflict and no contradiction;
     - at least 2 different days.
   - **Persistent**: likely, on 3 days.
6. **Rivals.** The rivals are those the taxonomy lists, plus guessing on choices and the
   language of the question (LANG-001).
   - When a probe's `predicts` has no entry for them:
     - guessing predicts `"any"` on a tap probe and `"other-wrong"` on a constructed one;
     - LANG-001 predicts `"correct"` on low-reading probes and `"any"` on the others.
   - A rival is separated only by a counted fitting answer it does not predict (`"any"` predicts
     everything). A right answer never separates a rival.
   - A fitting answer that every rival also predicts is "not discriminating". It does not count
     towards any stage.
   - So tap answers alone never separate guessing.
7. **Conflict, contradiction, resolution, not supported.** Policy items 9 to 12 apply literally.
   Note in particular:
   - right answers after the last fitting answer never cause a conflict;
   - the clock for "resolved" and "not supported" starts at the last answer showing a code the
     manifestation predicts, counted or not (shared with a prerequisite, not discriminating, or
     a code another manifestation owns, on any probe);
   - "resolved" needs 3 right answers on targeted questions after that point:
     - one of them constructed;
     - from 2 probes;
     - on 2 days;
     - with no wrong answer on the manifestation's own questions since. Answers that do not
       count (supported ones, including non-fitting wrong answers straight after teaching) are
       ignored here too.
8. **Language.**
   - LANG-001 (the language of the question) and OPS-001 (operation selection) take their stage
     only from the contrast sets. Their stage is the contrast stage when the contrast explanation
     belongs to them, and "no conclusion" otherwise.
   - A "mathematical vocabulary" finding is reported only in the case's `language` field. The
     WP-001 stage comes from WP-001's probes alone.
   - Sets above the child's grade are never read.
   - One set gives at most "possible".
   - "Likely" needs the same explanation in 2 sets on 2 days, with fewer than half as many sets
     showing "no language difference".
   - When no set points to a language explanation (only "the mathematics", "no language
     difference" or incomplete sets), the expected language is `{"explanation": null, "stage": "no
conclusion"}`.
9. **Origin.** Give an expected origin for each prerequisite link of a manifestation that has at
   least one counted fitting answer, or one shared answer. The origins are defined in policy section 3. Never "prerequisite gap" from coexistence alone. When the manifestation also has fitting
   answers that the prerequisite does not predict, the origin is "both present". With only one
   answer (counted or shared) in the later manifestation, the origin is "undetermined".
10. **stillDeveloping** is true exactly when the child's grade is at or below the manifestation's
    `stillDevelopingUntilGrade`.

## What to write

Write 30 cases, S501 to S530, across Grades 1 to 7 and all thirteen manifestations. Each case has:

- a scenario letter;
- a grade;
- observations;
- the expected stages.

Cover the following scenarios:

- **a.** Two or three difficulties at once, including a prerequisite and its dependant.
- **b.** Contradictory evidence, including a wrong answer on a manifestation's own control
  question.
- **c.** Prerequisite reasoning. Include at least 2 cases of each origin: current concept,
  prerequisite gap, both present and undetermined.
- **d.** Isolated slips and guessing on taps.
- **e.** Supported success: hints, examples, familiar questions, answers straight after teaching,
  and a helped first sight followed by an unhelped retry.
- **f.** Recurring difficulties after teaching, and persistent ones.
- **g.** Resolution earned, resolution premature, and "not supported" (with and without any
  fitting answer).
- **h.** Language. Include contrast sets showing each of these:
  - reading comprehension;
  - mathematical vocabulary;
  - language of the story;
  - operation selection;
  - the mathematics;
  - no language difference.

  Include at least 2 cases that reach "likely" and at least 2 with mixed sets.

- **i.** Foundation Phase suitability and stillDeveloping.
- **j.** Questions above the child's grade, and quarantined questions.
- **k.** Profile cases for diagnostic efficiency (at least 5; see below).
- **l.** Rivals not separated: for example EQ-001 and EQ-002, DEC-001 and DEC-002, or tap-only
  evidence.

The balance of expected stages:

- at least a third of the expected readings are positive (likely or persistent);
- at least a third are open (no conclusion or possible);
- the rest are resolved or not supported.

That way a reader that never concludes anything scores badly, and so does one that concludes too
much. You are writing a test set, so do not tune the cases to any reader.

For each case, list an expected reading for every manifestation that has any counted, shared or
contradicting answer, or that the case is about. Each expected reading has one `stage`, which is
what the policy gives literally. Add a one-line `why` wherever the reading turns on a subtle rule.

## Formats (exactly)

Observation:

```json
{"day": 3, "probeId": "<probe id>", "questionKey": "s501-1", "response": "correct" | "<code>" | "other-wrong",
 "facts": {"attempt": "first" | "after_help", "hintBefore"?: true, "exampleBefore"?: true, "afterTeaching"?: true, "familiar"?: true}}
```

- Days are whole numbers from 1 to 30, each a different calendar day.
- Within a day, observations happen in array order. Contrast answers on the same day come after
  that day's observations.
- Use a new `questionKey` for each different question. Repeat a key only to show the same question
  again.

Contrast answer (optional, per case):

```json
{"day": 2, "set": "<set id>", "representation": "numeric" | "visual" | "everyday" | "read-aloud" | "written",
 "response": "correct" | "OPS_WRONG_OPERATION" | "other-wrong", "facts": {...as above}}
```

A representation counts at its first sight in that set only.

Profile (optional, scenario k):

```json
"profile": {"responses": {"<probe id>": "<response>"}, "target": {"<manifestation id>": "<stage>"}}
```

`responses` is how this simulated child answers ANY new question on that probe (unlisted probes:
`"correct"`). After the case's observations, the evaluator questions the child further:

- up to 4 more sittings, one per new day;
- 2 questions per sitting;
- each question a new one.

The target is the set of stages that this child's true profile should reach. Make it reachable in
that budget by a well-chosen sequence of questions at or below the child's grade.

Output: write ONE file, `cases.json`, in the output folder you are given:

```json
{"label": "simulated, AI-written held-out cases set 5 (r2); not teacher-reviewed",
 "cases": [ {"id", "scenario", "grade", "observations": [...], "contrastAnswers"?: [...],
   "expected": {"<MANIFESTATION-ID>": {"stage", "stillDeveloping": bool, "origin"?: {"prerequisite": "<id>", "origin": "current concept" | "prerequisite gap" | "both present" | "undetermined"}, "why"?}},
   "language"?: {"explanation": "reading comprehension" | "mathematical vocabulary" | "language of the story" | "operation selection" | null, "stage": "no conclusion" | "possible" | "likely"},
   "profile"?: {...} } ],
 "policyAmbiguities": [...], "taxonomyProblems": [...]}
```

Also list every policy wording you found ambiguous, and how you resolved it.
