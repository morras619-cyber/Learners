# Positive improvement check (founder decision, 10 December 2026)

Status: **built and tested, not switched on.** Nothing in the app calls it. Children and parents
see nothing from it. Full figures: `q2-results.md` (made by `scripts/review/q2-improvement.ts`).

## What was built

`src/learning/next/outcomes.ts` follows your order: identify, teach, check alone, confirm
improvement, check retention later. For each identified mix-up it keeps **three separate
conclusions**:

| Conclusion                | Shown when (provisional numbers, `OUTCOME_RULES`)                                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Improvement               | After teaching, none of the latest 4 answers the child gave alone (on 2+ days) showed the mix-up                                          |
| Independent understanding | After teaching, the latest 3 answers alone were all right, on 2+ days and 2+ kinds of question                                            |
| Retention                 | Only after improvement: a later check (6+ days after the last teaching, the app's existing rule) went 2 of 3 right, with no mix-up answer |

Each conclusion is "not checked yet", "not enough evidence yet", "shown" or "not shown", with
the reason in words. The mix-up itself is "not taught yet", "still seen", "not seen since
teaching", or **"came back"** (seen again after improvement was shown).

Rules that always hold:

- **Only the child's own work counts.** The app's one independence rule is used unchanged. A
  right answer after help, with a hint, after "show me how", or on a question seen before never
  counts.
- **One right answer never clears a mix-up.** Every "shown" needs several answers over 2+ days.
- The history of each conclusion is **append-only**: when improvement is shown and the mix-up
  later comes back, both are kept, with their dates.

The same file gives the **four learning outcomes** per skill, each judged separately:

- understanding (conceptual questions);
- independent ability (procedural questions);
- application (word problems);
- retention (a later check).

None of this changes the Learning Brain, its levels or the 80% rule.

## What the simulation showed

Wrong = the made-up learner still truly held the mix-up that day.

| Conclusion                                                     | Development set: said / wrong | Hidden set 1: said / wrong |
| -------------------------------------------------------------- | ----------------------------- | -------------------------- |
| **The rejected rule**: "one right answer after help clears it" | 756 / **11%**                 | 316 / **29%**              |
| Improvement shown (day 4)                                      | 162 / 3.7%                    | 41 / 4.9%                  |
| Improvement shown (day 12)                                     | 571 / 4.6%                    | 178 / 6.2%                 |
| Independent understanding shown (day 4)                        | 24 / 25%                      | 20 / 0%                    |
| Independent understanding shown (day 12)                       | 25 / 4.0%                     | 27 / 7.4%                  |
| Retention shown (day 12)                                       | 62 / 1.6%                     | 45 / 0%                    |

1. **Your rule is right: one right answer after help is not enough.** It was wrong in 29% of
   cases on hidden set 1.
2. **My first improvement rule failed, and was replaced.** That rule was "the mix-up shows less
   often than before teaching", and it was wrong about a quarter of the time. A child who holds
   a mix-up does not show it on every question, so "less often" happens by chance. The rule
   now needs **none of the latest 4 answers alone** to show it. I tried 3, 4, 5 and 6. With 4,
   improvement was found for 86% of the learners who truly dropped the mix-up and kept it
   dropped (within the 12-day calendar), and it was wrong 4–7% of the time.
3. **Improvement, independent understanding and retention really do come apart.** On day 12,
   improvement was shown for 48–60% of identified mix-ups, but independent understanding for
   only 3–7%. Fewer mix-up answers is not the same as getting the questions right alone. This
   is the separation you asked for.
4. **Retention is about the improvement lasting, not the whole skill.** "Retention shown" was
   almost never wrong about the mix-up (1.6% and 0%). But 24–53% of those learners still could
   not do the _whole skill_ alone, for other reasons such as wording trouble or needing help.
   That is why the whole-skill outcomes are separate conclusions.
5. **Most "identified" mix-ups were never really held.** Only 18% (development) and 43%
   (hidden set 1) of mix-ups seen once on the check-up were truly held. For the rest,
   "improvement" only means "not seen again". **Improvement should only be claimed for a
   mix-up the diagnosis concluded "likely"**, never for a single observation. This goes into
   the shadow comparison as a rule.
6. **Evidence is thin within 12 days.** Independent understanding is "not enough evidence yet"
   for about 60% of identified mix-ups on day 12. The tracker says so rather than guessing.

## Limits

- The S1 calendar teaches only on day 1, so "teaching" means practice with hints. Lessons and
  a second teaching round were not simulated.
- Truth comes from the simulated learner. Real children may hold and drop mix-ups differently.
- All numbers are provisional. Nothing here is a claim to a parent.

## Lines for the record

- **Open question:** what should a parent eventually hear when improvement is shown but
  independent understanding is not yet? (Not approved: no parent claims.)
- **Next step (teaching engine):** test a second, different explanation when improvement is
  "not shown" after the first.
