# Native Mathematics teaching compatibility plan

**MTL5A review • Provisional three-pilot review • [Teaching interface 1.0.0-rc.2](26-mtl-practice-desk-interface.md)**

One native scene renders three draft lessons in English and Afrikaans through a synthetic review driver. The [isolated prototype, screenshots and run instructions](../../../review/mtl5a/README.md) are available for joint review. The production app does not import the prototype.

## 1. Ownership after architectural review

- **MTL authors** own the versioned content, canonical question manifest, eventual recurring-error integration, script, reasons, target roles, model geometry, prediction boundaries and translations. Reconcile the registry and HTML task differences before issuing canonical IDs. Preserve the original materials for comparison.
- **Shared backend owners** confirm the mapping from the permanent difficulty and skill to the lesson revision, canonical task key and allowed assistance. Confirm the independent response contains no teaching data. All marking, pattern recognition, evidence and progress remain there.
- **Mobile owners** build one controlled `TeachingScene` in an isolated review harness. Its only inputs are the currently released frame and device preferences. Emit an action intent or exit. The fixture driver advances a scripted display sequence without evaluating answers. No network requests, stored learner state, analytics, new API or database dependency.
- **MTL5A reviewers** compare both language journeys and the negative cases below. Record the contract version, source commit, approvals and gaps before any real evidence connection. The review harness must stay outside production navigation and exports.

## 2. FR-006 Scissors · 21 frames

Inspect the original operands on the visually guided prediction. Split the reference, then inspect the separate operators and factors above and below the fraction bar. Move `remainingP4` from slot 4 to tray slot 0, then `remainingP3` from slot 3 to tray slot 1. Restore them in reverse order. The stock, holes and individual IDs must match the original snapshot. FR-006 supplies occupancy, so the projector creates review identities once and carries them between states. Confirm permanent authoring conventions before replacing this adapter.

## 3. FR-005 Pizza Cutter · 23 frames

Check the unrevealed prediction and partition the same whole. Every filled parent maps to its authored children and empty positions divide too. Move one sector at a time, holding the unit size. Check that comparison circles leave the backing pizza inventory unchanged. Review the clockwise sector orientation and equal-whole interpretation with MTL authors.

## 4. FR-010 Word Problems · 23 frames

Select an operation before any teaching cue. Then inspect the exact phrase targeted in each language, including the reason. Follow the ribbon removal, ribbon joining and measured liquid examples. Check the quarter-litre removal against the starting quantity and the receiving vessel. Confirm the graduated diagram and language with educators. No keyword inference runs in the scene.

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

[Source snapshot at 9eb0e13](https://github.com/morras619-cyber/Learners/tree/9eb0e137d3109b63947287621632a351a4f18245/docs/specs/master-teaching-library/mtl5b) contains scissors-review-2, pizza-review-1 and word-problems-review-1. All retain `releaseAllowed: false`. The local projector follows the authored transitions twice per locale, taking the direct path or the coaching path throughout. Their union covers 67 authored frames plus six independent prompts per language. Mixed response paths and scoring are outside this simulation. Synthetic task and frame references are local to a walk and have no evidence meaning.

The [review harness](../../../review/mtl5a/README.md) checks the displayed maths, localised text, attention, choices and occupancy against the source. Structural tests exercise malformed fields, release boundaries, movement, restoration, lineage and separate independent entry. Browser simulations exercised English coaching at 390 × 844 and Afrikaans direct at 320 × 844. The Android and iOS bundles exported locally. Sector and liquid changes redraw immediately. Ribbon movement uses persistent keyed pieces.

Keep rc.2 provisional until the three pilots have joint review. Confirm explicit prediction release types, piece IDs, aliases for object kinds, visual and spoken accuracy, permanent skill mappings and canonical boundaries. Device, accessibility, educator and learner acceptance remain open. The other eight lessons still need compatibility work. A future trusted service must deliver only the current authorised frame. Never reuse the local walkthrough bundle for delivery.
