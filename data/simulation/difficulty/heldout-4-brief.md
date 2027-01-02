# Brief: held-out set 4 (MIF2) - fresh, independent test cases

You write synthetic test cases for a maths "difficulty reader". The reader is FROZEN. You never
see its code and its results never reach you. Everything here is simulated and AI-written;
nothing is teacher-reviewed or real learner data. Never infer medical or psychological
conditions; a language difficulty is never a judgement of ability.

Inputs (read only these):
- this brief;
- the taxonomy: taxonomy.json in this folder (10 difficulties, their probes, the wrong-answer
  codes each probe predicts for each explanation, grades, competing explanations,
  prerequisites, development notes). A probe with a "quarantined" field must not be used.

## The policy (the contract you write against)

The stages for each difficulty: no conclusion, possible, likely, persistent, resolved, not
supported. Days are separate calendar days. A "fitting" answer is the wrong-answer code the
probe predicts for that difficulty. Also:

### 10.2 Evidence policy (Wraggies policy, for teacher review)

Adopted after the blinded adjudication (10.4). These are rules, not fixes for individual cases.

- Only a first, independent answer counts. A wrong fitting answer straight after teaching still
  counts as evidence for the difficulty. A right one never counts against it and never resolves it
  (MIF1.2).
- One fitting answer is "no conclusion". Two on different questions make "possible", even in one
  sitting.
- "Likely" needs fitting answers on 2 different days. One sitting never makes a pattern.
- "Persistent" needs 3 different days.
- A wrong answer that a dependent difficulty predicts equally well is evidence for neither. For
  example, a subtraction swap is not place-value evidence.
- A difficulty that rests on another is a consequence of it, not a rival.
- One fitting answer that never became a working hypothesis is set aside ("not supported") only
  by the bar a pattern needs: right answers to targeted questions on 2 different days, one
  constructed, weighing more than what fitted. Right straight after teaching never counts
  (adjudication 3).
- An established pattern is "resolved" only when the evidence since its last fitting answer is
  good enough in four ways: independence (own first answers only, never straight after
  teaching), quantity and quality (3 right answers to targeted questions, one constructed),
  persistence (more than one day) and diversity (at least 2 different questions, not one
  question with new numbers). Adjudicator 3 would accept 2 answers; we keep 3 because a premature
  "resolved" is the worse error, and the threshold is never lowered to improve a score (founder,
  MIF2 review). Open question for teacher review.
- Contradictory evidence weakens without deleting. A wrong answer on one of the difficulty's own
  questions where it predicts a right answer is something it does not explain (for example the
  wording). While such answers weigh at least half as much as the fitting ones, the stage is
  capped at "possible"; the fitting answers stay counted and visible. Another difficulty's
  questions never contradict it, so two difficulties at once do not cancel each other.
- Answers to questions above the child's grade are not difficulty evidence: they show what has
  not been taught yet. They are counted separately and kept out of the stage.
- A question with an incomplete key, picture or numbers is quarantined: never read, never
  proposed.
- Taps count for 2/3 of a constructed answer.
- Questions above the child's grade are never proposed. Where the taxonomy marks a pattern as
  normal development for the grade, teaching stays provisional.

Open question: do two consecutive days count as "over time"?



"stillDeveloping" is true exactly when the child's grade is at or below the grade up to which the
taxonomy's "development" entry for that difficulty says the pattern is still normal.

## What to write

24 cases. Each has an id (T01..T24), a scenario letter, a grade (1-7), observations and
expected stages. Cover:
- (a) two difficulties at once;
- (b) contradictory evidence, including a wrong answer on one of the difficulty's own control
  questions;
- (c) language barriers, which the current taxonomy can barely express. Say so where it
  applies;
- (d) isolated mistakes;
- (e) prerequisite weaknesses;
- (f) supported success (hints, examples, answers straight after teaching);
- (g) recurring difficulties after teaching;
- (h) resolution, both earned and premature;
- (i) Foundation Phase suitability;
- (j) questions above the child's grade.

Include positive cases (likely or persistent) as well as uncertain ones, so that a reader that
never concludes anything scores badly. Cover all 10 difficulties and Grades 1-7.

For each expected difficulty give two things:
- "stage": what the policy above literally gives;
- "teacherStage": what an experienced Grade 1-7 maths teacher would conclude, with a one-line
  "why" whenever the two differ.

You are writing a test set, so do not tune cases to any reader. Also list policy wordings you
found ambiguous, and taxonomy problems.

Observation format (exactly):
{"day": 1, "probeId": "<probe id>", "questionKey": "t01-1", "response": "correct" | "<code>" | "other-wrong",
 "facts": {"attempt": "first" | "after_help", "hintBefore"?: true, "exampleBefore"?: true, "afterTeaching"?: true, "familiar"?: true}}
Use a new questionKey for each different question; repeat a key only to show the same question
shown again.

Output: write ONE file, cases.json, in the output folder you are given:
{"label": "simulated, AI-written held-out cases set 4; not teacher-reviewed", "cases": [ {"id", "scenario", "grade",
 "observations": [...], "expected": {"<DIFF-ID>": {"stage", "teacherStage", "why"?, "stillDeveloping": bool}}} ],
 "policyAmbiguities": [...], "taxonomyProblems": [...]}
