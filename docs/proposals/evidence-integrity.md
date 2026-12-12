# Proposal: evidence from corrected questions (open question 180)

Status: **proposal for the founder's decision. Nothing here is implemented.** Founder request,
12 December 2026: distinguish marking corrections from misconception-label corrections; keep
historical answers; make sure invalid evidence cannot silently influence future mastery,
diagnoses, teaching journeys, recommendations or parent reports.

Principle (docs/learners-philosophy.md): measurable learning, honest evidence, and "we don't
know yet" when the evidence is thin. An answer judged by a wrong key is not evidence about the
child.

## 1. Two kinds of correction

|                                                       | Marking correction                                                  | Misconception-label correction                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| What was wrong                                        | The key: answer, accepted answers, options, format, objective       | Only what a wrong option is taken to show (`mixUps`)                   |
| Examples                                              | Grade 5 NST, 9a2299f (e.g. answer true -> false; option b replaced) | Grade 6 NST, a3bfe7d (same prompt, options and answer; labels changed) |
| Old answers' "right / wrong" (`isCorrect`)            | **May be wrong**                                                    | Still valid                                                            |
| Old answers' misconception code (`misconceptionCode`) | May be wrong                                                        | **Wrong**                                                              |
| Wording-only replacement (for completeness)           |                                                                     | Nothing invalid; nothing excluded                                      |

Each answer stores, at the moment it is given, the question id, right or wrong, the
misconception code and a snapshot of what was shown (`app.attempts`, `app.help_tries`,
`app.practice_test_answers`). Nothing re-marks old answers later. So a correction never changes
an old row by itself: the old row keeps meaning what the old key said. That is good for history
and is exactly why future conclusions must know to discount it.

## 2. Where old answers can still influence things today (code inventory, 12 December 2026)

No reader of stored answers currently checks whether the question was retired or corrected.
Tap-question answers carry a question id only in topic practice and practice tests; check-ups,
skill practice and teaching journeys use generated items (no question id), so they are not
affected by tap-question corrections.

Affected by **marking** corrections (`isCorrect`):

- progress levels (`Mastery`, computed in `src/practice/session.ts` when an answer is saved),
  and everything that reads them: parent progress page and weekly summary
  (`src/lib/dashboard.ts`), "ready for the test" cards and notifications (`src/exams/ready.ts`,
  `notify.ts`), study plans (`src/lib/study.ts`), the child's daily mission
  (`src/missions/mission.ts`), the mastery-challenge offer and stars
  (`src/practice/activities.ts`), starting difficulty;
- XP for "weak topic improved";
- practice-test totals and the parent's test report (`src/exams/practice-test.ts`);
- "Help tonight" choosing recently wrong questions first (`src/exams/help-tonight.ts`): harmless,
  a retired question is never offered again.

Affected by **label** corrections (`misconceptionCode`):

- "Help tonight": the "watch out for" note counts the child's codes from all recent answers with
  no filter, so a wrong label from an old answer can become the parent's advice;
- the practice-test report's mix-up tally;
- the parent journey "observations" (`src/learning/engine/store.ts`, `parentJourneys`) match
  answers by code; tap-question answers could match if codes overlap (to confirm with a test).

Data export lists every answer, which is correct (it is the child's data); it does not mark
answers to corrected questions.

Today's exposure: the local copy of the hosted preview database shows **0 answers** on all eight
replaced questions (Grade 5 and Grade 6). The hosted preflight will confirm this for the real
preview database. Only made-up data exists there.

## 3. Proposed policy

1. **History is never rewritten.** No answer row is changed or deleted because of a correction.
   Exports keep everything and add a plain note on affected answers ("this question was later
   corrected").
2. **Every replacement says what kind it is.** A `superseded` entry gets a required `kind`:
   `marking`, `label` or `wording`. The marking lock (docs/deployment-safety.md, S1) checks the
   kind against what actually changed (a `label` replacement may only differ in labels and
   wording), so the kind cannot be mislabelled.
3. **The database remembers corrections.** One small, append-only record per corrected question:
   old question, new question, kind, reason, date, content version. (A schema change: needs
   approval and a data-inventory entry; it holds no child data.)
4. **Future conclusions discount invalid evidence**, in one shared place (the evidence filter),
   so every reader applies the same rule:
   - `marking`: answers to the old question do not count as right or wrong anywhere (progress,
     readiness, plans, missions, offers, XP, mix-ups). They still count as "the child practised"
     (time, activity), which stays true.
   - `label`: right/wrong still counts; the misconception code is ignored everywhere.
   - `wording`: nothing is discounted.
5. **Stored progress is recalculated, not edited.** When a correction is imported, progress levels
   of the affected children and objectives are recalculated from the remaining evidence, in the
   same import, with an audit entry. If too little evidence remains, the level falls back to "we
   don't know yet", never to a guess, and never to "struggling" (one-session rule kept).
6. **Past reports stay as they were shown**; new views use the corrected evidence. A finished
   practice test keeps its original total and shows, on that test only, "one question was later
   corrected and is no longer counted in our conclusions", if a marking correction touched it.
7. **Parents are told only when something they saw changes.** If a recalculation changes a
   level or a "work on next" the parent has seen, the next report says so once, in plain words.
   No note when nothing visible changed. (Wording for the parent-experience review.)
8. **Teaching journeys and diagnoses** never start from, or continue on, evidence the rule
   discounts. Today they do not use tap-question answers; a test keeps it that way.
9. **Reviewed questions** are corrected only by an admin decision (unchanged), and the same
   rules apply once the correction is recorded.

## 4. Tests that would prove it (before anything is switched on)

- A label correction: "Help tonight" and the test report never show the old code; the answers
  still count for progress.
- A marking correction: progress recalculated without the old answers; a learner with too little
  evidence left shows "not enough evidence yet"; XP is not taken away (cosmetic, never
  loss-based: decision below).
- Past practice-test totals unchanged; note shown only on affected tests.
- Export: every answer still present, affected ones marked.
- Family isolation: recalculation touches only the affected children (security test).
- A wording replacement changes nothing.

## 5. Decisions needed

1. Approve the policy in section 3 (or change it).
2. Approve the small schema addition in 3.3 (no child data; data inventory updated).
3. XP already earned from a later-corrected answer: keep it (recommended; rewards are cosmetic
   and the child did nothing wrong) or remove it.
4. Parent note in 3.7: yes or no, and its wording (parent-experience review first).
5. Order: recommended after the hosted preflight and the Grade 6 deployment, and before any
   real family uses the app.
