# FR-006 · Scissors native review

[Shared teaching interface 1.0.0-rc.2](../../docs/mobile/integration/26-mtl-practice-desk-interface.md) · [Joint review plan](../../docs/mobile/integration/27-mtl-native-compatibility-plan.md)

A separate React Native / Expo entry point. All questions, actions and movement are synthetic. There is no sign-in, learner data, marking, network service, tracking or deployment. The MTL workstream owns eventual teaching content, canonical identities and recurring-error integration.

### Walk through the scene

These are **browser simulations** of the React Native components at 390 × 844. They use React Native Web with local font and icon substitutes. Native appearance and motion still need device review.

| Predict before explanation                                      | Cut off one piece                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![Neutral prediction and integer input](screens/prediction.png) | ![Highlight the fifth ribbon slot and keep both sixes](screens/remove.png) |

| Two pieces in the tray                               | First piece back                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| ![Return the two-dot piece first](screens/check.png) | ![The two-dot piece is home and the one-dot piece is next](screens/return.png) |

| Original positions restored                                 | Independent response                                                    |
| ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Reverse sum shown after both moves](screens/restored.png) | ![Plain question with neutral fraction keypad](screens/independent.png) |

### Run in isolation

Use a full Git clone with the V3 presentation commit available, Bash, tar, patch, Node 24 and npm. From the repository root run the following commands. The fetch is only needed when the pinned Git object is absent.

```bash
git cat-file -e 1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926^{commit} || git fetch origin wraggies-v3-mobile
node --test review/mtl5a/review.test.cjs
project=$(bash review/mtl5a/prepare.sh) && cd "$project"
npm ci
npx expo start --offline --go
```

The script creates a new temporary project and prints its location. It extracts only the V3 presentation dependencies, artwork, licensed font and package lock. The review patch touches the temporary desk only. It anchors the mascot behind the wood and separates personal token taps from authored semantic attention. There is no change to the checked-out mobile app, navigation, production exports or backend. The installed dependencies and local Metro server are needed to run the standalone app. No public tunnel is needed.

Switch **EN / AF** at any time. **Mascot** cycles the ten companions. Tap the board for private working. Enter any prediction and continue. Split the reference strip. Tap the outlined piece or the labelled action button twice. Compare the remaining ribbon. Return each piece to its original position. Enter any response on the guided screen, then inspect the plain independent keypad. The review deliberately advances on nonempty input without checking it. Restart returns to Look.

### Review boundaries

- `index.js` hosts the demo. Only the host imports `synthetic.cjs`. The driver uses current and expected frame references, never an answer or a score.
- `contract.cjs` rejects unsupported shapes for this demonstration. It cannot certify authored prose or identity provenance.
- `TeachingScene.js` consumes a current frame, separates independent entry from assistance and moves keyed ribbon pieces between slots. Reduced motion places a piece directly at its destination. Dots distinguish the two pieces visually.
- `desk.patch` adapts the pinned Practice Desk for this isolated project. No automatic chalk or clue selection runs. Personal selection uses token offsets within the displayed text only. Teaching roles use stable run and object IDs. A translated personal word may need to be marked again.
- For adapter review, compare the contract fixture and run the tests before changing the source snapshot. Never load this synthetic driver in an authoritative runtime.

### Optional maintainers’ comparison

With the MTL Git object available locally, run `node review/mtl5a/compare-authoring.cjs` from the repository root. A shallow mobile checkout may need `git fetch origin wraggies-first-day-diagnostic` first. This local-only comparison checks the pinned MTL5B.1 blob, lesson and step IDs, equations, occupied ribbon and tray positions and physical moves for five states in both languages. It excludes private routing, keys, prose equivalence and unimplemented frames. The Expo setup copies neither this script nor the authoring JSON.
