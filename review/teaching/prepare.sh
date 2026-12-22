#!/usr/bin/env bash
# Builds a temporary Expo review project for the WUI5d TeachingScene. Uses the candidate's own
# presentation files (no account, no Expo project ID, no network services at run time).
# Only the renderer envelopes produced by walks.cjs are bundled: never the private library,
# the compiler, routes or answer data.
#   prepare.sh            copy files and write walks.json
#   prepare.sh --install  also install packages (react-native-svg added)
#   prepare.sh --web      also install the web renderer for browser review and screenshots
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(git -C "$here" rev-parse --show-toplevel)
dest=$(mktemp -d "${TMPDIR:-/tmp}/wraggies-teaching.XXXXXXXX")
cd "$root/mobile"
cp --parents package.json package-lock.json PracticeDesk.js practiceDesk.cjs mascotGrounding.cjs PageScene.js pageLayout.cjs chalkExpression.cjs teachingBoard.cjs \
  BuddyPortrait.js LearningMotion.js mascotAssets.js brandTheme.js LivingMascot.js livingMascot/controller.js \
  livingMascot/adapters.js livingMascot/cue.cjs livingMascot/switch.cjs livingMascot/geometry.cjs livingMascot/skiaCanvas.cjs livingMascot/adaptersNative.cjs livingMascot/narration.cjs livingMascot/LiveLayer.js livingMascot/LiveLayer.web.js "$dest/"
cp -r --parents assets/practice-desk assets/mascots/optimised "$dest/"
mkdir -p "$dest/assets/workshop"
cp assets/workshop/*-blink.webp assets/workshop/*-smile.webp "$dest/assets/workshop/"
node "$here/walks.cjs" "$dest/walks.json"
# MIF3.2 D1 review data: routes and expected answers for the reviewer, never a learner build.
node "$here/d1-build.cjs" "$dest/d1.json"
(cd "$root" && npx tsx scripts/teaching/mif3-d1-journeys.ts "$dest/journeys.json")
# MIF3.3 D2 (Grade 6 decimals): the same kind of review data.
node "$here/d2-build.cjs" "$dest/d2.json"
(cd "$root" && npx tsx scripts/teaching/mif3-d2-journeys.ts "$dest/d2-journeys.json")
# MIF3.4 D3 (Grade 7 operations): the same kind of review data (no simulated journeys yet).
node "$here/d3-build.cjs" "$dest/d3.json"
cp "$here"/{index.js,D1Review.js,D1Child.js,DecimalPictures.js,OperationPictures.js,TeachingScene.js,Models.js,envelope.cjs,transitions.cjs,layout.cjs,inputs.cjs} "$dest/"
# G5.1 (D1): the G2 scene, G3 teacher poses, G4.1 blocks and G4.2 number line. The two G4 design
# modules are copied beside the player and the picture module is pointed at the copies.
cp "$here"/{G2Scene.js,G4Pictures.js,teacherAssets.js,g2-scene.json,g2-fill.cjs,presentation-events.cjs} "$dest/"
cp "$root/docs/design/intelligent-teaching/manipulatives/base-ten.cjs" "$root/docs/design/intelligent-teaching/number-lines/number-line.cjs" "$dest/"
sed -e 's#\.\./\.\./docs/design/intelligent-teaching/manipulatives/#./#' \
  -e 's#\.\./\.\./docs/design/intelligent-teaching/number-lines/#./#' "$here/g5-pictures.cjs" >"$dest/g5-pictures.cjs"
(cd "$root/mobile" && cp -r --parents assets/mascots/poses assets/adventure/wood.webp assets/premium/mission.png \
  assets/brand/Wraggies-Wordmark.png assets/workshop/treehouse.webp "$dest/")
cd "$dest"
echo '{"expo":{"name":"Teaching review","slug":"teaching-review","plugins":["expo-font"]}}' >app.json
if [[ "${1:-}" == "--install" || "${1:-}" == "--web" ]]; then
  npm ci --no-audit --no-fund >/dev/null
  npm install --no-audit --no-fund react-native-svg@15.16.0 >/dev/null
fi
if [[ "${1:-}" == "--web" ]]; then
  npm install --no-audit --no-fund react-native-web@~0.21.4 react-dom@19.3.0 \
    @expo/metro-runtime@~58.0.19 >/dev/null
fi
printf '%s\n' "$dest"
