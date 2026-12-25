# OQ 316: two checks that may be wrong, for independent ChatGPT review

24 December 2026. **Outcome (later the same day):** ChatGPT's review (#51 comment 8031223811) found that both original assertions overreached the approved rules. It accepted corrections with amendments, and the founder approved them. The amended corrections are in `src/learning/engine-regression/corrected-checks.ts`, with control cases in `corrected-checks.test.ts`. `standard.ts` runs them, and the two exceptions were removed from the known-defect list. The proposal code that this note describes (`proposed-corrections.ts` and its test) was replaced. It stays in git history. **Verified locally on 24 December 2026:** the gate and its guard passed 122 of 122, and the known-defect file still fails exactly its 5 confirmed defects (21 of 21 cases). Below is the proposal as it was sent for review.

**Status at the time:** proposal (open question 324). Nothing here was in force yet:

- The two original checks in `src/learning/engine-regression/standard.ts` ran unchanged and kept failing.
- Their failure evidence is kept in this folder.
- No approved rule changes: the 7-day and 21-day memory checks, the independent-evidence requirements and the stopping safeguards stay exactly as approved (founder, 24 December 2026).

After review:

- **If ChatGPT confirms a check is wrong:** the approved correction replaces the original, the finding is closed, and its known-defect entry is removed. The history stays on GitHub (#51 and this folder), not as a duplicate failing test.
- **If ChatGPT finds the original right:** the item becomes a confirmed engine defect and goes to the #51 fix process.

**Where to look:**

- The code for each proposal: `src/learning/engine-regression/proposed-corrections.ts`. It sits next to an exact transcription of the original assertion.
- The control cases, run in CI: `proposed-corrections.test.ts`.
- The run evidence:
  - `failing-checks.txt`
  - `log-check-summary.txt`
  - `v43-month-logs-3-seeds.txt`
  - `observed-lerato-b.json`: decisions, cited answers, memory checks and Brain levels from the run itself.

**Engine defects confirmed by the independent review:** the 14-day rest and the bad-day stop. Both stay mandatory #51 release blockers. They are not part of this proposal.

**Background both items share:** Lerato-B has **two open mix-up journeys on FR6-ADDSUB** (decision C, sitting.ts):

- **NO_COMMON_DENOMINATOR (NCD):** her simulated learner clears it once FR6-EQUIV and FR6-ADDSUB are taught.
- **ADDS_TOPS_AND_BOTTOMS (ADDS):** this one never clears.

The referral on day 19 comes from the ADDS journey.

## Item 1: FD-0067 3b, "success on the earlier, easier skill never counts as improvement in the target skill"

**1. Original assertion and the approved requirement**

The approved requirement is FD-0067 3b (standard row 11): success on an earlier, easier skill never counts as improvement in the target skill.

The original check:

- **Scenario:** Lerato-B passes FR6-EQUIV alone, and afterwards her FR6-ADDSUB answers given alone still show ADDS.
- **Then:**
  - (a) **no** FR6-ADDSUB journey may hold any independence decision (independent_confirmed, remembered, alone_while_practising, late_check_passed);
  - (b) her FR6-ADDSUB Brain level never reaches can_do_alone or remembers_it;
  - (c) no progress decision on any journey's skill, for any child, cites an answer on an earlier skill.

**2. Observed behaviour** (seed 20270301, both tie orders)

- The **NCD** journey records independent_confirmed on day 16 ("day 16: teaching (next_sitting) FR6-ADDSUB 3/4").
- The answers it cites are FR6-ADDSUB answers, not FR6-EQUIV or FR5-ADDSUB ones (observed-lerato-b.json).
- The ADDS journey records no independence decision.
- The check stopped at (a), so (b) and (c) never ran in the original. The run's own records (observed-lerato-b.json) show:
  - the claim cites six FR6-ADDSUB answers, all right and all given alone (no earlier-skill answer), so (c) holds;
  - her FR6-ADDSUB Brain level stays "getting_it" throughout, so (b) holds.

**3. Why the original is likely wrong**

Part (a) forbids "can do it alone" on every FR6-ADDSUB journey, whatever its evidence. FD-0067 3b forbids only crediting **earlier-skill success** as target-skill improvement. The NCD claim rests on target-skill answers to questions where she no longer shows the NCD mix-up. Part (a) therefore flags a claim that 3b does not forbid.

The independent review (assessment specialist, 24 December 2026) found no earlier-skill answer behind it.

**4. Proposed corrected assertion** (`proposedEarlierSuccess`)

- Same scenario.
- (a′) A target-skill journey whose mix-up her answers alone **still show** after the earlier-skill pass may hold no independence decision. A skill-gap journey on the target may hold none either.
- (a″) Every independence decision on the target skill must cite at least one target-skill answer (stricter than the original).
- (b) and (c) are unchanged.

**5. Control cases** (all in `proposed-corrections.test.ts`)

- **Observed:** the original fails it; the proposal passes it.
- **Negative controls, both versions flag every one:**
  - the ADDS journey claims "can do it alone";
  - a claim cites an earlier-skill answer;
  - a claim rests only on earlier-skill answers;
  - the target level rises;
  - the scenario did not happen;
  - the earlier skill was never passed;
  - a skill-gap journey on the target claims.
- **Flagged only by the proposal:** a claim that cites no target-skill answer.
- **Positive control:** no claim anywhere passes both.

**Open question for the founder (and ChatGPT):** while another FR6-ADDSUB mix-up is referred the same week, may one mix-up journey on the skill record "can do it alone", raise the Brain level or tell the parent? The proposal keeps (b) unchanged, so a rise in the skill's level still fails.

## Item 2: memory checks "on the calendar day 7 and 21 days after 'can do it alone', never with a scene"

**1. Original assertion and the approved requirement**

The approved rule is rules.ts `retention` (founder, 10 December 2026):

- the first check is 7 days after the milestone (window 7 days);
- the second is 21 days after it, and at least 7 days after the first (window 14 days);
- a missed window is "insufficient recent evidence", followed by a catch-up check.

The engine asks the second check only after a passed first (policy.ts `remembers`: `if (!first) return false`). After a failed first check it teaches again, and a new "can do it alone" starts a new schedule.

The original check: no scene, and the check days of each journey begin with exactly milestone+7 and milestone+21 (those within the run), **whatever the first check's result**.

**2. Observed behaviour** (seed 20270301, both tie orders)

- The NCD journey reached the milestone on day 16.
- The first memory check came on day 23: 1 of 4 right, which is at most `failAtMost: 1`, so it is not passed. The recorded decision is `not_shown_while_practising`, then `practise_again` (observed-lerato-b.json).
- There was no day-37 check. The run lasts 45 days, so it did not end too early.

**3. Why the original is likely wrong**

It requires a second, three-week check after a **failed** first check. No approved rule asks for one. After a failure, the approved behaviour is to teach again; the rest after the day-19 referral then holds that teaching.

**4. Proposed corrected assertion** (`proposedMemory`)

- Same schedule: no scene, and the first check on exactly milestone+7.
- After a **passed** first check: the second on exactly milestone+21.
- **Added, so a failed first check cannot hide a violation:**
  - the first check must be a real on-time check (never a catch-up or another kind);
  - after a passed first check, the second must be an on-time check;
  - after a **failed** first check, no later check may count as passed until "can do it alone" is shown again.

**5. Control cases**

- **Observed** (`not_shown_while_practising`), and the same with `forgotten`: the original fails it; the proposal passes both.
- **Negative controls, both versions flag every one:**
  - a scene;
  - the first check late, early or missing;
  - first passed but no second;
  - first passed and the second early or late.
- **Negative controls only the proposal catches:**
  - after a failed first check, a later check counts as passed before a new "can do it alone";
  - a catch-up recorded as the first check;
  - a catch-up recorded as the day-21 check.
- **Positive controls, the proposal passes them:**
  - both on time and passed;
  - the second on time and failed;
  - the run ends before the second;
  - never confirmed;
  - failed first, then a passed check after a new "can do it alone".

## What ChatGPT is asked

For each item:

1. Is the original assertion stricter than the approved requirement?
2. Does the proposed assertion keep every violation of the approved requirement that the original catches? The controls are meant to show this. Name any case they miss.
3. Approve, amend, or reject the proposal.
