# Native Mathematics teaching compatibility plan

**MTL5A review • 17 December 2026 • [Teaching interface 1.0.0-rc.2](26-mtl-practice-desk-interface.md)**

The first review deliverable is one native Scissors scene driven by synthetic frames in English and Afrikaans. The [isolated prototype, screenshots and run instructions](../../../review/mtl5a/README.md) are available for joint review. The production app does not import the prototype.

## 1. Ownership after architectural review

- **MTL authors** own the versioned content, canonical question manifest, eventual recurring-error integration, script, reasons, target roles, model geometry, prediction boundaries and translations. Reconcile the registry and HTML task differences before issuing canonical IDs. Preserve the original materials for comparison.
- **Shared backend owners** confirm the mapping from the permanent difficulty and skill to the lesson revision, canonical task key and allowed assistance. Confirm the independent response contains no teaching data. All marking, pattern recognition, evidence and progress remain there.
- **Mobile owners** build one controlled `TeachingScene` in an isolated review harness. Its only inputs are the currently released frame and device preferences. Emit an action intent or exit. The fixture driver advances a scripted display sequence without evaluating answers. No network requests, stored learner state, analytics, new API or database dependency.
- **MTL5A reviewers** compare both language journeys and the negative cases below. Record the contract version, source commit, approvals and gaps before any real evidence connection. The review harness must stay outside production navigation and exports.

## 2. FR-006 Scissors first

Use [the bilingual Scissors reference](https://github.com/morras619-cyber/Learners/blob/a34487047104b7dad6b98b94140790c840ee94b0/docs/specs/master-teaching-library/mtl3-scissors.html) and the English frame in the specification. Preserve the Wraggies wooden chalkboard, ledge-aligned animated companion, private chalk, mathematical keypad, highlighter and undo controls. Keep the model and personal notes on separate surfaces. Reduced motion must communicate the same before and after states.

### Scripted review sequence

Run both languages from the [same fixture driver](../../../review/mtl5a/synthetic.cjs). Text is draft review copy. No real content publication is implied. The English first cut in the specification is checked against the live synthetic frame in the contract tests.

| Stage       | Review action                                     | Required result                                                                                                                                                                         |
| ----------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Look        | Compare the two strips                            | The metre stays the same width. The two denominators are individually addressable.                                                                                                      |
| Prediction  | Ask how many sixths fit in a third                | The question and neutral entry are visible without factors, highlighted models, solutions or suggestive descriptions. Any entered value releases the explanation in this demonstration. |
| Why         | Explain how cutting changes the number of parts   | Only now explain the factor. Split the reference into sixths. The inventory stays fixed.                                                                                                |
| Do          | Remove one piece at a time                        | Focus the upper 5, the minus sign and upper 2. Hold both denominators. Move the outlined piece from the strip to the tray.                                                              |
| Check       | Compare lengths and physically reverse both moves | Show the reverse result only after both original positions are restored. This extends the browser reference.                                                                            |
| Guided      | Work on 3/4 − 1/2                                 | Explaining how to rename the half before input is allowed. The response is assisted.                                                                                                    |
| Independent | Enter a fraction for 7/8 − 1/4                    | Plain prompt, digits, fraction bar and erase. No previous notes, choices, cues or feedback.                                                                                             |

### Piece identity trace

Letters are synthetic IDs. A dash is an empty slot. The two-dot piece is d and the one-dot piece is e. IDs are stable even as their positions change.

| Frame   | Six ribbon slots | Six tray slots | Next action                       |
| ------- | ---------------- | -------------- | --------------------------------- |
| cut1    | a b c d e –      | – – – – – –    | Move e from ribbon 4 to tray 0    |
| cut2    | a b c d – –      | e – – – – –    | Move d from ribbon 3 to tray 1    |
| compare | a b c – – –      | e d – – – –    | Compare the remaining length      |
| return1 | a b c – – –      | e d – – – –    | Restore d from tray 1 to ribbon 3 |
| return2 | a b c d – –      | e – – – – –    | Restore e from tray 0 to ribbon 4 |
| checked | a b c d e –      | – – – – – –    | Release 3/6 + 2/6 = 5/6           |

For each movement verify five distinct pieces, a compatible empty destination and unchanged positions everywhere else. The measuring guide is outside this inventory. A second action for an old frame must have no effect.

## 3. Then FR-005 Pizza Cutter

Reuse the same frame vocabulary and add equal-sized circular sectors. Predict whether cutting half a pizza changes its amount. Keep the other quarter fixed while splitting. Move the three quarters one at a time. Hold each printed 4 during addition. Compare whole size, sector area and spoken labels before and after cutting. Repeat with eighths. Pass when the same renderer handles prediction, movement and Check without branching on a difficulty ID.

## 4. Then FR-010 Word Problems

Use the ribbon story about cutting 1/4 metre off 3/4 metre, then the contrasting joining story. Give the requested quantity, action phrase, units and amounts distinct semantic IDs in both locales. During prediction, selecting “cut off” or its translation may mark the text but must never insert a minus sign. After the learner acts, release the authored operation and model together. Verify this again for pouring liquid from a jug.

## 5. Required review cases

| Test                      | Pass condition                                                                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repeated number           | In the reverse check, target only the 6 under 2 in 3/6 + 2/6 = 5/6. Neither other 6 changes. Switching language preserves the exact target.                                                                         |
| Overlap                   | Personal fill survives focus and hold transitions. Clearing it never clears an MTL outline. An empty prediction target list stays empty.                                                                            |
| Identity                  | Rewording or reordering choices preserves the canonical task. Changed operands, demand or response requirements each require a different key. An unrecognised skill pairing or stale revision cannot open teaching. |
| Safety                    | Malformed or stale frames, missing permission, unknown mode and contradictory targets fail closed. Handle delayed callbacks after exit, resume and language changes.                                                |
| Independent               | Exams, diagnostic, memory and mastery tasks have no cue payload or renderer. An assisted retry cannot be counted as independent.                                                                                    |
| Holidays                  | On a first visit, during a school break, immediately after practice and after 30 days away, eligible help opens on request. Test with no previous evidence and no scheduled return.                                 |
| Accessibility and devices | Test English and Afrikaans on a small iPhone and Android phone with large text, reduced motion, VoiceOver and TalkBack. Every model action has a labelled button. No mascot or keyboard obscures the next target.   |

**Review outcome required.** Record separate results for specification checks, simulated renders, physical devices, educator accuracy, Afrikaans and learner usability. Preserve any open failures. No activation, promotion, branch merge, Vercel changes, Neon operations or database migrations are authorised by this plan.

## Review evidence and remaining gates

The isolated project exported locally for iOS and Android. Browser simulation exercised the English and Afrikaans journeys, including restoration and the neutral keypad. These checks do not establish native device behaviour. Physical phones, screen readers, reduced motion on devices, qualified educator and Afrikaans review, and learner usability remain open. No backend testing or release is implied. See the authoring update below for the status of task identity reconciliation. No canonical manifest was created here.

## MTL5B.1 alignment found during review

[The pinned authoring draft](https://github.com/morras619-cyber/Learners/tree/4173e3917469ead69bd05d74c6a46aa302487e99/docs/specs/master-teaching-library/mtl5b) contains 21 authored frames. The prototype uses a condensed 12-state synthetic journey, including a neutral independent screen. Its examples exercise rendering and movement only. No answer-dependent branches or authoring JSON are shipped. The [maintainer comparison](../../../review/mtl5a/compare-authoring.cjs) checks five overlapping states in both locales.

- Map authored `questionKind: prediction` to an unrevealed prediction. The prototype uses a standalone neutral question instead of carrying the comparison model into this state. Map an authored guided question to scaffolded entry only when released as guided work.
- The authoring source specifies occupied indices. The synthetic review assigns stable piece IDs and overlays. For eventual delivery the MTL owner must provide or validate those identities across transitions. The native tray omits the measuring reference during removal and restoration. Whole size and stock stay unchanged.
- During restoration the live equation changes from 3/6 + 2/6 to 4/6 + 1/6. Once complete the board shows the original reverse check. A movement destination is a slot. An authored branch destination is private routing and cannot be sent as a slot.
- The MTL workstream selected 9/10 − 2/5 for the second independent question and retained 1/4 + 3/8 as historical. Respect these distinct candidate identities. Canonical certification, FR-003 reconciliation and full authoring coverage remain with that workstream.
