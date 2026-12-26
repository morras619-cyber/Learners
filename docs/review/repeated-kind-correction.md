# One kind of question wrong again and again: a proposed correction (open question 452)

26 December 2026. **Built, switched off, not approved.** Simulated children only: this shows what the
software does. It proves nothing about real children. The problem: `docs/review/journey-blind-spot.md`.

## The rule

1. A kind of question missed on **two different days** (alone, first try) is "open" until the child gets
   it right alone in a check.
2. While a kind is open, "can do it alone" is not said. The kind is asked **once more**, in a new form, alone.
3. Right: "can do it alone" may be said the same day. Wrong: that kind is taught first, with a worked example
   of it, on another day. Then it is checked again.
4. Still wrong: the explanation the child has not had yet, once. Still wrong: a grown-up is asked to help.
   If an earlier idea is missing, that comes first, as today.

One slip, two slips on one day, and slips on different kinds are forgiven, as now. The numbers (two days, one
more question) are **proposals** for the founder and a teacher (`PROPOSED_REPEATED_KIND`).

Stopping, resting and consent win. No more than two of these questions are asked in a day, and none after a
miss. A child who stops gets nothing more that day; the same question waits. If no new question of the kind is
left, "can do it alone" is not said.

Switch: `B51_REPEATED_KIND`, off everywhere; production refuses it. It needs `B51_SLICE1` and is refused with
`B51_TRANSFER` (not tested together). New journeys get their own rules version, `v4.3-b51-kind`; journeys under
way keep theirs. Nothing new is stored about a child.

## Results, off and on

`scripts/review/repeated-kind.ts 100`: the same made-up child, with the rule off and on. First number: the 14
draft journeys. Second: Grade 6 fractions. About 1 400 to 2 000 pairs per cell.

| Child                                           | Wrongly called able, off | Wrongly called able, on | Able children held back by the rule | Extra questions, whole journey | Extra days, whole journey |
| ----------------------------------------------- | ------------------------ | ----------------------- | ----------------------------------- | ------------------------------ | ------------------------- |
| 1. Understands                                  | 0 / 0                    | 0 / 0                   | 0 / 0                               | 0 / 0                          | 0 / 0                     |
| 2. Slips 1 in 20                                | 0 / 0                    | 0 / 0                   | 0 / 0                               | 0 / 0.1                        | 0 / 0                     |
| 2b. Slips 1 in 10                               | 0 / 0                    | 0 / 0                   | 0.1% / 0.2%                         | 0.7 / 0.4                      | 0.2 / 0.1                 |
| 3. Always wrong on one kind                     | **74.1% / 51.0%**        | **1.2% / 3.6%**         | -                                   | 15.1 / 6.0                     | 4.6 / 2.0                 |
| 3b. Wrong 4 times in 5 on one kind              | 90.9% / 72.0%            | **63.0% / 51.9%**       | -                                   | 10.8 / 6.5                     | 3.0 / 1.9                 |
| 3c. As 3, but learns the kind when it is taught | 74.1% / 51.0%            | 1.2% / 3.6%             | -                                   | 15.5 / 7.2                     | 3.9 / 1.8                 |
| 4. An earlier idea is missing, then learnt      | 0 / 0                    | 0 / 0                   | 4.3% / 2.3%                         | 4.1 / 2.0                      | 1.0 / 0.5                 |
| 4b. An earlier idea is missing, never learnt    | 0 / 0                    | 0 / 0                   | -                                   | 0 / 0                          | 0 / 0                     |
| 5. Right only with help                         | 0 / 0                    | 0 / 0                   | -                                   | 0 / 0                          | 0 / 0                     |
| 6. Understands, then forgets                    | 0 / 0                    | 0 / 0                   | 0 / 0                               | 3.3 / 1.6                      | 0.7 / 0.3                 |
| 7. Cannot use it in a new situation             | 0 / 0 (see below)        | 0 / 0 (see below)       | -                                   | 0 / 0                          | 0 / 0                     |
| 8. Bad days, stops                              | 0 / 0                    | 0 / 0                   | 0.6% / 0.1%                         | 2.8 / 1.9                      | 0.5 / 0.4                 |
| 9. Comes once in ten days, one kind wrong       | 34.6% / 14.8%            | 1.2% / 1.8%             | -                                   | fewer                          | fewer                     |
| 9b. Three sittings only                         | 0 / 0                    | 0 / 0                   | -                                   | 0 / 0                          | 0 / 0                     |

"Kinds not noticed" (child 3): from 60 to 1 of 81 in the draft journeys, and from 28 to 2 of 55 in Grade 6
fractions. (57 in the earlier page: that used the v4.4 rules.)

**Is the parent's message true?** Counted: how often a parent was told something untrue about the child.

| Child                       | Off           | On            |
| --------------------------- | ------------- | ------------- |
| 3. Always wrong on one kind | 74.1% / 55.9% | 1.2% / 3.6%   |
| 3b. Wrong 4 times in 5      | 91.5% / 74.6% | 63.5% / 52.9% |
| 6. Forgets                  | 11.0% / 9.6%  | 11.5% / 9.7%  |
| 8. Bad days                 | 8.0% / 7.5%   | 7.5% / 7.1%   |
| 9. Once in ten days         | 34.6% / 14.8% | 1.2% / 1.8%   |
| All others                  | 0             | 0             |

With the rule on, a grown-up is asked to help child 3 in 69.1% / 51.8% of journeys (off: 1.2% / 10.0%). The
others end at the six-week limit with "not yet". The new sentences say that _one kind of question_ goes wrong.
They are drafts, in English and Afrikaans.

## What did not work

- **A child who is wrong four times in five is still called able in more than half of the journeys.** One lucky
  right answer closes the kind. Asking **twice** instead of once lowers this from 63.0% / 51.9% to 32.1% / 25.5%.
  The price: a careful child who slips once in ten then answers 2.0 more questions instead of 0.7 (draft
  journeys), and 0.5% instead of 0.1% are held back. For child 4 that share grows from 4.3% / 2.3% to 6.4% / 7.0%.
- **The kind that is still missed** in the draft journeys is in `grade6-decimals`. With seven kinds it is asked
  alone only once before "able", so it cannot be missed on two days. That needs a change in the content or in
  how kinds take turns, not in this rule.
- **Some children who learnt an earlier idea are held back** (4.3% / 2.3%), mostly in Grade 1 adding to 5. So few
  sums exist there that no new one is left.
- **Forgetting (6) and bad days (8)** already gave untrue sentences before this rule. It does not solve that.
- **Transfer (7)** is not checked by these rules. "Able" says nothing about new situations, so the 0 is not
  evidence that this child is safe.

## Limits

- **In the app this can reach only Grade 6 fractions.** The 14 draft journeys run on the v4.4 rules there. Here
  their questions were run with these rules, by simulation only. They keep the problem until they move over.
- The made-up children follow simple patterns. Real children tire, guess and change their minds.
- The builder ran these tests. No independent reviewer has looked yet.
- A longer journey uses up more questions of a small set. In the app, a sitting with no new question left stops
  with an error. That risk is not new; this rule makes it slightly more likely (1 in 2 025 for child 3b).

## Decisions needed

- **Founder:** may this rule be used, once reviewed?
- **Teacher:** are two days right? Is one more question enough, or two? Are the parent sentences right?
