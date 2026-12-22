# Educational Brain: teaching on the same day (engine v4.5, 22 December 2026)

Founder (22 December 2026): Wraggies asks too few questions per day and teaches too late. Local
and preview only; not approved for real learners (`TEACHING_V45`, refused in production).

## What caused the delay (before v4.5, at commit 4a03c10)

The founder's case, reproduced in `src/learning/engine/same-day.db.test.ts`: a Grade 2 child
answers the tens-and-ones questions wrong. Day 0: 2 tens questions and one counting follow-up.
Day 1 and day 2: the same again. The first explanation came on **day 2, after 9 check-up
questions over 3 days**.

| #   | Where (file:line at 4a03c10)                                                | Rule                                                                                                                    | Effect                                                                                   | Frozen?                                |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | `store.ts:346,491` with `evidence.ts:56` (`RULES.some`: 5 answers, 2 days)  | A skill-gap journey needs the label "needs help"/"still learning", which needs answers on 2+ days                       | No teaching on day 0 or day 1; the main delay                                            | `evidence.ts` yes; `store.ts` no       |
| 2   | `checkup.ts:60` (`QUESTIONS_PER_SKILL = 2`), `checkup.ts:287` (one a day)   | Two questions per skill, one check-up a day                                                                             | 5 answers take 3 days                                                                    | no                                     |
| 3   | `checkup.ts:949,1348`                                                       | A follow-up only after a first answer, never after a follow-up; with no mix-up it goes to the EARLIER skill, at the end | The observed skill is dropped; the next questions are other kinds (the "word questions") | no                                     |
| 4   | `rules.ts:47` (`afterExplain` 2 a day over 2 days), `policy.ts:404,412,217` | After a lesson only 2 questions that day; each round and explanation B start on a later day (`nextDay`)                 | "Another way" comes 2 or more days later                                                 | v4.3 values yes (kept); `policy.ts` no |
| 5   | `sitting.ts:357`, `sitting-rules.ts:47` (I3 F5)                             | One engine sitting per journey per South African day                                                                    | A keen child is sent away until tomorrow                                                 | no                                     |
| 6   | `policy.ts:514` (v4.4 pause), open questions 276/277                        | A, B, then pause; check "not sure" restarts a 6-question block                                                          | Not a delay; unchanged, still for the founder                                            | no                                     |

## What v4.5 does (`src/learning/engine/same-day-rules.ts`, `policy.ts` where `S` is set)

v4.5 = v4.4 + `sameDay`. No v4.3 or v4.4 value changes; journeys keep the rules they started with.

1. **Check-up:** a wrong or "not sure" answer is followed at once by another question on the
   SAME skill in another form (Foundation Phase 2, others 3), then the earlier skill. A right
   answer adds none, so one slip costs one question and starts nothing.
2. **Start today:** the first episode may start when the skill has 3+ answers in 2+ kinds, under
   half right. Stored as observed (`not_enough_evidence`), never a label or mix-up (decision 268).
   After a finished episode the full rule applies again; after a pause the skill rests 14 days.
3. **First session:** lesson A, guided practice with help (2 in Foundation Phase, 3 otherwise),
   then 3 questions "after teaching": 3 of 3 right stops; 2 of 3 asks one more (3 of 4 helped);
   otherwise stop. The decision note says "after teaching, the same day: not yet shown alone".
4. **Another way today:** if A did not help, B is offered in a new sitting the same day (a break;
   the end screen says "carry on today"), unless the child chose "not sure" twice in a row: then
   B waits for another day. At most 3 engine sittings a day; a sitting left open resumes.
5. **Never decided from one session:** if A and B were both given and checked on one day, the
   next day starts with fresh questions after teaching; only then the v4.4 step back or pause.
6. **Unchanged:** practice and checks alone once a day and never on a lesson day; "can do it alone"
   from check blocks on 2+ later days; memory checks 7 and 21 days after it; transfer; 2-of-3
   (decision 273) only for resuming. Practice-phase sittings stay one a day.
7. **Parent:** four lines in English and Afrikaans (`sameDaySteps`): seen (counts, "not a label"),
   teaching given, first sign after teaching ("not yet learnt"), lasting understanding.

Founder's case after: **day 0, 4 tens questions and 1 counting question (5 in all), then the
lesson, practice and the check after teaching** in the same session: the explanation after 5 questions, the
session over after 10 (v4.4: after 9 questions on day 2). D2, D3 and Grade 6 fractions skill gaps: taught on day 0 (v4.4: not yet started).

## Review fixes (22 December 2026)

- The parent is told "a grown-up could help" only after answers on a day AFTER the last lesson.
- Two "not sure" after a lesson: recorded as "not shown yet (child unsure)", never "did not
  help"; the next explanation comes another day; such a round never leads to a pause.
- A journey needs at least one real wrong answer; "not sure" alone never starts teaching.
- Check-up: after a wrong answer showing a mix-up, a same-skill question that can show it again;
  then the earlier-skill or mix-up probe; one follow-up is kept for every later weak skill.
- No practice or check within 6 hours of a lesson sitting (BRAIN_RULES.afterTeaching, read only).
- Parent lines: real check-up dates, "not sure" counted apart, the lesson's date, "still fresh"
  only for a same-day check.
- At the daily limit the check-up panel says "carry on tomorrow" instead of its button; no
  extra practice at the limit or during the rest after a lesson.
- After an unsure round the step back is still offered; only the "A and B did not work" claim
  and the pause are left out.
- **Teacher review** (first guesses, data in `same-day-rules.ts`; open question 279): daily
  limit **25** (Grades 1-3) and **35** (Grades 4-7), check-ups included; check-up follow-ups at
  most 2/3/3 per skill and 6/8/8 in all, so the earlier-skill or mix-up probe comes after 3
  (Foundation) or 4 wrong in a row; a sitting counts as up to 7 questions; the 6-hour rest;
  whether "not sure" counts towards the "under half right" start rule; the unsure step back;
  all Afrikaans wording. Parent screens are English today: the Afrikaans parent lines are
  ready (`journeyForParent(..., "af")`) but not shown until parents can choose a language.

## Personas (same-day.db.test.ts, policy.v45.test.ts)

Repeatedly struggles: A and B on day 0, a fresh look on day 1, then the parent is told; no third
lesson, no new episode the next day. Guesser: no "can do it alone" in 10 days. Occasional
mistake: no teaching. Quick improver: first sign on day 0, "can do it alone" on day 2 or later.
Another way: A then B on day 0, B credited. Stops and resumes: same sitting, nothing lost.

## Not done, needs a decision

- **Grade 6 fractions mix-up journeys** still need a "likely" mix-up: 2+ sightings on 2+ days
  (`evidence.ts:60`, frozen). v4.5 already teaches the observed skill gap on day 0 without a
  label; a same-day mix-up journey would need a founder-authorised change to that frozen rule.
  Not requested: the skill-gap route covers the founder's case without touching it.
- Fractions keep v4.3 by default; v4.5 only with `TEACHING_V45` (with draft content).
- No time cap: the engine has no clock; length is capped by questions (6 or 7 a sitting).
- Open questions 276 and 277 are unchanged.

## How data-driven journeys plug into v4.5 (for the rc/journeys builder)

1. A journey pack gets v4.5 by listing `ENGINE_RULES_V45` (with `entryQuestions: 0`) as
   `sameDayRules` and in `ruleVersions`; the generic loader can do this for every pack.
2. The knobs are data in `SAME_DAY_V45`: `sittingsPerDay`, `guidedAfterLesson[band]`,
   `afterTeaching.{min,max[band],right,share}`, `notSureInARow`, `checkup.{followUps[band],answers,kinds,below}`.
3. A journey file may name a policy version (`"v4.5"`); do not copy the numbers into JSON.
4. Band comes from the pack's first grade (`bandOf`), fixed per journey (`optionsOf`).
5. A pack needs lessons A and B; `afterTeachingVerdict` decides each round.
6. Guided-practice and "after teaching" questions come from `choose()` with purposes
   `practice` and `after-explain`; packs need enough fresh forms for 4-7 questions a sitting.
7. Parent lines need nothing from the pack (`sameDaySteps` reads the engine's own record).
8. Tests: copy the persona walk in `same-day.db.test.ts` for each new journey.
