# 02 · Mobile API contracts

Status (13 December 2026): **the routes in "Implemented routes" below exist on the `integration` branch (commit 42045e4) and are the authoritative contract.** The handler files are the final word: where this document and a handler disagree, the handler is right and this document is corrected. Everything under "Proposed" is not built.

## Implemented routes: the real contract

Source files:
- `src/lib/mobile-api.ts`: `mobileJson`, `mobileBearer`, `mobileLearner` (child session check);
- `src/lib/mobile-device-api.ts`: phone link, children list, child login and logout;
- `src/lib/mobile-curriculum.ts`: subjects, subject page, topic page;
- `src/lib/mobile-practice.ts`: practice rounds, challenges, answers, help, examples;
- `src/app/api/mobile/v1/**/route.ts`: thin route files that call the above.

### Conventions as built

- **No envelope.** Success bodies are plain JSON objects with the fields listed below. There is no `"v"` or `"data"` wrapper (an earlier draft of this document proposed one; it was not built and is dropped).
- **Version field.** The child data routes (`profile`, `subjects`, `subjects/{code}`, `topics/{id}`) include `"version": 1`. The phone link and login routes do not. Additive fields may appear within version 1; the phone must ignore fields it does not know.
- **Errors:** `{"error": "<reason>"}`, sometimes with extra fields (`triesLeft`, `until`). Status codes are listed per route.
- **Every response:** `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
- **Credentials:** `Authorization: Bearer <token>`, 32 to 256 characters of `A-Z a-z 0-9 _ -`. Never in the URL.
- **Production:** every route answers 404 `{"error":"not_found"}` in production until the founder approves mobile production.
- **Drafts:** `showsDraft: true` means the phone **must** show "Prototype – content not yet teacher-reviewed".
- **Not built yet** (from the earlier proposal): `X-Learners-App` / 426 `update_required`, `ETag`, paging.

### Shared preview backend address: **not ready yet**

The phone reads the server address from `EXPO_PUBLIC_LEARNERS_API_URL` and calls `<address>/api/mobile/v1/...`. The intended address is the Vercel **branch link of `integration`**. That link stays the same across pushes. The founder can copy it from Vercel → project `learners` → Deployments → branch `integration` → "Domains". It is not written in the repository. Three things block it today:

1. **No working preview database.** The Neon free database is suspended (document 07), so preview builds of `integration` cannot connect. Fix: the founder creates the new free database (document 07, steps table).
2. **Vercel Authentication: decided, option A (13 December 2026).** The phone sends Vercel's bypass key in the header `x-vercel-protection-bypass`. The key is typed into a developer-only screen and kept in the phone's secure storage. It is never in the bundle, GitHub or logs. Rules and steps: document 03, "Shared preview protection". The founder still has to create the key in Vercel.
3. **Second sync:** prepared under document 09 (founder asked for it on 13 December 2026); the push waits for the founder's approval of the sync report.

Until then, ChatGPT can build screens against the exact response shapes below. The tests in `src/lib/mobile-curriculum.db.test.ts` show real requests and answers.

### Phone link and child sign-in (device token)

| Method and path | Body | Success | Errors |
|---|---|---|---|
| POST `device/link` | `{"code": "..."}` (JSON, at most 2 KB) | 200 `{deviceToken}` | 400 `invalid_request`, 400 `bad_code`, 429 `busy` |
| GET `device/children` | (device token) | 200 `{children: [{id, nickname, avatarKey, language}]}` | 401 `unauthorized` |
| POST `session/login` | `{"childId": uuid, "pin": "4 digits"}` (device token) | 200 `{sessionToken, expiresAt}` | 400 `invalid_request`; 401 `wrong_pin` + `triesLeft`; 401 `not_found`; 429 `locked` + `until`; 429 `device_busy`; 401 `unauthorized` |
| POST `session/logout` | (session token) | 200 `{ok: true}` | 401 `unauthorized` |

### Child data (session token; 401 `unauthorized` if missing, expired or revoked)

| Method and path | Same services as the website page | Success (200) | Other answers |
|---|---|---|---|
| GET `profile` | `findLearnerSession` | `{version: 1, profile: {id, nickname, gradeNumber, avatarKey, language, homeLanguage, outfitHat, outfitBackground}, expiresAt}` | |
| GET `subjects` | `subjectsForGrade` (`/kids/home`) | `{version: 1, gradeNumber, subjects: [{code, name}], showsDraft}` | |
| GET `subjects/{code}` | `topicsForSubject`, `classTopicIds`, `subjectOffers`, `masteryStars` (`/kids/subjects/[code]`) | `{version: 1, subject: {code, name}, inClassTopicId, offers: {quick, memory}, terms: [{number, topics: [{id, title, weeks, inClass, star}]}], showsDraft}` | 404 `not_found`: unknown code, malformed code, or a subject this child does not take |
| GET `topics/{topicId}` | `topicForLearner`, `hasPracticeQuestions`, `topicContent`, `classTopicIds`, `topicOffers` (`/kids/topics/[topicId]`) | `{version: 1, topic: {id, title, subject: {code, name}, term}, objectives: [{id, concept, text, shownInEnglish, afrikaans}], activities: {practice, checkup, mastery, masteryTriedToday, puzzles}, star, inClass, showsDraft}` | 404 `not_found`: not a UUID, another grade's topic, a subject not taken, or not visible |

Field notes:
- `name`, `title`, `concept`, `text` are already in the child's language where an official translation exists. The phone never translates curriculum text.
- `shownInEnglish: true`: no official Afrikaans wording yet, so the English is shown. `afrikaans: true`: the text is Afrikaans (for the screen reader's language).
- `activities` say which buttons to show. Starting an activity needs the practice routes (not built yet).
- Subject illustrations are chosen by the app from `code`; `name` is always text from the server (document 12).

Tests: `src/lib/mobile-curriculum.db.test.ts` (equivalence with the website's rules: grades 1–7, both Home Languages, every Grade 7 art pair, Terms 1–4, drafts on and off, refusals, child switching, another family), `src/lib/mobile-api.test.ts`, `src/lib/mobile-device-api.test.ts`, and the phone-route sign-in check in `src/app/access-checks.test.ts`.

### Practice (built 13 December 2026; session token)

Source: `src/lib/mobile-practice.ts`; tests: `src/lib/mobile-practice.db.test.ts` (real phone sessions through the real route files). Every route calls the website's own practice engine (`src/practice/session.ts`, `src/practice/activities.ts`): the same question choice, marking, help ladder, tutor, levels, mastery, XP and records. The phone never marks anything and never receives an answer key. All replies carry `"version": 1`. Request bodies are JSON, at most 2 KB, with `Content-Type: application/json`; unknown fields are refused (400 `invalid_request`).

| Method and path | Body | Success | Errors |
|---|---|---|---|
| POST `practice` | `{topicId, size?}` (`size` 10 or 5) | 201 `{version, sessionId}` | 400 `invalid_request`; 404 `not_available` (nothing to practise, or a topic this child may not see) |
| POST `practice/quick`, `practice/memory` | `{subjectCode}` | 201 `{version, sessionId}` | as above; also 404 when the activity is not offered yet (the topic page's `activities` say which buttons to show) |
| POST `practice/mastery`, `practice/puzzles` | `{topicId}` | 201 `{version, sessionId}` | as above |
| GET `practice/{sessionId}` | | 200 the session view (below) | 404 `not_found` (not a UUID, another child's, or not a practice session) |
| POST `practice/{sessionId}/answer` | `{index, answer, timeTakenMs?, hintShown?}` | 200 the answer result (below) | 409 `already_answered` (a later question, or a **different** answer to a question already answered); 409 `help_open` (help on the current question must be finished first with `POST help`); 422 `not_a_number`, `bad_choice`, `cannot_mark` (not counted: ask again); 404 |
| POST `practice/{sessionId}/help` | `{index, step: "again"\|"twin", answer?, gaveUp?}` (`answer` unless `gaveUp: true`) | 200 the help result (below) | 409 `already_answered` (this help step is no longer open: GET the session again); 422; 404 |
| POST `practice/{sessionId}/example` | `{}` | 200 `{version, prompt, steps}` | 404 `not_available` (no example for this question, e.g. a hand-written question, or a challenge with no hints) |

**Session view** (`GET practice/{sessionId}`):
`{version, sessionId, topic: {id, title, subject: {code}}, activity, noHints, passMark, showsDraft, total, index, completed, correctCount, rightWithHelp, xpEarned, startWithTutor, current, help, lastQuestion}`.

- `current` is the question to answer now, or `null` once the round is finished:
  `{type: "numeric"|"multiple_choice"|"tap", prompt, choices?, visual, visualText?, level, tap}`.
  It never contains the answer, the marking key, the worked step or the tutor's facts (tested).
- `visual`: picture data (see "Visual data specification" below). `visualText`: the same picture in words, in the child's language (the website's screen-reader text): read it aloud, and show it if the phone cannot draw that `kind` yet.
- `tap` (hand-written questions): `{format, prompt, options: [{key, text, emoji?}], targets?, passage?, picture?, showWords?, language?, hint, wordLanguage?}`. `hint` is `""` when hints are off (memory and mastery challenges).
- `noHints: true`: no Hint and no "Show me how" before answering.
- `startWithTutor: true`: first question of a topic the child has never practised: open the worked example (`POST example`) straight away.
- `showsDraft: true`: show the prototype banner.
- `help`: the help step still open after a wrong first answer (below), or `null`. While it is open, answer it with `POST help`, not `POST answer`.

**How to answer.** `answer` is a string of at most 50 characters:
- `numeric`: a whole number of up to 7 digits; spaces are ignored ("1 250" and "1250" are the same);
- `multiple_choice`: the **position** of the chosen choice, `"0"`, `"1"`, ...;
- `tap`, by `tap.format` (the marking code is `markAnswer` in `src/questions/formats.ts`):
  - `choose_one`, `best_explanation`, `word_bank`, `true_false`: one option key, e.g. `"b"` (`"true"`/`"false"` for true/false);
  - `choose_all`: the chosen keys separated by commas, e.g. `"a,c"`;
  - `order`: every key, in the child's order, e.g. `"c,a,b"`;
  - `match`: every option key paired with a target key, e.g. `"a:1,b:2"`;
  - `build_word`: the keys of the tapped tiles (`tap.options`), in order, separated by commas;
  - `spell`: the word typed on the letter keyboard (`wordLanguage` says which letters).
  An answer the code cannot read (unfinished, unknown key) gets 422 `cannot_mark` and is not counted.
- `hintShown: true` if the child opened the hint first; it makes that answer **supported**, not independent (only where the question has a hint). `timeTakenMs` is stored for the parent's minutes.

**Answer result** (`POST answer`): `{version, replayed, correct, correctAnswer, workedStep, tutor, finished, levelUp, xp?, help}`.
- Right, or wrong with no help possible: `correctAnswer`, `workedStep` and `tutor` (the step-by-step teaching, an array of `{say, scene, mood?}`, or `null` for hand-written questions) explain the question.
- Wrong first answer with help: `correctAnswer` and `workedStep` are `""`, `tutor` is `null`, and `help` is the open help step. The answer stays secret until help is finished.
- `help.step: "again"`: `{step, ruledOut, hint, canShowExample, given}`: grey out the `ruledOut` choices, show `hint`, offer "Show me how" if `canShowExample`, then `POST help` with the new answer.
- `help.step: "twin"`: `{step, first, twin}`: `first` explains the first question; `twin` is a similar question (same shape as `current`, `visualText` included) to try alone with `POST help` `step: "twin"`.
- `finished: true` on the last question; `xp: {earned, reachedDailyCap}` comes once, with the reply that finished the round. `levelUp: true`: the child moved up a level (celebrate).

**Help result** (`POST help`): `{version, outcome, explained, help, finished}`. `outcome` is `got_it`, `twin`, `explained`, `twin_right`, `twin_wrong` or `shown` (the child tapped "Show me the answer": send `{index, step, gaveUp: true}`). `explained` is `{correctAnswer, workedStep, tutor}` for the question just finished. Help tries never change the round's score, the level or XP; they are stored for the parent and the Learning Brain.

**"Show me how"** (`POST example`): a worked example of the same kind with different numbers (never the child's own question). Watched before the first answer, that answer is recorded as supported.

**Lost connections and repeated taps.** The database accepts one answer per question and one try per help step, so nothing is recorded or rewarded twice:
- Sending the **same** `POST answer` again (same `index`, same answer, for example after a timeout, even after the round has finished) returns the result already recorded, with `replayed: true`, no `xp` and `levelUp: false`. While help on that question is open, the replay keeps the answer secret too. A different answer to an answered question gets 409 `already_answered` and is never re-marked.
- Two requests on the same round at the same moment (a retry overlapping the first try, or "Show me how" tapped while an answer is on its way) never overwrite each other: the server saves the round only if nobody changed it in between, and otherwise runs the request again on the latest state.
- A repeated `POST help` returns 409 `already_answered`: `GET practice/{sessionId}` to see where the round is.
- Safe rule for the phone: after any network error, `GET practice/{sessionId}` and continue from `index` and `help`.
- Starting a round twice creates two sessions; only answered questions count, so an unused session changes nothing.

**What the phone gets from the ordinary engine, and what it does not (13 December 2026):**

| Capability | Through these routes |
|---|---|
| Maths questions made by code, at the child's level, climbing and dropping | yes |
| Hand-written questions in every tap format (choose one, choose all, best explanation, word bank, true/false, order, match, spell, build the word), reading passages, Grades 1-3 picture options | yes |
| Question pictures | yes, as data plus `visualText`; the phone draws each `kind` |
| Hints, "try again" with ruled-out choices, twin questions, "Show me the answer" | yes |
| Worked steps and the tutor's step-by-step teaching; "Show me how" examples | yes (maths made by code; hand-written questions have a worked step but no tutor) |
| Independent versus supported answers (hint, example, help) | yes, recorded by the same rule as the website (`src/learning/independence.ts`) |
| Mastery labels, "needs practice", improved topics, XP and its daily cap | yes, the same records; the parent dashboard shows them (tested with `familyOverview` and `childProgress`) |
| Quick, memory, mastery challenges and puzzles | yes (start routes above) |
| Written answers marked against a memo | **no**: on the website these are for practice tests only, checked by a parent. Not part of everyday practice |
| Fractions check-ups, skill practice, lessons and the Grade 6 fractions teaching journey (the advanced engine: misconception diagnosis, explanation A/B, retention checks) | **no**: separate engine (`src/diagnosis`, `src/learning/engine`), separate routes still to build (see "Later phases"). The journey only runs where `TEACHING_ENGINE` is on, never in production |
| Practice tests, missions, calendar, home recommendations | not yet (later phases) |

## Principles (for routes still to build)

1. **The server decides; the phone shows.** Marking, help steps, levels, the Brain, XP, missions and plans are all decided on the server by the existing services. The phone sends what the child did and draws what the server returns.
2. **No answer keys on the phone.** A question payload never contains the right answer, accepted spellings or mix-up codes. Answers are revealed only in the response after the child answers, exactly as the web does today.
3. **One adapter layer.** Each route reads identity from the `Authorization` header, checks the body with Zod, calls the **existing** service and turns the result into JSON. No educational logic in route files.
4. **Same conventions as the implemented routes above** (no envelope, `version: 1`, `{error}` bodies). Breaking changes need `/v2/`.
5. **Small and cheap.** One question at a time; no whole banks.

## Proposed (not built)

### Curriculum and home

| Method and path | Calls | Returns |
|---|---|---|
| PUT / DELETE `topics/{id}/in-class` | the website's mark / unmark action service | `{ok: true}` |
| GET `home` | `todaysMission`, `journeyCards` (only if the engine is on), `totalXp`, `classTopicsForLearner`, `quickSubjects` | Mission steps, XP total and next unlock, in-class topics, recommendations. **Required before the first milestone is complete** |
| POST `device/unlink` | | The phone forgets itself |

A parent-side `devices` list and revoke belong to the native Parent Portal (Phase 2b, document 03).

### Practice

Built: see "Practice (built 13 December 2026)" above.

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
