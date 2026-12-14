# 10 · Development responsibilities

Status: [PROPOSED], following your section on roles.

## Who owns what

| Area                                                                                                                                                     | Claude (backend, education)                                                                                                                | ChatGPT (native app)                                              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Curriculum, CAPS sources, questions, content packs                                                                                                       | **Owns**                                                                                                                                   | Uses through the API                                              |
| Marking, help ladder, levels, mastery, Learning Brain, evidence classes                                                                                  | **Owns** (server only)                                                                                                                     | Never re-implements                                               |
| Teaching content (lessons, worked steps, tutor steps) and their visual **data**                                                                          | **Owns**                                                                                                                                   | Draws them                                                        |
| Mobile API routes, contracts, versioning, visual specification document                                                                                  | **Owns**                                                                                                                                   | Reviews for usability; requests changes in writing                |
| Database, migrations, efficiency, backups                                                                                                                | **Owns**                                                                                                                                   | —                                                                 |
| Auth, tokens, rate limits, family isolation, audit, privacy inventory                                                                                    | **Owns** server side                                                                                                                       | Owns secure storage on the phone (SecureStore), never logs tokens |
| Educational regression and parity tests                                                                                                                  | **Owns**                                                                                                                                   | Runs renderer tests against golden examples                       |
| Native UI, navigation, Adventure dashboard, Learning Centre, Clubhouse                                                                                   | —                                                                                                                                          | **Owns**                                                          |
| **Learners World** games (Phase 14)                                                                                                                      | Curriculum objectives, validated content, server marking rules, evidence classes, Brain integration                                        | **Owns** gameplay, artwork, animation and interaction systems     |
| **Homework Helper** (Phase 14b)                                                                                                                          | Concept matching, explanations, worked examples, hints, follow-up practice, evidence                                                       | **Owns** camera, cropping, on-device text recognition, screens    |
| **All mobile graphics** (question pictures, tutor scenes, animations, mascots, buddies, art, icons, illustrations, screen layouts, native visual design) | Supplies data, computed numbers, wording and spoken descriptions; marks each place **[GRAPHICS NEEDED – ChatGPT]** (register: document 12) | **Owns** (founder decision, 12 Dec 2026)                          |
| Native **Parent Portal** (registration, sign-in, recovery, children, dashboards, reports, devices, subscriptions, privacy, deletion)                     | Owns the server side: same accounts, report data and wording as the website                                                                | **Owns** the screens                                              |
| Native **Learner Portal** (shared-device switching, PIN, learning screens)                                                                               | Owns sign-in rules, parent re-authentication and all learning logic                                                                        | **Owns** the screens                                              |
| **Website** (existing parent and learner pages; future customer website)                                                                                 | **Owns**: keeps it working, and it grows from the same server code                                                                         | Shares the visual direction where you ask                         |
| Subscriptions and entitlements (future, Phase 15b)                                                                                                       | Owns the server-side entitlement record and checks                                                                                         | Owns the app-store purchase screens, after your decisions         |
| Offline storage and queue UI on the phone                                                                                                                | Owns the sync endpoint and evidence rules                                                                                                  | **Owns** the queue and screens                                    |
| Device testing, Expo config, store builds, preview tunnel                                                                                                | —                                                                                                                                          | **Owns**                                                          |
| Decisions on content, cost, law, production, approval of anything                                                                                        | **You**                                                                                                                                    | **You**                                                           |

## Hand-off rules

1. **The contract comes first.** Before a phase starts, Claude publishes the endpoint contract (`docs/mobile/api-v1.md`, JSON Schema and golden examples). ChatGPT builds against it, using a fake server built from the golden examples if the real one is not ready.
2. **Requests travel as written notes, not code edits.**
   - When ChatGPT needs a backend change, it writes a request in `docs/mobile/requests/` on its branch.
   - When Claude needs a phone change, it writes a request in the same folder on its branch.
   - Each side implements in its own area.
3. **The writer does not review their own work.**
   - Claude's backend changes are reviewed by a separate reviewer agent (security, privacy).
   - ChatGPT's app changes are checked on devices.
   - You approve both.
4. **No hidden logic.** If ChatGPT finds it needs a rule ("should this show the hint?"), the rule goes into the API response as a server decision. It is not written in the app.
5. **Wording.** Child and parent words come from the server, or from the shared EN/AF files reviewed by the language reviewer. Never use "mastered", "struggling", percentages or the blocked words.
6. **Art and provenance.** The Adventure artwork and mascots were generated with ChatGPT specifically for Learners (founder, 12 Dec). ChatGPT records the provenance of every asset; commercial rights questions are tracked separately (document 12, section G).
7. **Text stays out of art.** Functional text (subject names, instructions, questions, translations, progress indicators) is always editable interface text, never part of an image, so Claude can change educational content without new graphics (document 12).
8. **Accurate diagrams.** Diagrams whose values vary are drawn from structured server data; generated illustrations never replace them or reveal answers.
9. **No curriculum rules in the app.** Which subjects, terms, topics and activities a learner sees always comes from the server (document 11, Phase 4).

## Immediate clean-up items on the mobile branch (for ChatGPT, after approval)

1. Remove the phone-side answer keys and marking (`model.cjs` questions, `daily.cjs` missions) once the real practice and mission endpoints exist. Until then, keep the "sample" labels.
2. Switch the Learning Centre from `learningPreview.cjs` fixtures to the curriculum routes when they land; keep subject art keyed by subject code and the names as text.
3. Take the route fix from `integration` (d001ca4: the `dynamic` setting removed from the 5 mobile routes), or Claude's website builds of the mobile branch keep failing.
4. Store the device token in SecureStore; add request timeouts; check the status before parsing JSON.
5. Pin `react-native-safe-area-context` and `eas-cli` versions.
6. Replace the 1-second date timer with an app-foreground check.
7. Translate the "~1 min" text; add `accessibilityState` for disabled buttons.
8. Keep the preview tunnel on-demand only. It shows a public development build for about 60 minutes, so never point it at a database with anything but made-up data.
9. **Preview bypass key (founder decision A, 13 December 2026; rules in document 03):**
   - add a developer-only "Preview connection" screen where the tester types the server address and the key;
   - keep the key in `expo-secure-store` and add `x-vercel-protection-bypass` to every request in `mobileApi.cjs`;
   - never put the key in `EXPO_PUBLIC_*`, `app.json`, `app.config.*`, `eas.json`, GitHub secrets for app builds or logs;
   - error messages must not include headers;
   - leave the screen out of store builds;
   - add a test that the request carries the header only when a key is stored, and that no key appears in the source.

## Immediate items for Claude (after approval)

1. ~~Test fixes~~ (done, e1a66ed). ~~`integration` branch~~ (done, d001ca4).
2. Phase 0 database efficiency fixes (document 07): committed on `integration` (8e534fc).
3. **Curriculum API for the Learning Centre** with equivalence tests (Phase 4): immediate priority.
4. Review and harden the 5 existing mobile routes (document 03 checklist).
5. Write `docs/mobile/api-v1.md` and the visual specification v1 with golden examples.
