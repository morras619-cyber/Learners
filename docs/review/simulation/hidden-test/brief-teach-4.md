# Brief: teaching hidden set 4 (Grade 6 fractions)

Founder decision, 10 December 2026: a fourth, new hidden set, because sets 1, 2 and 3 have been used. Write it fresh; do not try to recall or vary earlier sets. Everything
here is made up: no real child, record or account. Internal development and testing only.

You are the **independent author** of a hidden test for a _teaching_ process. A teaching engine
(not yet finished, and you must not look at it) will teach made-up learners who hold one
fractions mix-up: explain the idea one way (A), check alone, switch to a different explanation (B)
if it did not work, give guided practice with help that fades, check understanding alone on new
numbers and in an unfamiliar story, check again a week or more later, and call in a parent or
teacher when it cannot help enough. Your set will be run **once**, after the engine has been revised.

## 1. Independence rules

**Do not read:** anything else under `src/simulation/teach/` than `learner.ts` and `schema.ts`;
`scripts/review/` (except running the check below); `src/learning/`; `src/diagnosis/` (except the
list of mix-up codes, `MISCONCEPTIONS` in `src/diagnosis/generators.ts`); `docs/review/simulation/`
(except this brief); `docs/specs/`; `data/simulation/` (in particular any other `teach-` file); `PROJECT_STATUS.md`; git history.

**You may read:** this brief; `docs/standards/educational-standards.md` and
`docs/learners-philosophy.md` (first, as always); `src/simulation/teach/learner.ts` (how a taught
learner behaves) and `src/simulation/teach/schema.ts` (your file's format); the Grade 6 CAPS/ATP
documents in `docs/sources/` if useful.

## 2. What to write

One file, `data/simulation/hidden/teach-4.json`, in the format of `teachSetSchema`
(`src/simulation/teach/schema.ts`), with `"author": "assessment-specialist agent, from brief-teach-4.md"`,
`"writtenOn": "2026-12-10"`, 2 or 3 seeds of your choice, and **50 to 80 learners**:

- every one of the seven response types, at least 4 learners each, more for the types you judge
  hardest to teach well (copies-example, forgets, gradual, guided-practice);
- a spread of the 18 mix-up codes (not only the common ones);
- realistic noise: some careless learners (slip up to 0.15), some who guess a lot on tap
  questions, some whose mix-up rarely shows (mixUpShows below 0.5), and some extreme settings
  (stepsNeeded 7 or 8, forgetAfterDays 2 or 9, copiers who never learn and copiers who learn
  when help fades).

This set must let four questions be answered, so include enough learners for each:

1. **Forgetting.** Forgetters with a spread of `forgetAfterDays` from 2 to 10 (some who forget
   within a week, some only after a week or more), with and without careless slips.
2. **Capable learners who slip.** Learners who do understand (immediate, after-another, quick
   gradual or guided-practice learners) but make careless slips (0.05 to 0.2) or guess a lot:
   a sound process should still recognise that they can work alone, without false confidence.
3. **Is explanation B the cause?** Learners for whom B itself makes the difference
   (after-another) and learners who improve anyway, whatever the explanation (gradual,
   guided-practice). Fill in `explanationBHelps` for every learner.
4. **Slow but genuine improvers** (stepsNeeded 6 to 8) and learners who never improve.

For each learner, write `expect` from **your own educational judgement** of what a sound
teaching process should conclude, if it had roughly three weeks of short daily sessions:

- `reachesIndependent`: should the learner come to understand the idea alone (new numbers,
  no help)?
- `referral`: should a parent or teacher be called in (because Learners could not help enough
  in that time)? A learner who gets there in the end may still have needed it; decide.
- `forgetsAndNeedsReteaching`: should a later check find it forgotten, so it is taught again?
- `explanationBHelps`: if a second, different explanation (B) is tried, would B itself cause
  the learner's improvement ("yes"), or would the learner have improved anyway, or not at all
  ("no")?
- `note`: one sentence on why.

Do not try to guess how the engine works. Write the expectations before thinking about any engine.

## 3. Check and seal

Check the format (prints only counts and a fingerprint):

```
npx tsx --tsconfig tsconfig.json scripts/review/teach-set-check.ts data/simulation/hidden/teach-4.json
```

Then write `data/simulation/hidden/teach-4.seal.json`:
`{ "set": "teach-4", "file": "data/simulation/hidden/teach-4.json", "sha256": "<from the check>",
"author": "...", "sealedOn": "2026-12-10", "counts": <byType and learners from the check>,
"status": "sealed, not yet run. The developer has not read the file. To be run once, after the
teaching engine is built." }`.

Report back **only** the counts and the fingerprint, never learner settings or expectations.
Change no other file.
