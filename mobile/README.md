# Wraggies phone app

The Wraggies app for Android and iPhone, built with Expo (SDK 58, React Native). It is the
same Wraggies as the website: it has **no database or teaching logic of its own** and talks to
the website's server. A child's progress is the same on the phone and the website.

**Not released.** It runs in Expo Go with made-up families only. No store build, store account
or public release is authorised (see the [release checklist](../docs/mobile/release-checklist.md)).

## How it connects to the website's backend

- The server address comes from `EXPO_PUBLIC_LEARNERS_API_URL` (a public address, not a secret).
  The app calls the routes under `/api/mobile/v1/` (`mobileApi.cjs`; server side in
  `src/app/api/mobile/v1/`): profile, subjects, topics, practice, check-ups, lessons, journeys,
  the next step, the welcome, tests and the Pizza Shop.
- **Linking a phone** (`MobileAccess.js`): the parent signs in on the website, opens
  **Account → Link a child's phone** and gets a linking code. The phone sends the code, keeps
  only a random device token in the phone's secure storage (`expo-secure-store`,
  `deviceStorage.cjs`), and each child signs in with their PIN. The session token stays in memory
  only. All checks of who may see what happen on the server, scoped to the parent's family.
- **Preview connection** (`PreviewConnection.js`, development builds only): lets a tester point
  the app at a private preview server and its access key. It checks the server first (a child
  route must answer "unauthorized" without a login), then stores the address and key in secure
  storage on that phone only.
- **Switches** (set at build time, never secrets):
  - `EXPO_PUBLIC_PREVIEW_TOOLS=1` shows the preview launcher and tools (the `development` profile
    in `eas.json`; `0` in `preview` and `production`).
  - `EXPO_PUBLIC_PIZZA_SHOP=1` shows the Pizza Shop (test environment only).

## Try it on a phone (Expo Go)

The easiest way is the **test environment**: a private, made-up-data copy of the website and
the app that the founder starts from a phone. It prints an Expo Go link (`exps://…`) and the
website address. Steps, learners and PINs: [docs/test-environment.md](../docs/test-environment.md).

The permanent preview on `integration` is being set up; see the
[founder dashboard](../docs/founder/dashboard.md).

## Run it on your computer

```bash
cd mobile
npm ci
npm run lint
npm test                     # node --test tests/*.test.cjs
EXPO_PUBLIC_LEARNERS_API_URL=http://<your-computer's-LAN-address>:3000 npx expo start --lan
```

Start the website first (`npm run dev` in the repository root) so the app has a backend.
Expo Go is for testing only, never for release.

## Tests and checks

- `mobile/tests/*.test.cjs` (Node's built-in test runner): screens, layouts, reading genres,
  mascots, the API client, storage and release settings (`releaseConfig.test.cjs`).
- Several tests freeze exact file contents, so the repository's Prettier skips `mobile/`; the app
  has its own lint (`eslint.config.mjs`).
- On GitHub: the `Candidate mobile verification` workflow (lint, tests, an offline bundle, a
  throwaway local database); the test environment's self-check links a phone and signs learners
  in through the real server.

## Release

- App ID on both platforms: `za.co.wraggies.app` (founder, 22 December 2026; `app.json`).
- Build profiles: `eas.json` (`development`, `preview`, `production`); no keys or secrets in it.
- Before any store upload: the [phone app release checklist](../docs/mobile/release-checklist.md)
  and the [release-readiness register](../docs/release/readiness.md).

## More documentation

- Integration records: [docs/mobile/integration/](../docs/mobile/integration/00-integration-overview.md)
- Look and graphics: [visual standard](WRAGGIES-VISUAL-STANDARD.md),
  [graphics](WRAGGIES-GRAPHICS.md), [premium UI](WRAGGIES-PREMIUM-UI.md),
  [responsive layout](RESPONSIVE.md)
- Animated teachers: `LivingMascot.js` and `livingMascot/` (still poses until approved;
  [living mascot integration](../docs/design/living-mascot-integration.md))
- Historical notes, kept for the record: [old on-demand preview](PREVIEW.md),
  [M3 API boundary](M3-INTEGRATION.md), [Learning Centre](LEARNING-CENTRE.md).
