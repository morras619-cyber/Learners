# Difficulty reader: evidence policy r2 and scoring policy (MIF2 r2)

Status: written at the founder's request (20 December 2026). It is frozen with the r2 reader before
held-out set 5 is commissioned (`data/simulation/difficulty/freeze-r2.sha256`). Every threshold
here is a **proposal for teacher review**, not a validated rule. Everything is simulated, AI-written
and AI-checked. Nothing is active, and nothing is shown to a child or a parent.

Freeze r1 (`src/teaching/difficulty/hypotheses.ts`, the r1 taxonomy and the r1 scorer) is kept
unchanged, together with its held-out results and adjudication records. The r1 results describe r1
only. Any later score on sets 1 to 4 is a **development result**.

## 1. What the reader reads

The r2 taxonomy has five levels:

- **underlying difficulty**: the reason;
- **manifestation**: how the reason shows in one topic and grade range;
- **error pattern**: an observable wrong answer, owned by one manifestation or rival;
- **diagnostic evidence**: a probe, which is an item family. The same question with other numbers
  is the same probe;
- **teaching intervention**.

The reader gives one stage per manifestation. Several stages can be open at once.

## 2. Evidence policy r2

The policy reads only first, independent answers.

1. **First sight only.** Each exact question (`questionKey`) counts once, at the child's first
   sight of it. It is marked as seen before anything else, so a helped first try leaves a later
   unhelped retry uncounted.
2. **Independence.** Hints, worked examples, help, a familiar question, a supported activity or an
   answer that was said aloud make an answer supported. Supported answers do not count. The one
   exception comes from MIF1.2: a wrong, fitting answer whose only support is "straight after
   teaching" still counts. A right answer straight after teaching never counts.
3. **Eligibility.** Questions in quarantine never count. Questions that are not eligible in the
   current mode never count. In live mode, a question is eligible only if all five validation
   checks are teacher-approved, and no question meets that today. Questions above the child's
   grade never count, and they are never proposed. The grade means the probe's grade only.
4. **What fits.** Only a named error code fits, and only for the manifestation that owns it.
   "other-wrong" never fits any difficulty. An answer can still fit a manifestation when the
   question belongs to another one.
5. **Taps.** A tap weighs 2/3 of a constructed answer. "Weight 2" means two constructed answers,
   or three taps, or one constructed answer and two taps.
6. **Prerequisites are not rivals.** An answer that a prerequisite predicts with the same code is
   "shared". It counts for the later manifestation only once the prerequisite is shown to be in
   place (section 3). Until then it stays recorded and visible.
7. **Rivals.** The rivals are the taxonomy's declared rivals, plus guessing on choices and the
   language of the question (LANG-001). A low-reading question predicts a right answer for
   LANG-001, and a high-reading question predicts any answer. A rival is separated only by a
   counted fitting answer that it does not predict. A right answer never separates a rival, so
   a right answer can never raise a stage (independent review of r2). A one-off slip is ruled out
   only by enough fitting answers (rule 8).
8. **Stages.**
   - **No conclusion**: fewer than 2 fitting answers.
   - **Possible**: 2 fitting answers on different questions. One sitting is enough for this.
   - **Likely**:
     - fitting weight at least 2, on at least 2 different probes;
     - every rival separated;
     - not conflicting and not contradicted;
     - on at least 2 different South African calendar days. Consecutive days count.
   - **Persistent**: likely, on 3 different days.
9. **Conflict.** Right answers on targeted questions, up to the last fitting answer, may weigh as
   much as the fitting answers. The stage is then capped at "possible". Right answers after the
   last fitting answer never cause a conflict; they are the question of resolution.
10. **Contradiction.** A wrong answer on one of the manifestation's own questions, where it predicts
    a right answer, is something it does not explain. If such answers weigh at least half as much
    as the fitting ones (taps weighted), the stage is capped at "possible". Nothing is deleted.
    Another manifestation's questions never contradict it.
11. **The clock for 11 and 12** starts at the last answer showing a code the manifestation
    predicts, whether or not it was counted (shared with a prerequisite, not discriminating, or a
    code another manifestation owns). Otherwise a child's latest wrong answers could be ignored.

    **Resolved.** All of these must hold:
    - the pattern reached "likely", judged on the evidence up to its last fitting answer;
    - since then, 3 right answers on targeted questions. This is a count, not a weight. One of
      them is constructed, they come from 2 different probes, and they fall on 2 different days;
    - since then, no counted wrong answer of any kind on the manifestation's own questions
      (supported answers, including non-fitting wrong answers straight after teaching, do not
      count here either).

    A contradiction since the last fitting answer is such a wrong answer, so it also blocks
    "resolved".

12. **Not supported.** This applies only to a pattern that never reached "likely". Since the last
    fitting answer (or at all, if nothing ever fitted):
    - 2 right answers on targeted questions;
    - on 2 different probes, on 2 different days, one of them constructed;
    - weighing more than what fitted.

    A "possible" pattern that is later disproved takes this route. Contradictions do not block it.

13. **Short of resolution.** Right answers that fall short of resolution never lower "likely" or
    "persistent". They are reported.
14. **Normal development.** Where the taxonomy marks the pattern as normal development for the
    grade, the stage is unchanged and the teaching stays provisional.
15. **Language.** LANG-001 (the language of the question) and OPS-001 (operation selection) are
    read only through the controlled contrast sets, never from single questions. The reading-load
    pattern is only a lead to try the contrast sets.
16. **Never a cause, never a condition.** `confirmed` and `causeEstablished` are always false. Only
    mathematical and language explanations are named.

## 3. Prerequisite reasoning (origin)

A prerequisite link exists only where the taxonomy declares it, and it must follow a path in the
MIF1 skill map (tested).

- **In place**: on the prerequisite's own questions, 2 right answers on 2 different probes, one
  constructed, all after the last answer there that fits its gap, and the prerequisite does not
  itself read likely or persistent. An old gap answer does not block it for ever.
- **Origin** of a manifestation that has fitting or shared answers:
  - **current concept**: the prerequisite is in place;
  - **prerequisite gap**: the prerequisite is likely or persistent, and every answer seen is
    also what the gap predicts;
  - **both present**: the prerequisite is likely or persistent, and the manifestation also has
    answers of its own that the gap does not predict;
  - **undetermined**: none of these, or the later topic has only one answer so far (one answer
    is never enough to say where a difficulty comes from). Where the prerequisite has not been
    checked, the reader names the most informative eligible question on it at or below the
    child's grade.
- Coexistence is never read as causation. A causal claim needs an intervention test: teach the
  prerequisite, then re-check the manifestation with the child's own answers.

## 4. Contrast sets (language)

A set asks the same subtraction in five ways:

- numeric;
- picture with everyday words, heard;
- everyday words, heard;
- the mathematical term, heard;
- the same text with the term, read by the child.

The set must pass the code checks in English and Afrikaans before use:

- same numbers;
- answer and wrong-operation answer recomputed;
- no form shows its answer;
- term present only where intended;
- word counts within 5;
- picture labelled, not countable;
- the forms without the term contain no comparison or operation words (whole words; a split
  verb such as "bly … oor" counts).

A set is read only if it is eligible in the mode and not above the child's grade. In live mode
nothing is read (no set is teacher-reviewed).

The decision table is in `src/teaching/difficulty/r2/contrast.ts`. One set gives at most
"possible". "Likely" needs the same explanation in 2 sets on 2 days, with fewer than half as many
sets showing no language difference.

## 5. Next question

The reader picks the question with the highest expected information gain over the explanations
still open, with equal weight on each. On a tie it prefers, in order:

1. a constructed answer;
2. low reading;
3. a question not asked before;
4. the earlier question in the taxonomy's order.

A question with no gain is never proposed.

## 6. Scoring policy (fixed before set 5)

Each expected reading has exactly one expected stage, the author's reading of this policy.
Disagreements are recorded and may later be adjudicated. An adjudicated score is reported
separately, as such, and never replaces the original run.

| Measure                    | Definition                                                                                                                                                                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exact stage                | reader stage equals expected stage                                                                                                                                                                                                            |
| Precision                  | TP / (TP + FP), positive = likely or persistent                                                                                                                                                                                               |
| Recall                     | TP / (TP + FN)                                                                                                                                                                                                                                |
| False-positive rate        | FP / (FP + TN): positives among readings expected not positive. **The 5% target is judged on this.**                                                                                                                                          |
| False discovery proportion | FP / (TP + FP) = 1 - precision: the share of positive conclusions that are wrong. Reported separately; the 95% precision target bounds it at 5%                                                                                               |
| Appropriate uncertainty    | expected no conclusion or possible, and the reader also open                                                                                                                                                                                  |
| Coverage                   | expected definite conclusions (likely, persistent, resolved, not supported) that the reader also reached with a definite stage, and the share of all readings with a definite stage                                                           |
| Resolution                 | expected resolved reached; premature "resolved" counted                                                                                                                                                                                       |
| Development                | stillDeveloping matches; proposed questions above the child's grade (must be 0)                                                                                                                                                               |
| Efficiency                 | answers per case; "possible" readings with an informative next question; on profile cases, whether adaptive questioning reaches the target stages within 4 sittings of 2 questions, and in how many questions, against a fixed taxonomy order |
| Prerequisite reasoning     | origin agreement; coexistence read as a gap (expected "both present", got "prerequisite gap"); causal claims (must be 0)                                                                                                                      |
| Language                   | contrast explanation and stage agreement                                                                                                                                                                                                      |

Provisional engineering targets (founder; internal and aspirational, **not** evidence of
effectiveness):

- precision at least 95%;
- recall at least 85%;
- false-positive rate at most 5%;
- appropriate uncertainty at least 95%.

Coverage is always reported beside them, so that withholding every conclusion cannot look precise.

## 7. What these numbers are

Synthetic validation is the agreement between this reader and an AI-written case set that follows
this policy. It is not diagnostic validity with children, and not educational effectiveness. AI
review (agents checking the work) is not teacher review. The three are reported separately and
never merged.
