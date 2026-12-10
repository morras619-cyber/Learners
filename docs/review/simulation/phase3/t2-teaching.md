# Teaching engine T1 and T2: what was built and what the simulation shows

Founder approval, 10 December 2026: T1 (a learner model that responds to teaching in seven
ways) and T2 (test the teaching engine), "deterministic and simulation-only for now. Don't
change the live teaching experience." Nothing in the app uses any of this; the live Learning
Brain, the 80% rule, the database and every screen are unchanged.

**Limit, stated plainly:** these are made-up learners whose response to teaching we designed.
The simulation tests the engine's _decisions_. It cannot show that any explanation teaches a
real child; only a teacher (T3) and, later, real children can.

## T1: a learner who can be taught (`src/simulation/teach/learner.ts`)

A new, separate model; the frozen S1 learner is untouched. Each made-up learner holds one
mix-up and has a hidden response type: understands immediately; understands after another
explanation (B, not A); needs guided practice; can redo an example but not a new problem;
improves gradually; understands then forgets; does not improve. Plus careless slips, guessing
on tap questions, and mix-ups that do not always show. 13 tests pin each type's behaviour.

Not done: a "picture-only" learner (understands pictures but not notation). It was in the plan,
not in the founder's list of seven; it can be added later.

**Hidden set:** written independently by the assessment-specialist agent from
`docs/review/simulation/hidden-test/brief-teach-1.md`, before the engine existed, and sealed
(fingerprint `ab6f517b...`). 53 learners x 3 seeds, all seven types, all 18 mix-ups, with the
author's own expectations. The agent kept the files outside the project (its rules forbid a
reviewer from changing files); they were copied in byte for byte and the fingerprint checked.

## T2: the teaching engine (`src/simulation/teach/engine.ts`)

The engine sees only the identified mix-up and the learner's answers, never the hidden type (a
test checks this). It:

1. explains (A) and checks alone on new numbers, using only question kinds the unchanged
   quality check rates "supporting" or better for that mix-up;
2. if A did not work, explains differently (B), never repeating A;
3. if B did not work, gives guided practice with help that fades: worked example, hint on
   request, hint only after a wrong answer, no help;
4. watches for copying: the example's twin and a new question with the example in view, then a
   new one with the example hidden;
5. verifies independent understanding with the locked improvement tracker, plus unfamiliar
   stories; unclear evidence means "not sure yet, check another day";
6. checks again at least 7 days after the last teaching; if forgotten, teaches again once;
7. calls in a parent or teacher when A, B and practice did not help enough, when understanding
   cannot be verified, or when it is forgotten twice.

**Baseline:** today's simpler "help, then try again": one explanation, then daily practice
where a wrong answer gets a hint and another try, judged by the live Learning Brain (read
only), and one later check. It never switches explanation and never refers.

## Results

Full tables: `t2-results.md` (development, 378 runs; the engine was tuned on these) and
`t2-hidden-results.md` (the one run on the sealed set, 159 runs; the engine was not changed
after it).

On the **hidden set**:

| What                                          | Engine                                     | Baseline     |
| --------------------------------------------- | ------------------------------------------ | ------------ |
| Verified "can do it alone"                    | 58%                                        | 58%          |
| ... and that was wrong                        | 3 of 92 (3%)                               | 1 of 93 (1%) |
| Truly understands a week after teaching ended | **68%**                                    | 48%          |
| Needed explanation B (after-another type)     | **100% understood**                        | 0%           |
| Copied examples (copies-example type)         | 50% understood; 15 of 17 referrals fitting | 0%           |
| Understands then forgets: a week later        | **75%**                                    | 33%          |
| Never improves: parent or teacher called in   | **18 of 18**                               | never refers |
| Needs guided practice: a week later           | 63%                                        | **96%**      |
| Referrals that were fitting                   | 48 of 78 (62%)                             | -            |
| Questions per learner                         | 34                                         | 82           |
| Agreement with the independent author         | 72-87%                                     | -            |

**What worked:** noticing an explanation had not landed and switching (A to B); naming
copying; finding forgetting a week later and teaching again; calling in help for learners who
do not improve, instead of practising for weeks; fewer questions overall. Wrong "understood"
conclusions stayed within the target of 1 in 20.

**What did not, and needs a decision before any more tuning:**

1. **The engine refers too readily.** 30 of 78 referrals came when the learner could in fact
   do it alone (by the hidden truth), mostly learners who were still improving slowly or were
   careless. The development set (better tuned) had fewer such referrals; the hidden set's
   noisier learners exposed it. It also explains the one result where the baseline wins: for
   learners who need a lot of guided practice, three weeks of daily practice beats an engine
   that stops and refers within one to two weeks.
2. **The locked improvement tracker needs its latest 3 answers alone on 2 different days.** A
   session with 3 or more answers alone on one day leaves it at "not enough evidence" for good.
   The engine works around this (at most 2 answers alone on the last verifying day); the tracker
   is unchanged. A real app session would need the same care.
3. **Weak check questions.** For 4 of the 18 mix-ups (drops the whole, subtracts backwards,
   stops after the first step, answers a different question) no Grade 6 question kind is rated
   "supporting" or better in at least half of its number choices; for 2 more (part to part,
   fraction upside down) only the Grade 5 picture question can show them. Teaching on these
   cannot be verified well with today's questions.
4. **Copying is also named for some learners who simply never improve** (5 on the hidden set):
   the referral is still right, but the reason given is not.

After the hidden run, a closer look at why individual referrals went wrong was stopped (it
would mean reading the sealed set again). Only the totals above are used.

## What this does not change

No app code, database, Learning Brain rule, threshold, parent wording or child screen changed.
The quality check and the improvement tracker are unchanged and under behaviour-lock tests.

## Version 2: a more patient engine (founder, 10 December 2026: "Make the engine more patient")

Changes (tuned on the development learners only; `ENGINE_RULES.changes` in `engine.ts`):

- practice continues while the learner is still improving (a session with a new best score
  resets the "stuck" count; 4 sessions without progress, not 3, end it);
- stuck with little help: step back once to more help before giving up;
- failed verification leads to more practice and another check within the three-week window
  (up to 4 checks), not straight to a referral;
- forgotten work is taught again and practised before referring;
- an unclear week-later check (at least 2 of 3 right, mix-up not clearly seen) is repeated once
  on another day before concluding "forgotten".

One more change was tried and dropped: needing 3 of 3 right without help before verifying made
wrong "understood" conclusions worse on the development learners.

**New hidden set teach-2:** written independently (56 learners x 2 seeds), sealed
(`edf68d62...`) before any version 2 tuning, run **once** with version 2. Full tables:
`t2-hidden-teach-2-results.md`.

| What (hidden set)                             | Version 1 on teach-1 | Version 2 on teach-2 | Baseline on teach-2 |
| --------------------------------------------- | -------------------- | -------------------- | ------------------- |
| Referrals while the learner could do it alone | 30 of 78 (38%)       | **16 of 53 (30%)**   | never refers        |
| Wrong "can do it alone"                       | 3 of 92 (3%)         | **10 of 66 (15%)**   | 3 of 66 (5%)        |
| Truly understands a week after teaching       | 68%                  | 62%                  | 47%                 |
| Needs guided practice: a week later           | 63%                  | 61%                  | 94%                 |
| Agreement with the independent author         | 72-87%               | 74-87%               | -                   |

The two hidden sets are different learners, so version 1 and version 2 are compared only
roughly.

**What this shows:**

1. **Patience reduced unneeded referrals, but at a real cost.** Wrong "can do it alone"
   conclusions rose to 15%, three times the 1-in-20 target, almost all for slow learners (needs
   guided practice: 6 of 13; improves gradually: 4 of 16). Checking again more often gives a
   learner who is "nearly there" more chances to pass by a lucky streak. **Version 2 is not
   acceptable as it stands**, and is worse on this point than version 1.
2. **Slow learners are still better served by plain daily practice** (94% vs 61% a week later).
   The engine's three-week window and its stop-and-check rhythm do not suit them.
3. What held up across both hidden sets: switching to explanation B when A did not land, finding
   forgetting a week later, and calling in help for learners who never improve (all 14 of 14).

**The likely fix, not yet made:** each repeated check should need _more_ evidence than the one
before (for example more answers alone, over more days), so that patience does not become
"keep testing until lucky"; and slow-but-improving learners should keep practising daily rather
than stopping for checks. Testing that would need hidden set teach-3. Both hidden sets have now
been used.

## Version 3: practise first, check separately, say "not yet" (10 December 2026)

Founder decision (10 December 2026): "Option 1 with safeguards", as an investigation only. The
revised rules are **not** activated or integrated anywhere in the app; the live Learning Brain
stays authoritative. Code: `src/simulation/teach/engine-v3.ts` (version 2 is kept unchanged for
comparison). Tests: `engine-v3.test.ts`.

**What changed from version 2.**

- **Teaching and checking are separate.** After explanations A and B, the child practises every
  day with help (an example, a hint on request, or a hint after a wrong answer). Help fades step
  by step but practice never becomes the evidence.
- **Checks are short and separate.** Once help is at its lightest, the child answers two
  questions alone each day, with an unfamiliar story question every second day.
- **Repeated checks need more, and fresh, evidence.** Independence is confirmed only by a block of
  new answers, all right, with no mix-up and at least one unfamiliar story: 5 answers the first
  time, then 6, then 7. Answers already used in an earlier block never count again. The improvement
  tracker must also say "independent".
- **Slow progress is not a reason to refer.** A parent or teacher is called in (from day 12) only
  when the child cannot manage even with hints, or gets a quarter or fewer of recent checks right.
- **"Understanding is not yet confirmed."** When the three weeks run out and the child is still
  improving (or gets at least half the recent checks right), the engine says so instead of
  confirming or referring.
- A week-later check, re-teaching after forgetting, and a referral if a learner forgets twice, as
  before.

**Development results** (126 made-up learners x 3 seeds, `t2-v3-results.md`): wrong "can do it
alone" 1 of 234; guided-practice learners 98% a week later (version 2: 89%); no slow learner
referred early; every learner who never improves referred.

**The one run on sealed hidden set teach-3.** teach-3 was written and sealed by the
assessment-specialist agent (brief `docs/review/simulation/hidden-test/brief-teach-3.md`) before
version 3 was tuned. Version 3 was frozen (file fingerprints in
`data/simulation/hidden/teach-3-run.json`) and run once, with version 2, a six-week window and the
baseline in the same run. Full results: `t2-hidden-teach-3-results.md`. 55 made-up learners x 3
seeds = 165 runs.

| Founder's measure (target)                                  | Version 3, three weeks                | Version 3, six weeks | Version 2 (same set)  | Baseline |
| ----------------------------------------------------------- | ------------------------------------- | -------------------- | --------------------- | -------- |
| 1. Wrong "can do it alone" (below 5%)                       | **1 of 78 (1%)**                      | 1 of 99 (1%)         | 7 of 107 (7%)         | 2 of 99  |
| 2. Guided-practice learners a week later (better than v2)   | **96%**, none referred                | 96%                  | 67%, 8 of 27 referred | 96%      |
| 3. Gradual improvers referred too early (none)              | **0 of 30**; 19 confirmed, 11 not yet | 0; 24 confirmed      | 5 of 30               | -        |
| 4. Never improve: referred, and fittingly (all)             | **18 of 18, all fitting**             | 18 of 18             | 18 of 18              | -        |
| 5. Explanation B found to work for "after another" learners | 13 of 18 (72%)                        | same                 | same                  | -        |
| 6. Forgetters: forgetting found and taught again            | **11 of 27 (41%)**                    | 12 of 27             | 14 of 27              | -        |
| 7. Questions per learner                                    | 74                                    | 102                  | 44                    | 80       |
| 8. Time ran out: "not yet confirmed"                        | 54 of 165 (6 truly not yet able)      | 31 (5)               | never says "not yet"  | -        |
| 8b. Confirmed in the last three days: wrong                 | 0 of 13                               | 0 of 1               | 0 of 10               | -        |

**What this shows, measure by measure:**

1. **Met.** False independence fell to 1% (version 2 on the same learners: 7%). Fresh, growing
   check blocks stopped "keep testing until lucky".
2. **Met.** Guided-practice learners keep the benefit of daily practice (96%, equal to the
   baseline, version 2: 67%), and none was referred.
3. **Met.** No gradual improver was referred. A third of them were still "not yet confirmed" at
   three weeks; given six weeks, most of those were confirmed (19 to 24).
4. **Met.** Every learner who never improves was referred, and every referral fitted.
5. **Unchanged from version 2.** B works where it should (72%), but the engine also credits B for
   16 runs of other learner types who were simply improving anyway. A teacher should not read
   "B worked" as proof that B is the better explanation for that child.
6. **Not met: the weak point.** Only 11 of 27 forgetters were found and re-taught; 4 week-later
   checks said "remembers" when the learner had forgotten; a week later only 52% of forgetters
   could do it alone. Fewer forgetters reach a confirmed result (so fewer get a week-later check),
   and one 3-question check sometimes catches a lucky day.
7. **Probably reasonable, a judgement call.** About 74 questions over three weeks (3 to 4 a day),
   fewer than the baseline (80), but 30 more than version 2.
8. **Met for honesty, costly for speed.** Time running out never became a success (0 wrong among
   late confirmations). But a third of all learners (54 of 165) ended "not yet confirmed", and 48 of
   those could in fact do it alone a week later. Version 3 is cautious: it rarely says "can do it
   alone" wrongly, but it often says "not yet" when the child is already there.

**Uncertain.** These are made-up learners with made-up response types; the numbers test the
engine's decisions, not whether any explanation teaches a real child. teach-3 has now been used;
any further change (for example to forgetting or to "not yet") needs a new hidden set teach-4.

## Version 4: the teach-4 stage (10 December 2026)

Founder decision (10 December 2026): "Proceed with Option 3". Version 3 is a promising
provisional baseline, **not approved for production or app integration**. Version 4 is an
investigation only: nothing in the app uses it; the live Learning Brain, database, parent reports
and app behaviour are unchanged. Not committed (the founder asked for separate approval).

**Order of work, as directed.**

1. **Version 3 and teach-3 preserved.** `engine-v3.ts` is unchanged. A lock test
   (`engine-v3.lock.test.ts`) checks its fingerprint against the teach-3 run record, and pins its
   decisions on every development learner. The teach-3 files and results are untouched.
2. **Comparison reconciled** (`t4-investigation.md`, development learners only; see below).
3. **teach-4 written and sealed first** by a new assessment-specialist agent run, from
   `docs/review/simulation/hidden-test/brief-teach-4.md`. The brief asks for learners for each of
   the four questions, and a new optional expectation `explanationBHelps`. teach-4 has 65 learners
   x 3 seeds. Fingerprint `f3a29de5...`, copied in byte for byte and checked. It was not read.
4. **Version 4 developed** (`engine-v4.ts`) on the development learners only, plus a second, wider
   development population (`devPopulationWide`: forgetting after up to 10 days, slips up to 0.2).
   The first population stopped at 7 days, which hid the forgetting problem.
5. **Frozen and run once** on teach-4 (fingerprints in `data/simulation/hidden/teach-4-run.json`,
   lock test `engine-v4.lock.test.ts`). The same run included version 4 with six weeks, version 3
   with three and six weeks, version 2 and the baseline. Results: `t4-hidden-teach-4-results.md`.

### Reconciling the comparison (founder's technical point)

- **Different denominators.** "1 of 78" and "7 of 107" counted the runs where each engine reached
  a decision. Version 2 decides sooner and for more runs; version 3 says "not yet confirmed" for
  many runs version 2 decided on. The rates compare how often each engine was wrong _when it
  decided_. Wrong decisions per 100 runs, a common denominator, are in `t4-investigation.md`.
- **A definition difference was found.** Earlier reports counted the engine's _final_ state.
  Version 2 keeps its first "can do it alone" day after a learner forgets and is re-taught.
  Version 3 clears it, so a first decision followed by forgetting dropped out of version 3's
  count. All reports from this stage count **every** decision on its day, for every engine
  (measure 1); the old count is shown alongside (measure 1b). On teach-4 the difference matters:
  version 3 is 2 of 124 counted this way against 1 of 106 the old way, and version 2 is 37 of 254
  (15%) against 13 of 134 (10%).
- **teach-3 was not recounted.** Recounting it would mean running a used hidden set again, so
  its published figures stand as they are. On the development learners the two ways of counting
  give the same result for version 3 (1 wrong). Version 2's teach-3 figure of 7 of 107 is probably
  an undercount.
- **Six weeks:** the same runs, the same definitions and the same rules; only the teaching
  window differs. Measure 8b in the teach-3 report ('confirmed in the last three days') is
  measured against each window's own end, so its denominators are not comparable.

### What version 4 changes (one per priority; full notes at the top of `engine-v4.ts`)

1. **Forgetting:** two spaced later checks (a week after teaching, then two weeks after that), 4
   questions each, with a clear pass, a clear fail, and more questions when unclear.
2. **Needless "not yet":** most capable learners left unconfirmed by version 3 failed a check
   block by a single careless slip. In version 4, a block with one wrong answer that is not the
   mix-up is extended with 4 fresh answers, which must all be right. A block is never simply
   ignored, and never mixed with the mix-up. Independence still needs a story question right,
   answers on 2 or more days, and 2 or more question forms. The locked tracker's 'latest 3
   answers' rule is no longer one of the conditions, because it failed 67 all-right blocks on the
   development learners.
3. **Explanation B:** when A does not work, A is taught once more before B, as a comparison. B is
   credited only when neither round of A showed learning and B did; otherwise the result says
   "improved, but B is not shown to be the cause".
4. **Question burden:** 2 practice questions instead of 3 once help is at its lightest.
5. **Fixed during development:** if the time limit ended before any practice, the engine called in
   a parent with no evidence. It now says "not yet confirmed".

### The one run on teach-4 (195 runs per engine)

| Measure (target)                                          | v4, three weeks         | v4, six weeks | v3, three weeks     | v2         | Baseline |
| --------------------------------------------------------- | ----------------------- | ------------- | ------------------- | ---------- | -------- |
| 1. Wrong "can do it alone", every decision (below 5%)     | **0 of 184**            | 0 of 203      | 2 of 124            | 37 of 254  | 2 of 120 |
| 2. Guided-practice learners a week later                  | **100%**, none referred | 100%          | 97%                 | 67%        | 100%     |
| 3. Gradual improvers referred early                       | **0 of 33**             | 0             | 0                   | 3          | -        |
| 4. Never improve: referred, fittingly                     | **18 of 18**            | 18 of 18      | 17 of 18            | 18 of 18   | -        |
| 5. B credited: right learner type / 'after another' found | **17 of 18** / 17 of 24 | same          | 23 of 35 / 23 of 24 | same as v3 | -        |
| 6. Forgetters found and taught again                      | **36 of 36**            | 36 of 36      | 11 of 36            | 13 of 36   | -        |
| 7. Questions per learner                                  | **62**                  | 68            | 74                  | 41         | 78       |
| 8. "Not yet confirmed" (could in fact do it alone)        | **25 (24)**             | 5 (5)         | 56 (46)             | 0          | -        |

**What this shows, priority by priority:**

1. **Forgetting: solved in the simulation.** Every forgetter was found (36 of 36; version 3: 11),
   including all 12 who forget only after more than a week. Version 3 found none of those.
   **Cost:** 12 false alarms (a later check said "forgotten" when the learner remembered), so some
   children would be re-taught needlessly.
2. **Needless "not yet": more than halved, with no rise in false independence.** 25 runs end "not
   yet confirmed" (version 3: 56), with 0 wrong decisions out of 184. Most of the remaining 25 are
   learners who need guided practice and are still improving at three weeks. Given six weeks, only
   5 remain. So for these learners, time really is the limit, not the checking rule.
3. **Explanation B: credit is now almost always right, but found less often.** 17 of 18 B credits
   were for learners whom B really helps (version 3: 23 of 35). B was credited for 17 of the 24
   runs where it really helped (version 3: 23). Teaching A a second time as a comparison costs
   these learners time and sometimes hides B's effect. Within one child the engine still cannot
   fully separate "B helped" from "would have improved anyway": the comparison is reasonable
   evidence, not proof. Which explanation works more often is better answered across many
   children, in a pilot.
4. **Question burden: lower.** 62 questions per learner (version 3: 74; baseline: 78). Version 2's
   41 came with 15% wrong decisions.

**Disagreements with the independent author** (agreement: reaches alone 71%, referral 83%,
forgetting 90%, B 94%):

- The largest is a design question, not a measurement. For a learner who forgets, is re-taught
  and forgets again by the next spaced check, version 4 calls in a parent or teacher ("forgotten
  twice", 33 runs). The author judged that no referral is needed: Learners could plan regular
  revision itself. Open question 107.
- Also: 12 guided-practice runs did not reach a confirmed result within three weeks; the author
  expected them to.

**Uncertain.** These are made-up learners: the results test the engine's decisions, not real
teaching. The learner model decides, for example, that a re-taught forgetter remembers twice as
long, and that later checks are not themselves practice. Version 4's spaced checks may matter
more or less with real children. teach-4 has now been used. Version 4 is a candidate baseline for
a pilot design, not for the live app.
