# WUI5b and WUI5c: three-pilot TeachingScene harness and recovered desk changes

Date: 17 December 2026. Branch: `wraggies-unified-candidate`. Founder approval: 17 December 2026 ("During WUI5,
incorporate the latest TeachingScene implementation and carefully reconcile the recovered chalkboard and mascot
improvements. Reconstruct the recovery patch against its original base rather than applying it directly to the
candidate.")

Source: Astra's final handover `a1b028d` (`docs/mobile/integration/28-native-teaching-handover.md`) and the
three-pilot checkpoint `bfd1e57`.

## WUI5b: the TeachingScene review harness

- `review/mtl5a/` now matches the three-pilot checkpoint (FR-005 Pizza, FR-006 Scissors, FR-010 Word problems),
  replacing the older Scissors-only copy (`ea928d9`). Docs 26 and 27 are updated from `a1b028d`, and doc 28 (the
  handover) is added. Doc 28 is excluded from Prettier because its recovery diff must stay byte-exact.
- The harness is a separate Expo entry built in a temporary folder. It is not part of the learner app, has no
  marking, sign-in, evidence or network access, and its offline bundle (which holds future frames) must never be
  shipped to learners. The existing MTL isolation test still passes: no app or mobile source refers to the MTL.
- Checks: 13 of 13 harness tests; the authoring comparison checks 21, 23 and 23 authored frames in English and
  Afrikaans. The candidate MTL workflow now fetches the one pinned draft commit (`9eb0e13`) and runs both.

## WUI5c: recovery patch, reconstructed on its original base

1. Extracted the diff from doc 28 and applied it with `git apply --cached --unidiff-zero` to a temporary index
   holding the V3 base `1f2c37d`. The resulting tree is exactly `fd0ba24c097dd5896e09e0aee87081eba10d5624`, the
   tree the handover names.
2. Ran the handover's four test files on that tree: 22 of 22 pass.
3. The candidate's copies of the four existing files (`mobile/PracticeDesk.js`, `mobile/practiceDesk.cjs`,
   `mobile/tests/practiceDesk.test.cjs`, doc 25) are byte-identical to the base. The reconstructed files therefore
   come across unchanged, with no conflicts, plus the new `mobile/chalkExpression.cjs`.

What it changes:

- The mascot sits behind the desk ledge, clipped (mascot improvement).
- The desk remembers which words the learner marked, and on maths prompts writes the matching numbers and
  operation signs on the chalkboard ("auto-chalk"). Only words the learner selected can contribute.
- Three new tests. Mobile: 270 of 270 pass; lint is clean.

### Auto-chalk: limits and teacher review

The parser guesses an operation from words such as "difference", "each" or "share". Those guesses are teaching
heuristics and **need teacher review** (doc 28). Today it can run only inside the maths Practice Desk, which the
server must allow and which is shown only in practice rounds, quick practice and puzzles. It never appears in
practice tests, assessments, MTL lessons or MTL predictions. A new check in `scripts/review/mtl-boundary.test.ts`
fails if the MTL review harness ever uses the parser, or if the desk's practice-only gate changes. The chalk is a
note on the board, never an answer: marking stays with the server under the marking lock.

Teacher review item: confirm the English and Afrikaans word lists in `mobile/chalkExpression.cjs` (for example
"difference" as subtraction, "each"/"elke" as multiplication or division) for Grades 4 to 7.

## Not changed

No marking, evidence, schema, migration, hosted database, Vercel or deployment change. WUI5d (all eleven lessons in
the TeachingScene) follows.
