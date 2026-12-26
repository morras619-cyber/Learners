# WUI5d: one TeachingScene for all eleven teaching solutions

Date: 17 December 2026. Branch: `wraggies-unified-candidate`. Founder approval: 17 December 2026 ("Please proceed with
WUI5d, extending the reusable TeachingScene to support all eleven teaching solutions and all 188 authored frames in
English and Afrikaans.")

Status: **review harness only**. The eleven lessons remain drafts (not teacher-reviewed). Nothing here is part of the
learner app, nothing is activated, deployed or migrated, and no answer is marked or stored.

## What was built

`review/teaching/` is a new, separate Expo review entry. It replaces nothing: `review/mtl5a/` stays as the frozen
three-pilot checkpoint with its 13 tests.

| File               | Purpose                                                                                                                                                                                                                                                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `envelope.cjs`     | Strict validator for the MTL5B.5 renderer envelopes (`mtl.review-frame/1`, `mtl.review-independent/1`). Refuses any route, answer or authoring key at any depth, unknown highlight targets and actions that name parts that do not exist.                                                                                              |
| `transitions.cjs`  | The six physical actions (move a piece, split, select, regroup, repartition, refine a number line) as pure changes to the picture, and the parts a child can tap.                                                                                                                                                                      |
| `layout.cjs`       | Responsive geometry for the six principal formats of the universal design standard: one column (`stack`), question beside lesson (`split`), or the wider ultrawide version (`wide`), with bounded content widths and touch targets of at least 48. WUI6 replaced the earlier three-column arrangement; see `wui6-responsive-audit.md`. |
| `inputs.cjs`       | Neutral answer entry: whole numbers, fractions, mixed numbers (whole-number box optional) and yes/no, in English and Afrikaans. It records what was entered and never compares it with anything.                                                                                                                                       |
| `Models.js`        | Reusable models: strips, pizzas (sectors) and jugs (liquid) with unequal parts, counters (shape and colour both differ), groups of counters or R10 coins, number lines and grids. Selected parts carry a tick, never colour alone.                                                                                                     |
| `TeachingScene.js` | The scene. Reuses the candidate's practice desk (wooden board, chalkboard, mascot, learner highlighting) with auto-chalk switched off, the maths line with focus / keep / clue highlighting, the pictures, the reasons and the action or keypad.                                                                                       |
| `index.js`         | Review app: eleven lessons, direct or coaching route, English or Afrikaans, mascot switch, previous and next.                                                                                                                                                                                                                          |
| `walks.cjs`        | Maintainer only. Builds the storyboards from the compiler at build time. Never copied into the review bundle.                                                                                                                                                                                                                          |
| `sweep.cjs`        | Maintainer only. Renders every screen in a browser at every size and checks it.                                                                                                                                                                                                                                                        |
| `prepare.sh`       | Assembles a temporary review project from the candidate's own mobile files.                                                                                                                                                                                                                                                            |

## Verification

| Requirement                                                     | Evidence                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All eleven solutions and 188 frames                             | Every frame is accepted in both languages (183 assisted, 4 unrevealed predictions, 1 visual prediction per language). The direct and coaching routes together reach every frame of every lesson.                                                                                                                                                  |
| English and Afrikaans                                           | Both languages render every frame; every Afrikaans screen with words differs from the English one (maths-only prompts such as `1/3 + 1/6 = ?` are the same by design).                                                                                                                                                                            |
| Reusable models and interactions                                | Every physical action in the library (57 per language, 114 in all) produces exactly the next authored picture. The library uses only the five model kinds, three piece shapes and ten action kinds the renderer draws.                                                                                                                            |
| Whole-number, fraction, mixed-number and yes/no inputs          | 22 independent tasks per language: fraction, integer, mixed-or-fraction and yes/no all occur and render. Reducer tests cover each.                                                                                                                                                                                                                |
| Six principal formats                                           | Browser sweep of all 420 screens (210 per language) at 390×844, 844×390, 768×1024, 1024×768, 1440×900 and 2560×1080, plus 320×568, 568×320, 360×800, 800×800 and 1024×700: no page or console errors, no refused screen, no horizontal overflow, and every tap target at least 44 px. Landscape screens never fall back to a tall portrait stack. |
| No private answer keys or future frames in learner bundles      | The validator refuses route and answer keys; the storyboards contain none (tested). A boundary test proves the bundled files never read the private library, and that no web or mobile app file refers to the harness or its envelopes. The harness bundle itself holds the scripted storyboards and must never be shipped to learners.           |
| One authoritative marking and evidence system                   | The harness marks nothing: choices and typed answers only move the reviewer's chosen storyboard on. The answer reducer has no access to any answer (tested). Live marking stays in `src/questions` under the marking lock.                                                                                                                        |
| No activation of draft lessons                                  | No database, schema, curriculum status or app code changes. The menu states that the lessons are drafts and not teacher-reviewed.                                                                                                                                                                                                                 |
| Learner-controlled highlighting, no automatic operation guesses | The scene passes `autoChalk={false}`; the desk's highlight tool still works, and the authored focus / keep / clue roles replace keyword clues. A boundary test enforces both.                                                                                                                                                                     |

Tests: `node --test review/teaching/*.test.cjs` (14 tests) runs in the candidate MTL workflow;
`scripts/review/mtl-boundary.test.ts` gains the WUI5d isolation test. The React files pass the mobile lint rules
(run by hand; the root lint ignores `review/`). The browser sweep also taps a target, the action button, a choice
and each keypad once and checks that the storyboard moves on.

## Desk changes (backward-compatible)

`mobile/PracticeDesk.js` gains optional props that the practice screens do not use, so they behave as before:
`width` (the column width instead of the window width), `bleed`, `rows` and `attention` (authored highlight roles
for each prompt row) and `autoChalk` (default on, as today; the teaching scene turns it off). Mobile tests: 270 of 270.

## Not done, and why

- Physical-device acceptance (iPhone, Android phone, tablet) remains open. The sweep uses React Native Web.
- Visual and educational sign-off of the eleven lessons is outstanding (drafts).
- Astra's responsive Home (`232868e`) is reconciled in a later WUI stage, not here.
- The harness is not wired into the learner app. That needs the trusted backend delivery boundary that keeps
  future frames and answers on the server; the MTL isolation guard stays in place until then.

## Run it

```bash
dir=$(review/teaching/prepare.sh --web)    # temporary project with walks.json
(cd "$dir" && npx expo export --platform web --output-dir dist)
SWEEP_CHROME=/path/to/chrome node review/teaching/sweep.cjs "$dir" /tmp/teaching-shots
# or on a device: (cd "$dir" && npx expo start)
```
