# Native Mathematics teaching compatibility plan

**MTL5A review • 17 December 2026 • [Teaching interface 1.0.0-rc.1](26-mtl-practice-desk-interface.md)**

The first review deliverable is one native Scissors scene driven by synthetic frames in English and Afrikaans. This plan and fixture describe the expected behaviour. No native build or learner rollout is included in this commit.

## 1. Agree the boundary

- **MTL authors** own the script, reasons, target roles, model geometry, prediction boundaries and translations. Reconcile the registry and HTML task differences before issuing canonical IDs. Preserve the original materials for comparison.
- **Shared backend owners** confirm the mapping from the permanent difficulty and skill to the lesson revision, canonical task key and allowed assistance. Confirm the independent response contains no teaching data. All marking, pattern recognition, evidence and progress remain there.
- **Mobile owners** build one controlled `TeachingScene` in an isolated review harness. Its only inputs are the currently released frame and device preferences. Emit an action intent or exit. The fixture driver advances a scripted display sequence without evaluating answers. No network requests, stored learner state, analytics, new API or database dependency.
- **MTL5A reviewers** compare both language journeys and the negative cases below. Record the contract version, source commit, approvals and gaps before any real evidence connection. The review harness must stay outside production navigation and exports.

## 2. FR-006 Scissors first

Use [the bilingual Scissors reference](https://github.com/morras619-cyber/Learners/blob/a34487047104b7dad6b98b94140790c840ee94b0/docs/specs/master-teaching-library/mtl3-scissors.html) and the English frame in the specification. Preserve the Wraggies wooden chalkboard, ledge-aligned animated companion, private chalk, mathematical keypad, highlighter and undo controls. Keep the model and personal notes on separate surfaces. Reduced motion must communicate the same before and after states.

**Synthetic fixture for review.** The mapping below is documentation for the fixture driver. It must never travel as a bundle of future states to a learner. The Afrikaans variant replaces text by semantic ID, retaining targets, roles and counts. The object explanation is proposed copy pending educator and language review.

```json
{
  "interfaceVersion": "1.0.0-rc.1",
  "registryVersion": "MTL1-fractions-draft-1",
  "struggleId": "FR-006",
  "skillId": "FR6-ADDSUB",
  "lessonId": "LESSON-FR-006-A",
  "lessonRevision": "scissors-review-1",
  "canonicalQuestionId": "fixture.ribbon.5of6-minus-1of3",
  "taskRef": "example-ribbon",
  "stepId": "removing",
  "locale": "af",
  "look": "Kyk na die 5, die minusteken en die 2 boaan.",
  "prompt": [
    { "id": "instruction", "text": "Tik die skêr om die " },
    { "id": "pieceWord", "text": "gemerkte sesde" },
    { "id": "count", "text": " weg te neem. Ons moet altesaam twee sesdes wegneem." }
  ],
  "whyByTarget": {
    "first.n": "Vyf sê hoeveel sesdes ons het. Twee sê hoeveel ons moet wegneem.",
    "first.d": "Albei noemers is 6, dus is elke deel ewe groot.",
    "pieceWord": "Dit is een van die twee sesdes wat ons moet wegneem."
  },
  "actionLabel": "Sny een deel af",
  "states": [
    {
      "frameRef": "remove-0",
      "remaining": 5,
      "tray": 0,
      "from": "remaining.part.4",
      "to": "tray.part.0"
    },
    {
      "frameRef": "remove-1",
      "remaining": 4,
      "tray": 1,
      "from": "remaining.part.3",
      "to": "tray.part.1"
    },
    { "frameRef": "removed", "remaining": 3, "tray": 2, "from": null, "to": null }
  ]
}
```

Each reason is keyed by the first target of its group in the English frame. Apply it to that entire group. In the second state update both the physical focus and the action source. The final row exits `removing` for the separate `removed` step. Disable cutting, release the outcome and request the Check frame.

| Sequence                | Expected native behaviour                                                                                       | Acceptance                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Look                    | Show 5/6 and 1/3 against strips of the same metre. Point to the two denominators.                               | Equal whole widths, separate reference strip, no result.                                                                               |
| Why and predict         | Explain the need for equal pieces. Ask how many sixths fit in one third.                                        | No automatic sign, inferred clue or hidden answer in text, accessibility labels or notes.                                              |
| Do, rename              | On the authored split action, split all thirds. Link each factor to the corresponding numerator or denominator. | 1/3 becomes 2/6. Original 5/6 stays fixed.                                                                                             |
| Do, remove              | Play the three states in the fixture. Highlight 5, − and 2. Hold each denominator separately.                   | Remaining plus tray always equals five sixths. Never count the reference strip as stock. A duplicate tap cannot remove two pieces.     |
| Check                   | Compare size, then restore the two pieces to verify 3/6 + 2/6 = 5/6.                                            | The learner can explain the unchanged six. The check is assisted.                                                                      |
| Guided then independent | Repeat with 3/4 − 1/2. Switch to an unrelated synthetic independent prompt.                                     | Tear down the entire teaching view, notes, marks and callbacks. No feedback key, worked steps or model accompany the independent task. |

## 3. Then FR-005 Pizza Cutter

Reuse the same frame vocabulary and add equal-sized circular sectors. Predict whether cutting half a pizza changes its amount. Keep the other quarter fixed while splitting. Move the three quarters one at a time. Hold each printed 4 during addition. Compare whole size, sector area and spoken labels before and after cutting. Repeat with eighths. Pass when the same renderer handles prediction, movement and Check without branching on a difficulty ID.

## 4. Then FR-010 Word Problems

Use the ribbon story about cutting 1/4 metre off 3/4 metre, then the contrasting joining story. Give the requested quantity, action phrase, units and amounts distinct semantic IDs in both locales. During prediction, selecting “cut off” or its translation may mark the text but must never insert a minus sign. After the learner acts, release the authored operation and model together. Verify this again for pouring liquid from a jug.

## 5. Required review cases

| Test                      | Pass condition                                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repeated number           | In the reverse check, target only the 6 under 2 in 3/6 + 2/6 = 5/6. Neither other 6 changes. Switching language preserves the exact target.                                                                       |
| Overlap                   | Personal fill survives focus and hold transitions. Clearing it never clears an MTL outline. An empty prediction target list stays empty.                                                                          |
| Identity                  | Rewording or reordering choices preserves the canonical task. Changed operands require a different key. An unrecognised skill pairing or stale revision cannot open teaching.                                     |
| Safety                    | Malformed or stale frames, missing permission, unknown mode and contradictory targets fail closed. Handle delayed callbacks after exit, resume and language changes.                                              |
| Independent               | Exams, diagnostic, memory and mastery tasks have no cue payload or renderer. An assisted retry cannot be counted as independent.                                                                                  |
| Holidays                  | On a first visit, during a school break, immediately after practice and after 30 days away, eligible help opens on request. Test with no previous evidence and no scheduled return.                               |
| Accessibility and devices | Test English and Afrikaans on a small iPhone and Android phone with large text, reduced motion, VoiceOver and TalkBack. Every model action has a labelled button. No mascot or keyboard obscures the next target. |

**Review outcome required.** Record separate results for specification checks, simulated renders, physical devices, educator accuracy, Afrikaans and learner usability. Preserve any open failures. No activation, promotion, branch merge, Vercel changes, Neon operations or database migrations are authorised by this plan.
