# MTL5B.5 — Unified teaching authoring review

Status: consolidation candidate, isolated and not approved for live delivery. All eleven immutable source manifests are retained. `consolidate.cjs` checks each Git blob fingerprint and produces one deterministic private library (`mtl.review-library/1`) with eleven `mtl.review-authoring/1` lessons. The original frame, step, task and permanent difficulty identities, bilingual text, math and attention are preserved. Normalized revision suffix: +unified.1. Source provenance includes original schema, revision, filename and blob.

## Audit findings and resolutions

| Finding | Unified review decision |
|---|---|
| Four incremental authoring schemas | One normalized format; keep the pinned sources instead of rewriting them. |
| Scissors occupied slots lacked explicit identities | Deterministically derive original piece IDs and split lineage, preserve moved piece identity through both restorations, label the measuring reference separately. IDs are local to a task, not learner data. |
| Selected pieces vs physical inventory | One pieces model with strip/sector/liquid geometry, positive integer weights, occupied slots, separate selectedIndices and explicit usage. Selection does not remove physical stock. Reference and comparison models do not add to stock. |
| Overloaded action `to` | Private route field separate from action; movePiece has explicit source and destination object/position. |
| Different split and select operations | splitParts with explicit per-parent lineage and selectionAfter; select with selection type, add/replace mode and values. Repartition, regroup and refineLine remain separate semantic operations. |
| Hidden comparison inventory | Store comparison and models separately; comparison-only presentation sends only comparison objects. |
| Prediction inconsistencies | Four neutral predictions (Pizza and Word Problems) omit model, math, explanation and attention in projection. Scissors is a visually guided prediction, not a neutral one. All are teaching, never independent evidence. |
| Choice IDs reveal meaning or contain mathematical values | Local positional option IDs; private correctOptionId and routes. These are not security tokens or randomised choices. |
| Scenario changes vs physical actions | A transition to a different authored task is explicitly newExample, including Scissors guided transition. |
| Response formats and evidence | Separate candidate task IDs and response input/acceptance; independent projection has neutral fraction, mixed-or-fraction, integer or yes/no input. Historical tasks are not independent. No task is certified fresh by this compiler. |
| CRA curriculum skill identities | Preserve provisional legacy codes; stableKey stays null and mapping pending until Claude's certified mapping review. |

## Contract shape and use

The private library contains task answers and private transitions. It is **not** an app asset, production schema, backend API or marking system. Only the isolated review harness may load it. Do not package the source or compiled private library into a learner client. The current-frame review projection is a whitelist of authored display content with localized copy, normalized model, attention and action. The independent projection contains only neutral input and question text, plus identity metadata. Neither projection implements authentication, evidence persistence, answer marking, retry/deduplication, release approval or secure server delivery.

`node docs/specs/master-teaching-library/mtl5b/consolidate.cjs --summary` prints inventory counts. `--private-json` prints private compiled authoring data for local review only. Astra should consume `compile`, `projectFrame` and `projectIndependent` in the isolated harness, or port this single model/action format behind a reviewed adapter. Native renderer must not determine next steps, correctness or difficulty recognition; those belong to the eventual shared backend. The review envelope is not rc.2 or a frozen rc.3 contract; agree a shared wire version after native compatibility review.

## Review limits and follow-up

Cross-version tests exercise every authored route, model transition, target, independent mathematical answer, projection and the source pins. Original per-draft tests remain in the same workflow. These tests are not a substitute for educator, language, accessibility and physical-device review. No arbitrary student work, fresh question generation, secure action tokens, canonical question-bank mapping, real learner evidence or released teaching is implemented here.

The next priority is joint native compatibility, followed by trusted backend lesson selection and CRA skill mapping. No application code, integration, Neon or Vercel changes are authorised by this package.
