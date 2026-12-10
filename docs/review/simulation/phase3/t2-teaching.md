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
