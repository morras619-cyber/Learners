# Master Teaching Library × Mathematics Practice Desk

**MTL5A review · Interface 1.0.0-rc.2 · Provisional three-pilot extension**

**Approved architecture.** The Master Teaching Library (MTL) authors each teaching step. The shared backend authorises and sequences it. A reusable native `TeachingScene` in the Mathematics Practice Desk presents it. The four highlight behaviours below are approved. The MTL5A architectural review is complete. This release candidate and its [isolated native prototype](../../../review/mtl5a/README.md) await joint acceptance. The interface is not frozen. No live endpoint, learner access or rollout.

[Three-pilot implementation and review plan](27-mtl-native-compatibility-plan.md)

## What the learner would experience

In The Scissors, the learner has already renamed one third as two sixths. The board shows **5/6 − 2/6** above a ribbon. The learner’s own chalk stays in a separate working area. The chosen mascot stays behind the wooden ledge.

| Moment             | What appears                                                                                                                       | Why                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Look / Kyk         | Solid gold outlines on the upper 5, minus and upper 2. Both lower 6s have dashed lavender outlines. Outline the fifth filled slot. | The learner can point to what changes, what stays and the physical piece involved.     |
| Why / Hoekom       | Explain that five counts the sixths available and two counts the sixths to remove. Both sixes describe the size of the pieces.     | The unit stays a sixth because the whole still has six equal positions.                |
| Do / Doen          | Tap the scissors or the equivalent labelled button. Move one piece to the tray. Outline the fourth slot next.                      | The reference strip is a measuring guide. It never adds ribbon to the original amount. |
| Check / Kontroleer | Only after removal, compare the remaining amount with the start. Restore the removed pieces to check the original length.          | The learner verifies the result with the model, then connects it to the reverse sum.   |

The sequence can span several screens. A prediction must come before its reveal. A Check inside teaching is still assisted. Independent tasks belong to a separate, unassisted flow. The review app demonstrates two neutral input tasks per pilot.

## Sources and compatibility findings

Read-only comparison of [MTL at a344870](https://github.com/morras619-cyber/Learners/tree/a34487047104b7dad6b98b94140790c840ee94b0/docs/specs/master-teaching-library) on `wraggies-first-day-diagnostic` and the [published desk baseline](https://github.com/morras619-cyber/Learners/blob/173b4649f6122c278984260bcb2f6cade8973d37/docs/mobile/integration/25-maths-practice-desk.md) plus local chalk changes at `e6da6ee37f5e35d0eb243edbb05c435bf3aaea2e` on `wraggies-v3-mobile`. Evidence is source inspection of the registry, four HTML files, guided-attention standard, review scripts and tests. Existing browser verification is distinct from native verification, educator approval and measured learning outcomes.

- MTL1 `fractions.json` version `MTL1-fractions-draft-1` has 11 permanent IDs and 18 pattern mappings. Its bilingual storyboards identify lesson families. They lack a complete render instruction for each interactive state.
- Pizza and Scissors use state-dependent functions such as `attentionPanel` and `spotlight`. One stage can have several states before and after cutting. MTL4A/B embed nine lessons with six teaching/guided steps apiece, using `look`, `why`, `doText`, `math`, `scene` and choices. Some checks appear in a comparison or feedback step. Authors must identify Check explicitly, even where the source has no field called Check.
- **Content drift blocks a positional join.** FR-006 independent item 2 is `1/4 + 3/8` in the registry and `9/10 − 2/5` in the scissors prototype. FR-003 item 1 also uses different operands. MTL5B.1 now separates the two FR-006 candidates as current and historical. FR-003 remains open. Never pair answers or evidence by array index. Keep the permanent difficulty ID through content revisions.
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

### Release rules

Deny assistance before resolving a lesson. For an eligible MTL task the current released frame is the sole source of teaching cues. Never call the ordinary `clues()` or `chalkExpression.cjs` heuristics in these states, even when attention is empty. MTL v1 uses `chalkPolicy: "manual"`. Personal taps only mark text. The learner may write their own notes without changing the teaching model.

| Delivery                         | Permitted                                                                                                                        | Forbidden                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Teaching / instruction           | Authored Look, Why, Do or Check with current semantic focus, hold and object state                                               | Later steps or unreleased results                                                                                |
| Teaching / unrevealed prediction | Neutral question runs, manual personal marks and neutral response controls including authored choices                            | Model, Look, automatic marks, working, hints, feedback and extra accessibility descriptions                      |
| Teaching / visual prediction     | Released comparison model, original operands, neutral observation prompt and choices                                             | Teaching outlines, solution, expanded factors, equality, explanation and automatic chalk                         |
| Guided / scaffolded              | A released explanation may explicitly show the calculation before input. Record assistance upstream even for a correct response. | Treating this as a prediction or independent evidence                                                            |
| Independent                      | Plain prompt and essential neutral input. For a fraction, provide digits, fraction bar, erase and a response control.            | Teaching scene, highlights, notes, previous answers, contextual symbols, worked model, hinting or coached mascot |

`elicitation` distinguishes `prediction`, `visual-prediction`, `scaffolded` and `instruction`. Reject mixed or unknown shapes. Omit look, math, objects and attention entirely for unrevealed predictions. Visual predictions require a model and empty attention. Both kinds are assisted. Screen readers use the same released content. Human reviewers must check wording, labels, model occupancy and choices for leakage in each language. Structural validation alone cannot establish that the answer is hidden. Publish the release type explicitly upstream. The offline adapter infers the distinction from the presence of objects only for the three pinned drafts.

## Versioned identities

Use separate identifiers even where the same text appears twice. The following bindings are proposed for MTL5A. Treat registry IDs as opaque strings.

| Field and scope                 | Example                                | Identity rule                                                                                                                                                                                                                                                                  |
| ------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `schema` and `interfaceVersion` | `mtl.frame/1`, `1.0.0-rc.2`            | Wire format. Require exact agreement during review. Breaking meaning or required fields change the major. Additive optional fields change the minor. Clarifications change the patch.                                                                                          |
| `struggleId`                    | `FR-006`                               | Permanent MTL learning-difficulty ID. Never recycle it or present it as a diagnosis.                                                                                                                                                                                           |
| `skillId`                       | `FR6-ADDSUB`                           | Curriculum skill scoped to this task. Verify membership in the registry. FR-005 and FR-006 can both support this skill. No grade or term activation follows from the ID.                                                                                                       |
| `lessonId` and `lessonRevision` | `LESSON-FR-006-A`, `scissors-review-2` | Stable teaching path plus immutable revision. A copy, translation, sequence or target change creates a new revision. Pin existing sessions.                                                                                                                                    |
| `stepId` and `frameRef`         | `removing`, `view7`                    | Address a teaching step by lesson, revision and step ID. Each authorised state within the step gets its own frame reference.                                                                                                                                                   |
| `canonicalQuestionId`           | `fixture.ribbon.5of6-minus-1of3`       | Trusted manifest only. MTL5A must agree the binding to existing `taskKey`. Same mathematical task across languages, choice order, replay, rendering and cosmetic revisions. Different operands, mathematical demand or response requirements each require a distinct identity. |
| `taskRef`                       | `task0`                                | Opaque delivery reference bound to a session, question and attempt by the backend. Refreshing it never creates fresh evidence.                                                                                                                                                 |
| `requestId`                     | `example-1`                            | One intended action, reused on transport retry only. Never a question or learner ID.                                                                                                                                                                                           |

The trusted manifest resolves the registry version, skill, difficulty, lesson revision and canonical question before issuing a frame. No client-built hashes, text matching, or array positions. A question may support several difficulties. A lesson may contain many questions. Neither relation establishes that a learner has a difficulty. Unresolved or conflicting identity blocks delivery and evidence.

### Canonical question boundary

MTL owns the versioned teaching content, canonical question manifest and eventual recurring-error integration. The backend binds the trusted canonical ID to the task key. Mobile sees only a temporary task reference. The examples below are review cases, never a second manifest.

| Change to a task asking for 5/6 − 1/3 as a constructed fraction                                                        | Canonical identity                           |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Afrikaans translation, layout, punctuation, reordered choices within the same choice task, replay                      | Same. No extra independent evidence.         |
| Change 5/6 to 4/6                                                                                                      | Different operands, new identity             |
| Keep both fractions but ask which is larger                                                                            | Different mathematical demand, new identity  |
| Require a selection instead of a constructed response, or require a simplified form instead of any equivalent fraction | Different response requirement, new identity |
| Switch keyboard or replace typing with an accessible input that preserves the response requirement                     | Same                                         |

A new identity alone never guarantees eligibility for evidence. The backend decides freshness and independence. Instructional substeps are not independent questions.

## Assisted frame contract

The following English instruction is the actual first removal frame from the synthetic driver. The application receives only the current frame in the selected locale. Synthetic identifiers and text are review examples. Contract tests compare this example to the driver.

```json
{
  "schema": "mtl.frame/1",
  "interfaceVersion": "1.0.0-rc.2",
  "locale": "en",
  "mode": "teaching",
  "taskRef": "task0",
  "frameRef": "view7",
  "subject": "MATH",
  "struggleId": "FR-006",
  "skillId": "FR6-ADDSUB",
  "lessonId": "LESSON-FR-006-A",
  "lessonRevision": "scissors-review-2",
  "stepId": "removing",
  "moment": "do",
  "elicitation": "instruction",
  "chalkPolicy": "manual",
  "input": "none",
  "look": "Look at the 5, the minus sign and the 2 on top.",
  "prompt": [
    {
      "id": "instruction",
      "text": "Tap the scissors to remove the outlined sixth. We need to remove two in total."
    }
  ],
  "math": [
    {
      "id": "first",
      "n": "5",
      "d": "6"
    },
    {
      "id": "operator",
      "symbol": "−"
    },
    {
      "id": "second",
      "n": "2",
      "d": "6"
    }
  ],
  "objects": [
    {
      "id": "remaining",
      "whole": "metre",
      "parts": 6,
      "kind": "bar",
      "slots": ["remainingP0", "remainingP1", "remainingP2", "remainingP3", "remainingP4", null],
      "label": "Ribbon"
    },
    {
      "id": "reference",
      "whole": "metre",
      "parts": 6,
      "kind": "bar",
      "slots": ["referenceP0s0", "referenceP0s1", null, null, null, null],
      "label": "Guide"
    },
    {
      "id": "tray",
      "whole": "metre",
      "parts": 6,
      "kind": "bar",
      "slots": [null, null, null, null, null, null],
      "label": "Tray"
    }
  ],
  "attention": [
    {
      "role": "focus",
      "targets": ["first.n", "operator", "second.n"],
      "why": "Five tells us how many sixths we have; two tells us how many to remove."
    },
    {
      "role": "hold",
      "targets": ["first.d", "second.d"],
      "why": "Both fractions use sixths. The size of the pieces stays the same."
    },
    {
      "role": "focus",
      "targets": ["remaining.part.4"],
      "why": "This is the next sixth to remove."
    }
  ],
  "action": {
    "kind": "moveOne",
    "id": "remove",
    "label": "Cut off one piece",
    "from": "remaining.part.4",
    "to": "tray.part.0",
    "pieceId": "remainingP4"
  }
}
```

### Object identity and location

Each object owns a stable ID and named coordinate space. For a bar, `slots[i]` is an immutable piece ID or null for empty space. A position such as `remaining.part.4` names a place. The piece `remainingP4` moves between places. Assign its pattern to the piece, never its position. Derive counts from occupancy. A reference strip uses separate IDs and never contributes to stock.

Each move names `pieceId`, `from` and `to`. Validate the source occupant, empty destination and compatible geometry. Reconcile each snapshot by ID, retaining all other pieces and conserving length. Splits require an authored parent-to-children mapping when tracking subdivided stock. Restoring must move the exact pieces home before the reverse sum is released.

| Future model | Required information beyond counts                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Pizza        | Whole ID, equal sector boundaries, orientation, occupied sector IDs and piece positions                                    |
| Number line  | Axis ID, exact endpoints, interval scale and labelled point IDs with rational coordinates. Equivalent points may coincide. |
| Regrouping   | Unit values, group IDs, membership, stable token IDs, exchange lineage and conservation of total value                     |

The review profile supports `bar`, `sectors` and `liquid`. The adapter maps authored `sector` to `sectors`. For FR-006 only, derive initial identities from occupied positions, carry them through movement and derive child identities at a split. The newer drafts provide slots and lineage explicitly. A comparison-only pizza frame displays two separate `comparisonObjects` and retains unchanged inventory in `objects`. Never use comparison pieces for a move. Other geometry still requires versioned support.

For an expanded fraction each ordered component has an ID and a printed value. Address `scaled.n.operator` and `scaled.n.factor` separately from `scaled.d.operator` and `scaled.d.factor`. A target for the entire row conflicts with any simultaneous target inside that row. Repeated glyphs have no targeting significance. Validate exact nested shapes, allowed symbols, component order, slot lengths, unique piece identities, action fields and resolvable attention references before render. Validate movement and split lineage against the next snapshot.

- **Identity.** Use the registry's permanent `id` as `struggleId`. Pin the registry version, lesson revision, translations, task set and interaction definitions together in a backend manifest. Each new published revision is immutable. `taskRef` and `frameRef` are opaque, session-bound references in delivery. Different states of `removing` have distinct frame references. Translations and reordered choices share the same backend mathematical task identity.
- **Targets.** Prompt runs have stable semantic IDs independent of language and order. For example, `instruction` addresses the localised instruction run on the removal frame. Never search by substring or reuse English offsets. Address numerator and denominator separately even though today's personal tokenizer treats `5/6` as one token. Assign separate IDs to factors, signs, repeated digits, units and blanks. Index physical parts from zero within the named object. The author supplies descriptions in each language.
- **Vocabulary.** Assisted modes are teaching and guided. Independent is a separate closed shape. Moments are look, why, do and check. Assisted Do uses the ordered prompt runs. A check frame supplies a verification prompt and action. Attention roles are clue, focus and hold, each with nonempty targets and reason. For predictions omit unreleased explanations and targets entirely. Define closed object kinds for bars, unequal partitions, sectors, counters, groups, number lines and hundred grids. Define action kinds for continuing, choosing, predicting, splitting, moving one, grouping, restoring and entering a response. Extend the schema before supporting any other interaction.
- **Action round trip.** Submit only the session-bound task and frame references, action ID, unique request ID and permitted response if needed. For example, `{"taskRef":"task0","frameRef":"view7","actionId":"remove","requestId":"example-1"}`. The backend verifies ownership, permission, current state and choice, deduplicates retries and returns the next authorised frame. After one move show 4 remaining, 1 in the tray and focus `remaining.part.3`. After two show 3 remaining and 2 in the tray. Only then release the result and reverse check. Disable repeat taps while pending. On timeout retry the same request or refresh authoritative state. Never advance by local guess.
- **Validation.** Reject unknown versions, missing translations, duplicate or dangling IDs, contradictory roles, illegal moves, invalid partitions and unreleased content. Validate both locales against the same targets, action semantics and mathematical invariants before publication. On invalid input discard the frame and offer retry or exit. Never substitute keyword coaching.

## Availability throughout the year

Once an approved lesson is available, a learner may request teaching immediately on any day, including weekends, school holidays, a first visit and after a long absence. No diagnostic, recurring-error threshold, term date, streak or elapsed-day requirement. Seven- and 21-day reviews may be offered separately. They never unlock or withhold teaching. An expired session requires normal reauthorisation, with immediate access to eligible help afterwards. This policy does not grant offline access or override assessment isolation, content approval or authentication.

## Review driver and future service

The driver is a separate test entry with static synthetic frames, never an implementation of the future backend. It accepts a scripted walk, position and current frame reference. The review bundle contains future display frames and must never be used for secure delivery. It cannot receive answers, create observations, mark responses or store state beyond the session. The renderer has no import of the driver. The action round trip above applies only to a future authorised service. Never use a review script as a fallback when a service request fails.

## Independent work and shared evidence

Keep the existing `allowsPracticeHelp` and `allowsPracticeTools` guards in `mobile/practiceDesk.cjs`. A future MTL mount additionally requires explicit server approval for this session, assisted mode, confirmed MATH, an allowed practice activity and a validated revision. An absent permission, conflicting subject, stale response or unknown mode denies teaching. The current legacy practice fallback alone cannot authorise MTL.

Independent questions use a separate response with schema, version, locale, opaque task and frame references, independent mode, plain prompt and neutral input type. Preserve the required mathematical keypad including a fraction bar when needed. No lesson IDs, hints, model overlays, chalk suggestions, keypad suggestions, attention data, keys, future frames or coached mascot states. Unmount the entire assisted tree, dismiss editors and invalidate pending requests before independent work. Apply the same isolation on resume, back navigation and language change. Preserve exams, diagnostics, memory and mastery checks. Delay independent pair feedback until both submissions. Keep invalid input, unsure and incorrect distinct. Offering help during permitted practice ends independent eligibility for that task before any cue appears. Exams remain closed to help.

The reviewed [recognition logic](https://github.com/morras619-cyber/Learners/blob/a34487047104b7dad6b98b94140790c840ee94b0/scripts/review/master-teaching-library.ts) is an offline reference with `releaseAllowed: false`. A future trusted backend must own canonical observations and `supportPriorities`. Mobile never assigns a pattern, diagnoses a cause, counts errors, marks correctness or stores progress. No new tracker, database or mastery calculation.

Keep manual help available in assisted practice without waiting for recurrence. Respect tied suggestions and unmapped skills. FR-009 has no unique legacy pattern. Exclude assisted, repeated, ambiguous or later attempts from independent recurrence evidence under the shared rules. Language switches and replays cannot generate fresh evidence. A recent success cannot certify mastery.

## Joint review before freezing rc.2

1. **MTL authors** reconcile task differences, confirm semantic IDs and author aligned English and Afrikaans Look–Why–Do–Check sequences. Approve the hold reasons and release points for predictions.
2. **Backend owners** confirm the authorised frame and independent question boundaries, canonical task identity, help transition, marking, retry and evidence rules. Keep delivery disabled.
3. **Mobile owners** review the same bilingual fixtures against this proposal. Begin with FR-006 for movement and hold, FR-005 for partition and prediction, and FR-010 for word selection without revealing a sign. Cover the other eight before claiming compatibility.
4. **Joint acceptance** requires identical maths across languages, distinct repeated targets, no answer leakage, no double moves, preserved personal notes, and no cues or pending actions crossing into independent work. Reject malformed frames, verify the same whole and object counts, and test all eleven on small phones with text scaling, screen readers and reduced motion. Obtain educator, fluent Afrikaans, device and appropriate learner review before any separate release decision.

Record the accepted version, identity mapping, fixture revisions, review owners and unresolved decisions together in MTL5A. Until agreement, work only with isolated synthetic fixtures. Connecting real learner evidence requires separate authorisation. No new tracker, marking service, deployment, migration or branch merge is part of this specification.
