# Wraggies native teaching handover to Claude

**Decision.** Preserve the three-pilot renderer and reconcile it with MTL5B.5 in the isolated WUI5 review path. The founder provisionally accepted the technical handover. Interface 1.0.0-rc.2 remains open. There is no permission to activate teaching, release content, access learner evidence, deploy, migrate or merge. [Coordination issue #2](https://github.com/morras619-cyber/Learners/issues/2) tracks reconciliation. Claude now owns mobile, web and backend engineering. ChatGPT owns graphics, design, educational architecture and independent QA. Founder approval remains separate.

## 1. Start here

All paths below are relative to the repo root at the indicated revision. Compare the **trees**, since these branches have different histories. Never replace the candidate with a mobile branch.

| Source | Exact revision | Retain or reconcile |
|---|---|---|
| [Three-pilot checkpoint](https://github.com/morras619-cyber/Learners/tree/bfd1e5727e52acd7407b28ef38573b81d4139717/review/mtl5a) on learners-mobile-development | `bfd1e5727e52acd7407b28ef38573b81d4139717` | Authoritative native review files. Tree `review/mtl5a` is `1aba427a683c0f65de0e6a171e571b9ca2d2296e`. Keep [interface 26](26-mtl-practice-desk-interface.md), [plan 27](27-mtl-native-compatibility-plan.md), [walkthrough and 12 simulations](../../../review/mtl5a/README.md). |
| wraggies-unified-candidate inspected read-only | `36a6b6da06973a291d6e73b6a1e93ef0225ccb58` | Its review tree `a07a89600608be382196f790fb8c45dac6708fb4` matches the older Scissors checkpoint `ea928d92a36d23776a0ec62a4d39c495893ade2c`. No MTL5B directory at this snapshot. Recheck current HEAD first. |
| [V3 mobile](https://github.com/morras619-cyber/Learners/tree/1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926/mobile) | `1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926` | Source for the review build and visual map. Candidate and V3 share the full `mobile/assets` tree `0015e24551fe34a2de7ce88e300f36c301966a65`. Eleven other mobile paths differ, including PopPressable, reading content and tests. Preserve Claude’s reconciliation. |
| Original MTL5B.1 and .2 drafts on wraggies-first-day-diagnostic | `9eb0e137d3109b63947287621632a351a4f18245` | Three JSON blobs pinned in `project.cjs` still match .5. Keep for reproducibility until parity. |
| [MTL5B.5](https://github.com/morras619-cyber/Learners/tree/cb2aa746f6f16340b1d68e9d4be1097ad9ff8f2f/docs/specs/master-teaching-library/mtl5b) on that same branch | `cb2aa746f6f16340b1d68e9d4be1097ad9ff8f2f` | Authoritative review compiler, manifests, tests and provenance. Preserve original sources and required HTML references outside all app bundles. |
| Local ordinary-practice delta | `e6da6ee37f5e35d0eb243edbb05c435bf3aaea2e` on top of V3 | Missing from remote V3 and inspected candidate. The [recovery appendix](#recovery-appendix) preserves all five files as an exact delta. Review separately. Never layer automatic assistance onto the MTL desk. |

The original issue inventory predates the three-pilot commit. Compare only the following scope first. At the inspected candidate this yields 24 review files including images, plus the two specifications. Retain any newer candidate work. No application changes are required to reproduce the review.

```bash
git diff --stat 36a6b6da06973a291d6e73b6a1e93ef0225ccb58 bfd1e5727e52acd7407b28ef38573b81d4139717 -- review/mtl5a docs/mobile/integration/26-mtl-practice-desk-interface.md docs/mobile/integration/27-mtl-native-compatibility-plan.md
git diff --name-status 1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926 36a6b6da06973a291d6e73b6a1e93ef0225ccb58 -- mobile
```

## 2. Runtime and ownership

The runnable unit is an Expo review app under `review/mtl5a/`. The connected Practice Centre does **not** import it. Production permissions and server sequencing in specification 26 are proposed responsibilities. The existing component signature is smaller.

| File in review/mtl5a | Actual responsibility and dependencies |
|---|---|
| `prepare.sh` | Uses Git archive, tar and patch in a fresh temporary directory. Extracts V3 package files, desk, theme, portrait, motion, mascot data, expression overlays and desk assets. Runs the Node projector, copies render files, applies desk and SVG patches, writes an isolated Expo config without account entry or project ID. |
| `project.cjs` | Node and Git only. Verifies three pinned blobs and release flags. Localises runs, math, choices, attention and objects. Follows authored transitions along direct and coaching walks and checks coverage. Writes temporary `walks.json`. No independent copy of lesson scripts in JSX. |
| `index.js` | Expo registration, safe areas, fonts, locale, lesson, route, mascot, current index, review menu and reset. Loads walks. Passes one frame, image source and callback to `TeachingScene({frame,buddy,onAction})`. Only the host imports the synthetic driver. |
| `synthetic.cjs` | `advance(frames,index,expected)` ignores stale references, checks current shape and move/split continuity, then increments. A choice or nonempty response advances the preselected route. The driver receives no answer, performs no marking and writes no progress. Scripted feedback can disagree with the tapped choice. |
| `contract.cjs` | `screenFor` checks exact shapes, version, locale, subject, mode, IDs, moment, input, nested runs, math, component order, slots, references, roles, choices and actions. Unknown/invalid yields unavailable. `members` resolves ordered components. `checkMove` and `checkSplit` compare consecutive snapshots. This is a narrow prototype validator. |
| `TeachingScene.js` | Uses React Native, Ionicons, WRAGGIES theme, patched PracticeDesk, useLearningMotion and Sectors. Scroll resets on frame change. Task keys separate local state. Independent mounts plain prompt and Entry. Assisted mounts Teaching, desk, Equation, Model or SVG diagram, reasons and actions according to release shape. Invalid input gets a bilingual unavailable message. |
| `Sectors.js` | react-native-svg circles, paths and groups for equal sectors clockwise from twelve and bottom-up measured liquid. Renders comparison objects in place of stock. Tappable source pieces have a labelled action alternative. |
| `desk.patch`, `svg.patch` | Temporary adaptation of the desk and dependency lock, including react-native-svg 15.16.0. Dependencies come from the V3 lock, including Expo SDK 58, React 19.3, RN 0.88.2, expo-font, safe-area-context, vector icons and Google font packages. |
| `review.test.cjs`, `compare-authoring.cjs`, `screens/` | Structural, isolation, transition and documentation regression tests, bilingual projection comparisons and simulation snapshots. Keep these out of Metro’s learner dependency graph. |

### Desk and the four attention layers

Connected V3 uses `mobile/LiveLearner.js` → `LiveLearningCentre.js` → `LivePractice.js`. Check round entry, Carry on and worked examples. `mobile/practiceDesk.cjs` requires explicit noHints false, allows round/quick/puzzle and practice, tolerates absent legacy activity/kind and requires at least one subject code with all supplied codes MATH. Preserve legacy guards. A new teaching session needs an explicit trusted authorisation as well. Availability spans eligible Maths practice across Grades 1–7 and Terms 1–4, including school breaks, first visits and long absences. No streak, recurrence, return date or waiting period unlocks teaching. This policy does not certify coverage of all skills.

`mobile/PracticeDesk.js` owns Scene, Editor and marked prompt. White Patrick Hand on the wooden board uses `assets/practice-desk/{classroom.webp,PatrickHand.ttf,PatrickHand-OFL.txt}`. Tap to open the modal. ABC uses multiline input and 123 restores digits, decimal point (EN) or comma (AF), +, −, ×, ÷, =, /, newline and erase. Undo and clear are local. Notes are capped at 360 characters with bounded history. Done returns to the question. Notes never submit answers. The separate Entry keypad supplies digits, erase and slash for fractions. Preserve required response controls in assessments.

| Layer | Source and display | Interaction |
|---|---|---|
| Personal | Yellow learner selection by occurrence. The patched desk keys marks by run ID, text and token index. | Toggle and clear locally. Translation can require marking again. In MTL, chalk is always manual. |
| General clue | Mint with teal underline. Ordinary practice uses released hint and visible text via `clues`. | MTL uses only authored clue IDs. Empty attention stays empty. No clue writes to the board. |
| Teaching focus | Authored semantic occurrence, gold outline on math/models, strong underline on words, Look and reason. | Replace with the released step. Never infer from matching digit values. |
| Unchanged | Hold role, dashed lavender outline or underline and Keep reason. | Describes what remains fixed this step. Never lock private handwriting or infer a hold from repeated glyphs. |

Preserve personal fill under authored emphasis. Resolve general clue overlap upstream. The current validator rejects duplicate roles on a target and conflicts between a fraction row and its child. The isolated patch replaces automatic keyword assistance entirely. The appendix’s optional ordinary-practice parser arranges personally selected operands in prompt order even if the operator is tapped last. Its heuristics require separate educational review. Never call it during MTL, predictions or assessment.

### Mathematical and physical invariants

- Render the authored Look–Why–Do–Check sequence across frames. A teaching Check remains assisted. Use prompt run IDs, symbol IDs, numerator and denominator IDs and ordered `components`. For example, `scaled.n.factor`, `scaled.n.operator`, `scaled.d.factor` and `scaled.d.operator` are four separate targets even when the glyphs repeat. Preserve bilingual ordering and reason text.
- In the pilot `remaining.part.4` is a position. `remainingP4` is the piece. Occupied slots hold unique IDs and holes are null. Transfer P4 to tray 0 then P3 to tray 1. Restore P3 then P4 to their original slots before the reverse sum. Check every untouched slot, same whole and geometry, occupied source, empty destination, identity and length. Never include the reference strip in stock. A split replaces each occupied parent with its ordered children and subdivides empty space too.
- Keep animated ribbon children keyed by piece across rows. Animated.ValueXY uses native transforms over 360 ms, stops on cleanup and uses zero duration for reduced motion. Markers follow IDs. SVG pizza and liquid states redraw immediately. Comparison circles never add stock. Keep the action button equivalent to tapping a source. Validate pending input before accepting a second gesture.
- The pilot callback carries only frameRef. A future authorised host must bind a session, revision, task, frame, action and idempotent request ID, send only the permitted response, disable repeat actions and accept the next authorised frame. Invalidate stale responses on exit, locale switch, resume and task changes. Never predict the next state locally. Busy, retry, permission checks, session recovery and grading are absent from this demo.

## 3. Visual decisions and file map

Paths in this table start at `mobile/` on V3. Read `WRAGGIES-VISUAL-STANDARD.md` chronologically with `wraggies-dashboard-baseline.json` and `tests/visualStandard.test.cjs`. The Cape Home snapshot supersedes the earlier dashboard composition. Retain the older graphics and manifest for fallback and audit. `WRAGGIES-PREMIUM-UI.md` records earlier exploration. A mockup or asset approval alone does not establish screen acceptance.

| Surface | Preserve | Files and assets |
|---|---|---|
| Branding and controls | Wraggies, “Nou verstaan ek!”, compact full logo or wordmark, gold #FDCB7E, teal #075353, ink #062C29, soft gold #FDE2B6, cream #FFF7E6. Fredoka Bold 700 headings, SemiBold 600 controls and plaques, Nunito Sans educational text. Use approved dimensional gold/teal artwork, tactile wood, recessed cream frames, consistent lighting and readable dynamic labels. | `BrandLogo.js`, `brandTheme.js`, `displayTypography.js`, `PremiumUI.js`, `premiumGeometry.cjs`, `App.js`, `assets/brand`, `assets/premium`. Prototype controls are functional review styling. `PopPressable.js` is a separate trial requiring review. |
| Home | Safe-area fit with no exposed background on drag. Keep ropes, greeting and grade readable, grounded mascot, mission interior and six tile destinations in order practice, exams, homework, world, plan, club. One calendar link. No retired duplicate tests board. Keep compact, split, failure and accessibility fallbacks. Preserve honest disconnected states. | `LiveLearner.js`, `AdventureHome.js`, `CapeHome.js`, `capeLayout.cjs`, `responsive.cjs`, `assets/cape`, `assets/adventure`. Bird perches, flies away and returns via `Sunbird.js` and `sunbirdMotion.cjs`. Test `tests/capeLayout.test.cjs` and `tests/homeResponsive.test.cjs`. |
| Companions | Preserve the chosen front-facing lion, rhino, elephant, fox, giraffe, owl, panda, penguin, rabbit or zebra. Keep silhouette stable while breathing, blinking or smiling. Retain V3 gestures without detached arm overlays. Desk clips the portrait behind the wooden ledge at 11.3% with a −6% portrait bottom offset. Review menu defaults to rhino only. | `BuddyPicker.js`, `mascotAssets.js`, `BuddyPortrait.js`, `LearningMotion.js`, `assets/mascots/optimised`, `assets/workshop/*-blink.webp`, `*-smile.webp`, review `desk.patch`. Respect app state and reduced motion. No correctness gestures during predictions. |
| Practice Centre | Subject first, then actual unfinished sessions. Wooden three-plank heading and separate grade plaque. Explicit numeric image and clip dimensions at 1100:608. Cream board 960:565, 12 transparent blank-caption tiles at 480 square. Compact art, balanced language labels including Afrikaans Eerste Addisionele Taal. Preserve HL/FAL, curriculum codes and assigned disciplines. | `LiveLearningCentre.js`, `PracticeCentreHeading.js`, `PracticeSubjectGrid.js`, `practiceSubjectGrid.cjs`, `assets/practice-centre/practice-heading.webp`, `subject-art/` beneath that folder. Keep `SubjectCarousel.js` fallback and `SubjectOverview.js` navigation. |
| Resume | Alpine landscape and 3D progress track. Use round.topic.subject.code with a neutral fallback, clamp round.index/total, zero is empty. Resume original session ID. Show real progress and prototype warnings without implying mastery. | `PracticePolishArt.js`, `OpenPractice.js`, `practiceResume.cjs`, `LiveLearner.js`, `assets/practice-centre/polish/`. |
| Question and reading pages | Soft, legible, calm working space. Preserve the wood and private board above a clean question and separate answers. Use reusable models instead of per-question illustrations. Support scrolling where educational text needs it. Preserve genre-specific layouts and all other subjects. | `LivePractice.js`, `PracticeDesk.js`, `practiceDesk.cjs`, `assets/practice-desk/`, `QuestionScreen.js`, `PracticeVisual.js`, `ReadingComprehension.js`, `*Reading.js`, `illustratedReadingLayout.cjs`, `assets/reading/`, `assets/reading-drama/`, `assets/story-illustrations/`. Keep assessment routes separate. |

## 4. Reconcile MTL5B.5 once

Use `docs/specs/master-teaching-library/mtl5b/MTL5B5.md` and `consolidate.cjs` at the pinned .5 revision. Its private `compile()` returns `mtl.review-library/1` with 11 `mtl.review-authoring/1` lessons, 188 frames and 22 independent tasks. All remain release-disabled. The 67 pilot frames are **included** in 188. The other eight account for 121. No new renderer for each lesson is needed.

1. Reproduce the existing pilot tests first. Keep the 11 manifests, compiler blob checks, original HTML test references and provenance in a private authoring/test area. Replace the Git-based projector with one isolated Node adapter using `compile()`, `projectFrame(lesson, frameId, locale)` and `projectIndependent(lesson, taskId, locale)`. Keep compilation outside the app. Follow private routes only in a trusted test controller. Never pass private objects to React.
2. Define a reviewed boundary for `mtl.review-frame/1` and `mtl.review-independent/1`. The old `mtl.frame/1` validator will reject .5 directly. In particular `+unified.1` revision suffixes exceed its ID grammar. Validate revisions separately. Do not strip suffixes, fill missing fields with invented answers, weaken exact validation or cast a new schema into the old one. Explicitly distinguish reviewOnly from any future delivery schema.
3. Preserve original frameId, stepId, lessonId/revision and permanent struggleId. The trusted controller resolves task context separately. Pilot viewN, taskN and option indices are disposable local references. Legacy skill codes stay provisional, stableKey null until Claude’s certified mapping. Candidate task IDs and historical tasks confer no evidence entitlement. Distinct operands, demand or response format require distinct canonical identities. Translation, reordered options, replay and appearance changes never create fresh evidence.
4. Compare by authored ID across both locales. Map neutral-prediction to the sealed display, visual-prediction to observation and scaffolded to guided. Neutral .5 frames omit moment and look. Retain prompt occurrence IDs, reasons and role bindings. Validate spoken and visual output together. Keep history and reference stock outside the rendered comparison. The .5 projection sends only the visible comparison models. Never reconstruct hidden stock in the client.
5. Use `models` of kind pieces with geometry strip, sector or liquid. Weights define actual positive widths. Validate length, slots and selectedIndices separately. Respect usage inventory, reference, comparison, selection or coordinate. Take .5 IDs and lineage directly, including normalized Scissors IDs. Retire local occupancy derivation and never compare by old piece spelling alone. Compare physical trajectories, value, occupancy and restoration.
6. Map moveOne to movePiece with pieceId and structured source/destination objectId and index. Map split to splitParts with one or more splits, parent lineage and selectionAfter. Support select by position/cell/counter/group with add versus replace, repartition, regroup and refineLine as distinct actions. Treat newExample as a task reset. Keep continue, choose and finishTeaching separate. Option IDs are local opaque labels for review, never evidence or security tokens. Routes stay private.
7. First compare FR-006 (21) restoration, FR-005 (23) equal-sector joining and comparison, and FR-010 (23) ribbon removal, joining and jug transfer. Then extend the shared model primitives below. Retain parity tests for every authored frame, both routes and mixed paths, all independent inputs, malformed and stale states and leakage. Seek joint acceptance before freezing the interface. No lesson below was implemented as part of this handover.

### Remaining rendering work for Claude

| Solution | Frames | Model, action and acceptance check | Neutral input |
|---|---:|---|---|
| FR-001 Numerator and denominator | 12 | Strip, splitParts and position selection. Address chosen count and whole count, unknown slot and repeated symbols individually. Selection preserves stock. | fraction |
| FR-002 Equal parts | 15 | Weighted unequal strip, repartition to equal widths, then counters and select by ID. Count all objects before selecting a subset. | fraction, yes-no |
| FR-003 Compare | 16 | Align equal wholes and split different strips together. Display relation symbols and the different-numerator counterexample without relying on apparent area alone. | fraction |
| FR-004 Equivalence | 13 | Split all parts including empty ones. Remap selected indices and preserve shaded length. Target both scaling factors independently. | integer |
| FR-007 Mixed numbers | 17 | Multiple whole strips, explicit whole-to-parts exchange, split lineage and individual moves. Conserve value through regrouping and expose whole plus fraction input. | mixed-or-fraction |
| FR-008 Fractions of quantities | 17 | Group tokens with stable memberships and unitValue. Regroup 20 into four equal groups, select three additively, preserve total and distinguish groups from items. | fraction |
| FR-009 Number line | 17 | Exact endpoints, rational marks, labelled intervals, refineLine, addMarks and updateLabels. Distinguish tick and gap, stack equivalent labels at one coordinate. | fraction |
| FR-011 Percentages | 14 | Hundred grid with row, column and cell IDs, selected cells, group conversion and regroup. Preserve the reference whole and unit value across representations. | fraction |

Use the authored response format even when the topic suggests another one. The current independent Entry accepts fractions only through the validator. Add and test neutral mixed, integer and yes/no controls before those lessons can be reviewed end to end.

## 5. Security and assessment boundaries

**Treat every local walk as spoiler-bearing.** Projected frames omit keys and private branching fields, but the review bundle deliberately contains later explanations and alternative routes. A hidden button, a client flag or a private repository does not secure those files in a distributed app.

- Keep raw manifests, answer and acceptance metadata, correctOptionId, routes, historical tasks, HTML, compiler, generated walks, private JSON, scripted driver, fixtures and screenshots outside learner imports, assets, updates, caches and logs. Never use the compiler’s private JSON output as an app asset. Inspect the final production dependency graph, both bundles, source maps, OTA assets and API samples for excluded modules and unique private/future sentinels. Fail CI on any match. The isolated review export intentionally includes walks and cannot serve as that production check.
- Future backend supplies one authorised, locale-specific, allowlisted state. Reject unsupported versions, unknown keys, stale IDs, wrong subject, ambiguous permissions, unsupported shapes, malformed nested fields and invalid physical transitions. Offer retry/exit. Never fall back to automatic clues or a demo when delivery fails. No mobile marking, recurrence inference, progress writes, mastery logic or second question bank.
- Four neutral predictions across Pizza and Word Problems allow only the released prompt and neutral choices. No math model, Look, reason, highlight, suggested operator, inferred chalk, hint, hidden label, spoken answer or future text. Scissors has one explicitly visual prediction with original operands and observation model, no solution or teaching outlines. A guided question may already explain a calculation. All three are assisted. Keep private manual working separate from authored cues.
- Independent assessment uses an entirely separate closed response. The .5 review projection contains review identifiers, plain localised prompt and essential input type. Use opaque scoped task references for real delivery. Unmount the teaching tree, clear notes, selections, answer state, pending requests and announcements, dismiss the keyboard and block back/resume/locale leakage. No mascot feedback, board, highlighter, worked example, marks, hints, suggested operators or previous feedback. Preserve mathematical response entry. Keep exams, diagnostics, memory and mastery checks cue-free. Never recycle an assisted attempt as independent. The trusted backend alone decides freshness, retry, pair feedback and canonical evidence.
- Verification must include actual accessibility trees, rapid taps, offline errors, cached payloads and navigation transitions. Passing structural tests cannot rule out an answer concealed in prose, a diagram, choice order, accessibility text or client assets.

## 6. Reproduce locally without touching the candidate

Use a full clone with repository access, Bash, Git, tar, patch, Node 24 (verified 24.22.3), npm (verified 11.19.1), registry access or a complete cache, and an Expo Go client compatible with SDK 58 for manual preview. Run from the clone root in one Bash session. These commands use a detached worktree and temporary directories. They do not switch the candidate, install in the live app, use a backend, open a tunnel or publish an update.

```bash
set -euo pipefail
git fetch origin learners-mobile-development wraggies-v3-mobile wraggies-first-day-diagnostic
review=bfd1e5727e52acd7407b28ef38573b81d4139717
v3=1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926
draft=9eb0e137d3109b63947287621632a351a4f18245
library=cb2aa746f6f16340b1d68e9d4be1097ad9ff8f2f
for pin in "$review" "$v3" "$draft" "$library"; do
  git cat-file -e "$pin^{commit}" || git fetch origin "$pin"
done
scratch=$(mktemp -d)
git worktree add --detach "$scratch/native" "$review"
cd "$scratch/native"
node --test review/mtl5a/review.test.cjs
node review/mtl5a/compare-authoring.cjs
mkdir "$scratch/library"
git archive "$library" docs/specs/master-teaching-library | tar -x -C "$scratch/library"
(
  cd "$scratch/library/docs/specs/master-teaching-library/mtl5b"
  node consolidate.cjs --summary
  node --test *.test.cjs
  node - <<'NODE'
const {compile,projectFrame,projectIndependent} = require('./consolidate.cjs')
for (const lesson of compile().lessons) {
  for (const lang of ['en','af']) {
    for (const f of lesson.frames) projectFrame(lesson,f.id,lang)
    for (const id of lesson.independentTaskIds) projectIndependent(lesson,id,lang)
  }
}
NODE
)
project=$(bash review/mtl5a/prepare.sh)
git show "$v3:mobile/eslint.config.mjs" > "$project/eslint.config.mjs"
printf 'Review app in %s\n' "$project"
cd "$project"
npm ci --no-audit --no-fund
./node_modules/.bin/eslint *.js *.cjs
export EXPO_NO_TELEMETRY=1
./node_modules/.bin/expo export --platform all --max-workers 3
```

Export writes local Hermes bundles and metadata under dist. This is a JS bundle build, not a signed binary. For a manual device preview run the following from the printed temporary app directory with a trusted device on the same LAN.

```bash
./node_modules/.bin/expo start --offline --go
```

Use the current terminal QR in compatible Expo Go. Network isolation or a remote cloud shell may prevent LAN access. In that case run the recipe on the device’s local development network. No saved historical Expo or Vercel URL is required. Stop Metro with Ctrl+C. Select a pilot and direct or coaching, switch EN/AF, cycle mascots, mark text, edit private notes, try model taps and equivalent buttons and inspect both independent prompts. Repeat with reduced motion. The full authoring test folder requires the sibling HTML files extracted above. A shallow clone missing pins or an incomplete archive is insufficient.

### Verification and release gates

| Evidence at handover | Scope |
|---|---|
| 13 native review Node tests passed. Both locales matched 21 + 23 + 23 pilot frames against pinned sources. | Includes stale transitions, identity, component targeting, prediction shapes, documentation and projection checks. Two independent tasks per pilot. Scripted paths are not adaptive marking. |
| 112 MTL5B.5 authoring tests passed. All 188 frames and 22 independent tasks projected in both languages. | 376 frame and 44 independent projections. These are compiler checks. Only the three pilots have native review support, using the earlier format. |
| Clean temporary npm install, ESLint, iOS and Android local exports passed. Earlier six React Native Web simulations covered EN coaching at 390 × 844 and AF direct at 320 × 844. | Simulated fonts, icons and SVG differ from device rendering. No physical-device, production bundle isolation or full candidate CI sign-off. |
| 22 selected V3 desk, visual, Cape and responsive tests passed on the recovered ordinary-practice revision. | Run the appendix checks separately. These checks do not validate educational suitability of inferred operations. |

Before acceptance, test small and large iPhones and Android devices, tablets, orientation, safe areas, larger fonts, dark/light system settings, keyboard overlap, screen rotation, background/resume and all ten companions. Review native SVG target sizes, action parity, reading order, fraction pronunciation, contrast, non-colour cues, VoiceOver, TalkBack and reduced motion. Verify EN and AF including long labels with fluent educators. Confirm Look–Why–Do–Check ordering, examples, equal wholes, restoration, prediction leakage and misconceptions with MTL reviewers. Obtain visual approval and separately authorised usability review before learner exposure. Keep prototype warnings. No app access, evidence or release approval follows from this document.

### Replace temporary dependencies deliberately

After three-pilot parity, replace Git reads with the reviewed unified authoring boundary. Bring desk changes into a controlled shared component with explicit manual and ordinary modes. Reuse candidate art and licenses by verified blob, replace shell patches with reviewed source and SDK-compatible locked dependencies, and remove the need for historic worktrees in normal CI. Keep reference screenshots and pin tests for comparison. Retire review menus, walks, temporary app IDs and scripted feedback from any delivery path. Record a new candidate SHA, test results, exclusions and outstanding approvals on issue #2. For recovery, reproduce the pinned isolated checkpoint above. Preserve source history until WUI reconciliation is signed off.

## Recovery appendix

**Ordinary Maths practice only.** An audit found a local V3 commit absent from the remote V3 tip. The exact zero-context diff below preserves the desk and ledge change, personal highlight parser, reducer, tests and document 25. This is a recovery record inside this single handover file. No active app files change. Its parser can infer an operation incorrectly and must never run in a teaching prediction or assessment. Some ledge changes overlap the isolated desk patch. Reconcile once. The untracked early v0.1 draft of document 26 is superseded by the committed rc.2 specification.

From a checkout containing this document, extract and verify in a disposable directory only. Use the exact base. Do not apply zero-context patches to the candidate. The original V3 commit object may be unavailable remotely. The expected tree fingerprint proves every reconstructed tracked file matches its contents.

```bash
set -euo pipefail
doc=docs/mobile/integration/28-native-teaching-handover.md
base=1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926
recovery=$(mktemp -d)
awk '/^~~~diff$/{p=1;next} /^~~~$/{p=0} p' "$doc" > "$recovery/desk.diff"
(
  export GIT_INDEX_FILE="$recovery/index"
  git read-tree "$base"
  git apply --cached --unidiff-zero --check "$recovery/desk.diff"
  git apply --cached --unidiff-zero "$recovery/desk.diff"
  test "$(git write-tree)" = fd0ba24c097dd5896e09e0aee87081eba10d5624
  git checkout-index --all --prefix="$recovery/restored/"
)
cd "$recovery/restored/mobile"
node --test tests/practiceDesk.test.cjs tests/visualStandard.test.cjs tests/capeLayout.test.cjs tests/homeResponsive.test.cjs
```

Keep this fenced diff verbatim. Regenerating a patch with context is safe after recovery against the exact base.

~~~diff
diff --git a/docs/mobile/integration/25-maths-practice-desk.md b/docs/mobile/integration/25-maths-practice-desk.md
index eaf948aa928b31f8c07510a8db3f5a2089993f8e..138e98ccc324fe93ec83d27dd018d6ab69e36a96 100644
--- a/docs/mobile/integration/25-maths-practice-desk.md
+++ b/docs/mobile/integration/25-maths-practice-desk.md
@@ -8 +8 @@ The mobile Practice Centre offers a chalkboard beside the learner’s chosen mas
-2. Tap the board. Type `2 × 29`, start a new line and enter `= 58`. The working appears in white chalk. The keypad includes fractions via `/` and a decimal point in English or comma in Afrikaans. **ABC** opens the phone keyboard for notes. **123** restores the keypad.
+2. Tap **each**. The board arranges the marked items as `2 × 29`. Tap the board, start a new line and enter `= 58` yourself. The working appears in white chalk. The keypad includes fractions via `/` and a decimal point in English or comma in Afrikaans. **ABC** opens the phone keyboard for notes. **123** restores the keypad.
@@ -13,0 +14,17 @@ Yellow shows the learner’s marks. Mint shading and an underline show guided cl
+## From highlights to chalk
+
+Only personal highlights write on the board. Hint underlines are visual guidance. The expression uses the order and wording of the prompt, regardless of tap order. Try highlighting both numbers first and the operation last.
+
+| Question or phrase                          | Selected words and numbers | Chalk  |
+| ------------------------------------------- | -------------------------- | ------ |
+| 3 friends share 2 sandwiches equally.       | 3, 2, equally              | 2 ÷ 3  |
+| 3 maats deel 2 toebroodjies gelykop.        | gelykop, 3, 2              | 2 ÷ 3  |
+| 12 sweets shared equally between 3 children | 12, shared, 3              | 12 ÷ 3 |
+| Put together 2 and 3                        | 3, 2, put, together        | 2 + 3  |
+| Subtract 3 from 7                           | 3, 7, subtract             | 7 − 3  |
+| 3 is equal to three                         | 3, equal, three            | 3 = 3  |
+
+`mobile/chalkExpression.cjs` recognises selected English and Afrikaans patterns, including number words from zero to twelve. It reads the prompt locally without consulting answer choices. Unrecognised words stay highlighted. Multiple distinct operations or more than two marked quantities leave the numbers for the learner to arrange. These rules have limited vocabulary and can misinterpret unfamiliar contexts. Review examples with a teacher before release.
+
+Clearing highlights removes the generated expression and keeps personal notes. Editing the generated text directly converts it to personal working. Undo restores the previous marks and board together. At the character limit, existing notes take priority. The mascot sits behind a clipping edge aligned with the wooden ledge in both board views.
+
diff --git a/mobile/PracticeDesk.js b/mobile/PracticeDesk.js
index e0881fb46933f93c84bafc2b03e4bac5f92c6d88..b2cc7091ec128207f716db52d6f5ba5c2794ca71 100644
--- a/mobile/PracticeDesk.js
+++ b/mobile/PracticeDesk.js
@@ -72 +72,5 @@ function Scene({ buddy, value, open, t, width }) {
-      {buddy && <BuddyPortrait buddy={buddy} style={s.buddy} />}
+      {buddy && (
+        <View pointerEvents="none" style={s.behindDesk}>
+          <BuddyPortrait buddy={buddy} style={s.buddy} />
+        </View>
+      )}
@@ -219 +223 @@ export default function PracticeDesk({
-  const [state, write] = useReducer(move, { value: "", history: [] });
+  const [state, write] = useReducer(move, { value: "", history: [], auto: "", marks: [] });
@@ -222,3 +226,2 @@ export default function PracticeDesk({
-  const [marks, setMarks] = useState([]);
-  const toggle = (i) =>
-    setMarks((old) => (old.includes(i) ? old.filter((v) => v !== i) : [...old, i]));
+  const { marks } = state;
+  const toggle = (index) => write({ index, prompt, maths });
@@ -260 +263 @@ export default function PracticeDesk({
-            onPress={() => setMarks([])}
+            onPress={() => toggle(null)}
@@ -274,2 +277,2 @@ export default function PracticeDesk({
-            "Tap a word or number to mark it. Tap again to unmark.",
-            "Tik ’n woord of getal om dit te merk. Tik weer om die merk te verwyder.",
+            "Tap numbers and maths words. Tap again to unmark.",
+            "Tik getalle en wiskundewoorde. Tik weer om te ontmerk.",
@@ -293 +296,9 @@ const s = StyleSheet.create({
-  buddy: { position: "absolute", bottom: "10.5%", left: "-3%", width: "38%", aspectRatio: 1 },
+  behindDesk: {
+    position: "absolute",
+    top: 0,
+    left: 0,
+    right: 0,
+    bottom: "11.3%",
+    overflow: "hidden",
+  },
+  buddy: { position: "absolute", bottom: "-6%", left: "-3%", width: "38%", aspectRatio: 1 },
diff --git a/mobile/chalkExpression.cjs b/mobile/chalkExpression.cjs
new file mode 100644
index 0000000000000000000000000000000000000000..71eec4116556528a1ff2d4a6d302f01cf91792ab
--- /dev/null
+++ b/mobile/chalkExpression.cjs
@@ -0,0 +1,85 @@
+// Only learner-selected tokens can contribute chalk. The surrounding sentence
+// disambiguates a selected phrase, but never supplies an unselected operand.
+const signs = new Map();
+for (const [sign, words] of Object.entries({
+  "+": ["+", "plus", "add", "sum", "combine", "bymekaar", "som"],
+  "−": ["−", "-", "minus", "subtract", "difference", "verskil", "spends", "bestee"],
+  "×": ["×", "*", "times", "multiply", "product", "maal", "vermenigvuldig", "produk"],
+  "÷": ["÷", "/", "divide", "divided", "gedeel", "verdeel", "quotient", "kwosiënt"],
+  "=": ["=", "equals", "equal", "gelyk"],
+}))
+  for (const word of words) signs.set(word, sign);
+
+const numberWords = new Map();
+for (const list of [
+  "zero one two three four five six seven eight nine ten eleven twelve",
+  "nul een twee drie vier vyf ses sewe agt nege tien elf twaalf",
+])
+  list.split(" ").forEach((word, number) => numberWords.set(word, String(number)));
+
+function chalkExpression(parts, marks) {
+  const selected = new Set(marks);
+  const words = parts.map((part) => part.toLowerCase());
+  const text = words.join("").replace(/\s+/g, " ");
+  const sharing = /\b(share|shares|shared|sharing|gelykop)\b/.test(text);
+  const groups = /\b(each|elk|elke|groups of|groepe van)\b/.test(text);
+  const numbers = [];
+  const operations = new Set();
+  for (const [i, word] of words.entries()) {
+    if (!selected.has(i)) continue;
+    if (numberWords.has(word) || /^\d/.test(word)) {
+      numbers.push(numberWords.get(word) ?? parts[i]);
+      continue;
+    }
+    const before = words[i - 1]?.trim() === "" ? words[i - 2] : null,
+      after = words[i + 1]?.trim() === "" ? words[i + 2] : null;
+    const phrase = (a, b) => (word === a && after === b) || (before === a && word === b);
+    let sign = signs.get(word);
+    if (phrase("equal", "parts") || phrase("equal", "groups")) continue;
+    if (
+      sharing &&
+      [
+        "share",
+        "shares",
+        "shared",
+        "sharing",
+        "equally",
+        "gelykop",
+        "deel",
+        "each",
+        "elke",
+      ].includes(word)
+    )
+      sign = "÷";
+    else if (phrase("put", "together") || phrase("tel", "op") || phrase("voeg", "saam")) sign = "+";
+    else if (
+      phrase("take", "away") ||
+      phrase("taken", "away") ||
+      phrase("trek", "af") ||
+      phrase("less", "than") ||
+      phrase("minder", "as")
+    )
+      sign = "−";
+    else if (
+      phrase("groups", "of") ||
+      phrase("groepe", "van") ||
+      ["each", "elk", "elke"].includes(word)
+    )
+      sign = "×";
+    else if (["altogether", "altesaam"].includes(word)) sign = groups ? "×" : "+";
+    else if (phrase("deel", "deur")) sign = "÷";
+    if (sign) operations.add(sign);
+  }
+  // For ambiguous or multi-step selections leave the calculation to the child.
+  if (operations.size !== 1 || numbers.length > 2) return numbers.join("   ");
+  const [op] = operations;
+  const reverse =
+    (op === "÷" && /\b(friends share|children share|maats deel|kinders deel)\b/.test(text)) ||
+    (op === "−" &&
+      /\b(less than|minder as|take away .+ from|subtract .+ from|trek .+ van)\b/.test(text));
+  if (reverse) numbers.reverse();
+  if (!numbers.length) return op;
+  if (numbers.length === 1) return reverse ? op + " " + numbers[0] : numbers[0] + " " + op;
+  return numbers.join(" " + op + " ");
+}
+module.exports = { chalkExpression };
diff --git a/mobile/practiceDesk.cjs b/mobile/practiceDesk.cjs
index 47dad4f0ec11f03d2f24cd48b4d5cb372697dd12..5b27d1dbf2b6034af4d1dfbe87eb65394655089b 100644
--- a/mobile/practiceDesk.cjs
+++ b/mobile/practiceDesk.cjs
@@ -0,0 +1 @@
+const { chalkExpression } = require("./chalkExpression.cjs");
@@ -45,0 +47,2 @@ function clues(parts, hint, maths) {
+// Keep the generated line separate from handwritten working. Directly editing
+// that line turns it into ordinary working so later taps cannot overwrite it.
@@ -46,0 +50 @@ function move(state, next) {
+  const { history, ...previous } = state;
@@ -48,2 +52,2 @@ function move(state, next) {
-    if (!state.history.length) return state;
-    return { value: state.history.at(-1), history: state.history.slice(0, -1) };
+    if (!history.length) return state;
+    return { ...history.at(-1), history: history.slice(0, -1) };
@@ -51,3 +55,26 @@ function move(state, next) {
-  const value = next.slice(0, 360);
-  if (value === state.value) return state;
-  return { value, history: [...state.history.slice(-49), state.value] };
+  let updated;
+  if (typeof next === "string") {
+    const value = next.slice(0, 360);
+    if (value === state.value) return state;
+    updated = { ...previous, value };
+    if (state.auto && !value.startsWith(state.auto)) updated.auto = "";
+    if (!value && state.marks) updated.marks = [];
+  } else {
+    const { index, prompt, maths } = next;
+    const marks =
+      index === null
+        ? []
+        : state.marks.includes(index)
+          ? state.marks.filter((i) => i !== index)
+          : [...state.marks, index];
+    const auto = maths ? chalkExpression(tokens(prompt), marks) : "";
+    const notes = state.value.slice(state.auto.length);
+    const value = state.auto
+      ? auto
+        ? auto + notes
+        : notes.replace(/^\n/, "")
+      : [auto, notes].filter(Boolean).join("\n");
+    // Never truncate existing work to fit a newly marked quantity.
+    updated = value.length > 360 ? { ...previous, marks } : { value, auto, marks };
+  }
+  return { ...updated, history: [...history.slice(-49), previous] };
diff --git a/mobile/tests/practiceDesk.test.cjs b/mobile/tests/practiceDesk.test.cjs
index 01997992d0673a4abb2d99b79ccfab76272526e5..d7f6986ab1699bb21018a9f4b5e5ed795a30abcf 100644
--- a/mobile/tests/practiceDesk.test.cjs
+++ b/mobile/tests/practiceDesk.test.cjs
@@ -100,0 +101,60 @@ test("every Maths grade and term has templates supported by assisted practice",
+
+const { chalkExpression } = require("../chalkExpression.cjs");
+function expression(prompt, ...words) {
+  const parts = tokens(prompt);
+  const marks = words.map((word) => parts.indexOf(word));
+  assert.ok(marks.every((i) => i >= 0));
+  return chalkExpression(parts, marks);
+}
+test("sandwiches go before friends in every highlighting order", () => {
+  const prompt = "3 friends share 2 sandwiches equally. How much does each friend get?";
+  for (const first of ["3", "equally", "2"]) {
+    const rest = ["3", "equally", "2"].filter((word) => word !== first);
+    assert.equal(expression(prompt, first, ...rest), "2 ÷ 3");
+    assert.equal(expression(prompt, first, ...rest.reverse()), "2 ÷ 3");
+  }
+  assert.equal(expression(prompt, "3"), "3");
+  assert.equal(expression(prompt, "share", "equally", "2", "3"), "2 ÷ 3");
+  assert.equal(expression(prompt), "");
+  assert.equal(expression("3 maats deel 2 toebroodjies gelykop.", "gelykop", "3", "2"), "2 ÷ 3");
+  assert.equal(
+    expression("12 sweets shared equally between 3 children.", "3", "12", "equally"),
+    "12 ÷ 3",
+  );
+  assert.equal(
+    expression("12 appels word gelykop tussen 3 kinders gedeel.", "3", "12", "gelykop"),
+    "12 ÷ 3",
+  );
+});
+test("recognises selected phrases without inventing a solution", () => {
+  for (const [prompt, marks, expected] of [
+    ["Put together 2 and 3", "3 2 Put together", "2 + 3"],
+    ["Take away 2 from 8", "Take away 8 2", "8 − 2"],
+    ["Subtract 3 from 7", "3 7 Subtract", "7 − 3"],
+    ["2 bottles each hold 29 ℓ. How much altogether?", "29 2 altogether", "2 × 29"],
+    ["2 bottels hou elk 29 ℓ.", "elk 2 29", "2 × 29"],
+    ["3 is equal to three", "equal three 3", "3 = 3"],
+    ["drie is gelyk aan 3", "drie gelyk 3", "3 = 3"],
+    ["1/2 plus 0,25", "plus 1/2 0,25", "1/2 + 0,25"],
+    ["4 × 9", "9 4 ×", "4 × 9"],
+    ["3 equal parts", "3 equal", "3"],
+    ["3 plus 2 minus 1", "3 2 plus minus 1", "3   2   1"],
+    ["2 books and 3 pens", "2 3 books", "2   3"],
+  ])
+    assert.equal(expression(prompt, ...marks.split(" ")), expected, prompt);
+});
+test("highlight history, direct edits and personal notes stay local and undoable", () => {
+  const prompt = "29 plus 29";
+  const tap = (state, index) => move(state, { index, prompt, maths: true });
+  const start = { value: "", auto: "", marks: [], history: [] };
+  const notes = move(start, "my notes");
+  const both = tap(tap(notes, 4), 0);
+  const sum = tap(both, 2);
+  assert.equal(sum.value, "29 + 29\nmy notes");
+  assert.deepEqual(move(sum, null), both);
+  assert.equal(tap(sum, null).value, notes.value);
+  assert.equal(tap(sum, 0).value, "29 +\nmy notes");
+  assert.deepEqual(move(move(sum, ""), null), sum);
+  assert.equal(tap(move(sum, "I changed this"), null).value, "I changed this");
+  assert.equal(tap(move(start, "x".repeat(360)), 0).value, "x".repeat(360));
+});
~~~
