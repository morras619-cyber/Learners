# 02 · Mobile API contracts

Status (13 December 2026): **the routes in "Implemented routes" below exist on the `integration` branch (commit 42045e4) and are the authoritative contract.** The handler files are the final word: where this document and a handler disagree, the handler is right and this document is corrected. Everything under "Proposed" is not built.

## Implemented routes: the real contract

Source files:

- `src/lib/mobile-api.ts`: `mobileJson`, `mobileBearer`, `mobileLearner` (child session check);
- `src/lib/mobile-device-api.ts`: phone link, children list, child login and logout;
- `src/lib/mobile-curriculum.ts`: subjects, subject page, topic page;
- `src/lib/mobile-practice.ts`: practice rounds, challenges, answers, help, examples;
- `src/lib/mobile-tests.ts`: practice tests and written answers;
- `src/lib/mobile-checkups.ts`, `src/lib/mobile-journeys.ts`: check-ups, next steps, lessons, teaching journeys;
- `src/lib/mobile-parent-insights.ts`: parent learning insights (no route yet);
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

| Method and path       | Body                                                  | Success                                                 | Errors                                                                                                                                               |
| --------------------- | ----------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST `device/link`    | `{"code": "..."}` (JSON, at most 2 KB)                | 200 `{deviceToken}`                                     | 400 `invalid_request`, 400 `bad_code`, 429 `busy`                                                                                                    |
| GET `device/children` | (device token)                                        | 200 `{children: [{id, nickname, avatarKey, language}]}` | 401 `unauthorized`                                                                                                                                   |
| POST `session/login`  | `{"childId": uuid, "pin": "4 digits"}` (device token) | 200 `{sessionToken, expiresAt}`                         | 400 `invalid_request`; 401 `wrong_pin` + `triesLeft`; 401 `not_found`; 429 `locked` + `until` + `waitMinutes`; 429 `device_busy`; 401 `unauthorized` |
| POST `session/logout` | (session token)                                       | 200 `{ok: true}`                                        | 401 `unauthorized`                                                                                                                                   |

### Child data (session token; 401 `unauthorized` if missing, expired or revoked)

| Method and path        | Same services as the website page                                                                                    | Success (200)                                                                                                                                                                                                                                                                                             | Other answers                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| GET `profile`          | `findLearnerSession`                                                                                                 | `{version: 1, profile: {id, nickname, gradeNumber, avatarKey, language, homeLanguage, outfitHat, outfitBackground}, expiresAt}`, and `studyInCalendar: true` with the intelligent homepage switch only: the study plan is inside My Calendar, so the home shows a My Calendar tile and no Study plan tile |                                                                                         |
| GET `subjects`         | `subjectsForGrade` (`/kids/home`)                                                                                    | `{version: 1, gradeNumber, subjects: [{code, name}], showsDraft}`                                                                                                                                                                                                                                         |                                                                                         |
| GET `subjects/{code}`  | `topicsForSubject`, `classTopicIds`, `subjectOffers`, `masteryStars` (`/kids/subjects/[code]`)                       | `{version: 1, subject: {code, name}, inClassTopicId, offers: {quick, memory}, terms: [{number, topics: [{id, title, weeks, inClass, star}]}], showsDraft}`                                                                                                                                                | 404 `not_found`: unknown code, malformed code, or a subject this child does not take    |
| GET `topics/{topicId}` | `topicForLearner`, `hasPracticeQuestions`, `topicContent`, `classTopicIds`, `topicOffers` (`/kids/topics/[topicId]`) | `{version: 1, topic: {id, title, subject: {code, name}, term}, objectives: [{id, concept, text, shownInEnglish, afrikaans}], activities: {practice, checkup, mastery, masteryTriedToday, puzzles}, star, inClass, showsDraft}`                                                                            | 404 `not_found`: not a UUID, another grade's topic, a subject not taken, or not visible |

Field notes:

- `name`, `title`, `concept`, `text` are already in the child's language where an official translation exists. The phone never translates curriculum text.
- `shownInEnglish: true`: no official Afrikaans wording yet, so the English is shown. `afrikaans: true`: the text is Afrikaans (for the screen reader's language).
- `activities` say which buttons to show. Each button starts through the practice routes below.
- Subject illustrations are chosen by the app from `code`; `name` is always text from the server (document 12).

Tests: `src/lib/mobile-curriculum.db.test.ts` (equivalence with the website's rules: grades 1–7, both Home Languages, every Grade 7 art pair, Terms 1–4, drafts on and off, refusals, child switching, another family), `src/lib/mobile-api.test.ts`, `src/lib/mobile-device-api.test.ts`, and the phone-route sign-in check in `src/app/access-checks.test.ts`.

### Practice (built 13 December 2026; session token)

Source: `src/lib/mobile-practice.ts`; tests: `src/lib/mobile-practice.db.test.ts` (real phone sessions through the real route files). Every route calls the website's own practice engine (`src/practice/session.ts`, `src/practice/activities.ts`): the same question choice, marking, help ladder, tutor, levels, mastery, XP and records. The phone never marks anything and never receives an answer key. All replies carry `"version": 1`. Request bodies are JSON, at most 2 KB, with `Content-Type: application/json`; unknown fields are refused (400 `invalid_request`).

| Method and path                             | Body                                                                                                                               | Success                                                                                                                                                                                                     | Errors                                                                                                                                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST `practice`                             | `{topicId, size?}` (`size` 10 or 5)                                                                                                | 201 `{version, sessionId, resumed: false}`, or 200 `{version, sessionId, resumed: true}` (see "Starting twice")                                                                                             | 400 `invalid_request`; 404 `not_available` (nothing to practise, or a topic this child may not see)                                                                                                                                                                        |
| POST `practice/quick`, `practice/memory`    | `{subjectCode}`                                                                                                                    | as above                                                                                                                                                                                                    | as above; also 404 when the activity is not offered yet (the topic page's `activities` say which buttons to show)                                                                                                                                                          |
| POST `practice/mastery`, `practice/puzzles` | `{topicId}`                                                                                                                        | as above                                                                                                                                                                                                    | as above                                                                                                                                                                                                                                                                   |
| GET `practice/quick`                        |                                                                                                                                    | 200 `{version, subjects: [{code, name}], showsDraft}`: the subjects Quick practice is offered for now (the website's rule: at least 2 practised topics in the subject)                                      | 401                                                                                                                                                                                                                                                                        |
| GET `practice/open`                         |                                                                                                                                    | 200 `{version, open: [...]}`: unfinished rounds to carry on (see "Carrying on")                                                                                                                             | 401                                                                                                                                                                                                                                                                        |
| GET `practice/{sessionId}`                  |                                                                                                                                    | 200 the session view (below)                                                                                                                                                                                | 404 `not_found` (not a UUID, another child's, or not a practice session)                                                                                                                                                                                                   |
| POST `practice/{sessionId}/answer`          | `{index, answer, timeTakenMs?, hintShown?}`                                                                                        | 200 the answer result (below)                                                                                                                                                                               | 409 `already_answered` (a later question, or a **different** answer to a question already answered); 409 `help_open` (help on the current question must be finished first with `POST help`); 422 `not_a_number`, `bad_choice`, `cannot_mark` (not counted: ask again); 404 |
| POST `practice/{sessionId}/help`            | `{index, step: "again"\|"twin", answer?, gaveUp?}` (`answer` unless `gaveUp: true`)                                                | 200 the help result (below)                                                                                                                                                                                 | 409 `already_answered` (this help step is no longer open: GET the session again); 422; 404                                                                                                                                                                                 |
| POST `practice/{sessionId}/example`         | `{}`                                                                                                                               | 200 `{version, prompt, steps, lesson?}` or, hand-written, `{…, wordLesson}`                                                                                                                                 | 404 `not_available` (no example for this question, e.g. a hand-written question, or a challenge with no hints)                                                                                                                                                             |
| POST `practice/{sessionId}/board`           | `{index, marks: [quantity ids], next: 0-5}`                                                                                        | 200 `{version, index, steps: [{text, say}], more, notEnough}`. A step is recorded on the server (the answer is then supported) before it is sent; marks alone record nothing                                | 404 `not_available` (no board for this question, a fresh check, or help off), 409 `stale` (the screen is on another question). Smart Teaching Board; the question view's `current.board` gives quantity places and labels only                                             |
| POST `practice/{sessionId}/part`            | `{index, part: "prime"\|"factors"\|"divide"\|"stop", second?}` (`second: true`: the child came from the other way of the solution) | 200 `{version, lesson, at}`: one part of the worked solution as a short `lesson`, and the step of the solution to go back to (0 is the first). **Reads only**: nothing is stored, marked or counted as help | 404 `not_available` (nothing was offered: see `parts` below; also another child's round), 422                                                                                                                                                                              |

**Session view** (`GET practice/{sessionId}`):
`{version, sessionId, topic: {id, title, subject: {code}}, activity, noHints, passMark, showsDraft, total, planned, shorter, lengthNote, index, completed, correctCount, rightWithHelp, xpEarned, startWithTutor, current, help, lastQuestion}`.

- `current` is the question to answer now, or `null` once the round is finished:
  `{type: "numeric"|"multiple_choice"|"tap", prompt, choices?, visual, visualText?, level, tap}`.
  It never contains the answer, the marking key, the worked step or the tutor's facts (tested).
- `visual`: picture data (see "Visual data specification" below). `visualText`: the same picture in words, in the child's language (the website's screen-reader text): read it aloud, and show it if the phone cannot draw that `kind` yet.
- `tap` (hand-written questions): `{format, prompt, options: [{key, text, emoji?}], targets?, passage?, picture?, showWords?, language?, hint, wordLanguage?}`. `hint` is `""` when hints are off (memory and mastery challenges).
- `planned`, `shorter`, `lengthNote`: `total` is the number of questions the round really has, `planned` what it was made with. When there were no more different questions, `shorter` is `true` and `lengthNote` is the sentence that says so, in the child's language (else `null`): show it while the round runs and at its end. `passMark` always belongs to `planned`; a `shorter` mastery challenge is never shown as passed, nor as "not yet".
- **Read aloud (#109, optional fields; an older app ignores them).** `current.read` and `help.twin.read`: the address of an approved recording of a hand-written question's `prompt`, `/audio/{en|af}/{clip id}.mp3` on the same server (a public file: send no token). `reads` on `lesson`, on `wordLesson` and on a stored lesson: `{"exact words of a line": address}`. There are no recordings today, so none of these is sent. Never sent for options, the hint, a passage or a question that asks the child to find a written word.
- `askToRead: true` on `current` or `help.twin`: show "Ask someone to read with you." when there is no button to press, and never while `noHints` is true. The rule is the website's (`src/questions/ask-to-read.ts`).
- The phone app cannot play sound yet: `mobile/readPlayer.cjs` has no player, so it shows no button and shows the line. Playing needs a sound package with native code (for example `expo-audio`) and a new app build.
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
- `hintShown: true` if the child opened the hint first; it makes that answer **supported**, not independent (only where the question has a hint). **Left out counts as `true`**: send `false` only when the phone knows the hint was not opened (it noted that when the question opened; a round is new only when its start answered `resumed: false`). `timeTakenMs` is stored for the parent's minutes.
- `way`: `"lesson"` or `"second_way"`, optional, on `POST answer` and `POST help`: the way of explaining that was on the screen last, if a lesson was opened since the child's last try. The reply of `POST example` says which way opened (`way`); "Another way" is the other one. Leave it out when not known: then no way is held to have failed.

**Answer result** (`POST answer`): `{version, replayed, correct, correctAnswer, workedStep, tutor, finished, levelUp, xp?, help}`.

- Right, or wrong with no help possible: `correctAnswer`, `workedStep` and `tutor` (the step-by-step teaching, an array of `{say, scene, mood?}`, or `null` for hand-written questions) explain the question.
- Wrong first answer with help: `correctAnswer` and `workedStep` are `""`, `tutor` is `null`, and `help` is the open help step. The answer stays secret until help is finished.
- `help.step: "again"`: `{step, ruledOut, hint, canShowExample, given}`: grey out the `ruledOut` choices, show `hint`, offer "Show me how" if `canShowExample`, then `POST help` with the new answer.
- `help.step: "twin"`: `{step, first, twin}`: `first` explains the first question; `twin` is a similar question (same shape as `current`, `visualText` included) to try alone with `POST help` `step: "twin"`.
- `finished: true` on the last question; `xp: {earned, reachedDailyCap}` comes once, with the reply that finished the round. `levelUp: true`: the round moved up a level (celebrate); always `false` with `INTELLIGENT_HOME` on. The questions then get harder without an announcement.

**Help result** (`POST help`): `{version, outcome, explained, help, finished}`. `outcome` is `got_it`, `twin`, `explained`, `twin_right`, `twin_wrong` or `shown` (the child tapped "Show me the answer": send `{index, step, gaveUp: true}`). `explained` is `{correctAnswer, workedStep, tutor}` for the question just finished. Help tries never change the round's score, the level or XP; they are stored for the parent and the Learning Brain. With draft content on, `shown` for a prime factors question (a kind with a whole worked solution) also has an open `help` with `step: "twin"`, as after `twin`; an app that goes by `help` needs no change. The `lesson` of such a question has `solved: true`: show its first step at once with `correctAnswer` (no tap first, no window over the answer), then step by step, with the way on (`help.twin`, or the next question) in sight at every step. Nothing is sent for looking. `solved` never comes while the answer is a secret, nor in a round without help.

**"Show me how"** (`POST example`): a worked example of the same kind with different numbers (never the child's own question; only the "Use your clue" lesson, below, stays with it, without saying which answer is right). Watched before the first answer, that answer is recorded as supported.

**The hands-on lesson (`lesson`) and the word lesson (`wordLesson`).** Optional fields, still `version: 1`: an older app does not read them and keeps working with the words. They come only where draft content may be shown (`ALLOW_DRAFT_CONTENT`); without it every reply is as before. Source: `src/lib/mobile-lesson.ts` (the types are the contract); tests: `src/lib/mobile-lesson.test.ts`, `src/lib/mobile-practice.db.test.ts`.

| Reply                                           | New field                                                                                                                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST example`, maths                           | `lesson`, beside `prompt` and `steps`                                                                                                          |
| `POST example`, hand-written question           | `{version, prompt, steps: [{say}], wordLesson}` where a word lesson fits the question; else 404 `not_available`, as before                     |
| `GET practice/{id}`, `POST answer`, `POST help` | `wordLesson: true` when `POST example` has a word lesson for the question on the screen                                                        |
| `POST answer`, `help.first`, `explained`        | `lesson`: the steps of the child's **own** question, only together with its `correctAnswer`. While the answer is secret there is none (tested) |

- `lesson`: `{band, heading, prompt, yours, headings, ways, words}`. `band` is `young` (Grades 1 to 3), `middle` or `older` (Grade 7: plain, no lion). `ways` has one or two lists of steps, the second for "Show me another way". `words` has every button, in the child's language. `prompt: null`: the steps are about the question the child already has.
- A step: `{say, count, part, show, act?}`. `show` is `{picture, words, blocks?}` or `null`; `picture.kind` is `jumps`, `ruler`, `sharing`, `grouping`, `groups`, `dots`, `bar`, `blocks`, `lines`, `chart`, `area`, `areaGap`, `anim`, `visual`, `clock`, `parts`, `joined`, `stars`, `graph`, `graphPiece`, `picto` or `plates` (the app can also draw `drawn`, for lessons still to come); `picture.mark` is what the step points at in it (`src/practice/how-to/act.ts`); `words` say the picture and the mark for a child who listens, in the same words as the website (`src/components/kids/lesson-words.ts`).
- `act.kind: "tap"`: `{ask, say, frames, taps}`: tap in the picture; each tap goes one frame on, after `taps` taps the rest goes by itself, and the last picture is `show`. `act.kind: "pick"`: `{ask, say, before, options: [{text, reply?}], right, spots, goOn}`: choose an answer; `reply` is the kind sentence for that wrong choice.
- At "Now you" the app shows the child's own question again with its own picture, from the question it already has.
- `parts`, only in the `lesson` of a worked solution: `{title, backTo, items: [{key, label}]}`, the choices of "Which part is confusing?" (about 300 bytes, prime factors for now). Show the button where the other way is offered and on the last step. A tap on a choice asks `POST part`, except `unsure`: that opens the other way on the phone itself. Without `parts` there is no button. The server sends them only after the answer was shown, never in a round without hints, and never says which numbers it kept out of the examples. An older app ignores the field.
- `words.done`, only in the lesson of a part: what the last button says ("Back to 278"). It goes to step `at` of the way the child came from. Closing earlier goes back to where the child was. When the reply fails or is late the solution stays and the choice can be tapped again.
- `wordLesson`: `{band, language, prompt, own?, ways, words}`. A step: `{say, count, show?, emoji?, clue?, act?}`; `act.kind` is `try`, `text`, `order` or `judge`. A card can have `mark: "yes"` or `"no"`: a tick or a cross once it is tapped.
- `own: true` with `act.kind: "judge"` is "Use your clue": the child holds the hint next to each answer (Yes, No, Not sure), or puts pairs together (`partners`). It has the answers the child already sees and never says which is right; it gives no first move under the question afterwards.
- The server works out every number, picture, option and sentence. The phone only draws and steps on (`mobile/sceneParts/lessonState.cjs`).
- **Nothing the child does in a lesson is sent, stored or marked.** `right` is about the example, never about a question that is still open. Asking for `POST example` counts as help, exactly as before.
- The lesson fills the screen, so it carries the line "content not yet teacher-reviewed" itself, on every step. Its buttons at the bottom do nothing for 350 ms after they change, so a double tap cannot skip a step.
- **Unknown things never stop a lesson.** A picture kind the phone does not know, or one it cannot draw, is shown as its `words`, and its tap becomes a button. A `lesson` without the parts above is ignored and the `steps` are shown.
- Size: at most about 1,8 KB compressed for `POST example` (535 real replies, Grades 1, 2, 3, 5, 6 and 7, both languages).

**Lost connections and repeated taps.** The database accepts one answer per question and one try per help step, so nothing is recorded or rewarded twice:

- Sending the **same** `POST answer` again (same `index`, same answer, for example after a timeout, even after the round has finished) returns the result already recorded, with `replayed: true`, no `xp` and `levelUp: false`. While help on that question is open, the replay keeps the answer secret too. A different answer to an answered question gets 409 `already_answered` and is never re-marked.
- Two requests on the same round at the same moment (a retry overlapping the first try, or "Show me how" tapped while an answer is on its way) never overwrite each other: the server saves the round only if nobody changed it in between, and otherwise runs the request again on the latest state.
- A repeated `POST help` returns 409 `already_answered`: `GET practice/{sessionId}` to see where the round is.
- Safe rule for the phone: after any network error, `GET practice/{sessionId}` and continue from `index` and `help`.
- **Starting twice.** A start sent again within 2 minutes (same activity, same topic or subject, same `size`) while the first round is still untouched (no answer yet) returns that round: 200 with `resumed: true` and the same `sessionId`. A fresh round returns 201 with `resumed: false`. Once a question has been answered, a new start makes a new round. Only answered questions ever count, so a round that is never used changes nothing.

**Carrying on** (`GET practice/open`). Up to 5 unfinished rounds started in the last 7 days, newest first, for the signed-in child only. Rounds with nothing left to answer are left out. Show "Carry on" for these and open one with `GET practice/{sessionId}`:

```json
{
  "version": 1,
  "open": [
    {
      "sessionId": "d82fec18-1c46-4e86-a7ba-615cbb0ee806",
      "activity": "round",
      "topic": { "id": "fb5f8c41-…", "title": "Photosynthesis", "subject": { "code": "NST" } },
      "startedAt": "2026-12-13T12:22:52.354Z",
      "index": 1,
      "total": 10,
      "helpOpen": true,
      "showsDraft": true
    }
  ]
}
```

`activity` is `round` (topic practice), `quick`, `memory`, `mastery` or `puzzle`. `helpOpen: true`: the child left during a help step; the session view's `help` says which.

**Examples** (real replies from the test database, ids shortened):

`POST practice` `{"topicId": "fb5f8c41-…"}` → 201 `{"version": 1, "sessionId": "d82fec18-…", "resumed": false}`; the same again a moment later → 200 `{"version": 1, "sessionId": "d82fec18-…", "resumed": true}`.

`GET practice/d82fec18-…` (a true/false question):

```json
{
  "version": 1,
  "sessionId": "d82fec18-…",
  "topic": { "id": "fb5f8c41-…", "title": "Photosynthesis", "subject": { "code": "NST" } },
  "activity": "round",
  "noHints": false,
  "passMark": null,
  "showsDraft": true,
  "total": 10,
  "index": 0,
  "completed": false,
  "correctCount": 0,
  "rightWithHelp": 0,
  "xpEarned": 0,
  "startWithTutor": false,
  "current": {
    "type": "tap",
    "prompt": "During photosynthesis, a plant gives off oxygen into the air.",
    "visual": null,
    "level": null,
    "tap": {
      "format": "true_false",
      "prompt": "During photosynthesis, a plant gives off oxygen into the air.",
      "options": [
        { "key": "true", "text": "True" },
        { "key": "false", "text": "False" }
      ],
      "hint": "The plant takes in carbon dioxide. What does it give off?",
      "language": "en"
    }
  },
  "help": null,
  "lastQuestion": false
}
```

`POST practice/d82fec18-…/answer` `{"index": 0, "answer": "true"}` →

```json
{
  "version": 1,
  "replayed": false,
  "correct": true,
  "correctAnswer": "True",
  "workedStep": "True: the plant uses carbon dioxide from the air and gives off oxygen.",
  "tutor": null,
  "finished": false,
  "levelUp": false,
  "help": null
}
```

A wrong first answer keeps the answer secret and opens help (here a twin question):

```json
{
  "version": 1,
  "replayed": false,
  "correct": false,
  "correctAnswer": "",
  "workedStep": "",
  "tutor": null,
  "finished": false,
  "levelUp": false,
  "help": {
    "step": "twin",
    "first": {
      "correctAnswer": "a cow breathing – oxygen; a mealie plant making food – carbon dioxide",
      "workedStep": "A cow uses oxygen from the air for breathing. …",
      "tutor": null
    },
    "twin": {
      "type": "tap",
      "prompt": "Thirty learners sit in a classroom … Which gas builds up …?",
      "visual": null,
      "level": null,
      "tap": {
        "format": "choose_one",
        "prompt": "…",
        "options": [
          { "key": "a", "text": "carbon dioxide" },
          { "key": "b", "text": "oxygen" }
        ],
        "hint": "What do people give out when they breathe out?",
        "language": "en"
      }
    }
  }
}
```

**English and Afrikaans.** Questions come in the child's language: an Afrikaans-speaking child gets the Afrikaans wording wherever the question has one (`tap.language: "af"`), and language subjects (English or Afrikaans as a subject) are always in their own language. Tested for an Afrikaans child in Natural Sciences and for Afrikaans Home Language and English FAL.

**Draft content.** Questions are not yet teacher-approved, so they are only served where draft content is allowed (development and preview). With draft content off (production today), every start returns 404 `not_available` and the Quick list is empty. `showsDraft: true` means: show the prototype banner. Tested both ways.

**What the phone gets from the ordinary engine, and what it does not (13 December 2026):**

| Capability                                                                                                                                                                                      | Through these routes                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maths questions made by code, at the child's level, climbing and dropping                                                                                                                       | yes                                                                                                                                                                                             |
| Hand-written questions in every tap format (choose one, choose all, best explanation, word bank, true/false, order, match, spell, build the word), reading passages, Grades 1-3 picture options | yes                                                                                                                                                                                             |
| Question pictures                                                                                                                                                                               | yes, as data plus `visualText`; the phone draws each `kind`                                                                                                                                     |
| Hints, "try again" with ruled-out choices, twin questions, "Show me the answer"                                                                                                                 | yes                                                                                                                                                                                             |
| Worked steps and the tutor's step-by-step teaching; "Show me how" examples                                                                                                                      | yes (maths made by code; hand-written questions have a worked step but no tutor)                                                                                                                |
| Independent versus supported answers (hint, example, help)                                                                                                                                      | yes, recorded by the same rule as the website (`src/learning/independence.ts`)                                                                                                                  |
| Mastery labels, "needs practice", improved topics, XP and its daily cap                                                                                                                         | yes, the same records; the parent dashboard shows them (tested with `familyOverview` and `childProgress`)                                                                                       |
| Quick, memory, mastery challenges and puzzles                                                                                                                                                   | yes (start routes above)                                                                                                                                                                        |
| Written answers marked against a memo                                                                                                                                                           | yes, inside **practice tests** (below), exactly as on the website. Everyday practice has no written questions on either platform                                                                |
| Fractions check-ups, skill practice, lessons and the Grade 6 fractions teaching journey (the advanced engine: misconception diagnosis, explanation A/B, retention checks)                       | **no**: separate engine (`src/diagnosis`, `src/learning/engine`), separate routes still to build (see "Later phases"). The journey only runs where `TEACHING_ENGINE` is on, never in production |
| Practice tests and the "Where are we?" check, with written answers                                                                                                                              | yes (routes below)                                                                                                                                                                              |
| Missions, calendar, study plans, home recommendations                                                                                                                                           | not yet (later phases)                                                                                                                                                                          |

### Practice tests and written answers (built 13 December 2026; session token)

Source: `src/lib/mobile-tests.ts`; tests: `src/lib/mobile-p1.db.test.ts`. Each route calls the website's own practice-test code (`src/exams/practice-test.ts`, as the child's calendar and test pages use it): the same question choice from the test's topics and blueprint, the same marking, the same XP, and the same rule that nothing is said about right or wrong until the end. This is where **written answers** live, as on the website: short typed answers are marked by the app against the memo's accepted answers; longer answers (and answers the code is not sure about) **wait for a parent** to tick the memo's points on the website. Nothing is marked by AI.

| Method and path              | Body                                                                                         | Success                                                                      | Errors                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| GET `tests`                  |                                                                                              | 200 the child's tests and exams for the next 8 weeks (below)                 | 401                                                                                                                           |
| POST `tests`                 | `{eventId, kind?}` (`kind` `"full"` (default) or `"check"`, the short "Where are we?" check) | 201 `{version, testId, kind, resumed: false}`, or 200 `{..., resumed: true}` | 400 `invalid_request`; 404 `not_available` (not this child's event, nothing to practise yet, or no check offered)             |
| GET `tests/{testId}`         |                                                                                              | 200 the test view (below)                                                    | 404 `not_found`                                                                                                               |
| POST `tests/{testId}/answer` | `{index, answer, timeTakenMs?}`                                                              | 200 `{version, finished, replayed}`                                          | 409 `already_answered` (not the next question, or a **different** answer to one already stored); 422 (below); 404 `not_found` |
| GET `tests/{testId}/result`  |                                                                                              | 200 the result (below)                                                       | 404 `not_finished` (answer every question first); 404 `not_found`                                                             |

**The test list** (`GET tests`):

```json
{
  "version": 1,
  "tests": [
    {
      "eventId": "b985a325-…",
      "kind": "test",
      "title": "NS test",
      "day": "2026-12-23",
      "subjectCode": "NST",
      "subjectName": "Natural Sciences and Technology",
      "canPractise": true,
      "openTestId": null,
      "check": { "offered": true, "continueTestId": null }
    }
  ],
  "showsDraft": true
}
```

- `kind` is `test` or `exam` (the calendar entry a parent added). `canPractise: false`: there are no questions for it yet; show the entry without a button.
- `openTestId`: a full practice test the child started and did not finish: offer "Carry on" (`GET tests/{openTestId}`).
- `check`: `null`, or the "Where are we?" check is offered (`continueTestId` is an unfinished one to carry on).
- Starting: `POST tests` `{"eventId": "b985a325-…"}` → 201 `{"version": 1, "testId": "a473cf79-…", "kind": "full", "resumed": false}`. A start sent again within 2 minutes while that test has no answers returns it again with 200 and `resumed: true`. A check start returns the check already in progress, if there is one.

**The test view** (`GET tests/{testId}`): `{version, id, subjectCode, title, total, index, completed, kind, minutes, startedAt, showsDraft, onPaper, current}`.

- `minutes`: the suggested time (a guide shown to the child, not enforced).
- `onPaper`: short instructions for questions to do on paper (a list of strings, often empty).
- `current` (or `null` when finished): `{type, prompt, choices, visual, tap, written, visualText}`. `type` is `numeric`, `multiple_choice`, `tap` (same `tap` object as practice) or `written`. No answers, accepted answers or memo are ever included (tested).
- `written` (only for `type: "written"`): `{format, prompt, marks, language, maxLength}`:

```json
"current": {
  "type": "written",
  "prompt": "In which part of a plant does most photosynthesis take place?",
  "choices": null, "visual": null, "tap": null, "visualText": null,
  "written": { "marks": 1, "format": "type_word",
               "prompt": "In which part of a plant does most photosynthesis take place?",
               "language": "en", "maxLength": 30 }
}
```

Written formats: `type_word` (one word, at most 30 characters), `type_short` (one line, at most 120), `written` (a few lines, at most 300; line breaks allowed) and `on_paper` (`maxLength: 0`: the child writes on paper; send `answer: ""` to go on, and a parent checks the paper).

**How to answer** (`POST tests/{testId}/answer`): `index` must be the next unanswered question. `answer` uses the same forms as practice (number, choice position, tap keys) or, for written questions, the typed text. Typed text is checked before anything is stored, and refused with 422:

| Error                                       | Meaning                                                                                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `empty`                                     | nothing typed                                                                                                                                  |
| `too_long`                                  | longer than `maxLength`                                                                                                                        |
| `not_allowed`                               | a character that is not allowed (only letters, digits, spaces and ordinary punctuation; no emoji or `@`), or a line break in a one-line answer |
| `long_number`                               | 5 or more digits in a row (so a phone number cannot be typed by accident)                                                                      |
| `not_a_number`, `bad_choice`, `cannot_mark` | as in practice                                                                                                                                 |

The reply says only `{"version": 1, "finished": false, "replayed": false}`: no right or wrong until the end, as on the website. `finished: true` comes with the last answer; the small XP for finishing is given once.

**Lost connections.** Sending the same answer to the same question again (even after the test has finished) returns `replayed: true` and stores nothing. A different answer to a stored question gets 409 `already_answered`. Safe rule: after a network error, `GET tests/{testId}` and continue from `index`.

**The result** (`GET tests/{testId}/result`), once every question is answered. It holds only what the website's child result page shows:

```json
{
  "version": 1,
  "id": "a473cf79-…",
  "subjectCode": "NST",
  "title": "NS test",
  "kind": "full",
  "correct": 10,
  "total": 20,
  "marksAwarded": 10,
  "marksTotal": 27,
  "waitingCount": 6,
  "previous": null,
  "eventId": "b985a325-…",
  "xpEarned": 10,
  "showsDraft": true,
  "onPaper": [],
  "answers": [
    {
      "index": 0,
      "prompt": "The food a plant makes for itself by photosynthesis is ___.",
      "given": "fertiliser from the shop",
      "correct": false,
      "right": "glucose sugar",
      "workedStep": "Plants make their own food, glucose sugar, by photosynthesis. …",
      "marks": 1,
      "marksAwarded": 0,
      "markedBy": "app",
      "writtenFormat": null
    },
    {
      "index": 2,
      "prompt": "In which part of a plant does most photosynthesis take place?",
      "given": "leaves",
      "correct": true,
      "right": null,
      "workedStep": null,
      "marks": 1,
      "marksAwarded": 1,
      "markedBy": "app",
      "writtenFormat": "type_word"
    },
    {
      "index": 3,
      "prompt": "Name the three things a plant needs to make food during photosynthesis.",
      "given": "…",
      "correct": false,
      "right": "sunlight, carbon dioxide and water",
      "workedStep": null,
      "marks": 1,
      "marksAwarded": null,
      "markedBy": "waiting",
      "writtenFormat": "type_short"
    }
  ]
}
```

- `markedBy: "waiting"` (`marksAwarded: null`): a parent still has to check this answer. Show "Waiting for a grown-up to check", not wrong. `waitingCount` counts them; `marksAwarded` grows when the parent checks.
- `right` is the right answer (for written questions, the memo's model answer), sent only where the website shows it: when the answer did not get full marks or is still waiting; otherwise `null`. The memo's marking points, the accepted answers and mix-up codes are never sent (tested).
- **"Where are we?" check:** no score and no answers, as on the website (it only shapes the study plan). The result is just `{version, id, subjectCode, title, kind: "check", eventId, xpEarned, showsDraft}` (tested).
- `previous`: the child's last finished test of the same kind in the same subject, `{correctCount, questionCount, marksAwarded, marksTotal}`, for "last time you got …", or `null`.

**Authorisation (all practice and test routes).** `Authorization: Bearer <child session token>` from `POST session`. Every query is limited to the signed-in child: another child's session, test or event, even a brother's or sister's in the same family, is answered with 404 as if it did not exist (tested for a sibling and for another family on every test route, including replaying the owner's exact answer). No token, or an expired one: 401 `unauthorized`. These routes return 404 in production until the phone app is approved for production use.

### The child's home (LE1.03, LE2.02, LE2.03, LE2.14)

`GET home`: the website's own home page, ready to draw (`src/lib/home-view.ts`; the phone checks it in `mobile/sketchHome.cjs`). **Only with the intelligent homepage switch**: with it off, or from an older server, 404 `not_available` and the phone keeps its earlier home. It records nothing.

- `greeting`, `today`, `grade`, `grades` (`young`, `middle`, `senior`), `words`, `showsDraft`.
- `board: {title, line, action, hook, subject}`: the one invitation. `next` is what its button opens, as in `GET next`, never why.
- `somethingElse: {label, name}`: the equal other choice. `destinations[]`: `{id, label, note, ready}`, always `learn`, `exams`, `homework`, `world`, `calendar`, `progress`. `subjects[]`: the tiles on the Learn page.

`POST home` `{topicId, subjectCode?}`: the child tapped an invitation, on the home or (with `subjectCode`) on that subject's page. The server asks the one planner again, by the same rule as the website (`invitationAtTap` in `src/lib/home-view.ts`), and starts nothing. The answer is one of: `{go: "activity", next}` (open this now, through its own start route), `{go: "topic", topicId, subjectCode}` (the invitation has changed: the shown topic's own page), or `{go: "stay"}` (the parent switched suggestions off, or it is not offered: the page shows anew). 400 `invalid_request`; 404 with the switch off.

The `world` tile needs both answers: the server's switch, and a copy of the game in the app itself (the website checks its own copy).

`GET subjects/{code}` adds `page` (the website's order of terms and topic notes) and its `invitation` adds `other: {short, name}`.

### My Calendar, study plan and Exam Centre (#67 Q6-b)

The website's own calendar, study plan and Exam Centre for the phone. **Only with the intelligent homepage switch** (`INTELLIGENT_HOME`, off by default, refused in production): with it off every route below answers 404 `not_available` and the phone shows its "not connected yet" page. Tests are taken through the `tests` routes above.

| Route                                  | What it does                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `GET calendar?week=YYYY-MM-DD`         | One week (`days`, Monday first), today's study session (`study`, or `null`), `previousWeek` and `nextWeek` (`null` at the end) |
| `POST calendar/done` `{eventId, done}` | The child ticks their own homework or project. 404 `not_found` for anything else                                               |
| `POST study/done` `{}`                 | "I did it" on a day with only school-book revision. 404 `not_available` on any other day                                       |
| `GET exams`                            | Tests coming up, tests to carry on with, every subject, finished tests (no marks)                                              |
| `GET exams/{code}`                     | The subject's topics that can be in a practice test now, by term                                                               |
| `POST exams` `{subjectCode, topicIds}` | 201 `{testId}`: a practice test on the child's own choice (1 to 40 topics)                                                     |
| `GET exams/{code}/{term}`              | The start page of one practice exam (see below)                                                                                |
| `POST exams` `{subjectCode, examTerm}` | 201 `{testId}`: that practice exam                                                                                             |
| `POST exams` `{againTestId}`           | 201 `{testId}`: another one like their own earlier test, new questions first                                                   |

- **Practice exams (LE4.02).** Only where draft content may be shown, Grades 4 to 7. `GET exams/{code}` adds `exams: [{term, title, line}]` (`[]` where there are none). `GET exams/{code}/{term}` is the calm start page, ready to show: `{subjectCode, term, title, covers, carryOn, paper, showsDraft}`, where `paper` is `{questions, marks, minutes, sections: [{title, questions, marks}], lines[], tips[]}` or `null`, and `carryOn` is `{testId, answered, total, line}` or `null`. `lines` also says when not every topic is asked, and names topics with no questions. `tips` are the three short sentences on how it works, for a list of their own. Looking stores nothing. `POST exams {subjectCode, examTerm}` opens it: 201 `{testId}` (the same untouched paper again after a lost reply). A practice exam's `GET tests/{testId}` adds `exam: {title, section, marks}` and its result `exam: {term, title}`; its `previous` is always `null`. Other tests have no `exam` field. In `GET exams`, each `carryOn` and `done` entry has `examTerm` (1 to 4 for a practice exam, else `null`), so the phone can name it with its subject. From an older server, with no `exams` list, the phone offers no practice exam and says nothing about them; with no `examTerm` it shows the title alone.
- `days[].events` are what a parent recorded; `days[].suggested` is the study plan's suggestion and is always shown as such. Suggestions are only for coming days: a day that went by is never sent as missed.
- A topic the Brain rests is not listed, not planned and not startable. The phone gets `not_available` and no reason; it says "Choose other topics for now".
- With the switch on, `GET tests` and `POST tests` follow the same rests (`canPractise: false`, `openTestId: null`, 404 `not_available`). The "Where are we?" check keeps its own rule.
- `page: {comingUp, weekTitle, period, allHoliday, emptyWeek}` adds what the website shows around the week: `comingUp` is `{title, none, events[]}` (the next two weeks, at most six), and `period` is the term or holiday as one line, or `null`.
- `days[].holiday` is always `false` until the founder allows the app to read verified dates (`src/lib/day-kind.ts`).

### The same endings, My Progress and Homework Helper as the website (LE2.14, LE4.26, LE6.27)

Only with the intelligent homepage switch; with it off, no new field is sent and the new routes
answer 404 `not_available`. Every sentence comes ready in the child's language, from the website's
own word files. A **step** is `{title, line, action, step}`: the planner's one offer, where `step`
is what to open (`checkup`, `journey`, `step`, `practice` or `topic`, as in `next`), never why.

- `GET tests/{testId}/result` adds `after: {score, lines[], notYet, next}`: the marks, what went
  well, questions met before, topics not asked, and one step or null.
- `GET practice/{sessionId}` adds, once the round is over, `end: {lines[], goodStop, stop, next}`.
  Fewer than half right: the first line is "You answered 10 questions today." in place of the
  score, and the phone's heading is "Good try!" with nothing celebrating. `topic.title`, here and
  in `practice/open`, is the topic's name in the child's language and in sentence case.
- `GET checkups/{sessionId}` adds, once a planned step (not a check-up) is over, `end: {title,
lines[], celebrate}`. A check-up has no `end`: its last screen is the same for every child.
- `GET subjects/{code}` adds `invitation` (a step) when the planner has one in this subject.
- `POST welcome/done`: `tomorrow` asks what `GET next` asks (the planner; the tutor when off).
- `GET progress`: `{none, subjects: [{code, name, items: [{id, topicId, title, state, says}],
note}], choose, showsDraft}`; `choose` is the button for a child with nothing here yet; `state` is `alone`, `learning` or `unknown`. Never a score. An item whose
  topic rests also has `resting`, a line to show in place of its "Practise" button.
- `GET homework`: `{words, signs, maxLength, showsDraft}`. Also needs draft content allowed.
- `POST homework`: `{do: "read", sum}`, `{do: "example", sum}` or `{do: "answer", sum, answer,
tries}`. `{ok: false, say}` when it cannot help now. The right answer is never sent, and nothing is
  stored.

### Check-ups, next steps and lessons (built 13 December 2026, Priority 2; session token)

Source: `src/lib/mobile-checkups.ts`; tests: `src/lib/mobile-p2.db.test.ts` (real phone sessions through the real route files, made-up families only). Each route calls the website's own diagnosis engine (`src/diagnosis/checkup.ts`, `src/diagnosis/report.ts`, as `src/app/kids/checkup/actions.ts` and the child's topic, check-up and lesson pages use it): the same question choice, follow-up questions, marking, mix-up detection, help ladder, evidence rules, step order, stickers and XP. The phone marks nothing and decides nothing. Today only Grade 6 Common Fractions has a check-up; every other topic answers 404 `not_available` (the topic page simply shows no check-up). The content is a draft: `showsDraft` is `true`, so show the prototype banner, and with drafts switched off (the production rule) none of it is offered (tested).

| Method and path                    | Body                                                                           | Success                                                                                                                                                                                                                                                     | Errors                                                                                                                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET `topics/{topicId}/steps`       |                                                                                | 200 the topic's check-up button, journey cards and next steps (below)                                                                                                                                                                                       | 404 `not_available` (no check-up for this child, or drafts off)                                                                                                                  |
| POST `checkups`                    | `{topicId}`                                                                    | 201 `{version, sessionId, resumed: false}`; 200 `resumed: true` for today's unfinished check-up (a repeated start never makes a second one)                                                                                                                 | 409 `done_today` (one check-up a day per topic), `not_unlocked`; 404 `not_available`                                                                                             |
| POST `topics/{topicId}/steps`      | `{skillId, kind}`, `kind` = `lesson`\|`guided`\|`independent`\|`retest`        | lesson: 200 `{version, kind: "lesson", skillId, explanation}` (then GET the lesson); practice: 201 `{version, kind: "session", sessionId}` (an unfinished one is carried on)                                                                                | 409 `not_next` (only the step the plan offers as `next` can start), 409 `in_journey` (this skill is taught by a teaching journey: use its card); 404 `not_available`             |
| GET `checkups/{sessionId}`         |                                                                                | 200 the session view (below)                                                                                                                                                                                                                                | 404 `not_found`                                                                                                                                                                  |
| POST `checkups/{sessionId}/answer` | `{index, answer, notSure?, hintShown?}`                                        | 200 the answer result (below)                                                                                                                                                                                                                               | 409 `already_answered` (a different answer to an answered question, or a later question), 409 `help_open`; 422 `not_a_number`, `not_a_fraction`, `bad_choice` (not counted); 404 |
| POST `checkups/{sessionId}/help`   | `{index, step: "again"\|"twin", answer?, gaveUp?}`                             | 200 `{version, outcome, explained, help, finished, sticker}`                                                                                                                                                                                                | 409 `already_answered` (this help step is no longer open: GET the view again); 422; 404                                                                                          |
| POST `checkups/{sessionId}/reason` | `{index, code: "<reason code>"\|null}` (strict; `null` = Skip, nothing stored) | 200 `{version, saved}`                                                                                                                                                                                                                                      | 400 free text or an unknown code; 404 not this child's check-up; 409 `not_asked`, `already_given`, `busy`; 422 `bad_choice` (a code not offered for that question)               |
| GET `lessons/{skillId}?way=1\|2`   |                                                                                | 200 the lesson (below); `way=2` is "Learn it another way"                                                                                                                                                                                                   | 409 `in_journey` (a teaching journey teaches this skill: its lessons come only through the journey, when the engine asks); 404                                                   |
| POST `lessons/{skillId}/complete`  | `{explanation: 1\|2}`                                                          | 200 `{version, done: true, replayed}` (`replayed: true`: the same lesson "finished" sent again within 2 minutes; nothing recorded twice. The lesson compared is the one really shown, so `2` for a skill with only one explanation counts as explanation 1) | 409 `in_journey`; 404                                                                                                                                                            |

The same session view and answer routes serve the check-up and the three practice steps (`kind` in the view: `checkup`, `guided` = "practise with hints", `independent` = "practise on my own", `retest` = "show what you learnt").

**Topic steps** (real reply after two days of check-ups, child in English; the skill names come in the child's language):

```json
{
  "version": 1,
  "topicId": "f7057455-…",
  "showsDraft": true,
  "checkup": { "doneToday": true, "unfinished": false, "firstTime": false },
  "journeys": [],
  "steps": [
    {
      "skillId": "c23676ca-…",
      "name": "Which fraction is bigger?",
      "why": null,
      "whyText": null,
      "explanation": 1,
      "steps": [
        { "kind": "lesson", "status": "next" },
        { "kind": "guided", "status": "later" },
        { "kind": "independent", "status": "later" },
        { "kind": "retest", "status": "later" }
      ]
    }
  ]
}
```

- `checkup`: `doneToday: true` means no button until tomorrow ("Done for today"); `unfinished: true` means "Carry on"; `firstTime: true` shows the short introduction. `dailyLimit: true` (absent otherwise): enough questions for today, so the topic page offers no check-up, journey or step until tomorrow.
- `steps`: what the website's topic panel lists under "Next steps". `status` is `done`, `next` (the only one with a button), `later` or `tomorrow` ("show what you learnt" never on the day of practising). `why` is `once_more`, `another_way`, `fell_back`, `go_back` or `null`; `whyText` is the website's kind sentence for it, already in the child's language (show it as a note). `explanation: 2` means the lesson button reads "Learn it another way".
- The child never sees a label such as "needs help", a score or the parent's findings: those are parent-only (tested: no `findings`, `evidence`, `overall` or `parentText` in any child reply).
- Next steps appear only after enough check-up evidence over more than one day: one session never decides (the rule "never flag a child from one session").
- `journeys`: teaching-journey cards (see the next section); empty where the teaching engine is off.

**Session view** (`GET checkups/{sessionId}`, real reply):

```json
{
  "version": 1,
  "sessionId": "d03de928-…",
  "kind": "checkup",
  "topicId": "f7057455-…",
  "skillId": null,
  "skillName": null,
  "showsDraft": true,
  "total": 12,
  "index": 0,
  "completed": false,
  "xpEarned": 0,
  "current": {
    "type": "multiple_choice",
    "prompt": "Annelie says:\n\"1/5 is the same as 20%.\"\nIs that right?",
    "choices": [
      { "key": "yes", "label": "Yes, that's right" },
      { "key": "no", "label": "No, that's not right" }
    ],
    "visual": null,
    "allowWhole": false,
    "hint": null,
    "visualText": null
  },
  "help": null,
  "rightWithHelp": 0
}
```

- `current`: the question now, or `null` when finished. `type` is `numeric`, `fraction` or `multiple_choice`. Never its answer, worked step or mix-up codes (tested). `total` can grow during a check-up: a wrong answer may bring a follow-up question that digs deeper.
- `hint`: only in "practise with hints" (`null` otherwise). If the child opens it before answering, send `hintShown: true`: that answer is then stored as **supported**, never as independent evidence (tested).
- `allowWhole: true` (fraction questions): a whole number such as `2` is accepted.
- `help`: the open help step after a wrong first answer in practice (shape as in Practice: `again` `{step, ruledOut, hint, given}` or `twin` `{step, first, twin}`), or `null`.

**How to answer.** `answer` at most 50 characters: `numeric` digits; `fraction` like `3/4`, `2 3/4` or (when `allowWhole`) `2`; `multiple_choice` the choice's **`key`** (not its position: these questions carry keys). `notSure: true` (with `answer: ""`) is the "I'm not sure" button. Free text never reaches the engine.

**Answer result** (`POST answer`): `{version, replayed, finished, feedback, help, xp, sticker}`.

- **Check-ups and "show what you learnt" say nothing about right or wrong**: `feedback` is always `null` (they find out rather than teach). Real reply: `{"version":1,"replayed":false,"finished":false,"feedback":null,"help":null,"xp":null,"sticker":null}`.
- Practice, wrong first try: help opens and the answer stays secret. Real reply:
  `{"version":1,"replayed":false,"finished":false,"feedback":{"correct":false,"correctAnswer":"","workedStep":"","mixUp":null},"help":{"step":"again","ruledOut":["1/10, 1/12, 1/6"],"hint":"Picture two bars the same size. Which one is cut into bigger pieces?","given":"1/10, 1/12, 1/6"},"xp":null,"sticker":null}`.
  Finish it with `POST help` before the next question (another answer gets 409 `help_open`).
- Practice, right (or wrong with no help left): `feedback: {correct, correctAnswer, workedStep, mixUp}`. Real reply:
  `{"version":1,"replayed":false,"finished":false,"feedback":{"correct":true,"correctAnswer":"1/3","workedStep":"Make the bottom numbers the same: 1/3 = 3/9. Now compare the top numbers: 1/3 is bigger.","mixUp":null},"help":null,"xp":null,"sticker":null}`.
  `mixUp` (only in "practise with hints", only when wrong): why this kind of wrong answer is wrong, in the child's words.
- `finished: true` on the last answer: `xp: {earned, reachedDailyCap}` once (real: `{"earned":10,"reachedDailyCap":false}`), and `sticker` may be `"kept_going"`, `"came_back"` or `"finished_hard_one"` ("Never gave up", cosmetic; practice steps only), else `null`.
- **Lost reply:** the same answer sent again gets `replayed: true` with what was recorded (no XP, nothing stored twice; while help is still open, only the help). A different answer: 409. Once help on a question has ended, a replay of its first answer carries the full explanation (the child has already seen it): if `index` is below the view's current `index`, ignore the replay's `feedback` and show the current question.

**Help result** (`POST help`, real reply after "Show me the answer"): `{"version":1,"outcome":"shown","explained":{"correctAnswer":"1/12, 1/10, 1/6","workedStep":"From smallest to biggest: 1/12, 1/10, 1/6.","mixUp":null},"help":null,"finished":false,"sticker":null}`. `outcome` as in Practice. Answers in "practise with hints" are never evidence. In "practise on my own" only the first try counts; help tries are kept for the parent and the Learning Brain. A lost help reply cannot be asked for again (409): `GET` the view and carry on.

**Lesson** (`GET lessons/{skillId}`, real reply, shortened):

```json
{
  "version": 1,
  "skillId": "c23676ca-…",
  "topicId": "f7057455-…",
  "title": "Which fraction is bigger?",
  "explanation": 1,
  "hasOtherWay": true,
  "english": false,
  "showsDraft": true,
  "steps": [
    {
      "text": "To compare 3/4 and 5/8, the pieces must be the same size first. Quarters are bigger than eighths.",
      "visual": {
        "kind": "fractionStrips",
        "strips": [
          { "d": 4, "n": 3, "label": "3/4" },
          { "d": 8, "n": 5, "label": "5/8" }
        ]
      },
      "visualText": "A bar cut into 4 equal parts, with 3 coloured in; A bar cut into 8 equal parts, with 5 coloured in"
    }
  ]
}
```

Show the steps one at a time; on the last, `POST lessons/{skillId}/complete` with the same `explanation`. **MIF1.2: this GET records that the child opened the lesson** (finished or not), so answers later that day count as straight after teaching. Fetch it only when the child opens the lesson: never to prefetch, warm a cache or retry in the background. Fetching it again the same day records nothing new. `english: true`: no lesson in the child's language yet, shown in English (mark the text `lang="en"`). A skill with no second explanation answers `way=2` with explanation 1.

### The one "Start learning" button (built 18 December 2026; session token)

`GET next` → `{ version: 1, next, skillName, showsDraft }`. Source: `src/lib/mobile-tutor.ts`, which calls the tutor (`src/learning/tutor.ts`); tests: `src/learning/tutor.db.test.ts`, `src/lib/mobile-p2.db.test.ts`. Read-only: asking records nothing. Closed in production (404), like every Priority 2 route. `next` is one of:

| `kind`     | Fields                                                                                                    | The phone opens                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `none`     | –                                                                                                         | nothing: the button opens the Practice Centre (only Grade 6 fractions is led so far, and drafts must be allowed) |
| `checkup`  | `topicId`, `resume`, `why`: `carry_on`, `discover` (never seen yet) or `more_evidence` (not sure yet)     | `POST checkups {topicId}` (carries on an unfinished one)                                                         |
| `journey`  | `topicId`, `skillId`, `why`: `carry_on`, `memory_check`, `next_sitting` or `teach`                        | `POST journeys {skillId}`                                                                                        |
| `step`     | `topicId`, `skillId`, `step` (`lesson`, `guided`, `independent`, `retest`), `explanation` (1 or 2), `why` | `POST topics/{topicId}/steps {skillId, kind}` (teaching engine off)                                              |
| `practice` | `topicId`, `skillId`, `why: "until"`, `on` (day the journey continues, or null)                           | `POST journeys/extra {skillId}` (never evidence)                                                                 |
| `rest`     | `topicId`, `on`                                                                                           | "Done for today"; the button opens the Practice Centre                                                           |

**With the intelligent homepage switch** (`INTELLIGENT_HOME`, off by default, refused in production) the shared planner decides instead, exactly as on the website's board and for every subject. `next` can then also be `{kind: "topic", topicId, subjectCode}` (everyday practice: `POST practice {topicId}`), and the reply carries `board: {title, line, action}`: the website board's own words, which the phone shows. With nothing to invite to (also when the parent switched suggestions off) `next` is `{kind: "none"}`. No reason is ever sent.

The phone decides nothing: every route it opens checks everything again. `skillName` is in the child's language. The tutor never reads the `mastery` table. No label such as "needs help", no score.

### The child's welcome (built 18 December 2026; session token)

Source: `src/lib/mobile-welcome.ts` and `src/learning/welcome.ts`; tests: `src/lib/mobile-welcome.db.test.ts`. Closed in production (404).

| Route                                    | Reply                                                                                                                                                                                         |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET welcome`                            | `{ version: 1, needed, subjects: [{code, name}], said: {avatarKey, enjoys, hard} \| null }`. `needed`: Grade 4 or above, not finished, and new (never practised, or added in the last 7 days) |
| `POST welcome {avatarKey, enjoys, hard}` | `{ version: 1, saved: true }`; 400 for anything but the child's own subject codes, at most 3 each, no repeats, no other fields                                                                |
| `GET welcome/first`                      | `{ version: 1, first: {kind: "checkup" \| "practice", topicId, subjectCode} \| null }`: open it with `POST checkups` or `POST practice`                                                       |
| `GET welcome/game`                       | `{ version: 1, game: {topicId} \| null }`: today's topic with the most wrong answers; open `POST practice/puzzles`, else `POST practice`                                                      |
| `POST welcome/done`                      | `{ version: 1, tomorrow }`: finished (safe to send twice); `tomorrow` = the Start learning button has something for this child                                                                |

What the child taps is never marked and never evidence: it only orders where the first questions look.

### Additions, 22 December 2026 (D1-D3 skill-gap journeys on the phone)

Tests: `src/lib/mobile-skill-gap.db.test.ts` (through the real route files, made-up children only), `mobile/tests/skillGapJourneys.test.cjs`.

- **Check-up reason question (decision 271)**, as the website: `POST checkups/{sessionId}/answer` now also returns `reasonAsk`: `null`, or `{choices: [{code, label}]}` in the child's language. It never says right or wrong and is asked only after the answer is stored. The phone shows "How did you choose your answer?" with the choices and **Skip**, then sends `POST checkups/{sessionId}/reason` (table above). Saved or not, the check-up carries on. Observation only: the answer, its mark and the evidence never change.
- **Lessons carry `explore`** (`GET lessons/{skillId}` and a sitting's `lesson`): `true` only for the Grade 6 fractions lessons, where the phone adds its hands-on fraction explorer. The skill-gap lessons (D1 sticks, D2 decimals, D3 rows of dots) send `false`: a dots picture there is a multiplication array, not a fraction.
- **Skill-gap journeys** (D1 Grade 2 tens and ones `PV2-TENS`, D2 Grade 6 decimals `DEC6-COMPARE`, D3 Grade 7 order of operations `OPS7-ORDER`; engine v4.4, `TEACHING_ENGINE` + draft content + `RETEACH_V44`, all refused in production) use the journey routes below unchanged. Their lesson pictures arrive as `bundles` (sticks; the phone draws loose sticks in groups of five), `numberLine`, `placeValue`, `bars` (D2's decimal bars: one whole is 10 units, drawn on the website's fixed scale), `grid` (hundred grids), `dots` (up to 10 x 12) and `table` (D3 Terms/Number). There is no teaching scene for them (`scene: null`): lesson A, then lesson B "another way" when the engine asks.
- **The end of a sitting**: the phone words `end` exactly as the website's journey page: `howItWent: "alone"` with `nextOn` gives "You did these on your own. We'll check again on {day} to see if it stays."; `"another-way"` or `"not-yet"` (also sent for extra practice, `extra: true`, with fewer than half right), and any `finished` other than `"alone"`, gives the heading "Good try!" (no celebration) and "Next time ({day}): another way." or "Next time: {day}". `nextOn` is a stored South African day (midnight UTC); the phone shows that same day.

### Teaching journeys (built 13 December 2026, Priority 2; only where `TEACHING_ENGINE` is on, never in production)

Source: `src/lib/mobile-journeys.ts`; tests: `src/lib/mobile-p2.db.test.ts`. With the switch off, **every journey route answers 404 `not_found`** and `journeys` in the topic steps is empty (tested). Each route calls the shared teaching engine (`src/learning/engine/sitting.ts`, as `src/app/kids/journey/actions.ts` and the journey and lesson pages use it). The engine alone decides the lesson (explanation 1 or 2), worked examples, hints, independent checks, the 7-day and 21-day memory checks, what counts as independent evidence, and when the journey ends or asks for a grown-up. A journey starts only for a mix-up the check-ups rate "likely" (several times, on more than one day, in different kinds of question).

| Method and path                         | Body                                             | Success                                                                                                                                                                      | Errors                                                                                                               |
| --------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| POST `journeys`                         | `{skillId}`                                      | 200 `{version, sessionId}`: today's sitting, or the one under way (tapping again carries on)                                                                                 | 409 `{error: "wait", on}` (come back on that day); 404 `not_available`                                               |
| POST `journeys/extra`                   | `{skillId}`                                      | 200 `{version, sessionId}`: "Practise more" when the card says `wait` and has no `stopped` (stopped today, or any `pause`). **Never evidence**: the journey does not move on | 409 `wait`; 404                                                                                                      |
| GET `journeys/{sessionId}`              |                                                  | 200 the sitting view (below)                                                                                                                                                 | 404                                                                                                                  |
| POST `journeys/{sessionId}/answer`      | `{index, answer, notSure?, hintShown?}`          | 200 `{version, replayed, finished, feedback, help, xp}`                                                                                                                      | 409 `lesson_first` (read the lesson first), `help_open`, `already_answered`; 422; 404                                |
| POST `journeys/{sessionId}/help`        | `{index, step, answer?, gaveUp?}`                | 200 `{version, outcome, explained, help, finished}`                                                                                                                          | 409 `already_answered`; 422; 404                                                                                     |
| POST `journeys/{sessionId}/lesson-done` | `{explanation: 1\|2}`                            | 200 `{version, done: true, replayed}` (`replayed: true` only when this sitting's lesson was already read)                                                                    | 404 `not_available` (not the explanation the engine asked for); 409 `no_lesson` (this sitting never had a lesson)    |
| POST `journeys/{sessionId}/scene`       | `{frameId, choiceId: "option-N"\|null}` (strict) | 200 the sitting view (as GET) plus `replayed`; `scene` is the next frame, or null when the scene is finished                                                                 | 400 `invalid`; 404 not this child's sitting; 409 `not_current` (not the frame the child is on), `bad_choice`, `done` |

**Journey card** (in `GET topics/{topicId}/steps` → `journeys`, real):
`{"skillId":"c9f25457-…","name":"Adding and taking away fractions","state":"start","on":null,"memoryCheck":false,"finished":null}`.
`state`: `start` (a journey can begin), `resume` (a sitting is under way), `ready` (today's sitting), `wait` (come back on `on`; `memoryCheck: true` means it is a memory check), `finished` (`finished`: `alone` = can do it alone now, `grown-up` = a grown-up's help is suggested, `not-yet`). Never "mastered" or "struggling". A skill with a journey card has no separate steps (409 `in_journey`).

**Sitting view** (real reply at the start: the lesson comes first, with its content):

```json
{
  "version": 1,
  "sessionId": "19fe604b-…",
  "skillId": "c9f25457-…",
  "topicId": "f7057455-…",
  "skillName": "Adding and taking away fractions",
  "showsDraft": true,
  "index": 0,
  "completed": false,
  "xpEarned": 0,
  "lessonExplanation": 1,
  "lesson": {
    "title": "Adding and taking away fractions",
    "explanation": 1,
    "hasOtherWay": true,
    "english": false,
    "steps": [
      {
        "text": "1/2 + 1/4: the pieces are different sizes, so we cannot count them together yet.",
        "visual": { "kind": "fractionStrips", "…": "…" },
        "visualText": "A bar cut into 2 equal parts, with 1 coloured in; …"
      }
    ],
    "…": "…"
  },
  "current": null,
  "mode": null,
  "feedback": false,
  "example": null,
  "help": null,
  "extra": false,
  "answered": 0,
  "end": null
}
```

After `POST lesson-done {explanation: 1}` (real reply): `{"version":1,"done":true,"replayed":false}`; sent again: `replayed: true`, nothing changes. Then the view has a question:
`{"lessonExplanation":null,"lesson":null,"current":{"type":"fraction","prompt":"1/12 + 2/4 = ?","choices":null,"visual":null,"allowWhole":true,"hint":null,"visualText":null},"mode":"lesson-check","feedback":false,"example":null,"help":null,"extra":false,"answered":0,"end":null, …}`.

- `mode`: the short line above the question: `lesson-check` (just after the lesson), `example` (a worked example is on screen: `example` `{prompt, visual, visualText, answer, workedStep}`, it is an example so it carries its answer), `hint` (a hint before the first try), `try-first`, `alone` (an independent check: no help), `memory` (a memory check, 7 or 21 days later), `extra` (practise more).
- `feedback: false`: this question finds out; the reply will not say right or wrong (real: `{"version":1,"replayed":false,"finished":false,"feedback":null,"help":null,"xp":null}`). `feedback: true`: right or wrong comes after it, as in practice.
- The lesson is only ever the explanation the engine asked for (never a quiet fall-back to the other one: "explanation B helped" must rest on B). If `lessonExplanation` is set but `lesson` is `null`, that explanation is missing: show "not available" (the website shows "not found").
- **End of a sitting** (real): `"completed":true,"answered":2,"xpEarned":10,"end":{"finished":null,"nextOn":"2026-12-14T00:00:00.000Z","memoryCheck":false}`: come back on `nextOn` (never an extra engine sitting the same day); `end.finished` is set when the journey ends.
- **Lost reply:** the same answer again gets `replayed: true` (nothing counted twice; the engine checks every change against the journey's own count).

### Parent learning insights (adapter built; **no route yet**)

`src/lib/mobile-parent-insights.ts` → `parentLearningInsights(db, parentId, childId, {allowDraftContent, teachingEngine})`. It is ready and tested (the parent's own child only; another family's child gives `null`), but **no phone route calls it**, because the phone has no parent sign-in yet (founder decision D2). When D2 is decided it becomes GET `parent/children/{childId}/learning`. It returns, from the website's own engines (never worked out again):

- `checkups[]` per check-up topic: `overall`, `sure {word, answers, days}` ("how sure we are"), `workOnNext {skillName, text, mixUp, tryTogether}`, `resting` (skills where a teacher could help), `findings[]` (mix-ups rated `likely` or grown out of, with `parentText` and `doTogether`; never from one answer or one day), `wordProblems`, `notSure` (how many "not sure yet" answers), `plans[]` (the child's next steps: `skillId`, `name`, `steps[] {kind, status}`), and per skill `word`, `change`, `history`, `laterRecheck` and `evidence {answers, days}` (the website's "Based on N answers on D days": how thin the evidence still is);
- `learningBrain[]` (Grade 6 fractions): per skill `activity` (what the child did), `evidence` (independent vs supported answers, kept apart), `understanding` (`level` `not_enough_evidence`|`getting_it`|`can_do_alone`|`remembers_it`, `missing` = what is still needed, `pattern`, `sure`, `laterCheck`) and `next` (the next step);
- `journeys[]` (only with the engine on): `mixUpText`, `doTogether`, and `view` = the website's plain sentences (`label`, `status`, `next`, `parentAsked`, `practice`, `timeline`, `seenElsewhere`). Real example: `"status":"Lindi is learning this: a short lesson, then a few questions to try alone. If one way doesn't help, we try another."`.

Codes such as `overall`, `word` and `level` are worded on the phone exactly as the website's parent pages word them (`src/app/account/children/[childId]/checkup/page.tsx` and `/learning/page.tsx`).

### Parent area (LE8.01; built, **switched off, and no way in from the phone**)

`GET` routes to read only, under `/api/mobile/v1/parent/` (they record nothing; `home` and `calendar`, like the website's calendar, also remove the family's own calendar events, study days and missions that are past their keeping time): `home`, `calendar?weeks=4|12`, `events/{eventId}/ready`, and for one child `children/{childId}/` + `progress?subject=&period=all|month|week`, `week?week=YYYY-MM-DD`, `month?month=YYYY-MM`, `lessons`, `tests`, `tests/{testId}`. All take `?language=en|af`. Every reply has `version: 1`; its exact shape is checked by `CHECKS` in `mobile/parentView.cjs`, and the figures come from the website's own functions (`src/lib/mobile-parent.ts`).

On `home` each child's `learning` has `groups` (how many topics stand where), `youCan` and `alsoAsked` (every further request, without how the teaching stands). In `lessons`, `mixUp: true` means that `about` names a mix-up; otherwise it says what is practised.

- `404 not_available` unless `MOBILE_PARENT_AREA` **and** `INTELLIGENT_HOME` are on. Both are off by default and refused in production.
- The parent's own sign-in counts, with current consent (`403 consent_needed` without it): the website's cookie, or `Authorization: Parent <token>` from the sign-in below. Any other `Authorization` header is refused with 401, and never judged by a cookie instead, so a child's session or a linked phone's token can never open these routes.
- **Sign-in (#83, `src/lib/parent-phone.ts`), all POST and 404 without the switches:** `parent/sign-in/start` → `{request, secret, path}`; open `path` in the phone's browser (never put the secret there), where the parent logs in, types the password and reads a code; `parent/sign-in/finish` `{request, secret, code}` → `{parentToken, seconds}`, or `400 bad_code`, or `404 not_found` (too late, used, or five wrong codes: start again); `parent/sign-in/end` signs out. Keep the token in memory only, and drop it when the app goes to the background.
- Another family's child, test or event: `404 not_found`.
- The phone app does not call them. How a parent signs in on the phone (D2) is open question 430; the app shows the screens only in a preview build, with a made-up family (`mobile/parentSample.cjs`).

**Authorisation (check-up, lesson and journey routes).** As for practice: the signed-in child only. Another family's child and a brother or sister get 404 on every check-up, help, lesson and journey route, and nothing is stored (tested); no token or a made-up one gets 401.

## Principles (for routes still to build)

1. **The server decides; the phone shows.** Marking, help steps, levels, the Brain, XP, missions and plans are all decided on the server by the existing services. The phone sends what the child did and draws what the server returns.
2. **No answer keys on the phone.** A question payload never contains the right answer, accepted spellings or mix-up codes. Answers are revealed only in the response after the child answers, exactly as the web does today.
3. **One adapter layer.** Each route reads identity from the `Authorization` header, checks the body with Zod, calls the **existing** service and turns the result into JSON. No educational logic in route files.
4. **Same conventions as the implemented routes above** (no envelope, `version: 1`, `{error}` bodies). Breaking changes need `/v2/`.
5. **Small and cheap.** One question at a time; no whole banks.

## Proposed (not built)

### Curriculum and home

| Method and path                     | Calls                                                                                                           | Returns                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| PUT / DELETE `topics/{id}/in-class` | the website's mark / unmark action service                                                                      | `{ok: true}`                                                                                                                   |
| GET `home`                          | `todaysMission`, `journeyCards` (only if the engine is on), `totalXp`, `classTopicsForLearner`, `quickSubjects` | Mission steps, XP total and next unlock, in-class topics, recommendations. **Required before the first milestone is complete** |
| POST `device/unlink`                |                                                                                                                 | The phone forgets itself                                                                                                       |

A parent-side `devices` list and revoke belong to the native Parent Portal (Phase 2b, document 03).

### Practice

Built: see "Practice (built 13 December 2026)" above.

### Later phases (same pattern)

- **Check-ups, lessons and journeys:** built (Priority 2), see above.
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

There are 29 kinds. **[GRAPHICS NEEDED – ChatGPT]** for every kind; the full list is in document 12. Tutor steps are `{say, scene, mood}` with 10 scene kinds and one animation kind. This is exactly the "server says _what_, phone decides _how_" principle, and it already holds.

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

| Call                                          | Target (compressed)                    |
| --------------------------------------------- | -------------------------------------- |
| One question                                  | ≤ 3 KB (pictures are data, not images) |
| Answer response with tutor steps              | ≤ 6 KB                                 |
| Subject and topic lists                       | ≤ 10 KB, cacheable with ETag           |
| Whole first-milestone session of 10 questions | ≤ 60 KB                                |

### Teaching scenes in journeys (trusted server delivery, founder 19 December 2026)

Where drafts are allowed (development and the temporary test environment only), a journey
sitting may carry `scene: {why: "lesson"|"another-way", step, frame}` instead of `lesson`.
`frame` is exactly one Master Teaching Library frame in the approved renderer's envelope
(`mtl.review-frame/1`), the one the child is on now. The server keeps the scene: which frame
comes next, which choice it expected, the lesson's own independent tasks and every later frame
never reach the phone. The phone draws the frame with its byte-identical copy of the approved
renderer (`mobile/teaching/`) and sends each tap to `POST journeys/{sessionId}/scene`. A tap
sent twice is answered with `replayed: true` and changes nothing. While a lesson scene is open,
`lesson-done` answers 409 `scene_first`, and answers wait (409 `lesson_first`) until it ends.
A choice inside a scene only picks the next authored frame: it is teaching, never marking and
never evidence. Guard: `scripts/review/mtl-boundary.test.ts`. The closing frame's instruction and
button are written by the server for what really comes next (founder, 20 December 2026): two
questions alone after a lesson scene, practice with help after an "another way" scene.
