# Teaching scene review · WUI5d + WUI6 refinements · all eleven teaching solutions

[Integration record](../../docs/integration/wui5d-teaching-scene.md) · [WUI6 visual refinements](../../docs/integration/wui6-responsive-audit.md#5-teachingscene-visual-refinements-for-chatgpt-design-review) · [Universal design standard](../../docs/standards/wraggies-universal-design-standard.md)

This isolated Expo entry renders all eleven MTL5B.5 teaching solutions (188 authored frames and 22 independent tasks) in English and Afrikaans, on phone, tablet and website, in portrait and landscape. Reviewers choose **direct** or **coaching** before starting; any response moves the chosen storyboard on. No marking, sign-in, learner evidence, progress, analytics or service connection. The lessons are drafts and not teacher-reviewed. The offline bundle contains scripted future screens: keep it out of learner builds.

`review/mtl5a/` remains the frozen three-pilot checkpoint.

## Screens

Browser renders (React Native Web) from the render sweep. Physical-device acceptance is still open.

| Format | English | Afrikaans |
| --- | --- | --- |
| Phone portrait 390 × 844 | ![Select one equal group](screens/phone-portrait-en-groups.jpg) | ![Kies een gelyke groep](screens/phone-portrait-af-groups.jpg) |
| | ![Yes or no entry](screens/phone-portrait-en-yes-no.jpg) | ![Ja of nee](screens/phone-portrait-af-yes-no.jpg) |
| | ![Move a pizza quarter](screens/phone-portrait-en-pizza-move.jpg) | ![Skuif 'n pizzakwart](screens/phone-portrait-af-pizza-move.jpg) |
| | ![Refine the number line](screens/phone-portrait-en-number-line.jpg) | ![Verfyn die getallelyn](screens/phone-portrait-af-number-line.jpg) |
| Phone landscape 844 × 390 | ![Remove a sixth](screens/phone-landscape-en-strip-move.jpg) | ![Verwyder 'n sesde](screens/phone-landscape-af-strip-move.jpg) |
| | ![Fraction entry](screens/phone-landscape-en-fraction.jpg) | ![Breuk invoer](screens/phone-landscape-af-fraction.jpg) |
| | ![Shade a hundred grid](screens/phone-landscape-en-grid.jpg) | ![Kleur 'n honderdrooster in](screens/phone-landscape-af-grid.jpg) |
| | ![Unrevealed prediction](screens/phone-landscape-en-prediction.jpg) | ![Voorspelling sonder leidrade](screens/phone-landscape-af-prediction.jpg) |
| Tablet portrait 768 × 1024 | ![Split a strip](screens/tablet-portrait-en-split.jpg) | ![Verdeel 'n strook](screens/tablet-portrait-af-split.jpg) |
| | ![Whole-number entry](screens/tablet-portrait-en-integer.jpg) | ![Heelgetal invoer](screens/tablet-portrait-af-integer.jpg) |
| | ![Counters](screens/tablet-portrait-en-counters.jpg) | ![Tellers](screens/tablet-portrait-af-counters.jpg) |
| | ![Share into groups](screens/tablet-portrait-en-regroup.jpg) | ![Deel in groepe](screens/tablet-portrait-af-regroup.jpg) |
| Tablet landscape 1024 × 768 | ![Mixed-number entry](screens/tablet-landscape-en-mixed.jpg) | ![Gemengde getal](screens/tablet-landscape-af-mixed.jpg) |
| | ![Make equal halves](screens/tablet-landscape-en-repartition.jpg) | ![Maak gelyke helftes](screens/tablet-landscape-af-repartition.jpg) |
| | ![Pour a measured part](screens/tablet-landscape-en-liquid.jpg) | ![Gooi 'n gemete deel](screens/tablet-landscape-af-liquid.jpg) |
| | ![Visual prediction](screens/tablet-landscape-en-visual-prediction.jpg) | ![Visuele voorspelling](screens/tablet-landscape-af-visual-prediction.jpg) |
| Desktop 1440 × 900 | ![Cut a pizza half](screens/desktop-en-pizza-split.jpg) | ![Sny 'n pizzahelfte](screens/desktop-af-pizza-split.jpg) |
| | ![Choose counters](screens/desktop-en-counters.jpg) | ![Kies tellers](screens/desktop-af-counters.jpg) |
| | ![Number line choice](screens/desktop-en-number-line.jpg) | ![Getallelyn keuse](screens/desktop-af-number-line.jpg) |
| | ![Fraction entry](screens/desktop-en-fraction.jpg) | ![Breuk invoer](screens/desktop-af-fraction.jpg) |
| Ultrawide 2560 × 1080 | ![Remove a sixth](screens/ultrawide-en-strip-move.jpg) | ![Verwyder 'n sesde](screens/ultrawide-af-strip-move.jpg) |
| | ![Jug choice](screens/ultrawide-en-liquid.jpg) | ![Beker keuse](screens/ultrawide-af-liquid.jpg) |
| | ![Shade a hundred grid](screens/ultrawide-en-grid.jpg) | ![Kleur 'n honderdrooster in](screens/ultrawide-af-grid.jpg) |
| | ![Yes or no entry](screens/ultrawide-en-yes-no.jpg) | ![Ja of nee](screens/ultrawide-af-yes-no.jpg) |

## Run locally

Use a full Git clone, Node 24, npm and Bash. From the repository root:

```bash
node --test review/teaching/*.test.cjs          # 14 checks, no install needed
dir=$(review/teaching/prepare.sh --web)          # temporary project, packages installed
(cd "$dir" && npx expo start)                    # phone (Expo Go) or press w for a browser
(cd "$dir" && npx expo export --platform web --output-dir dist)
SWEEP_CHROME=/path/to/chrome node review/teaching/sweep.cjs "$dir" /tmp/teaching-shots
```

The sweep renders every screen at the six principal formats and five extra sizes, fails on errors, refused screens, horizontal overflow or tap targets under 44 px, taps each kind of action once, and saves screenshots. `SWEEP_SIZES=phone-portrait,desktop` limits the sizes.

Open one screen directly in a browser: `?lesson=FR-005&route=coach&locale=af&i=3`.

## What is bundled

`prepare.sh` copies only the renderer files (`index.js`, `TeachingScene.js`, `Models.js`, `envelope.cjs`, `transitions.cjs`, `layout.cjs`, `inputs.cjs`), the candidate's desk and mascot files, and `walks.json`, the renderer envelopes produced by `walks.cjs` at build time. The private library, the compiler, routes and answers are never copied (`scripts/review/mtl-boundary.test.ts`).
