# PS3A — Offline mobile playtest integration (development only)

Founder authorized early playtest before completion of PS2/CRA2027. This is not curriculum approval or connected learner integration.

- Entry: Development preview → Play Pizza Shop; sample home → World → Play Pizza Shop.
- Uses unchanged audited offline HTML except a restrictive Content Security Policy inserted during build; source ZIP preserved. No backend/token/identity/reward bridge, no external navigation, no paid API. Incognito WebView, unmount when inactive; local game state is best effort and may reset.
- Production export runs before preview preparation and must not contain the preview marker. No production entry or connected learner route.
- Preview workflow installs WebView using the installed Expo SDK's compatibility metadata, then prepares payload from SHA-verified ZIP; no guessed dependency version or modified committed package lock. This temporary CI dependency resolution is a provisional playtest mechanism; lockfile and stable build integration still required before release. For manual preview, from mobile run npm ci, npx expo install react-native-webview --npm, python3 ../scripts/prepare-pizza-preview.py, then EXPO_PUBLIC_PREVIEW_TOOLS=1 npx expo start --go. Do not commit generated payload or transient lock changes without review.
- Test on actual iPhone and Android: launch, language/grade/term controls, tutorial, order completion, stars, back, offline, pause/reopen, layout, no network and no learner evidence. No physical-device result claimed. Existing PS2, CRA2027, reward, accessibility and release gates remain open.

## PS3B — Connected learner World entry (founder requested)

The authenticated learner's existing World tile now opens a bilingual Pizza Shop card in development preview builds only. The game receives only a close callback, never profile, API, token or reward context. Back returns to World without signing out. This is a route for playtesting, not linked curriculum or persistence. Production export must continue to exclude the game marker; physical device acceptance still outstanding.
