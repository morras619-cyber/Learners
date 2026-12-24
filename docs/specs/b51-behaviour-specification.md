# #51 behaviour specification: rest, intervention choice and calling in a grown-up (A-B51-1)

**Draft, revision 6.2, 24 December 2026. For ChatGPT's independent review and the founder's
approval.** Revision 6 adds section 0, the founder's direction of 24 December 2026: Wraggies does
the teaching, and parental help is the exception. Sections 1-6 are revision 5, unchanged except
where section 0 says it replaces something, and those replacements wait for approval.
Revision 6.1 fixes the independent review of revision 6 (assessment specialist, AI-checked: FAIL
on 3 blocking and 6 should-fix findings, all addressed below; see "Review of revision 6" at the
end of section 0). In section 0, "spec Q" numbers are this spec's open questions and "OQ"
numbers are rows of `docs/open-questions.md`.

- **Nothing here is built, switched on or changed.**
- v4.3 stays the default. v4.4 and v4.5 stay off and are refused in production (FD-0069).
- Once approved, this is intended to become the founder-approved spec that row 9 of
  `docs/standards/engine-regression-standard.md` waits for.
- Review history (AI-checked, not teacher-reviewed). The reviewer is the assessment specialist,
  canary-checked 12 of 12 (`docs/review/agent-canaries/results.md`).
  - **Revision 1 failed** the independent review. Revision 2 fixed its 20 findings: FD-0071 and
    FD-0072 were added, the bad-day stop follows the founder's decision (F5), the conflict with
    the blocker 3 test is stated, and each behaviour has a version-by-version "Today".
  - **Revision 2 failed** the re-review on 10 findings. Revision 3 fixes them:
    - "a different method" can no longer be a journey that was already open;
    - B3's new test runs through the engine's own sittings;
    - B4's witness works on v4.3;
    - the "Today" tables follow the record, round by round;
    - B8's source and B9's test are corrected;
    - B10 matches FD-0071.4.
  - **Revision 3 failed** on 2 blocking findings and 5 smaller ones. Revision 4:
    - "a different method" now excludes every method used before the referral, including in a
      parallel journey;
    - journeys already open at the referral close with a recorded reason;
    - B9's criterion is quoted as written, and checked on the record before any test relies on it,
      with open question 13 if it cannot catch the case;
    - B3 adds a synthetic persona where needed;
    - B8 reads answers per skill;
    - new rules without a source are marked as founder decisions.
  - **Revision 4 passed** the re-review (AI-checked; ready for ChatGPT's review and the founder's
    decision; not an approval). Revision 5 adds its should-fix items:
    - a distinct closing reason that keeps the rest in place;
    - the (basis, focus) pair as the unit of "method";
    - a minimum count and a starting point for open question 13;
    - and two labelling notes.

**Sources:**

- Founder decisions in `docs/decisions/register.md`:
  - FD-0067 (points 3-5);
  - FD-0070 (points 2, 4, 5);
  - FD-0071 (points 4, 6, 7: order dependence, F5, F6);
  - FD-0072 (points 1, 4, 6: genuine witnesses, F7, premature referrals);
  - FD-0073 and FD-0074.
- Issue #51.
- The five mandatory release blockers and rows 1-14: `docs/standards/engine-regression-standard.md`.
- The recorded results per version and tie order: `docs/review/engine-comparison-2026-12-22.md`.
- The code read for "Today":
  - `src/learning/tutor.ts` (`practiceToday`, `grownUpPause`);
  - `src/learning/engine/store.ts` (decision 268 trigger, episodes, the v4.3 refusal);
  - `src/learning/engine-regression/standard.ts`;
  - `src/learning/early-help.ts`;
  - `src/learning/independence.ts`.

**Next steps (CAR1 Priority 4). None of them activates anything on its own:**

- A-B51-2: failing regression tests.
- A-B51-3: a bounded correction.
- A-B51-4: independent re-verification.
- A-B51-5: a separate founder decision on activation.

## 0. Wraggies does the teaching; parental help is the exception (revision 6)

**Sources:**

- The founder's directive of 24 December 2026, "Wraggies must reduce the educational burden on
  parents".
- ChatGPT's operational reading and acceptance cases on issue #51 (comment 8027002290), which
  the founder approved at the product-goal level.
- `docs/learners-philosophy.md`.

The founder's two sentences that govern this section:

> "When a child struggles, Wraggies must actively attempt to find a solution rather than simply
> transferring the responsibility to the parent."

> "We must distinguish between stopping ineffective, repetitive teaching and stopping educational
> support altogether."

**Status:**

- This section proposes behaviour. Nothing in it is built.
- **Every existing safeguard and regression test stays in force** until its approved
  replacement is implemented and verified (founder, 24 December 2026). This includes blocker 6
  (the 14-day rest) and its failing evidence.
- No new number is set. Where a behaviour needs one, section 0.6 lists it as an open question.
- Existing approved numbers are reused only where their meaning carries over, and each is named.

### 0.1 Principles (what changes in the Brain's stance)

1. **Wraggies owns the teaching.** None of these, on its own, is a reason to ask a parent to
   teach:
   - a wrong answer;
   - an unsuccessful practice;
   - a failed explanation;
   - elapsed time;
   - reaching the end of a fixed cycle.
2. **When teaching does not work, investigate before deciding.** The Brain records the likely
   cause (0.3), with the evidence for it. It then picks a response that fits that cause.
3. **Stop the thing that is not working, not all support.**
   - What stops: the same method repeated without progress, pressure on a bad day, and false
     mastery.
   - What continues: a genuinely different approved method, and a voluntary, low-pressure way
     back in.
4. **A different method is a different (basis, focus) pair** (section 2). It is never just a new
   picture or a new diagnosis label.
5. **Honest limits.**
   - When Wraggies has no suitable approved teaching for the cause, it says so.
   - It never claims teaching was given when none was (B6, FD-0070.4).
6. **Parents are kept informed, and asked to act only by exception (0.5).**
   - Asking for help is not delayed just to keep referral numbers low.
   - Missed referrals are tested as well as unnecessary ones (0.7).
7. **Independent evidence is unchanged.**
   - The `independence.ts` rule, `verify`, the 7- and 21-day memory checks, marking and mastery
     stay as they are.
   - Guided success guides the teaching. It is never "can do it alone".

### 0.2 The restrictive rules: what each becomes

Each row keeps the safeguard's purpose. The mechanism changes only where the purpose can be met
without denying help. Every proposed change needs approval and stays inactive until A-B51-3
builds it and A-B51-4 verifies it.

| Today (code)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Purpose kept                                                               | Proposed behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Reuses                                                                                                                                                                                                                | Gap                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Extra practice is 3 questions** (`ENGINE_RULES.extraPractice.questions`, decision D). Never evidence.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Short, low-pressure practice.                                              | 3 stays the size of **one block**, not a cap. After a productive block, the child may choose another one. **What counts as "productive" has no source yet** (spec Q20): `EARLY_HELP`'s "unsuccessful" deliberately leaves out extra-practice sittings, so it is not reused. After a block with nothing right, B2 applies first: no further block on that skill until B2's condition is met. After any other unproductive block, the next block is not more of the same: it gives **more help** (extra practice's existing help after a wrong try, or a different method or topic, 0.4). Until spec Q15 is answered, an unproductive block also **ends practice for the rest of that day, on every skill** (the frustration safeguard at child level). The child can always stop. Extra practice is still never evidence.                                                                                                                                                                                                                                                                                        | Extra practice's own help after a wrong try (decision D); B2.                                                                                                                                                         | The sitting cannot offer "another block" yet (G4). The productive-block rule (spec Q20). How many blocks a day (spec Q15).                                                                           |
| **One practice a day** (`practiceToday`'s `doneToday`, row 7).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | No grinding, no repetition on a bad day.                                   | The daily cap on **practice** becomes "**no more of an unproductive method**": the child may practise again the same day while practice stays productive (row 1). **This amends B2's first rule and the wording of blocker 2** ("one practice a day"), and only with approval. B2's other rules (the stop after nothing right, lifted only by an independent right answer on that skill) and B3 stay exactly as specified. Teaching sittings follow the engine's own schedule, unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | B2 and B3.                                                                                                                                                                                                            | Row 7 and the blocker 2 wording change only with approval. Its run-wide bad-day limit stays (spec Q6). New test: the number of unproductive blocks in a row in one day (at most one until spec Q15). |
| **14-day rest after a referral, on all teaching for the skill** (`RULES.rounds.pauseDays`, `grownUpPause`, B4).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | No restart of the cycle that failed, and no pressure.                      | The rest applies to **the referred (basis, focus) pair** for 14 days (the existing number), and to that pair's automatic restart afterwards (B5, row 9 replacement). **Every route that starts a sitting must check it: journey sittings and practice (the practice branch of `tutor.ts` and `startExtraPractice` in `sitting.ts`).** Today the practice route never reads `grownUpPause`, and that is the cause of blocker 6. During those days: (a) the child may take the optional reassessment (B5 point 4) when they choose. It is a child-chosen, low-pressure way back in, never pushed. (b) A different method may start only after an investigation (0.3) and B6's evidence conditions, never by resuming a journey that was open at the referral (B5). (c) A voluntary break is always available, and other topics continue. Memory checks follow the founder's answer to OQ 323. **(a) and (b) amend B4, B5 point 4 ("after the rest") and the row 9 replacement ("no teaching sitting during the rest"). The amended wording is in 0.2a. Without approval, (a) and (b) are dropped and B4 stands.** | B4 and B5 (reassessment, `independent` or `retest` sessions); B6; the decision log.                                                                                                                                   | Needs the founder's approval because it changes B4. Blocker 6 stays a blocker until then (spec Q14). G6: the per-pair rest, checked on every route.                                                  |
| **Fixed cycles** (`RULES.rounds`: go back after 2, pause after 3; v4.3: explanation A twice, then B, `policy.ts`; v4.4: A, then B, then a step back, then pause and tell the parent).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Something different is tried, and the same thing is not repeated for ever. | After an unsuccessful cycle, the **next method is chosen by the cause found** (0.3), not by its place in a fixed order. The same pair is never repeated. Pausing is not a step in the sequence: it happens only when 0.5's conditions hold.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | The A and B explanations; B1's earlier-skill check (`RULES.earlier`, the tutor's look-back check-up); early help's "another way" scene (`changeExplanationAfter`); the v4.4 reteach policy (inactive) as a reference. | The cause-to-method choice does not exist yet (0.4, gap G1). Approved alternative content is thin (G2).                                                                                              |
| **Automatic parental referral.** v4.3 has four routes (`policy.ts`): **(i)** from practice day 12 (`progress.earliestDay`), when the child cannot manage even with hints or the checks alone stay flat; **(ii)** at the end of the teaching window (`window`, 21 practice days), "no clear progress". Reaching the six-week cap (`calendarCapDays`) is **not** a referral: it gives "insufficient recent evidence" (an approved rule, `rules.ts`); **(iii)** question 107, still not remembered after revision and support (founder decision); **(iv)** v4.4 only (off): "pause and tell the parent" after A, B and the step back. There is also `RULES.rounds.pauseAfter`, and the heads-up after 5 unsuccessful sittings on 2 days. | Real difficulties are not hidden from adults, and help comes in time.      | **(i)** becomes a **mandatory review point**: the Brain must record causes (0.3) and a chosen response. It refers only under R3 (0.5). **(ii) is kept**, and under G1 its window is counted **from the first teaching cycle on the skill, never restarted for a new pair** (today `teachDaily` starts a new window with every re-teach, `policy.ts`). Only then is it an upper limit that an untried method cannot postpone. This counting is a founder decision (spec Q21). The six-week cap stays "insufficient recent evidence", never a referral. **(iii) is kept unchanged** (an approved founder decision; changed only if the founder decides). **(iv)** is replaced by R1 for v4.4 and v4.5. The heads-up (B7) becomes the **parent update** (0.5). It says no action is needed only when no request condition holds.                                                                                                                                                                                                                                                                                   | B11's decision log; B7; early help's heads-up and its withdrawal rule; the parent wording module.                                                                                                                     | The referral conditions (0.5) and the update wording. A missed-referral test defined independently of R1-R3 (0.7).                                                                                   |

### 0.2a Amended wording, if the founder approves 0.2 row 3

These replace the current text only on approval. Until then the current text and its tests stand.

- **B4 rule:** "From the referral until 14 days later, no sitting of any kind uses the referred
  (basis, focus) pair, on any route (journey, practice or lesson). Other pairs on the skill may
  start only as in B5 (b), and never by resuming a journey that was open at the referral."
- **B5 point 4:** "offered after the rest" becomes "available from the referral, at the child's
  choice, and offered (never pushed) after the rest".
- **Row 9 replacement, first two "still forbidden" items:** "any sitting using the referred pair
  during the rest", and "any teaching sitting on the skill before a reassessment outcome of
  'still not shown', or an investigation (0.3) that records a cause a different pair addresses".
- **New test (blocker 6 witness):** Lerato-B's second FR6-ADDSUB journey, open at her referral,
  gets no journey sitting and **no practice** during the 14 days, in every scenario.

### 0.3 Investigating why teaching did not work (extends B11)

At every review point, the decision log records each cause that the evidence supports, and the
evidence ids behind it. A review point is: the end of an unsuccessful cycle; the day-12 point;
before any referral.

B11's list grows to:

| Cause                                 | Evidence that supports it (existing rules only)                    | Response it allows                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| The same method tried again and again | the cycle history: repeated pair, explanations used                | a different pair (B6)                                                                                  |
| A possibly wrong diagnosis            | B9                                                                 | re-assess; no teaching on the old mix-up                                                               |
| A missing earlier skill               | B1's check alone on the earlier skill (`RULES.earlier`)            | teach the earlier skill first, then reassess the main skill                                            |
| A competing mix-up                    | a second "likely" mix-up on the same skill (`RULES.misconception`) | teach the one the evidence ranks first; never two at once                                              |
| Success with help but not alone       | `independence.ts`: right answers with support, few right alone     | fade help (lighter rung) and give an independent check; never mastery                                  |
| A language or instruction barrier     | **none today** (G3)                                                | recorded only as a hypothesis in the decision log; **never shown to a parent**                         |
| An unsuitable representation          | **none today** (G3)                                                | recorded only as a hypothesis, unless the next method uses another representation **and** another pair |
| Not enough evidence yet               | too few answers or days by the existing rules                      | gather more evidence; no conclusion                                                                    |
| No approved teaching for this cause   | the content lookup (B6's "not available")                          | the honest-limit path (0.5)                                                                            |

Rules:

- A hypothesis is never reported as a finding.
- A cause with no evidence id is not recorded.
- "A language barrier" or "an unsuitable representation" may be written only as a hypothesis
  in the decision log until an approved probe exists (G3). It never appears in parent wording:
  a reading or language judgement is sensitive (`presentation-profiles.ts`: "never shown to a
  parent as a reading judgement"). At most, update item 3 names the action, for example "trying
  simpler wording".
- Two or more causes may be recorded together.
- The response is chosen from the strongest cause the evidence supports. Each review point gets
  a decision log entry. That needs no new session kind and no second evidence system.

### 0.4 Teaching mechanisms: reused, and the real gaps

**Already built (reused, not rebuilt):**

| Mechanism the founder named            | Existing                                                                                                                                         | Live in v4.3?                                                                                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reconsider the diagnosis               | B9; `src/diagnosis/evidence.ts` (grown out); the check-up                                                                                        | partly: grown-out exists; "no longer shown" is open question 13                                                                                                     |
| Find missing foundations               | the tutor's look-back check-up; `RULES.earlier`; v4.4's step back                                                                                | look-back yes; step back is v4.4 only (off)                                                                                                                         |
| Simplify the explanation / another way | lesson explanations A and B; early help's "another way" scene; the MTL lessons                                                                   | yes: v4.3 teaches A twice, then B; the scene is live                                                                                                                |
| Smaller steps                          | the MTL lesson steps; the help ladder rungs                                                                                                      | ladder yes; dedicated "smaller steps" lessons: G2                                                                                                                   |
| Another method or representation       | the MTL lessons and TeachingScene; `presentation-profiles.ts`; the MIF3 strategy library                                                         | scenes yes. `presentation-profiles.ts` is not read by the app yet. The strategy library depends on frozen MIF2 r2, so **it is not used to choose for a real child** |
| Language and terminology               | Read to me (prompts only, no clips recorded); the KABV word list; the grade reading defaults                                                     | no probe: G3                                                                                                                                                        |
| Guided practice, then less help        | the help ladder (higher rungs mean less help); `practice.lowestRung`; `perSessionLightest`; `intervention-record.ts` (modes, withdrawal of help) | ladder yes. `intervention-record.ts` is rules only: the app does not read it and no record exists yet                                                               |
| Check independent understanding        | `independence.ts`; `verify` (5+ fresh, 2+ days, 2+ kinds); the memory checks; v4.4's transfer check                                              | yes (transfer check v4.4)                                                                                                                                           |

**Real gaps. Each is built only after approval, as part of A-B51-3:**

- **G1. Choosing the next method by cause.**
  - A pure function: (causes, the pairs already used, available approved content) gives the next
    method, or "not available".
  - It lives in the engine policy, beside B6.
  - It has no new numbers.
- **G2. Approved alternative teaching.**
  - Most alternatives are drafts. With drafts off, many skills have one method only.
  - That is a content gap, not an engine gap. It is reported per skill, as "not available", and
    never hidden.
  - This is where honest limits will mostly come from at first.
- **G3. Probes for language and representation.**
  - There is no approved way yet to tell "doesn't understand the words" from "doesn't understand
    the idea". An example would be the same item with simpler wording, or read aloud.
  - Until one exists, these causes are hypotheses only.
  - Building probes is content work, outside this revision (open question 17).
- **G4. Practice blocks** (0.2, row 1): "another block?" in the sitting.
- **G5. The parent update** (0.5): its fields, its words (EN and AF), and the no-action default.
- **Rows 1 and 2 stay inactive until spec Q20 defines "productive".** Until then the
  one-practice-a-day rule (row 7) stands.
- **G6. Per-pair rest** in `grownUpPause`, checked by every route that starts a sitting, practice
  included (0.2, row 3).
- **G7. A voluntary stop.** The child can end any sitting at any time.
  - Answers already given stay as recorded, marked by the existing rules.
  - The stop itself changes nothing: levels, evidence, XP, notes and what is offered next stay
    the same.
- **G8. Meaningful participation** (ChatGPT). Every guided step asks the child to act, not only
  to watch: tap, build, choose, or choose an explanation (never free
  text: children have no free-text fields). This reuses the TeachingScene actions and the help
  ladder; a step with nothing for the child to do is reported in review.

### 0.5 Parent updates, and the rare request for help

**The parent update** replaces the heads-up's role as the main message. It appears on the
parent's learning page only: no email or push (that would be a new service). It says, in plain
words:

1. what the child is learning;
2. where the child finds it hard (findings only, never hypotheses as fact);
3. what Wraggies is doing to help (the method chosen at the last review point, or "we are
   gathering more evidence");
4. whether the child's work **alone** has changed since the first guided session. This is what
   the existing measure (`RULES.change`) compares; it does not measure the latest method. Or
   "too early to tell";
5. **"Nothing for you to do."** This is shown only when no request condition holds. It is never
   shown while R1, R2, R3 or route (ii) or (iii) applies: no false reassurance.

It never names a frozen or draft diagnosis. Its wording goes through the language and
parent-experience reviews first.

**A request for human help** (the formal referral) happens only when one of these holds, each
recorded with evidence (0.3):

- **(R1) Exhausted.** No approved method is left for the cause found. Every eligible pair has
  been tried, each with a reassessment, and there is still no independent progress. Wraggies
  says this honestly.
- **(R2) Beyond Wraggies.** The evidence points to a need Wraggies cannot meet safely. **R2 stays
  inactive** until spec Q18 is answered. After that, each R2 case needs evidence ids, like every
  other cause.
- **The existing window-end route (ii) and question 107 (iii)** stay as they are (0.2, row 5).
  They are the upper limit: an untried method never postpones them.
- **(R3) Persistent difficulty under the existing day-12 trigger (i), after investigation.**
  - Day 12 is reached without enough progress (the existing rule).
  - The review point found no cause that a different available method could address.
  - This keeps help timely: it **must not** be postponed just because more of the same is
    available.

**Every request:**

- says what Wraggies tried and found;
- asks for one specific, manageable thing (for example, "a short chat with the teacher about
  adding fractions");
- never asks the parent to teach the lesson;
- never blocks the child's other learning;
- never waits for the parent's reply (B5 point 6);
- is preceded, on an earlier day, by its own update showing the difficulty (update item 2), as
  B7 requires. An update that only says "nothing for you to do" does not count;
- is not repeated as a nag.

B5 point 3's reminder ("invites the parent to look at the skill with the child") conflicts with
"never asks the parent to teach". It is reconciled under spec Q2: recommendation, it becomes an
update (items 1-5), with the request only if a condition holds.

### 0.6 Open questions added by revision 6 (founder and ChatGPT)

14. **(spec Q14) Blocker 6 and the per-pair rest.**
    - Under 0.2 row 3, practice on the same skill from a different pair during the 14 days could
      become allowed. Lerato-B's other open FR6-ADDSUB journey is one example.
    - Rev 5 B5 closes journeys that were open at the referral.
    - Recommendation:
      - keep that closing rule;
      - let a different pair start during the 14 days only through 0.3 and B6, never by
        resuming a journey that was open before;
      - blocker 6 stays until this is approved and verified.
15. **(spec Q15) Practice blocks a day.**
    - Is a daily limit on blocks needed, beyond productivity and the bad-day stop?
    - Recommendation: no fixed number now. Measure it in the regression personas, and ask #52
      for evidence before setting one.
16. **(spec Q16) Day 12 as a review point (R3).**
    - Is the existing 12-day trigger the right moment for the mandatory review?
    - Recommendation: yes for this correction. FD-0070.5 ("about 17 days is too long") stays open
      for #52.
17. **(spec Q17) Language and representation probes (G3).** Should a small approved probe set be authored?
    For example, the same item with simpler wording, in Grades 4-7 maths first. Content work;
    founder decision.
18. **(spec Q18) R2's list.** Which needs count as "beyond Wraggies"? For example: wellbeing signs, a
    suspected reading or learning difficulty, or long absence. This needs care with children's
    privacy and with wording. Founder decision, with ChatGPT and a lawyer where it touches
    sensitive information.
19. **(spec Q19) Where it is built.** The same as spec Q7. Recommendation: behind a new off switch,
    so v4.3 stays exactly as approved until A-B51-5.
20. **(spec Q20) What is a "productive" practice block?** No existing rule covers extra practice.
    Candidates use existing counts only, for example "at least half right at the first try, out
    of 2 or more answers". Founder decision, with #52.
21. **(spec Q21) The upper limit when methods remain.** Route (ii), the window end, stays the
    limit for this correction. **Founder decision:** under G1, is the 21-practice-day window
    counted from the first cycle on the skill (recommended, so new methods cannot postpone help
    indefinitely), or restarted per pair as `teachDaily` does today? Trade-off: counting from
    the first cycle can give a pair started late in the window only a few days before route (ii)
    refers. That is a referral before the new method was fairly tried, and the measures do not
    count it as unnecessary. No number is set for this; it goes to #52. If the founder chooses
    "restart per pair", AC8b and the missed-referral measure must be redefined before A-B51-2. Whether help should come earlier when several delivered pairs
    show no independent progress joins FD-0070.5 ("about 17 days is too long") for #52.

### 0.7 Acceptance cases added by revision 6 (ChatGPT, #51 comment 8027002290)

Each case is a synthetic regression persona, run in every scenario of the standard: 3 seeds × 2
tie orders, drafts off and on. Each must **observe** its behaviour. A case that cannot be
reached is reported as "not observable", never as a pass.

| #    | Case                                                                 | Observed when                                                                                                                                                                    |
| ---- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC1  | A genuinely different approved method helps, with no parent involved | after the second pair, "can do it alone" is reached by the full `verify` standard (5+ fresh answers, 2+ days, 2+ kinds), and no referral or request happens                      |
| AC2  | An earlier-skill gap is taught, then the main skill is reassessed    | B1's order, then an independent main-skill check                                                                                                                                 |
| AC3  | A repeated failure leads to reconsideration, not repetition          | a review point is logged with causes, and the next pair is the one G1 chooses from the logged cause (not just any different pair)                                                |
| AC4  | Success with help leads to less help and a check, not mastery        | a lighter rung, then an independent check; no milestone from supported answers                                                                                                   |
| AC5  | Unclear evidence leads to investigation                              | "not enough evidence yet" is recorded, more evidence is gathered, and nothing is concluded                                                                                       |
| AC6  | No method available gives an honest limit                            | "not available" is recorded, there is no teaching session row and no parent claim for the unavailable method, and the update names what is missing                               |
| AC7  | The child can stop or rest, and use other topics                     | a voluntary stop (G7) mid-sitting keeps the answers given, changes no levels, evidence, XP or notes, and other topics are offered                                                |
| AC8  | Human help is still requested when it is needed                      | an R1 or R3 persona is referred in every scenario                                                                                                                                |
| AC8b | Untried methods never postpone help for ever                         | a persona with several untried pairs and no independent progress is referred by route (ii) by the end of the window counted from its first cycle on the skill, in every scenario |
| AC8c | A child who stops coming back is not referred                        | a persona that reaches the six-week cap gets "insufficient recent evidence" and no referral or request                                                                           |
| AC9  | No false reassurance                                                 | "Nothing for you to do" never appears while R1, R2, R3, (ii) or (iii) holds                                                                                                      |
| AC10 | The child takes part                                                 | every guided step in the personas' sittings has a child action (G8)                                                                                                              |

**Measures reported together:**

- unnecessary referrals: a referral by (i)/R3 when a different available method fitted the
  recorded cause. R2, (ii) and (iii) referrals are never counted as unnecessary;
- missed referrals, **defined independently of R1-R3**: by the end of the `window` counted
  from the first cycle on the skill, there is no independent progress across 2 or more delivered
  pairs, or across the only available one, and no request was made. A run that ends at the
  six-week cap is "not enough evidence yet", never a missed referral;
- independent improvement;
- the interventions actually delivered.

A lower referral rate on its own is not success. These are synthetic results, not evidence of
real learning.

### 0.8 Order of work after approval

1. **A-B51-2: failing tests.**
   - AC1-AC10 (with AC8b and AC8c), and the changed rows of 0.2.
   - The existing tests stay. A test is replaced only when its approved replacement is in.
2. **A-B51-3: build.**
   - G1, G4, G5, G6, G7 and G8, behind the off switch (spec Q19).
   - G2 content is tracked per skill as "not available". G3 waits for open question 17.
3. **A-B51-4: verification.**
   - Every scenario.
   - The assessment specialist and ChatGPT.
4. **A-B51-5: the founder's activation decision.**

### Review of revision 6 (assessment specialist, read-only, AI-checked)

Verdict on revision 6: FAIL. It had 3 blocking findings, 6 should-fix findings and 5 notes. All
14 are addressed in 6.1:

1. All four referral routes are now listed; (ii) and (iii) are kept.
2. Missed referrals are defined independently of R1-R3, and AC8b and spec Q21 are added.
3. The per-pair rest is now checked on every route, practice included. 0.2a gives the amended
   wording for B4, B5 and row 9, plus a blocker 6 witness.
4. After an unproductive block the child gets more help. B2 comes first.
5. "Productive" is now spec Q20, and is not reused from `EARLY_HELP`.
6. The amendment to B2 and blocker 2 is stated. A same-day stop applies at child level.
7. The "Live" cells are corrected.
8. Hypotheses are never shown to a parent, and R2 stays inactive.
9. AC1, AC3, AC6 and AC7 are tightened, and the unnecessary-referral measure excludes R2.
10. B7 needs an update showing the difficulty.
11. B5 point 3 is reconciled under spec Q2.
12. The numbering is prefixed (spec Q, OQ).
13. Update item 4 is restated.
14. AC9 (no false reassurance) and G8/AC10 (participation) are added.

Re-review of 6.1: FAIL. It resolved 12 of the 14 findings and partly resolved 2, and found 2 new
blocking issues and 3 should-fix issues. Revision 6.2 fixes all of them:

- **N1:** the six-week cap is never a referral or a missed referral. AC8c is added.
- **N2:** under G1 the window is counted from the first cycle on the skill (spec Q21). AC8b uses
  that count.
- **S1:** section 0.8 is updated.
- **S2:** no free text.
- **S3:** rows 1 and 2 stay inactive until spec Q20.

## 1. What does not change

- Marking.
- Mastery and the independent evidence rule (`src/learning/independence.ts`). An answer counts
  as "can do it alone" only with none of that file's support kinds: a hint or example before it,
  a try after help, a shown answer, a supported activity, a question already seen, an answer after
  teaching in the same session, or something the child said.
- The 7- and 21-day memory checks.
- The approved early-help steps and their numbers (`EARLY_HELP`).
- The formal referral's existing trigger in `src/learning/engine/rules.ts`.
- The frozen files (`dx-freeze`), MIF2 r2 (frozen and inactive) and the marking rules.
- Never "struggling" from one session.
- XP stays cosmetic only.
- **No second evidence system.** The optional reassessment (B5) uses the existing `independent`
  or `retest` session kinds. Reasons (B11) go in the existing `decide()` decision log. No new session
  kind is created.
- **No new number (FD-0070, point 5).** Every number below already exists, and its source is
  named. Where a behaviour needs a number that does not exist, it is an open question (section 4).

## 2. Words used here

- **Main skill:** the skill a teaching journey is for.
- **Earlier skill:** one the main skill builds on (its `earlier`, `learnAfter` or step-back skills).
- **Skill-gap journey:** started by decision 268's rule (`store.ts`). The check-up reads the skill
  "needs help" or "still learning", and no mix-up on it is "likely". No mix-up code is recorded.
- **Mix-up journey:** started for a mix-up that is "likely" by the approved rules.
- **Teaching cycle:** one run of teaching on the main skill. It is identified by all four of:
  1. its basis (mix-up or skill gap);
  2. its focus (the mix-up code, or the earlier skill);
  3. the set of lesson explanations it used (A, B);
  4. the teaching scenes it showed.
- **A different method:** a cycle whose (basis, focus) pair has not been used on this skill
  before. Within one pair, a new lesson explanation is a different explanation, not a different
  method. A new picture or scene alone is never a different method (`docs/learners-philosophy.md`,
  section 4).
- **Heads-up:** the early-help note on the parent's learning page ("we have noticed …"). It is
  awareness, not a request.
- **Referral:** the engine's formal request for a parent or teacher to help.
- **Rest:** the 14 days after a referral (`RULES.rounds.pauseDays`). During the rest the skill is
  not taught.
- **Optional reassessment:** a short check of the main skill alone, with no teaching, hints or
  examples, using an existing session kind. The child may skip it.

## 3. Required behaviours

Every behaviour has a test that must **observe the behaviour happening**. A check that has nothing
to examine fails as "not observed" (FD-0070, point 2; FD-0072, point 1). "Today" means the recorded
results in `engine-comparison-2026-12-22.md`, not new runs. "asc" and "desc" are the two tie
orders.

### B1. Teach the earlier idea first, where the evidence shows a gap (blocker 1; FD-0067 3a; FD-0072.4)

**Rule:** if the child's check-up answers show an earlier skill "starts earlier" (the approved
`earlierVerdict` rule), the main skill is not referred until three steps have happened, in order:

1. the earlier skill is taught;
2. the earlier skill is checked alone;
3. the **original** skill is then reassessed alone. This can be an independent step, a retest, a
   check-up answer, or a journey answer with purpose `check` or `later-check`, with no hint,
   example or help.

In the engine, "starts earlier" means teaching the earlier skill first, not giving general
teaching on the main skill.

**Parent wording:** never claims more than this evidence shows. For example, it says "adding
fractions with different denominators", not "finds fractions hard".

**Today:**

| Version | Result                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| v4.3    | Fails in both orders. Lerato-B is referred on day 19 without FR6-ADDSUB being reassessed alone after her day-7 check.                                  |
| v4.4    | Fails (Lerato-B). The earlier idea is not taught first (Lerato); adding is taught from day 2.                                                          |
| v4.5    | Fails as "3a applied to no child". In the first-round run, Lerato was referred on day 3, before the earlier idea was taught (day 6); v4.5 runs varied. |

**Test:** every referral is examined whenever a check-up earlier skill reads "starts earlier",
whether or not a look-back came first. At least one such referral must be examined.

### B1b. Mix-up journeys get targeted teaching, not unnecessary prerequisite teaching (FD-0072.4; standard row 5b)

**Rule:**

- A mix-up journey with no supported earlier-skill gap (B1's rule) does not get prerequisite
  teaching.
- Before any referral it receives targeted teaching on the mix-up.
- After that teaching, the main skill is reassessed alone. The reassessment meets `RULES.some`:
  5 answers, on 2 days, in 2 kinds of question.
- The stopping and rest safeguards take precedence.

**Today:** row 5b as recorded.

**Test:** row 5b, unchanged. Under v4.3 the examined set must include Marike and Thando.

### B2. The bad-day stop holds (blocker 2; FD-0071.6 F5; standard row 7)

**Rule:**

- At most one practice a day **per child** (as `practiceToday` and row 7 read today).
- After a practice with nothing right on a skill, the next practice on that skill waits until an
  **independent** right answer on **that skill** (by `independence.ts`) is given in a teaching
  sitting.
- Answers given with a hint, an example or planned help never lift the stop (FD-0071.6).
- The approved stop is kept as it is.

**Today:**

| Version | Result                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| v4.3    | asc: pass. desc: fails (Lerato-B, `practice FR6-ADDSUB 0/3` days 8-18, lifted mostly by hinted or example right answers). |
| v4.4    | Fails in both orders.                                                                                                     |
| v4.5    | Fails in both orders.                                                                                                     |

The failure depends on the tie order. That makes it part of the mandatory order-dependence
investigation (FD-0071.4; see B10).

**Test:**

- Row 7, unchanged: at most one practice a day per child; at most one practice with nothing right
  per child in the run.
- A new check: every practice that follows a practice with nothing right on the same skill has an
  independent right answer on that skill in a teaching sitting in between.
- At least one lift is observed, in each tie order, by a named persona that reaches a real
  independent lift.
- Even after a lift, no practice happens during a rest (FD-0074.1: independent success still
  respects the stopping, rest and reassessment rules).
- **Reachability:** `independence.ts` marks answers given after teaching in the same session as
  supported. So in a teaching sitting, only journey `check` answers given before any teaching can
  lift the stop. Which sessions may lift it is open question 10.

### B3. Success elsewhere never lifts the stop (blocker 5; FD-0071.6; FD-0073; FD-0074)

**Rule:** right answers on any **other** skill never lift the bad-day stop on the main skill. That
includes an earlier skill, a related skill at the same level, a more advanced skill and an
unrelated skill. Only B2's condition lifts it.

**Today:**

- v4.3's `practiceToday` lifts the stop when the sitting's `correctCount` is above 0, whatever
  skill each right answer was on.
- This fails in the constructed test, and is reachable on the normal path through a same-level
  skill such as FR6-EQUIV.
- v4.4 fails 3b (Marike and Thando, lifted by FR5-COMPARE).
- v4.5 fails 3b (Marike, Thando and Lerato-B).

**Tests:**

- The existing constructed test, unchanged.
- **Normal-path test (FD-0074, point 3).** This is not a constructed sitting. The case is
  reached through the engine's own FR6-COMPARE journey sittings for WHOLE_NUMBER_THINKING, which
  already ask FR6-EQUIV questions (standard, "Blocker 5 in full").
  - The test asserts that such a sitting really happened after a practice with nothing right on
    FR6-COMPARE, with right FR6-EQUIV answers and only wrong FR6-COMPARE answers.
  - It then asserts that no practice on FR6-COMPARE followed.
  - If no such sitting happens in the run, the test fails as "not exercised". No recorded run is
    known to contain one (Naledi's window also had right FR6-COMPARE answers), so a synthetic
    persona is added where needed.
- **Control (constructed, kept):** the same case with an independent right FR6-COMPARE answer is
  followed by practice. The control must pass.

### B4. One rest for the skill, whatever the journey (FD-0067 point 4; standard row 8)

**Rule:**

- From the referral (including later that same day) until 14 days later, there is no teaching
  sitting of **any** journey type on that skill. That covers mix-up teaching, skill-gap teaching,
  guided practice and lessons.
- Other skills continue, with one exception that already exists: `grownUpPause` also rests a
  skill whose likely mix-ups have all been referred.

**Today:**

- v4.3 and v4.4 pass in both fixed orders.
- v4.5 passed in the final run but failed in an earlier one (Marike; engine comparison, regression
  suite table).
- The reviewer's own run found Lerato-B practising at hour 2 of day 19, after the referral at
  hour 1. That depends on order and is not reproduced (B10).

**Test:**

- Row 8, unchanged.
- In addition, at least one rest during which a second journey on that skill was **eligible** and
  did not run. "Eligible" means `journeyStartCheck` (`store.ts`) returns ok for it, or a second
  journey on that skill is already open. Where it can be witnessed:
  - v4.3: a second mix-up journey on the same skill (Lerato-B has two FR6-ADDSUB journeys), not a
    skill-gap journey, which v4.3 refuses;
  - v4.4 and v4.5: a skill-gap journey or a second mix-up journey.

### B5. After the rest (blocker 3; FD-0067 point 5)

**Rules:**

1. **No automatic restart.** The cycle that ended in the referral does not start again by
   itself. Nor does a cycle that differs only in its pictures.
2. **Other topics continue,** during the rest and after it.
3. **One gentle reminder to the parent,** when the rest ends (FD-0067: "a gentle reminder").
   - It appears on the parent's learning page only. No email or push notification: that would
     be a new service and a possible cost.
   - It says what is known in plain words and invites the parent to look at the skill with the
     child. Whether it is awareness or a request is open question 2.
   - It is not repeated.
   - The wording goes through the language and parent-experience reviews (EN and AF).
4. **An optional, low-pressure reassessment for the child,** offered after the rest.
   - It is a short check of the main skill alone: no teaching, hints or examples.
   - It uses an existing `independent` or `retest` session.
   - Skipping it changes nothing. These stay equal: levels, evidence rows, XP, parent notes, and
     the next thing offered on other skills.
   - How often it is offered, and when offers stop after skips, is open question 3. No frequency
     is set here.
5. **What the reassessment leads to:**
   - **Right answers alone:** they only start the existing confirmation path, `verify`: 5+ fresh
     answers, on 2+ days, in 2+ kinds. Then come the 7- and 21-day memory checks. Nothing is
     concluded from the reassessment alone. The earlier referral is never reported as failure.
   - **Still not shown:** the Brain may start an intervention with **a different method**, but
     only one that B6's evidence conditions allow. A diagnosis re-check (B9) is assessment, not
     teaching: it never counts as "a different intervention was tried".
   - **No different approved intervention is available:** the skill stays paused, and the
     reminder stands. An unavailable intervention is never counted as teaching given (FD-0070.4).
6. **Never blocked indefinitely because a parent has not responded.**
   - No step above waits for a parent's reply.
   - The child keeps learning other topics.
   - A parent's response, if there is one, is information, not a gate.

**Conflict with the existing blocker 3 test (needs the founder's explicit approval):**

- Today's check (standard row 9; `standard.ts` "no automatic restart") fails on **any** sitting on
  the skill after the first referral. That includes `independent` and `retest`. It also fails on
  any second referral.
- Points 4 and 5 above would therefore fail it by design.
- The row itself says the fuller behaviour "waits for a founder-approved spec".
- **Proposed replacement for row 9** (adopted only with the founder's approval of this spec, never
  as "making the test pass"):
  - Still forbidden:
    - any teaching sitting on the skill during the rest (row 8);
    - any teaching sitting on the skill after the rest **before** a reassessment outcome of "still
      not shown";
    - any journey on that skill that was already open before the referral, resuming after the
      rest, whatever its focus;
    - any cycle whose **pair (basis, focus)** was used in any cycle on this skill before the
      referral, including a parallel journey that was never itself referred. Lesson explanations
      within a new pair are free. A new journey with an old pair is forbidden in the same way as
      resuming the old journey. (This depends on the founder's answer to question 4, and changes
      the approved episode rule.);
    - a second referral without its own heads-up (B7) and recorded causes (B11).
  - Newly allowed after the rest:
    - the optional reassessment (an `independent` or `retest` session with no teaching);
    - after a "still not shown" outcome, an intervention with a different method that B6 newly
      chooses. How many such interventions are allowed is open question 5; no number is set here.
  - Witnesses:
    - at least one referral with `referral day + 14 < simulated days`;
    - at least one reassessment offered;
    - each outcome in point 5 observed at least once, adding synthetic personas where needed;
    - a replay of the Lerato-B case: her second FR6-ADDSUB journey, open before the first
      referral, must not resume after the rest, and no **new** journey with its focus may start.
- **Journeys already open at the referral (a new behaviour, needs a founder decision):**
  - Each parallel journey closes at the referral with a **new, distinct** `closedReason` value
    (for example "closed at referral"; the exact value is a founder decision). There is no parent
    claim, and `pickJourney` can no longer pick it.
  - It must not reuse "questions_changed". Existing code reads any `closedReason` that way (a
    journey that "never finished": its old evidence still counts, and a new episode may start the
    same way). `journeyStartCheck` and the episode rule must treat the new value as finished,
    needing fresh evidence and a new (basis, focus) pair.
  - The **referred journey itself** never gets a `closedReason`. `grownUpPause` counts only
    journeys with none, so setting one would cancel the 14-day rest.
  - The new value's meaning is recorded in `docs/data-inventory.md`.
  - **Test:** a journey closed at referral gives no new episode on old evidence, the rest still
    applies, and the parent sees no "Stopped early" wording.
- **Which persona reaches "still not shown, so a different method"?** The test states this per
  version. Under v4.3 skill-gap journeys are refused, so the outcome may only be reachable through
  a mix-up that first became likely after the referral. Where no persona can reach it, it is
  reported as "not observable", as for B6 (question 12).
- **Episodes:** the approved episode rule (`store.ts`) starts a new episode on fresh "likely"
  evidence, beginning with the explanation that worked last time. Whether such an episode after a
  referral counts as a restart is open question 4.

**Today:**

| Version | Result (recorded run)                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v4.3    | Fails in both orders: after the 14-day rest the same cycle starts again on day 33 (Marike, Thando, Lerato-B), and Lerato-B is referred a second time.                                                   |
| v4.4    | Fails in both orders. First round: Marike and Thando restart on day 20 and are referred again on day 24. Committed-standard run (42a60d0): fails (Marike).                                              |
| v4.5    | Fails in both orders. First round: Marike and Thando restart on day 18 and are referred again on day 20; Lerato's adding teaching restarts on day 18. Committed-standard run (42a60d0): fails (Lerato). |

**Tests:**

- The replacement row 9 above.
- Exactly one parent reminder per rest.
- A skipped reassessment leaves the listed values equal.
- No skill-gap-to-mix-up switch without a likely mix-up (B6). The persona: no likely mix-up after
  the rest, so no mix-up journey starts.

### B6. Choosing the intervention (FD-0067 point 5; FD-0070.4; FD-0072.4)

**Rules:**

- Both mix-up teaching and skill-gap teaching are kept. Neither replaces the other automatically.
- The Brain chooses from the evidence:
  - **mix-up teaching** when a mix-up is "likely" by the approved rules;
  - **teaching the earlier skill first** when an earlier skill "starts earlier" (B1);
  - **skill-gap teaching** by decision 268's rule: "needs help" or "still learning", and no likely
    mix-up.
- Several journeys may be open at once (decision 272); no single diagnosis is forced.
- A skill gap is never recorded as a mix-up (standard row 2).
- **When the chosen intervention has no approved content:**
  - it is recorded as "not available";
  - no teaching, decision or parent claim is recorded for it;
  - it never counts as teaching given;
  - it is not "we don't know yet": missing content is not missing evidence;
  - any parent wording about it needs language review first.

**Today:**

- Under v4.3, skill-gap journeys are refused outright (`store.ts`); only mix-up journeys start.
- Skill-gap journeys use v4.4 and start only where drafts are allowed.
- Restoring skill-gap teaching is an explicit #51 acceptance requirement (FD-0070.4).
- Whether the corrected default (v4.3) gains skill-gap teaching, or only v4.4 and v4.5 do, is open
  question 7.

**Tests:**

- Ayo (skill gap) and Sipho (mix-up) each have the journey basis their evidence supports, with the
  evidence-reason fields asserted.
- Ayo's check-up evidence requirement is still unresolved (FD-0073.5; open questions row 302).
- The drafts-off test (`v43-drafts-off.db.test.ts`) is extended to every version: an unavailable
  intervention records nothing as teaching.

### B7. Heads-up before, and separate from, every referral (blocker 4; issue #51 point 6; standard row 10)

**Rules:**

- Every referral (each one, not only the first) has its own heads-up on the same skill.
- The heads-up comes on an earlier day than the referral, after any earlier referral on that
  skill, and never in the same step.
- Early awareness stays separate from a request for help.
- Every message is supported by the evidence it names.

**Today:**

| Version | Result                                                                                |
| ------- | ------------------------------------------------------------------------------------- |
| v4.3    | Fails in both orders: Lerato-B's second referral (day 33) has no heads-up of its own. |
| v4.4    | Fails: Marike, Thando and Lerato-B, on first referrals.                               |
| v4.5    | Fails: Lerato, Marike and Thando, on first referrals.                                 |

**Tests:**

- Row 10, unchanged.
- In addition, a persona or constructed case that reaches a second referral on the same skill
  (open question 5's path), so the "every referral" part is exercised.

### B8. No referral straight after a fully right sitting (FD-0072.6)

**Rule:** a referral never follows a sitting that had at least one answer on the main skill, all
of them right. Whether the rule also covers right answers given with help (Kagiso) is open
question 11.

**Today:**

- v4.3: no recorded failure, but this has never been checked.
- v4.4 fails: Naledi, `day 6: teaching (next_sitting) FR6-COMPARE 3/3 -> grown-up`.
- v4.5 fails:
  - Naledi, day 3, `FR6-COMPARE 3/3 -> grown-up`;
  - Kagiso, day 3, `FR6-ADDSUB 3/3 -> grown-up`;
  - in the first-round run, Lerato, Marike and Thando were also referred on day 3 after a 3/3
    sitting.

**Test:** every referral's preceding sitting is examined, reading answers per skill, not the
sitting's `correctCount` (which counts every skill). At least one referral is examined.

### B9. Reconsider the diagnosis when the evidence changes (FD-0071.7 F6)

**Rule:**

- The Brain does not keep teaching a mix-up the child has stopped showing.
- It does not refer on a historical diagnosis alone.
- The absence of a mix-up is never read as resolution by itself.

**Today:** Lerato-B's day-33 referral came from the journey for a mix-up she stopped showing on day
6 (v4.3, both orders).

**Tests:**

- **First, a check on the record (A-B51-2).** Run the proposed criterion below on the recorded
  Lerato-B run and report whether it fires. The criterion is likely to miss her.
  - By `src/diagnosis/evidence.ts`, a "likely" mix-up stays "likely" until it is grown out, and
    growing out needs right answers that could have shown it. Nothing ages out with time.
  - Her adding answers stay wrong because of her other mix-up, so the old one probably stays
    "likely" at the day-33 referral.
- **The criterion, as `RULES.misconception` is written:** at the time of any referral from a
  mix-up journey, the mix-up is still "likely" and not `grown_out_of`. "Likely" needs:
  - 2 sightings (`times`), or 3 where every sighting was a tapped choice (`timesIfOnlyTapped`);
  - on 2 days;
  - on 2 different questions (`kinds` counts different items).
    The answers come from the evidence sessions (`EVIDENCE_KINDS`, `src/diagnosis/checkup.ts`).
    "Grown out" needs `grownOutAfterRight` (3) right answers that could have shown the mix-up since
    it was last seen. These are existing numbers; no new window is set.
- No teaching sitting for a mix-up that is `grown_out_of`.
- If the check on the record shows the criterion does not fire, the test cannot be written yet:
  "no longer shown" has no existing rule. That goes to open question 13.
- **Witness:** Lerato-B's case is examined. A mix-up she stopped showing leads to a recorded
  reconsideration in the decision log ("a possibly wrong diagnosis" or "not enough evidence yet",
  B11), never a silent close or a referral.

### B10. Order dependence (FD-0071.4)

**Rule:**

- Order dependence is a mandatory #51 investigation (FD-0071.4).
- Every safeguard in B1-B9 and B11 holds in both tie orders. Pinning an order in tests does not
  count as a fix.
- The engine uses stable tie-breaks.
- Identical outcomes in both orders are **not** required. Question choice is seeded by the
  journey id, so a synthetic child sees different questions in each order. Lerato-B's 1/3 against
  0/3 shows this.

**Today:**

- B2's failure appears only in the descending order.
- A rest failure (B4) appeared only in the reviewer's run, in an order neither fixed order
  reproduces.

**Test:** every check in B1-B9 and B11 runs in both fixed orders and must pass in each. A-B51-3
also investigates the cause and reports it.

### B11. Telling ineffective teaching apart from other causes (FD-0070 point 5)

**Rule:**

- Before any referral, the decision log records the **cause or causes** found from the evidence,
  each with the evidence ids it cites:
  - ineffective teaching (the same method tried repeatedly);
  - a possibly wrong diagnosis (B9);
  - a missing earlier skill (B1);
  - supported but not independent success;
  - **not enough evidence yet.**
- Separately, it records the **response** chosen: rest, a heads-up, a referral, or a different
  method.
- The parent wording follows that record.

**Today:** this is not recorded as one decision.

**Test:**

- Every referral has at least one recorded cause, each with cited evidence ids.
- "Not enough evidence yet" is reached in at least one case.
- A referral may never be its own cause.

## 4. Open questions for ChatGPT (Learning Science Research Programme, #52) and the founder

These need research or a decision. No numbers are invented here.

1. **How long is too long?** FD-0070.5 says about 17 days of teaching without meaningful
   improvement is not a standard to keep, and must be investigated and improved under #51.
   - Approved numbers that could be reused without inventing any:
     - early help's `changeExplanationAfter` (3);
     - the heads-up after 5 sittings on 2 days;
     - `window` (21);
     - `calendarCapDays` (42).
   - Options:
     - (a) keep the existing referral trigger for this correction, and rely on B5 and B11 to stop
       repetition;
     - (b) a research-based earlier end.
   - Recommendation: (a) now. FD-0070.5's improvement is then still open, and it goes to #52 as
     research for (b).
2. **The reminder at the end of the rest:** is it awareness, or a request? What are the exact words
   (EN and AF)? Should it name the earlier skill when B1 found one?
   - Recommendation: awareness, in plain words. Name the earlier skill only when B1's evidence
     supports it.
3. **The optional reassessment:** how often is it offered, and when do offers stop after skips? Do
   ordinary check-up or memory-check answers on the skill count as the reassessment?
   - Recommendation:
     - offer it only where the child already sees the skill (the topic page), never as a pop-up;
     - let check-up answers alone on the skill count;
     - no frequency until #52 advises.
   - Letting check-up answers count is a new rule with no source, so it needs a founder decision.
4. **Episodes after a referral:** does a new episode started by fresh "likely" evidence, beginning
   with the explanation that worked before, count as a restart?
   - Recommendation: it counts as a restart unless its (basis, focus) pair is new. Row 9 in B5
     depends on this answer. It also changes the approved episode rule (`store.ts`), and stops a
     method that worked in an earlier, successful episode from being reused after a later referral.
     Founder decision.
5. **How many different methods after a rest, and what follows if they fail?** This spec sets
   no number.
   - Recommendation: the skill stays paused, the reassessment stays available, and a teacher is
     suggested. Never a third automatic cycle. Founder decision.
6. **The run-wide bad-day limit:** row 7 allows at most one practice with nothing right per child
   in the whole run. Should that stay, now that only independent main-skill answers lift the stop?
   - Recommendation: keep it until A-B51-4 shows it is no longer needed.
7. **Which version gains the correction?** Restoring skill-gap teaching (B6) and fixing B3 in
   `practiceToday` would change the live default's behaviour. CAR1 A-B51-3 says "behind the
   existing off switches", but v4.3 has no such switch.
   - Options:
     - (a) correct v4.3 in place, with the founder's approval;
     - (b) put the correction behind a new off switch;
     - (c) correct only v4.4 and v4.5.
   - Recommendation: (b), so the default stays exactly as approved until A-B51-5.
8. **The 14-day rest and school holidays:** calendar days or school days?
   - Today: calendar days. Recommendation: keep calendar days.
9. **New stored fields:** do the reminder, the reassessment offer and the B11 causes need new
   stored fields?
   - Each new field needs a founder decision on the schema change, `docs/data-inventory.md` and
     the export.
   - Recommendation: use the existing decision log wherever it can hold them.

10. **Which sessions may lift the bad-day stop (B2)?** Answers after teaching in the same session
    are not independent, so in a teaching sitting only `check` answers given before any teaching
    could lift it.
    - Options:
      - (a) teaching sittings only, as today;
      - (b) also independent right answers in check-ups and retests on that skill.
    - Recommendation: (b), because those are the cleanest independent evidence. This is a new
      rule with no source, so it needs a founder decision.
11. **B8 and helped answers:** does "no referral after a fully right sitting" also apply when the
    right answers were given with help (Kagiso, v4.5)?
    - Recommendation: yes. A referral straight after a fully right sitting misleads the parent
      either way. The helped answers still never count as independent evidence. This is a new
      rule with no source, so it needs a founder decision.
12. **B6 with drafts off:** skill-gap journeys start only where draft content is allowed, and
    acceptance runs with drafts off. Ayo's skill-gap journey may then never start on any version.
    - Which approved content, or which question 7 option, makes B6 observable with drafts off?
    - Recommendation: answer this together with question 7. Until approved skill-gap content
      exists, B6's skill-gap part is reported as "not observable", not as a pass.

13. **How is "no longer shown" decided (B9)?** Under the existing rules, a mix-up the child stops
    showing can stay "likely" for good when the child's answers stay wrong for another reason.
    - Candidate: the mix-up's code is absent from the child's wrong answers on questions that could
      have shown it (`couldShow`).
      - It needs a minimum count, or one answer would decide (standards, section 5). Existing counts
        that could be reused: `RULES.misconception.times` (2) or `grownOutAfterRight` (3).
      - It needs a starting point: the journey's last teaching, or the last sighting of the mix-up.
      - The choice is for #52 and the founder.
    - Recommendation: #52 advises; founder decision. B9's test waits for the answer.

**Also in #51's scope, listed so they are not lost:** the one-day "needs help" check (issue #51,
"Done when"), and the P6 and P8 release blockers. Neither is specified here. Each needs its own
section in a later revision.

## 5. Acceptance (A-B51-2 to A-B51-5)

- **Coverage:**
  - Each behaviour B1-B11 has a regression test that observes it. B9's test may wait on open
    question 13, and B6's skill-gap part on question 12. Until then, each is reported as "not yet
    testable", never as a pass.
  - Each test runs on v4.3, v4.4 and v4.5, in both tie orders, with drafts off and the founder
    approvals applied.
  - Each test fails on every version and order in that behaviour's "Today". Controls and
    unaffected versions pass and are kept as passing tests.
- **Preserved:**
  - Blockers 1, 2, 4 and 5 stay unchanged until the correction makes them pass.
  - Blocker 3 (row 9) changes only to the replacement in B5, and only with the founder's
    explicit approval.
  - Nothing is skipped or weakened.
  - `dx-freeze` stays intact.
- **Gates:**
  - All db tests pass with each engine version on and off.
  - The independent educational review (ChatGPT, and the canary-checked assessment specialist)
    returns no open findings. This is AI review; it is not teacher verification.
  - Nothing activates without a separate founder decision (A-B51-5).

## 6. Out of scope

- Hosted or production changes.
- New paid services, email or push notifications.
- Real-child data.
- Changing approved thresholds.
- Any change to marking, mastery or the memory checks.
- MIF2 r2 (frozen and inactive).
- A second evidence or marking system.
- The private research specifications (LSR10-A to D) inform #51 but are not copied here
  (FD-0071.8).
