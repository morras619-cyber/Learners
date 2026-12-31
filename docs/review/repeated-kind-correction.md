# One kind of question wrong again and again: a proposed correction (open question 452)

26 December 2026. **Built, switched off, not approved.** Simulated children only: this shows what the
software does. It proves nothing about real children. The problem: `docs/review/journey-blind-spot.md`.

**Interim numbers.** An independent test said "accept with changes". The changes are made (below), but the
tables were stopped before they were finished, because the computer was needed for other work. "Not rerun"
marks what is missing. **Most of what is missing is the part the app can reach.**

## What the app can reach today

**Only the Grade 6 fractions journeys that start from a known mix-up.** The 14 draft journeys and the Grade 6
journeys without a known mix-up cannot start under these rules. Their questions were run here by simulation
only. Question 452 stays open for them.

## The rule

1. A kind of question missed on **two different days** (alone, first try) is "open" until the child gets it
   right alone in a check.
2. While a kind is open, "can do it alone" is not said. The kind is asked **once more**, in a new form, alone,
   on the next day of work.
3. Right: "can do it alone" may be said. Wrong: that kind is taught first, with a worked example of it, on
   another day. Then it is checked again.
4. Still wrong: the explanation the child has not had yet, if there is one, with a second worked example of the
   same type. Still wrong: a grown-up is asked to help. A missing earlier idea comes first, as today.
5. No new question of the kind left: the journey ends with "we don't know yet". No "able", no request.

One slip, two slips on one day, and slips on different kinds are forgiven, as now. The numbers (two days, one
more question) are **proposals** (`PROPOSED_REPEATED_KIND`). Stopping, resting and consent win. There are never
more than the existing two check questions alone on one day.

Switch: `B51_REPEATED_KIND`, off everywhere; production refuses it. It needs `B51_SLICE1` and is refused with
`B51_TRANSFER` (not tested together). New journeys get their own rules version, `v4.3-b51-kind`; journeys under
way keep theirs. Nothing new is stored about a child.

## Once or twice? For the founder and a teacher

"Twice" means the kind must be right alone two times after the last miss. First number: the 14 draft journeys.
Second: Grade 6 without a known mix-up. Third: **Grade 6 with a known mix-up (the app)**.

| Child                                            | Rule off          | Once               | Twice                |
| ------------------------------------------------ | ----------------- | ------------------ | -------------------- |
| Always wrong on one kind: wrongly called able    | 74.1% / - / -     | 1.2% / - / -       | 1.2% / - / -         |
| Wrong 4 times in 5 on one kind: wrongly able     | 91.2% / 85.8% / - | 64.3% / 62.2% / -  | 27.4% / 21.4% / -    |
| Slips 1 in 10: able, but held back               | none              | 0.3% / 0% / 0.1%   | 0.6% / 0.4% / 0.3%   |
| Slips 1 in 10: extra questions                   | none              | 0.5 / 0.6 / 0.3    | 1.5 / 2.0 / 1.1      |
| Slips 1 in 5: able, but held back                | none              | 6.1% / 6.2% / 3.1% | 19.8% / 19.0% / 8.8% |
| Slips 1 in 5: extra questions                    | none              | 8.7 / 8.1 / 3.8    | 21.0 / 19.9 / 11.4   |
| Slips 1 in 5: a grown-up is asked                | 0% / 0% / 1.1%    | 0.6% / 0.9% / 1.6% | 3.5% / 3.8% / 3.5%   |
| Only 3 questions of a kind, learnt it: held back | none              | 42.0% / 60.0% / -  | 97.5% / 96.0% / -    |

A dash: not rerun after the changes. Before them the tester found, in the app's own journeys, "always wrong"
from 53.6% to 6.5%, and for a child who **guesses** one kind (drafts / all Grade 6): off 78% / 69%, once
21% / 42%, twice 12% / 27%.

**The tester recommends twice, for the teacher to judge.** Many kinds are taps with two to four choices, so one
lucky tap can close a kind. A wrong "can do it" is silent and moves the child on; a wrong "not yet" is visible.
The price falls on the child who is right about 8 times in 10: is that child "able"? If yes, choose once. Twice
also needs more questions of each kind than some kinds have (last row). **Nothing is chosen or switched on.**

## The other children (rule once, draft journeys)

| Child                                      | Wrongly able, off | Wrongly able, on | Held back | Extra questions | Extra days | Untrue sentence, off | On    |
| ------------------------------------------ | ----------------- | ---------------- | --------- | --------------- | ---------- | -------------------- | ----- |
| 1. Understands                             | 0                 | 0                | 0         | 0               | 0          | 0                    | 0     |
| 2. Slips 1 in 20                           | 0                 | 0                | 0         | 0.1             | 0          | 0                    | 0     |
| 2c. Slips 1 in 5                           | 0                 | 0                | 6.1%      | 8.7             | 2.3        | 1.3%                 | 1.5%  |
| 3. Always wrong on one kind                | 74.1%             | 1.2%             | -         | 11.3            | 4.1        | 74.1%                | 1.2%  |
| 3b. Wrong 4 times in 5                     | 91.2%             | 64.3%            | -         | 10.2            | 3.2        | 91.9%                | 65.0% |
| 3c. Learns the kind when it is taught      | not rerun         | not rerun        |           |                 |            |                      |       |
| 3d. Guesses one kind                       | not rerun         | not rerun        |           |                 |            |                      |       |
| 3e. Guesses everything                     | 0                 | 0                | -         | 0               | 0          | 0                    | 0     |
| 3g. Few questions of a kind, always wrong  | 92.6%             | 1.2%             | -         | fewer           | fewer      | 92.6%                | 1.2%  |
| 4. An earlier idea is missing, then learnt | not rerun         | not rerun        | not rerun |                 |            |                      |       |
| 4b. The same, never learnt                 | 0                 | 0                | -         | 0               | 0          | 0                    | 0     |
| 5. Right only with help                    | not rerun         | not rerun        |           |                 |            |                      |       |
| 6. Understands, then forgets               | 0                 | 0                | 0         | 1.4             | 0.4        | 10.0%                | 10.4% |
| 7. Cannot use it in a new situation        | not checked       | not checked      | -         | 0               | 0          | -                    | -     |
| 8. Bad days, stops                         | 0                 | 0                | 0.4%      | 6.3             | 1.6        | 4.0%                 | 7.3%  |
| 9. Comes once in ten days, one kind wrong  | 35.2%             | 1.2%             | -         | fewer           | 0          | 35.2%                | 1.2%  |
| 9b. Three sittings only                    | 0                 | 0                | -         | 0               | 0          | 0                    | 0     |

700 to 4 050 pairs per cell. Before the changes, child 4 was held back in 4.3% (drafts) and 2.3% (Grade 6) of
journeys, and child 5 did not change.

## What the independent test found, and what was done

| Finding                                                               | Done                                                                                                                         |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| A kind with no new questions left trapped the child for weeks         | Ends with "we don't know yet". With 3 questions of a kind: 20.9 days before, 8.6 now (9.0 with the rule off)                 |
| "We haven't yet seen it go right alone" was untrue                    | Now: "not steady yet: it went wrong on different days". The end of a journey no longer promises practice                     |
| Up to four questions alone on one day                                 | Never more than two; the kind is asked on the next day. 0 of all journeys above it (before: 25% of children who slip 1 in 5) |
| "One kind" when two were wrong, and "most" when it was half           | The number of kinds is counted; "most" is gone                                                                               |
| "What comes next" said questions without help before a teaching day   | Says practice with help                                                                                                      |
| Teaching the kind is only partly different the second time            | The code comment is corrected; **a teacher should judge it**                                                                 |
| An explanation that helped is recorded as failed after such a request | Open question 463; nothing changed                                                                                           |
| Memory checks do not use the rule                                     | Open question 464; nothing changed                                                                                           |

With the switch off nothing changed: 11 022 journeys on the five existing rules versions gave the same requests,
answers, decisions and outcomes as before the rule existed (the tester's own script, run again).

## What still does not work

- **A child who is wrong four times in five is still called able in most journeys** with "once".
- **When few questions of a kind exist, children who have learnt it are held back.** They now hear "we don't
  know yet" quickly, but the real answer is more questions.
- **Bad days (8): a grown-up is asked more often** (3.9% to 7.3%), though this child can do it.
- One kind in `grade6-decimals` is asked alone only once before "able", so it cannot be missed on two days.
- Forgetting (6) already gave untrue sentences; this rule does not solve that. Transfer (7) is not checked.

## Limits

- Made-up children follow simple patterns. Real children tire, guess and change their minds.
- The changes after the independent test have not been independently reviewed.
- The parent sentences are drafts. The Afrikaans needs a first-language reader.
- In the app, a sitting with no new question left of any kind stops with an error. That risk is not new.

## Decisions needed

- **Founder:** may this rule be used, once reviewed? A wrong "able" or a wrong "not yet": which is worse?
- **Teacher:** two days? Once or twice? Is a child who is right 8 times in 10 able? Is the teaching of the kind
  different enough? Are the parent sentences right?
