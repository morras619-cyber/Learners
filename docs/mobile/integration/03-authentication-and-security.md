# 03 · Authentication and security

Status: The current state is [CONFIRMED]. The proposals are [PROPOSED].

## Who logs in, and how

| Who    | Web today                                                                              | Mobile today (mobile branch)                              | Proposed                                                                                                                                                                                                                                                                                                                                           |
| ------ | -------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parent | Email + password (Better Auth), email verified, consent required, 7-day cookie session | Not on the phone                                          | **Milestone 1 (temporary):** the parent uses the website to sign up and link the phone with a 10-minute code (already built). **Mobile roadmap (Phase 2b):** native registration, email verification, sign-in, sign-out and password recovery in the app, using the **same Better Auth accounts**, so one account works on the website and the app |
| Child  | Picks their buddy on a linked device, types a 4-digit PIN, gets a 2-hour session       | Same services, through `/api/mobile/v1/`                  | Keep. The child never has an email or password                                                                                                                                                                                                                                                                                                     |
| Phone  | Device cookie (180 days)                                                               | Device token in memory only (lost when the screen closes) | Device token in **SecureStore** (Android Keystore / iOS Keychain)                                                                                                                                                                                                                                                                                  |

## Token rules [PROPOSED]

1. **Two tokens only.**
   - A **device token**, long-lived, which the parent can revoke from the web.
   - A **child session token**, 2 hours, which ends on logout or PIN reset.

   Both are 32 random bytes. The server stores only their SHA-256 hash, as it does today. [CONFIRMED]

2. **Storage on the phone.**
   - The device token goes in `expo-secure-store`.
   - The child session token is kept in memory, or in SecureStore with its expiry. It is never stored in AsyncStorage or in logs, and never in URLs.
3. **Expiry.** On HTTP 401 the phone returns to the buddy/PIN screen; it does not retry in a loop.
4. **Revocation.** When a parent removes a phone, withdraws consent or deletes the account, the device token stops working at once. This already happens through `revokeDevice`, `revokeAllDevices` and the consent check in `findDevice`. [CONFIRMED]
5. **Rate limits** are kept exactly as they are:
   - PIN: 5 tries, then a 15-minute lock; five more, then 1 hour, and so on (FD-0101, draft times); one count for the website and all phones; a parent can open it at once; 20 tries per device per 15 minutes.
   - Link codes: 10 per hour per parent; 120 redemptions per 10 minutes globally.
6. **Body size.** Mobile request bodies are already capped at 2 KB on the mobile branch. Keep this, and set a separate cap for the sync batch.

## Shared preview protection: Vercel bypass key (founder decision A, 13 December 2026)

Preview links stay behind Vercel Authentication. The phone gets through with Vercel's **protection bypass for automation** key, sent as the request header `x-vercel-protection-bypass`. Vercel checks the key **before** the request reaches Learners. After that, every existing check still applies unchanged:

- child session token;
- `mobileLearner`;
- family-scoped queries;
- PIN limits;
- the 404 in production.

The key opens the door to the preview site only. It never signs anyone in.

**Rules (non-negotiable):**

1. **Never in GitHub.** Not in code, configuration, `.env.example`, workflow files, GitHub Actions secrets that feed the app build, issues or pull requests. `scripts/preview-secret.test.ts` fails the check if the key, a bypass variable with a value, or an `EXPO_PUBLIC_…BYPASS` variable appears in any committed file.
2. **Never in the app bundle.** `EXPO_PUBLIC_` variables, `app.json`, `app.config.*` and `eas.json` are readable inside the app, so the key goes in none of them. The tester types it into a **developer-only "Preview connection" screen** in the preview app. The app keeps it in the phone's secure storage (Keychain or Keystore, via `expo-secure-store`) and adds the header to each request. This screen does not exist in store builds.
3. **Never in logs or chat.**
   - The app never logs request headers, and its errors never include them.
   - The server never reads or logs the key (the guard test checks that `src/` and `scripts/` never mention it).
   - Nobody pastes the key into a chat with Claude or ChatGPT.
4. **Only the founder handles it.** The founder creates it in Vercel (project `learners` → Settings → Deployment Protection → Protection Bypass for Automation). If that option is not offered on the free plan, stop and tell Claude. Do not upgrade. The founder types it into the phone. If it is ever exposed, regenerate it in Vercel: the old key stops working at once.
5. **Preview only.** Production keeps returning 404 for every phone route until mobile production is approved.
6. **Only made-up data** on the shared preview (the Neon database is outside South Africa).

## Security review items for the existing mobile-branch routes

Each must be closed before the routes are used against shared data:

- [ ] Cross-family test: a device token from family A cannot list, log in to or read family B's children. A test of this kind is required by CLAUDE.md.
- [ ] A revoked device and withdrawn consent give 401 on every route.
- [ ] A PIN lock is shared between web and phone, so the phone gets no extra tries.
- [ ] Audit entries are written for mobile logins and failures, like the web (`learner.login`, `learner.login_failed`, `learner.locked`).
- [ ] The 4 backend files pass the project's code-style check. They currently fail `prettier --check`. [CONFIRMED]
- [ ] Errors never reveal whether a child or code exists to an unauthenticated caller.
- [ ] The production gate stays: every mobile route returns 404 while `isProduction`.

## What must never reach the phone

- Answer keys, accepted answers, mix-up codes and `PracticeSession.plan`.
- Parent-only payloads: "Help tonight" (contains answers), readiness cards, the export file (unless the parent asks on a parent session).
- Other children's data, beyond the nickname, avatar and language of children the parent chose for that phone.
- Database credentials, `AUTH_SECRET`, VAPID keys, the Expo token. `EXPO_PUBLIC_*` values are built into the app and are public by design, so they may only hold the API address.

## Children's privacy (POPIA): unchanged by mobile

- A child profile remains nickname, grade, avatar, PIN, language choices and outfit. Nothing else.
- **The phone app may not collect anything new.** That rules out:
  - device identifiers or advertising IDs;
  - contacts;
  - location;
  - photos (homework camera stays off: legal and cost decision);
  - microphone;
  - third-party analytics or crash trackers.

  If crash reporting is wanted, it is a separate decision: it is a cost, a privacy question and a matter for the lawyer.

- `docs/data-inventory.md` must list anything stored on the phone: the device token, cached content packs, unsent answers, the buddy choice.
- **The Play Store "Data safety" form and the Families policy** are needed before release. Flag: needs your lawyer.

## Network rules on the phone (already good on the mobile branch) [CONFIRMED]

- The client already enforces:
  - https only;
  - no redirects;
  - no cookies;
  - bearer tokens in a header.
- **Add:**
  - a request timeout (none today, so a request can hang);
  - parse JSON only after checking the status.
- **Local development:** https-only blocks `http://localhost`. Use a development-only override that is compiled out of release builds, or a local https tunnel.

## Parent login on the phone (later phase): options [DECISION]

| Option                             | Effort | Notes                                                                                                                                          |
| ---------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Better Auth bearer plugin       | Small  | Bearer token returned on sign-in; same session table. Needs review of CSRF/origin settings                                                     |
| B. Better Auth Expo plugin         | Medium | Designed for Expo; uses SecureStore; adds the app scheme as a trusted origin                                                                   |
| C. Parent features on the web only | None   | **Rejected (founder, 12 Dec).** Parents must have a native Parent Portal; the website remains an additional parent front end, not the only one |

Recommendation: **B (Better Auth Expo plugin)** for the native Parent Portal (Phase 2b). The website keeps its cookie sessions. Both use the same user, session and account tables, so the same account works everywhere. During the first milestone only, parents use the website temporarily.

## Shared family phone and separate phones [PROPOSED]

| Mode                        | How it works                                                                                                                                                                                                                                                                           | What exists                                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Shared device**           | The parent signs in to the Parent Portal on their phone, creates children, and turns on "children can use this phone". This creates a family-device token (the same as the website's "Set up this device"). Children pick their buddy and enter their PIN to open their Learner Portal | Device token and PIN login exist (`createFamilyDevice`, `childLogin`). Native screens do not exist yet                                |
| **Return to Parent Portal** | Always needs **parent re-authentication**: the account password, or the phone's own biometric unlock (fingerprint or face) tied to a parent token in SecureStore. A child's PIN never opens the Parent Portal                                                                          | New: a short-lived "parent unlock" step. The parent session token is never available to the Learner Portal while a child is signed in |
| **Separate devices**        | The parent creates a link code in their Parent Portal (or on the website); the child's phone enters it and gets a device token limited to the chosen children                                                                                                                          | Link codes exist (`createLinkCode`, `redeemLinkCode`); the mobile link route exists                                                   |
| **Sync**                    | All progress is stored on the server, so every authorised device and the website see the same data                                                                                                                                                                                     | Already true: no learner progress is stored only on a device                                                                          |
| **Revocation**              | The parent removes a device in the Parent Portal or on the website; its tokens stop working at once                                                                                                                                                                                    | `revokeDevice` exists                                                                                                                 |

**Two kinds of token on one phone.** In shared-device mode the phone can hold a parent token and a device token. They are kept apart: the Learner Portal only ever uses the device and child tokens, and the parent token is unlocked only after re-authentication.

**Shared-device security tests (Phase 12, required):** a child session can never call a parent route; returning to the Parent Portal always requires re-authentication; switching child ends the previous child's session; a removed device's tokens stop working at once.

**Password reset does not exist at all yet** (web or phone). It is needed before any real families use the app. It needs an email provider, which is a cost decision. [CONFIRMED]
