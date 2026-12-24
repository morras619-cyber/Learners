# Phone app release checklist

_Plain English: what is ready in the code for the App Store and Google Play, and what only the
founder can decide or do. Nothing here has been built, uploaded or paid for. No EAS build, store
account or public release is authorised (founder, 23 December 2026: no additional expenditure)._

## Ready in the code (local only)

| Item                  | Where                                                                                                                                                                              | Notes                                                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| App icon              | `mobile/app.json` `icon` → `mobile/assets/app/icon.png`                                                                                                                            | A byte-exact copy of the approved home-screen lion (`public/icon-512.png`). Tested in `mobile/tests/releaseConfig.test.cjs`.                   |
| Android adaptive icon | `android.adaptiveIcon`: the same picture on its own teal `#105B56`                                                                                                                 | Android's round mask hides the teal ring and the edge of the cream circle; the lion's face stays whole (checked on a generated launcher icon). |
| Splash screen         | `expo-splash-screen` plugin: the approved Wraggies hero logo on the app's cream `#FFF7E6`, 240 px wide                                                                             | `expo-splash-screen` (Expo's own module, MIT, no tracking) was added to `mobile/package.json` and the lock file.                               |
| Version numbers       | `version` 0.1.0, `android.versionCode` 1, `ios.buildNumber` "1"                                                                                                                    | Raise `versionCode` and `buildNumber` by one for every store upload.                                                                           |
| Build profiles        | `mobile/eas.json`: `development`, `preview`, `production`                                                                                                                          | No secrets, account IDs or Apple/Google keys. The founder's preview tools are off in `preview` and `production`.                               |
| App size              | The large unused source pictures (about 70 MB in `mobile/assets/mascots/front-facing`, `full-body`, `poses` masters) are not in the app: Expo bundles only pictures the code uses. | Offline export (Android): 3.6 MB code, 34 MB pictures (272 files), including the animated teachers (Skia, 60 pose paintings).                  |

## After founder verification

**Animated mascot teachers** (founder, 22 December 2026: "once verified and approved, make animated
mascot teaching the standard experience on supported devices"). After the founder has checked
them on their own phone (`docs/review/mascot-a115/device-checklist.md`), the release change is this one
line in `mobile/livingMascot/switch.cjs`:

```js
const RELEASED = true;
```

Nothing else changes: the same code already runs in the private test environment. Reduced motion
and the still fallback (drawing errors, under 20 frames a second, pictures that fail to load) stay.
Also update the test that pins the line (`mobile/tests/livingMascotSwitch.test.cjs`).

## Founder decisions (cost or legal; flag, don't decide)

1. **Apple Developer Program** (paid yearly) and **Google Play Console** (one-off fee). Who owns the
   accounts (a company is better than a personal name for a children's app).
2. **Expo account and EAS builds.** `mobile/app.json` already names an Expo owner and project.
   Cloud builds can cost money beyond the free tier; local builds need a Mac for iPhone.
3. **App identifiers are permanent once uploaded.** Founder decision, 22 December 2026: one app,
   one identifier on both platforms: Android package and iPhone bundle ID `za.co.wraggies.app`
   (set in `mobile/app.json`). "Wraggies Kids" is the website's home-screen shortcut for children,
   not a separate store app.
4. **Icon artwork for the stores.** Apple asks for a 1024 × 1024 icon; the approved lion is
   512 × 512. A larger master (and a padded Android foreground, if the teal ring should show)
   is a graphics task for the approved artist, not new artwork made here.
5. **The server the app talks to** (`EXPO_PUBLIC_LEARNERS_API_URL`, a public address, not a secret).
   Real families need South African hosting first (CLAUDE.md, "South Africa first").
6. **Children's category rules.** Apple "Kids" category and Google "Designed for Families" add
   review rules (no third-party analytics or ads, parental gate for links out). Lawyer question
   alongside the privacy notice.

## Privacy labels (from `docs/data-inventory.md`)

For Apple's "App Privacy" and Google's "Data safety" forms. Ask a lawyer to confirm before filing.

| What                                                                       | Collected?                          | Linked to the child? | Why                                            | Shared? |
| -------------------------------------------------------------------------- | ----------------------------------- | -------------------- | ---------------------------------------------- | ------- |
| Nickname, grade, chosen animal, language choices                           | Yes (set by the parent)             | Yes                  | Show the right curriculum and profile          | No      |
| PIN                                                                        | Only a one-way hash on our server   | Yes                  | Stop siblings using each other's profile       | No      |
| Learning activity (answers, practice, check-ups, journeys, XP)             | Yes                                 | Yes                  | Teach and show the parent progress             | No      |
| The reason a child taps in a check-up ("How did you choose your answer?")  | Yes (a fixed code, never free text) | Yes                  | Help teach; never a mark                       | No      |
| Device link (a random token in the phone's secure storage)                 | Yes                                 | Yes                  | Sign the child in on a phone the parent set up | No      |
| Name, surname, photo, birth date, address, school, phone, email of a child | **No**                              |                      |                                                |         |
| Location, contacts, photos, microphone, advertising ID                     | **No**                              |                      |                                                |         |
| Analytics, trackers, ads, third-party SDKs that collect data               | **No**                              |                      |                                                |         |

- Data is encrypted in transit (HTTPS). Parents can download and delete a child's data
  (`docs/data-inventory.md`, "Download and delete").
- Push notifications (Stage 47) are web push today; if the phone app adds native notifications,
  the delivery address becomes a new collected item and the inventory must say so first.

## Before any store upload (checks)

- `cd mobile && npm ci && npm run lint && npm test`
- `npx expo export --platform ios` and `--platform android` (offline bundle)
- Store bundle scan (A-SAF-1, A-SAF-2; runs in `candidate-mobile-verification.yml`): export each
  platform with `EXPO_PUBLIC_PREVIEW_TOOLS=0 npx expo export --platform <p> --no-bytecode
--source-maps --output-dir <dir>`, then `node scripts/review/store-bundle-scan.cjs --require-map
  <dir>/_expo/static/js/<p>/*.js`. It must print `clean` for both. It refuses held lessons, held
  and superseded questions, answer keys next to bank questions, every development-only module (the
  sample learner `App.js`, its local marking `QuestionScreen.js`, the sample questions, missions
  and lessons, the preview launchers and fixtures) and the sample learner's id. A store build starts
  at `StoreApp.js` (real sign-in only); `index.js` loads the sample app only when
  `EXPO_PUBLIC_PREVIEW_TOOLS=1` (the `development` profile). What the scan does not prove: open
  question 309.
- Root `npm run ci`
- On real phones (Android and iPhone): the animated teacher in a lesson (smooth, painted mouth, still with Reduce Motion), icon on the home screen, splash on a cold start, light and
  dark mode, Afrikaans and English, a D1, D2 and D3 journey, a fractions check-up with the reason
  question.
- `RETEACH_V44`, `TEACHING_V45` and draft content stay off for real families until the founder
  approves them (the server refuses them in production). `TEACHING_ENGINE` and `EARLY_HELP` are on
  by default everywhere, production included (FD-0040); whether they stay on for the first real
  families, while the five #51 release blockers are open, is a release decision for the founder
  (corrected 24 December 2026, A-SAF-6).
