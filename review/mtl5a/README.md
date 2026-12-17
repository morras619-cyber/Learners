# Three native Mathematics pilots · MTL5A

[Provisional shared interface 1.0.0-rc.2](../../docs/mobile/integration/26-mtl-practice-desk-interface.md) · [Review plan and remaining gates](../../docs/mobile/integration/27-mtl-native-compatibility-plan.md)

This isolated Expo entry renders English and Afrikaans draft frames from MTL5B.1 and MTL5B.2. Reviewers choose **direct** or **coaching** before starting. The chosen route determines what follows every response. Any choice advances, even when the subsequent scripted feedback disagrees with it. No marking, sign-in, learner evidence, progress, analytics or service connection. The offline bundle contains future screens. Keep it out of learner builds.

## Walk through the scenes

These 390 × 844 browser simulations use React Native Web with substitutes for native fonts, icons and SVG rendering. Scroll on the review screen to see the complete explanation and controls. Device testing remains open.

| Unrevealed story prediction                                    | Visual Scissors prediction                                            |
| -------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Choose an operation before any cue](screens/blind.png)       | ![Compare original pieces before explanation](screens/prediction.png) |
| **Separate multiplication signs and factors**                  | **Remove a sixth**                                                    |
| ![Highlighted components in both rows](screens/factors.png)    | ![Fifth ribbon slot and unchanged sixths](screens/remove.png)         |
| **Check with two pieces in the tray**                          | **Restore one original piece**                                        |
| ![Two pieces ready to return](screens/check.png)               | ![One piece back in place](screens/return.png)                        |
| **Restored stock**                                             | **Independent entry**                                                 |
| ![Reverse check after both returns](screens/restored.png)      | ![Plain question with fraction keypad](screens/independent.png)       |
| **Move a quarter**                                             | **Compare without changing stock**                                    |
| ![Move the outlined pizza sector](screens/pizza.png)           | ![Separate comparison circles](screens/comparison.png)                |
| **Look at the story after prediction**                         | **Pour one measured quarter**                                         |
| ![Authored attention in the ribbon problem](screens/story.png) | ![Two graduated containers](screens/liquid.png)                       |

## Run locally

Use a full Git clone, Node 24, npm, Bash, tar and patch. Fetch the source branches if their pinned objects are missing. From the repository root run the following.

```bash
git fetch origin wraggies-v3-mobile wraggies-first-day-diagnostic
node --test review/mtl5a/review.test.cjs
node review/mtl5a/compare-authoring.cjs
project=$(bash review/mtl5a/prepare.sh) && cd "$project" || exit 1
npm ci
npx expo start --offline --go
```

The script creates a temporary project using V3 presentation files at `1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926`. The desk and SVG dependency patches apply there only. Switch EN / AF, cycle the ten mascots, tap the board to write, or mark words privately. Try the labelled button equivalent for model actions. Inspect the two independent prompts at the end of each walk.

## File boundaries

- `project.cjs` verifies the pinned draft blobs and release flags, follows authored branches locally and writes display walks in the temporary directory. Neither the projector nor raw source files belong in Expo.
- `index.js` selects the walk. Only the host calls `synthetic.cjs` to advance by frame reference. The driver receives no answers.
- `contract.cjs` checks nested data and physical transitions. It cannot certify educational wording or provenance on its own.
- `TeachingScene.js` receives one frame. It renders the private Practice Desk, semantic targets and moving ribbon pieces. `Sectors.js` redraws sector and liquid snapshots. The independent screen has a separate neutral keypad.
