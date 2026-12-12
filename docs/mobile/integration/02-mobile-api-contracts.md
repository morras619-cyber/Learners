# 02 · Mobile API contracts

Status: **[PROPOSED].** Nothing here is built, except the five mobile-branch routes marked "exists".

## Principles

1. **The server decides; the phone shows.** Marking, help steps, levels, the Brain, XP, missions and plans are all decided on the server by the existing services. The phone sends what the child did and draws what the server returns.
2. **No answer keys on the phone.** A question payload never contains the right answer, accepted spellings or mix-up codes. Answers are revealed only in the response after the child answers, exactly as the web does today.
3. **One adapter layer.** Each route:
   1. reads identity from the `Authorization` header;
   2. checks the body with Zod;
   3. calls the **existing** service;
   4. turns the result into JSON.

   No educational logic is allowed in route files. A test enforces this (document 08).
4. **Versioned.** Every path starts with `/api/mobile/v1/`, and every response carries `"v": 1`. Breaking changes need `/v2/`; v1 keeps working until the store app that uses it is retired.
5. **Additive changes are allowed within v1.** The phone must ignore fields it does not know.
6. **Visual formats are versioned separately** (`visualSpec`, see below). A new picture kind is then not a breaking API change: older apps show a fallback.
7. **Production gate.** As today, every mobile route returns 404 in production until you approve mobile production.
8. **Small and cheap.** Responses are compressed. One question is sent at a time. There are no whole banks. Lists are paged. `ETag` is used on content that rarely changes, such as the subject list and topics.

## Common shapes

```jsonc
// every success
{ "v": 1, "data": { ... }, "showsDraft": true }
// every error (HTTP 4xx)
{ "v": 1, "error": "wrong_pin", "detail": { "triesLeft": 3 } }
```

**Headers:**
- `Authorization: Bearer <token>` (a device token or a child session token, depending on the route).
- `X-Learners-App: <version>`, so the server can tell a too-old app to update (HTTP 426 `update_required`).

**Error codes** reuse the services' existing reason strings, for example `not_found`, `already_answered`, `wrong_pin`, `locked`, `device_busy`, `bad_code`, `not_available` and `done_today`.

`showsDraft: true` means the phone **must** show "Prototype – content not yet teacher-reviewed".

## Endpoints

### Phone and child login (exists on mobile branch; needs review)

| Method and path | Calls | Returns |
|---|---|---|
| POST `device/link` `{code}` | `redeemLinkCode` | `{deviceToken}` |
| GET `device/children` (device token) | `childrenForDevice` | `[{id, nickname, avatarKey, language}]` |
| POST `session/login` `{childId, pin}` (device token) | `childLogin` | `{sessionToken, expiresAt}` or `wrong_pin`, `locked`, `device_busy` |
| POST `session/logout` (session token) | `endLearnerSession` | `{}` |
| GET `profile` (session token) | `findLearnerSession` | `{id, nickname, gradeNumber, avatarKey, language, homeLanguage, outfitHat, outfitBackground, expiresAt}` |

To add [PROPOSED]:
- POST `device/unlink` (the phone forgets itself);
- a parent-side `devices` list and revoke for the native Parent Portal (Phase 2b, document 03).

### Curriculum and learning home (first milestone; Phase 4 is the immediate priority)

**Rule:** each route calls exactly the services the website's child pages call, with the same `learnerOptions(learner, allowDraftContent)`. So grade, Home Language and First Additional Language, Grade 7 Creative Arts choices, the active curriculum version, approval status and the screen language are decided **once, on the server**. The app never filters curriculum itself.

| Method and path | Calls (same as the website page) | Returns |
|---|---|---|
| GET `subjects` | `subjectsForGrade` (website: `/kids/home`) | `{version: 1, gradeNumber, subjects: [{code, name}], showsDraft}` in the child's language. **Built locally (12 Dec), not committed.** |
| GET `subjects/{code}` | `topicsForSubject`, `classTopicIds`, `subjectOffers`, `masteryStars` (website: `/kids/subjects/[code]`) | `{version: 1, subject: {code, name}, inClassTopicId, offers: {quick, memory}, terms: [{number, topics: [{id, title, weeks, inClass, star}]}], showsDraft}`; 404 if the child does not take the subject. **Built locally, not committed.** |
| GET `topics/{id}` | `topicForLearner`, `hasPracticeQuestions`, `topicContent`, `classTopicIds`, `topicOffers` (website: `/kids/topics/[topicId]`) | `{version: 1, topic: {id, title, subject: {code, name}, term}, objectives: [{id, concept, text, shownInEnglish, afrikaans}], activities: {practice, checkup, mastery, masteryTriedToday, puzzles}, star, inClass, showsDraft}`; 404 if another grade's, a subject not taken, or not visible. **Built locally, not committed.** |
| PUT / DELETE `topics/{id}/in-class` | the website's mark / unmark action service | `{}` |
| GET `home` | `todaysMission`, `journeyCards` (only if the engine is on), `totalXp`, `classTopicsForLearner`, `quickSubjects` | Mission steps, XP total and next unlock, in-class topics, recommendations. **Required before the first milestone is complete** |

Subject illustrations are chosen by the app from `code`; `name` is always text from the server (document 12).

### Practice (first milestone)

| Method and path | Calls | Returns |
|---|---|---|
| POST `practice` `{topicId}` | `startPractice` | `{sessionId}` |
| POST `practice/quick` `{subjectCode}`, `practice/memory`, `practice/mastery`, `practice/puzzles` | `startQuick` etc. | `{sessionId}` |
| GET `practice/{id}` | `practiceView` | Current `QuestionView` (no answer), progress, help state |
| POST `practice/{id}/answer` `{index, answer, timeTakenMs, hintShown}` | `submitAnswer` | `{correct, correctAnswer, workedStep, tutor, finished, levelUp, xp, help}` |
| POST `practice/{id}/help` `{index, step, answer?, gaveUp?}` | `submitHelp` | Help outcome |
| POST `practice/{id}/example` | `tutorExample` | `{prompt, steps}`. This marks the next answer as supported |

### Later phases (same pattern)

- **Check-ups and lessons:** `checkups`, `checkups/{id}`, `/answer`, `/help`, `lessons/{skillId}`. They call `startCheckup`, `dxView`, `submitDx`, `submitDxHelp`, `lessonFor`, `completeLesson`, `startPlannedStep`.
- **Journeys:** `journeys/...` calls `startSkillSitting`, `sittingView`, `submitJourneyAnswer`. They are **only active where `TEACHING_ENGINE` is on, which is never in production.**
- **Practice tests:** `tests`, `tests/{id}`, `/answer`, `/result`. They call `startPracticeTest`, `testView`, `submitTestAnswer`, `testResult`.
- **Calendar and plans (child view):** `calendar?from&to`, `calendar/{id}/done`, `study/today`, `study/book-done`. They call `childCalendar`, `setDoneByChild`, `todaysSession`, `markBookDayDone`.
- **Missions:** `mission`, `mission/steps/{i}/start`, `/swap`, `/book-done`, `mission/end`.
- **Rewards:** `outfit` (GET/PUT), `stickers`. They call `chooseOutfit` and `stickerCount`.
- **Parent Portal accounts (Phase 2b):** `parent/auth/register`, `/verify`, `/sign-in`, `/sign-out`, `/password-reset` (thin wrappers over the **same Better Auth accounts the website uses**), `parent/children` (create, edit, PIN), `parent/devices` (list, link code, revoke), `parent/account` (privacy settings, delete), `parent/reauth` (unlock the Parent Portal on a shared phone).
- **Parent Portal dashboards (Phase 11):** `parent/children/{id}/progress`, `/learning` (Brain insights, misconceptions, mastery and retention), `/checkups`, `/tests` (exam readiness), `/missions` (recommendations), `/plan`, `/calendar`, `/activity`, `/export`.
- **Entitlements (Phase 15b, after your decisions):** `parent/entitlement` (what this family may use), plus the purchase-confirmation route for each payment route.

**One server, two front ends.** Each parent endpoint calls the same service the website's parent pages call today (for example `familyOverview`, `childProgress`, `parentFractionsBrain`). The website and the app therefore always show the same numbers and wording, and nothing about an account or subscription is stored only in the app.
- **Sync (offline, document 06):** POST `sync/batch`.

## Visual data specification (platform-independent)

**[PROPOSED], built on what already exists [REPORTED].**

The server already sends every question picture as **data**, not as an image: a tagged object `Visual` with a `kind` and numbers, for example:

```json
{ "kind": "fractionStrips", "strips": [{ "n": 3, "d": 4 }] }
```

There are 29 kinds. **[GRAPHICS NEEDED – ChatGPT]** for every kind; the full list is in document 12. Tutor steps are `{say, scene, mood}` with 10 scene kinds and one animation kind. This is exactly the "server says *what*, phone decides *how*" principle, and it already holds.

**What the specification adds:**

1. **A written schema.** The schema lives in `docs/mobile/visual-spec-v1.md` plus a JSON Schema generated from the existing TypeScript types, so ChatGPT draws from a document rather than reading our code. It covers every kind, every field, its units and meaning, and an example.
2. **`visualSpec: 1`** in each response. A phone that does not know a `kind` shows the prompt text with a small "picture not available in this version" placeholder, and the server logs it. The child is never stuck.
3. **Educational numbers move to the server.** A few rules sit today inside web drawing code. If the phone redraws them, the same rule exists twice. The rules affected:
   - `pairs` works out pairs and leftover (odd/even);
   - the tutor `Area` works out partial products;
   - the tutor `Groups` works out groups and remainder;
   - the equivalent-fractions animation computes the answer;
   - the pictograph counts pictures per row;
   - triangle side labels go "longest number on the longest side".

   I propose the server adds these computed values to the payload, e.g. `pairs: {count, pairs, leftover}`. The web is then switched to use them too, so web and phone use one rule. Geometry such as angles, positions and scaling stays on each platform, because that is "how", not "what".
4. **Spoken descriptions come from the server.** Screen-reader descriptions of pictures are built today in web code from the EN/AF word files. I propose the server sends `alt` text with each visual. Both platforms then share one translated description. This also fixes two untranslated words: "and" in fraction bars and "cm" on cuboids.
5. **Emoji and pictures.** **[GRAPHICS NEEDED – ChatGPT]** (document 12, section B).
   - Question pictures are words such as "cat", resolved to emoji on the server.
   - Emoji look different on Android and iOS. That is acceptable for now. A uniform bundled picture set (about 200 images) can be a later content pack.
6. **Known web gap to fix on both sides.** On the web, the "put in order" and "match" formats never show their option pictures (10 questions). The phone should show them, and the web should be fixed in the same phase.

## Response size targets (data saving)

| Call | Target (compressed) |
|---|---|
| One question | ≤ 3 KB (pictures are data, not images) |
| Answer response with tutor steps | ≤ 6 KB |
| Subject and topic lists | ≤ 10 KB, cacheable with ETag |
| Whole first-milestone session of 10 questions | ≤ 60 KB |
