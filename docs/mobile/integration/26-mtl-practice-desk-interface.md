# Master Teaching Library × Mathematics Practice Desk

**MTL5A review · Interface 1.0.0-rc.1 · 17 December 2026**

**Approved architecture.** The Master Teaching Library (MTL) authors each teaching step. The shared backend authorises and sequences it. A reusable native `TeachingScene` in the Mathematics Practice Desk presents it. The four highlight behaviours below are approved. Wire details and fixtures await agreement through MTL5A. This is a design contract with no live endpoint, learner access or rollout.

[Implementation plan and bilingual FR-006 review fixture](27-mtl-native-compatibility-plan.md)

## What the learner would experience

In The Scissors, the learner has already renamed one third as two sixths. The board shows **5/6 − 2/6** above a ribbon. The learner’s own chalk stays in a separate working area. The chosen mascot stays behind the wooden ledge.

| Moment             | What appears                                                                                                                       | Why                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Look / Kyk         | Solid gold outlines on the upper 5, minus and upper 2. Both lower 6s have dashed lavender outlines. Outline the fifth filled slot. | The learner can point to what changes, what stays and the physical piece involved.     |
| Why / Hoekom       | Explain that five counts the sixths available and two counts the sixths to remove. Both sixes describe the size of the pieces.     | The unit stays a sixth because the whole still has six equal positions.                |
| Do / Doen          | Tap the scissors or the equivalent labelled button. Move one piece to the tray. Outline the fourth slot next.                      | The reference strip is a measuring guide. It never adds ribbon to the original amount. |
| Check / Kontroleer | Only after removal, compare the remaining amount with the start. Restore the removed pieces to check the original length.          | The learner verifies the result with the model, then connects it to the reverse sum.   |

The sequence can span several screens. A prediction must come before its reveal. A Check inside teaching is still assisted. The two independent tasks belong to a separate, unassisted flow.

## Sources and compatibility findings

Read-only comparison of [MTL at a344870](https://github.com/morras619-cyber/Learners/tree/a34487047104b7dad6b98b94140790c840ee94b0/docs/specs/master-teaching-library) on `wraggies-first-day-diagnostic` and the [published desk baseline](https://github.com/morras619-cyber/Learners/blob/173b4649f6122c278984260bcb2f6cade8973d37/docs/mobile/integration/25-maths-practice-desk.md) plus local chalk changes at `e6da6ee37f5e35d0eb243edbb05c435bf3aaea2e` on `wraggies-v3-mobile`. Evidence is source inspection of the registry, four HTML files, guided-attention standard, review scripts and tests. Existing browser verification is distinct from native verification, educator approval and measured learning outcomes.

- MTL1 `fractions.json` version `MTL1-fractions-draft-1` has 11 permanent IDs and 18 pattern mappings. Its bilingual storyboards identify lesson families. They lack a complete render instruction for each interactive state.
- Pizza and Scissors use state-dependent functions such as `attentionPanel` and `spotlight`. One stage can have several states before and after cutting. MTL4A/B embed nine lessons with six teaching/guided steps apiece, using `look`, `why`, `doText`, `math`, `scene` and choices. Some checks appear in a comparison or feedback step. Authors must identify Check explicitly, even where the source has no field called Check.
- **Content drift blocks a positional join.** FR-006 independent item 2 is `1/4 + 3/8` in the registry and `9/10 − 2/5` in the scissors prototype. FR-003 item 1 also uses different operands. MTL owners must reconcile or separately version these tasks. Never pair answers or evidence by array index. Keep the permanent difficulty ID through content revisions.
- The HTML contains keys and local marking for offline review. Never ship it as an assessment, parse HTML in the app or copy its keys. Author a shared, versioned representation upstream. Keep the existing prototypes as comparison references.

### Coverage required from one native component

| ID     | Prototype         | Native action and mathematical constraint                                                                      |
| ------ | ----------------- | -------------------------------------------------------------------------------------------------------------- |
| FR-001 | MTL4A chocolate   | Partition, select and count. Address denominator and numerator separately, including an unknown slot.          |
| FR-002 | MTL4A whole       | Move an unequal cut to the midpoint. Count the entire counter set before the subset.                           |
| FR-003 | MTL4A comparison  | Align equal wholes and compare strips. Preserve the different-numerator counterexample.                        |
| FR-004 | MTL4A equivalence | Split every part, including empty ones. Both counts scale while shaded length stays fixed.                     |
| FR-005 | MTL2 Pizza Cutter | Predict, split identical pizzas and move quarters individually. Hold both 4s during joining.                   |
| FR-006 | MTL3 Scissors     | Separate reference, remaining strip and tray. Conserve remaining plus removed at 5/6.                          |
| FR-007 | MTL4B exchange    | Trade one whole for four quarters before removal. Keep mixed-number entry available.                           |
| FR-008 | MTL4B groups      | Divide 20 objects into four groups, then select three. Preserve the count of 20.                               |
| FR-009 | MTL4B line        | Address intervals and points separately on 0–1. Equivalent values share a position.                            |
| FR-010 | MTL4B story       | Link the requested words and units to joining or removing a quantity. Determine the operation from the action. |
| FR-011 | MTL4B percentage  | Link a hundred-grid selection to grouped money. Keep percentage and rand amount distinct.                      |

## Responsibilities and the four layers

**MTL authors** supply stable targets, localised wording, valid transitions, reasons, feedback, relevant objects and the one action being invited. **The shared backend** resolves the approved revision, access, task identity, assistance, recurrence, marking and progression. **Mobile** owns presentation, accessible interaction and transient working.

| Layer           | Owner and trigger                                    | Rendering and lifetime                                                                                                                                   |
| --------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Personal        | Learner taps a word or number                        | Yellow fill. Only this layer can populate personal chalk. Clear or undo locally. Never send marks or notes as evidence.                                  |
| General clue    | Ordinary assisted practice releases a hint           | Mint underline. Existing `clues()` can continue for ordinary questions. For an MTL step use only explicitly released clue targets. Never write to chalk. |
| Teaching focus  | MTL selects exact occurrences for this state         | Solid gold outline and a Look label, synchronised with the object and explanation. Replace on state change.                                              |
| Unchanged value | MTL identifies a value to hold and supplies a reason | Dashed lavender outline and Keep label. Fixed in the teaching model for this state only. Personal working remains editable.                              |

Keep personal fill beneath outlines. Suppress a general underline while a teaching outline occupies the same target. Focus and hold on one target in one state is invalid. A held value may change role in a later state. Never infer hold from repeated digits. Validate conservation of the whole separately from unchanged printed numbers.

Preserve `PracticeDesk.js`, the existing mascot, keypad, handwriting font, highlighter, undo and clear. Add a controlled **TeachingScene** inside the assisted host with inputs `frame`, `locale`, `reducedMotion`, `busy` and callbacks `onAction`, `onExit`. Use native text, stacked fractions, scalable shapes and labelled buttons. No lesson-specific screens or embedded HTML. Support large text, small screens, screen readers and a button equivalent for every gesture.

**Precedence.** Independent or denied mode wins over every cue. An authorised MTL frame wins over ordinary assistance. In every MTL state bypass both local `clues()` and `chalkExpression.cjs`. A prediction uses only its explicitly released MTL targets. Personal marks remain available, but automatic transfers to chalk, inferred operators, completion, future explanations and answer-revealing accessibility text are forbidden. Learners may type their own working. Outside predictions, MTL may permit literal copying of selected quantities through `chalkPolicy: "literal"`. Otherwise use `"manual"`. No automatic sign placement in MTL v1. An empty MTL target list means no cue. This prevents the desk from revealing the operation during FR-010 predictions. Never overwrite personal notes with a teaching equation. Clear transient working on task change or exit. On a language switch preserve only personal marks with an unambiguous semantic match and leave notes intact within the same task.

## Versioned identities

Use separate identifiers even where the same text appears twice. The following bindings are proposed for MTL5A. Treat registry IDs as opaque strings.

| Field and scope                 | Example                                | Identity rule                                                                                                                                                                                                                                      |
| ------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schema` and `interfaceVersion` | `mtl.frame/1`, `1.0.0-rc.1`            | Wire format. Require exact agreement during review. Breaking meaning or required fields change the major. Additive optional fields change the minor. Clarifications change the patch.                                                              |
| `struggleId`                    | `FR-006`                               | Permanent MTL learning-difficulty ID. Never recycle it or present it as a diagnosis.                                                                                                                                                               |
| `skillId`                       | `FR6-ADDSUB`                           | Curriculum skill scoped to this task. Verify membership in the registry. FR-005 and FR-006 can both support this skill. No grade or term activation follows from the ID.                                                                           |
| `lessonId` and `lessonRevision` | `LESSON-FR-006-A`, `scissors-review-1` | Stable teaching path plus immutable revision. A copy, translation, sequence or target change creates a new revision. Pin existing sessions.                                                                                                        |
| `stepId` and `frameRef`         | `removing`, `remove-0`                 | Address a teaching step by lesson, revision and step ID. Each authorised state within the step gets its own frame reference.                                                                                                                       |
| `canonicalQuestionId`           | `fixture.ribbon.5of6-minus-1of3`       | Trusted manifest only. MTL5A must agree the binding to existing `taskKey`. Same mathematical task across languages, choice order, replay, rendering and cosmetic revisions. Different operands or mathematical demand require a distinct identity. |
| `taskRef`                       | `example-ribbon`                       | Opaque delivery reference bound to a session, question and attempt by the backend. Refreshing it never creates fresh evidence.                                                                                                                     |
| `requestId`                     | `example-1`                            | One intended action, reused on transport retry only. Never a question or learner ID.                                                                                                                                                               |

The trusted manifest resolves the registry version, skill, difficulty, lesson revision and canonical question before issuing a frame. No client-built hashes, text matching, or array positions. A question may support several difficulties. A lesson may contain many questions. Neither relation establishes that a learner has a difficulty. Unresolved or conflicting identity blocks delivery and evidence.

## Assisted frame contract

A trusted session selects either an independent question or an assisted frame. The server sends only the currently released state in one locale. The following JSON is an illustrative **assisted** frame, using the English MTL3 removal script. Envelope fields and IDs below the lesson level are proposed, not existing API fields.

```json
{
  "schema": "mtl.frame/1",
  "interfaceVersion": "1.0.0-rc.1",
  "skillId": "FR6-ADDSUB",
  "prediction": false,
  "chalkPolicy": "manual",
  "mode": "teaching",
  "subject": "MATH",
  "locale": "en",
  "struggleId": "FR-006",
  "lessonId": "LESSON-FR-006-A",
  "lessonRevision": "scissors-review-1",
  "taskRef": "example-ribbon",
  "frameRef": "remove-0",
  "stepId": "removing",
  "moment": "do",
  "prompt": [
    { "id": "instruction", "text": "Tap the scissors to remove the " },
    { "id": "pieceWord", "text": "outlined sixth" },
    { "id": "count", "text": ". We need to remove two sixths in total." }
  ],
  "math": [
    { "id": "first", "n": "5", "d": "6" },
    { "id": "operator", "symbol": "−" },
    { "id": "second", "n": "2", "d": "6" }
  ],
  "objects": [
    { "id": "remaining", "kind": "bar", "whole": "metre", "parts": 6, "filled": 5 },
    { "id": "reference", "kind": "bar", "whole": "metre", "parts": 6, "filled": 2 },
    { "id": "tray", "kind": "bar", "whole": "metre", "parts": 6, "filled": 0 }
  ],
  "attention": [
    {
      "role": "focus",
      "targets": ["first.n", "operator", "second.n"],
      "why": "Five tells us how many sixth-sized pieces we have. Two tells us how many to take away."
    },
    {
      "role": "hold",
      "targets": ["first.d", "second.d"],
      "why": "The bottom numbers are both 6, so each piece is the same size."
    },
    {
      "role": "focus",
      "targets": ["pieceWord", "remaining.part.4"],
      "why": "This is one of the two sixths to remove."
    }
  ],
  "look": "Look at the 5, the minus sign and the 2 on top.",
  "action": {
    "id": "remove",
    "kind": "moveOne",
    "from": "remaining.part.4",
    "to": "tray.part.0",
    "label": "Cut off one piece"
  }
}
```

- **Identity.** Use the registry's permanent `id` as `struggleId`. Pin the registry version, lesson revision, translations, task set and interaction definitions together in a backend manifest. Each new published revision is immutable. `taskRef` and `frameRef` are opaque, session-bound references in delivery. Different states of `removing` have distinct frame references. Translations and reordered choices share the same backend mathematical task identity.
- **Targets.** Prompt runs have stable semantic IDs independent of language and order. For example, `pieceWord` can refer to “outlined sixth” or “gemerkte sesde”. Never search by substring or reuse English offsets. Address numerator and denominator separately even though today's personal tokenizer treats `5/6` as one token. Assign separate IDs to factors, signs, repeated digits, units and blanks. Index physical parts from zero within the named object. The author supplies descriptions in each language.
- **Vocabulary.** Modes are teaching and guided. Moments are look, why, do and check. Do uses the ordered prompt runs. A check frame supplies a verification prompt and action. Attention roles are clue, focus and hold, each with nonempty targets and reason. For predictions omit unreleased explanations and targets entirely. Define closed object kinds for bars, unequal partitions, sectors, counters, groups, number lines and hundred grids. Define action kinds for continuing, choosing, predicting, splitting, moving one, grouping, restoring and entering a response. Extend the schema before supporting any other interaction.
- **Action round trip.** Submit only the session-bound task and frame references, action ID, unique request ID and permitted response if needed. For example, `{"taskRef":"example-ribbon","frameRef":"remove-0","actionId":"remove","requestId":"example-1"}`. The backend verifies ownership, permission, current state and choice, deduplicates retries and returns the next authorised frame. After one move show 4 remaining, 1 in the tray and focus `remaining.part.3`. After two show 3 remaining and 2 in the tray. Only then release the result and reverse check. Disable repeat taps while pending. On timeout retry the same request or refresh authoritative state. Never advance by local guess.
- **Validation.** Reject unknown versions, missing translations, duplicate or dangling IDs, contradictory roles, illegal moves, invalid partitions and unreleased content. Validate both locales against the same targets, action semantics and mathematical invariants before publication. On invalid input discard the frame and offer retry or exit. Never substitute keyword coaching.

## Availability throughout the year

Once an approved lesson is available, a learner may request teaching immediately on any day, including weekends, school holidays, a first visit and after a long absence. No diagnostic, recurring-error threshold, term date, streak or elapsed-day requirement. Seven- and 21-day reviews may be offered separately. They never unlock or withhold teaching. An expired session requires normal reauthorisation, with immediate access to eligible help afterwards. This policy does not grant offline access or override assessment isolation, content approval or authentication.

## Independent work and shared evidence

Keep the existing `allowsPracticeHelp` and `allowsPracticeTools` guards in `mobile/practiceDesk.cjs`. A future MTL mount additionally requires explicit server approval for this session, assisted mode, confirmed MATH, an allowed practice activity and a validated revision. An absent permission, conflicting subject, stale response or unknown mode denies teaching. The current legacy practice fallback alone cannot authorise MTL.

Independent questions use a separate response containing only an opaque task reference, plain prompt, required neutral question material and answer controls. No lesson IDs, hints, model overlays, chalk suggestions, teaching keypad, attention data, keys, future frames or coached mascot states. Unmount the entire assisted tree, dismiss editors and invalidate pending requests before independent work. Apply the same isolation on resume, back navigation and language change. Preserve exams, diagnostics, memory and mastery checks. Delay independent pair feedback until both submissions. Keep invalid input, unsure and incorrect distinct. Offering help during permitted practice ends independent eligibility for that task before any cue appears. Exams remain closed to help.

The reviewed [recognition logic](https://github.com/morras619-cyber/Learners/blob/a34487047104b7dad6b98b94140790c840ee94b0/scripts/review/master-teaching-library.ts) is an offline reference with `releaseAllowed: false`. A future trusted backend must own canonical observations and `supportPriorities`. Mobile never assigns a pattern, diagnoses a cause, counts errors, marks correctness or stores progress. No new tracker, database or mastery calculation.

Keep manual help available in assisted practice without waiting for recurrence. Respect tied suggestions and unmapped skills. FR-009 has no unique legacy pattern. Exclude assisted, repeated, ambiguous or later attempts from independent recurrence evidence under the shared rules. Language switches and replays cannot generate fresh evidence. A recent success cannot certify mastery.

## MTL5A review gate

1. **MTL authors** reconcile task differences, confirm semantic IDs and author aligned English and Afrikaans Look–Why–Do–Check sequences. Approve the hold reasons and release points for predictions.
2. **Backend owners** confirm the authorised frame and independent question boundaries, canonical task identity, help transition, marking, retry and evidence rules. Keep delivery disabled.
3. **Mobile owners** review the same bilingual fixtures against this proposal. Begin with FR-006 for movement and hold, FR-005 for partition and prediction, and FR-010 for word selection without revealing a sign. Cover the other eight before claiming compatibility.
4. **Joint acceptance** requires identical maths across languages, distinct repeated targets, no answer leakage, no double moves, preserved personal notes, and no cues or pending actions crossing into independent work. Reject malformed frames, verify the same whole and object counts, and test all eleven on small phones with text scaling, screen readers and reduced motion. Obtain educator, fluent Afrikaans, device and appropriate learner review before any separate release decision.

Record the accepted version, identity mapping, fixture revisions, review owners and unresolved decisions together in MTL5A. Until agreement, work only with isolated synthetic fixtures. Connecting real learner evidence requires separate authorisation. No new tracker, marking service, deployment, migration or branch merge is part of this specification.
