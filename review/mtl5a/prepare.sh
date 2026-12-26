#!/usr/bin/env bash
# Read only the V3 presentation files. No checkout, account entry or Expo project ID.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here"
base=1f2c37d8af79c9fd6ef341f03aacc3d2b93ed926
git cat-file -e "$base^{commit}" || { echo 'Fetch origin wraggies-v3-mobile first.' >&2; exit 1; }
dest=$(mktemp -d "${TMPDIR:-/tmp}/wraggies-review.XXXXXXXX")
git -C "$(git rev-parse --show-toplevel)" archive "$base" mobile/{package.json,package-lock.json,PracticeDesk.js,practiceDesk.cjs,BuddyPortrait.js,LearningMotion.js,mascotAssets.js,brandTheme.js,assets/practice-desk,assets/mascots/optimised} 'mobile/assets/workshop/*-blink.webp' 'mobile/assets/workshop/*-smile.webp' | tar -x -C "$dest" --strip-components=1
node project.cjs "$dest/walks.json"
cp index.js TeachingScene.js Sectors.js synthetic.cjs contract.cjs "$dest/"
cd "$dest"
patch -s -p0 < "$here/desk.patch"
patch -s -p0 < "$here/svg.patch"
echo '{"expo":{"name":"Teaching review","slug":"teaching-review","plugins":["expo-font"]}}' >app.json
printf '%s\n' "$dest"
