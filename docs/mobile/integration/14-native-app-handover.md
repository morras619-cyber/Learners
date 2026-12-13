# 14 · Native app handover: building the complete, standalone Learners phone app

For: the native app developer (ChatGPT), branch `learners-mobile-development`.
From: the backend work on `integration`. Date: 12 December 2026; Priority 1 update 13 December 2026 (section 0); Priority 2 update 13 December 2026 (section 0b).
Based on: `integration` (this document's commit) and `origin/learners-mobile-development` at **682b4c1** (read only, never checked out or changed).

> **How to read this document.** Every item is labelled with exactly one of:
> - **Supported now**: a backend route exists on `integration` today; the file path is given and was read for this document.
> - **Backend work needed**: no route yet. A route, method, request/response shape and the **existing** server module it must wrap are proposed. The backend owner builds it; the phone never re-implements the logic.
> - **App work needed**: the route exists but the phone does not use it yet (or uses it incompletely).
>
> "Not verified" means this document could not confirm the point from code. Where the earlier documents (00–13) and the code disagree, the code wins and the discrepancy is listed in section 1.4.

---

## 0. Priority 1 update (13 December 2026): real questions are ready for the phone

*In plain English: everything the phone needs to run real practice with the real question bank now exists on `integration`, including written answers, carrying on an unfinished round and the Quick picker. Nothing is marked on the phone and no answer is sent before the child answers.*

| Need | Status | Where |
|---|---|---|
| The real question bank (about 22,350 authored questions in every format, plus maths questions made by code), filtered by the same status and eligibility rule as the website (`practiceQuestionWhere`: the child's own grade, Home Language and art choices; drafts only where draft content is allowed) | **Supported now** | routes 9–17; document 02 "Practice" |
| Topic practice, Quick, Memory, Mastery challenges, Puzzles | **Supported now** | routes 9–13 |
| Quick picker: which subjects Quick is offered for | **Supported now** (new) | route 18 `GET practice/quick` |
| Every question format (multiple choice, number, and the 9 tap formats) | **Supported now**; tested format by format for leaks and marking | `src/lib/mobile-p1.db.test.ts` |
| Marking on the server only; no answer, accepted answers, memo, worked step, tutor facts or mix-up codes before answering | **Supported now**; tested for every format and for tests | same |
| Hints, "Show me how" worked examples, help ladder, explanations after a wrong answer | **Supported now** | routes 15–17 |
| Written answers (typed words, sentences, on paper) | **Supported now** (new), in practice tests, as on the website: short answers marked by the app against the memo, longer ones wait for a parent. No AI | routes 20–24; document 02 "Practice tests and written answers" |
| Practice tests and the "Where are we?" check | **Supported now** (new) | routes 20–24 |
| Carry on an unfinished round | **Supported now** (new) | route 19 `GET practice/open` |
| A start sent twice (lost reply) gives the same round | **Supported now** (new): 200 `resumed: true` within 2 minutes while untouched; 201 `resumed: false` for a new round | routes 9–13, `POST tests` |
| Learning evidence: independent versus supported answers, mastery, XP with the daily cap, help tries, test marks | **Supported now**: the same records as the website, written by the same code | `src/practice/session.ts`, `src/exams/practice-test.ts` |
| English and Afrikaans | **Supported now**: questions in the child's language where an Afrikaans version exists; language subjects in their own language (tested) | |
| Child and family authorisation | **Supported now**: bearer child session token; every query limited to the signed-in child; another family's ids answer 404 on every route (tested) | |
| Draft content off (production today) | Starts answer 404 `not_available`, Quick list empty (tested). Questions are not teacher-approved yet, so real practice works only on development and preview | |

**What the phone should do now (App work needed):** use routes 9–24 for all practice and tests; delete the phone's own answer keys and local marking (section 13); show "Carry on" from `GET practice/open` and from `openTestId`; on a start timeout, resend the same start (it is now safe); after any error during a round or test, GET the round or test and continue from `index`.

**Not in Priority 1 (next):** check-ups, lessons, journeys and the Learning Brain (sections 6, 7 and 9: Priority 2, now built, see 0b); home, missions, calendar, study plans, rewards and parent routes (Priority 3).

---

## 0b. Priority 2 update (13 December 2026): adaptive teaching is ready for the phone

*In plain English: the phone can now run the Grade 6 fractions check-up, show the child's next steps, open lessons and practice with hints, and (on preview only) run the step-by-step teaching journeys with their memory checks. All of it is decided and marked on the server by the same code as the website. The parent's "What Learners knows" view is ready on the server but waits for parent sign-in on the phone.*

| Need | Status | Where |
|---|---|---|
| A topic's check-up button, next steps and journey cards (what the website's child topic panel shows; no labels, scores or parent findings) | **Supported now** | route 25 `GET topics/{topicId}/steps` |
| Check-ups: start or carry on, one a day, follow-up questions, "I'm not sure", **no right/wrong shown** | **Supported now** | routes 26, 28–30 |
| Next steps in order (lesson → practise with hints → practise on my own → show what you learnt), only the step that is `next` | **Supported now** | route 27 `POST topics/{topicId}/steps` |
| Lessons (explanation 1, or 2 = "Learn it another way") with pictures and picture words | **Supported now** | routes 31–32 |
| Misconception detection and confirmation ("likely" only after several sightings over more than one day and kinds of question; never from one answer or one session) | **Supported now**: the website's own rules, unchanged | check-up answers; shown to children only as next steps |
| Help ladder in practice steps (try again with a hint, then a twin, or "Show me the answer"); a hint opened first makes that answer supported, never independent | **Supported now** (tested) | routes 29–30 |
| Independent understanding checks ("practise on my own", "show what you learnt", journey `alone` checks) | **Supported now**: the engine decides; the phone sends `hintShown` honestly | |
| Seven-day and 21-day memory checks; mastery progression; teaching journeys with persistence and resumption | **Supported now on preview only** (`TEACHING_ENGINE`; every journey route is 404 where it is off, and it is never on in production) | routes 33–38 |
| Lost replies (same answer, same "lesson finished", same start) | **Supported now**: nothing recorded twice, `replayed: true` | all |
| Parent-facing insights (check-up report, Learning Brain, journeys in plain words) | **Adapter ready and tested; no route yet**: needs parent sign-in on the phone (decision D2) | `src/lib/mobile-parent-insights.ts`; document 02 "Parent learning insights" |
| Afrikaans; drafts off; another family or a sibling refused | **Supported now** (tested) | `src/lib/mobile-p2.db.test.ts` |

**What the phone should do now (App work needed):** on a topic page call route 25: show the check-up button (or "Done for today"), the journey cards and the next steps exactly as listed; build the check-up / practice-step screen (fraction keypad with whole numbers, "I'm not sure", no right/wrong in check-ups, help ladder in practice, sticker moment at the end); the lesson screen (one step at a time, `lesson-done`/`complete` on the last); the journey screen (lesson first, `mode` line above each question, "come back on …" at the end, "Practise more" when the card says `wait`). Replace `mobile/lessonFixture.json` and any local check-up logic. After any error, GET the session or sitting again and continue from `index`. The full contract with real replies is in document 02.

---

## 1. Purpose, ground rules and glossary

*In plain English: this is the single checklist for turning the phone app from a beautiful demo into a real app that parents and children can use without ever opening the website.*

### 1.1 Goal (founder)

A complete, standalone, customer-ready native app for **both parents and children**. The website must not be needed for registration, onboarding, sign-in, learning, practice, assessments, progress, parent reports or account management. Safari/web is acceptable only for temporary developer checks.

### 1.2 Ground rules (non-negotiable)

1. **One backend, one brain.** The server decides content, marking, help, levels, mastery, the Learning Brain, XP, missions and plans. The phone sends what the child did and draws what the server returns. No second learning engine, no answer keys, no sample content in the shipped app (document 05, document 10 rule 4).
2. **No answers before answering.** Question payloads never contain the right answer, marking key, worked step or tutor facts; they arrive only in the reply after the child has finished with the question (`src/practice/session.ts` `practiceView`, `src/diagnosis/checkup.ts` `dxView`).
3. **Children's data (POPIA).** A child is nickname, grade, avatar, PIN, language choices and outfit. Nothing else. No email, password, surname, photo, location, contacts, microphone, advertising IDs, device identifiers, third-party analytics, crash trackers, external fonts or scripts (CLAUDE.md; document 03).
4. **Prototype banner.** Whenever a response carries `showsDraft: true`, the screen shows "Prototype - content not yet teacher-reviewed" (Afrikaans: "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"; source `src/i18n/en.ts`, `src/i18n/af.ts`).
5. **Honest words.** Never "mastered", "struggling", percentages or scores-as-labels for children; "we don't know yet" when evidence is thin; never flag a child from one session (document 05; `src/practice/mastery.ts`).
6. **Rewards.** XP only, small daily cap (50 a day, `src/practice/xp.ts`), cosmetic only, never taken away, nothing to buy, no loss-based streaks, no leaderboards.
7. **Secrets.** Tokens in `expo-secure-store` only. The preview bypass key is never in code, GitHub, `EXPO_PUBLIC_*`, `app.json`, `app.config.*`, `eas.json` or logs (section 11).
8. **Production.** Every mobile route returns 404 in production until the founder approves mobile production (verified: `src/lib/mobile-api.ts` `mobileLearner` and every handler in `src/lib/mobile-device-api.ts` check `getConfig().isProduction`).
9. **Experimental stays off in production.** The teaching engine (journeys) and the next-engine shadow are refused in production by `src/lib/config.ts` (the server will not start with `TEACHING_ENGINE=true` in production).
10. **Requests, not edits.** When the phone needs a backend change, write a request note (document 10, "Hand-off rules"); do not edit files outside `mobile/`.

### 1.3 Glossary

| Term | What it is | Where in code | Scope | Exposed to the phone by |
|---|---|---|---|---|
| **Practice engine** | Question choice, levels (climb/drop), marking, help ladder (hint → try again → explanation + twin → answer), worked steps, tutor steps, "Show me how" examples, XP | `src/practice/session.ts`, `src/practice/activities.ts`, `src/practice/help.ts`, `src/practice/tutor.ts`, `src/practice/levels.ts`, `src/practice/xp.ts` | All grades, all subjects with questions | **Supported now**: `/api/mobile/v1/practice/**` (section 5) |
| **Independence rule** | Each stored answer is "independent" only with no hint, no example, not after help, not familiar | `src/learning/independence.ts` | All | Automatic through the practice routes (`hintShown`, `POST example`) |
| **Mastery** | "Getting started / Building confidence / Strong", "needs practice" only after ≥6 answers over ≥2 sessions; mastery challenge and star | `src/practice/mastery.ts`, `src/practice/activities.ts` | All | Stars and offers via `subjects/{code}`, `topics/{id}`; parent labels need parent routes |
| **Learning Brain** | The cautious "what Learners knows" reasoning over stored answers: levels `not_enough_evidence`, `getting_it`, `can_do_alone`, `remembers_it`; patterns (mix-ups), "how sure", next step; parent report | `src/learning/brain.ts` (`understandSkill`, `nextStep`), `src/learning/fractions-brain.ts` (`fractionsBrain`, `parentFractionsBrain`; `BRAIN_GRADES = [6]`) | Detailed Brain: **Grade 6 fractions only** | **Backend work needed** (parent learning route, section 9) |
| **Diagnosis / check-ups** | Fractions check-up, mix-up (misconception) detection with evidence rules, per-skill plan: lesson → guided practice ("practise with hints") → independent ("practise on my own") → retest ("show what you learnt"), re-check about a week later | `src/diagnosis/checkup.ts` (`startCheckup`, `dxView`, `submitDx`, `submitDxHelp`, `lessonFor`, `completeLesson`, `laterRecheckStatus`), `src/diagnosis/report.ts` (`topicDiagnosis`, `startPlannedStep`, `parentDiagnosis`), `src/diagnosis/evidence.ts` (`RULES`) | Grade 6 fractions | **Backend work needed** (section 6). The topic route only says whether a check-up exists (`activities.checkup`) |
| **Teaching engine / "journey"** (advanced Grade 6 fractions engine, v4.3) | Takes a mix-up the check-up saw and teaches it over several days in **sittings**: explanation A, A, then B; fading help; checks alone; memory (retention) checks ~1 and ~3 weeks later; honest outcome words `alone` / `grown-up` / `not-yet`; optional "extra practice" sittings that are never evidence | `src/learning/engine/sitting.ts` (`journeyCards`, `startSkillSitting`, `startExtraPractice`, `sittingView`, `submitJourneyAnswer`, `submitJourneyHelp`, `finishJourneyLesson`), `src/learning/engine/policy.ts`, `rules.ts`, `sitting-rules.ts`, `store.ts` (`parentJourneys`), `parent-words.ts` (`journeyForParent`), `src/learning/packs/grade6-fractions*.ts` | Grade 6 fractions; **development and preview only** (`TEACHING_ENGINE`, default on outside production, refused in production) | **Backend work needed** (section 7). Web only today: `src/app/kids/journey/actions.ts` |
| **Memory challenge** | Spaced review of objectives practised ≥7 days ago. Review practice, **not** proven retention | `src/practice/activities.ts` (`startMemory`, `dueForMemory`) | All | **Supported now**: `POST practice/memory` |
| **Next-engine shadow** | Comparison-only engine for the parent "Test view" | `src/learning/next/*` | Grade 6 fractions, preview only | Not for the phone |
| **Missions ("Today's adventure")** | Daily plan of steps from mastery, calendar and tests; swap ("something else") max 2 per step; book-revision steps | `src/missions/mission.ts`, `src/missions/plan.ts` | All | **Backend work needed** |
| **Study plan** | Plan before a test from the parent's availability; "Today's session" | `src/lib/study.ts`, `src/lib/study-plan.ts` | All | **Backend work needed** |
| **Practice test / "Where are we?" check** | 20-question test like the real one (incl. written answers marked by the parent), and a short check before a test | `src/exams/practice-test.ts` | All with questions | **Backend work needed** |
| **"Ready for Friday?" / "Help tonight"** | Parent card for an upcoming test; supper-table questions (contains answers: parent only) | `src/exams/ready.ts`, `src/exams/help-tonight.ts`, `src/exams/readiness.ts` | All | **Backend work needed** (parent) |
| **Device token** | Long-lived token for a family device (phone), 32 random bytes, SHA-256 hash stored | `src/lib/family-device.ts`, `src/lib/phone-link.ts` | — | **Supported now** |
| **Session token** | Child session, 2 hours, one child | `src/lib/family-device.ts` (`CHILD_SESSION_MINUTES = 120`) | — | **Supported now** |

### 1.4 Discrepancies between earlier documents and the code (code is right)

| Document | Says | Code says |
|---|---|---|
| 00 "What I found" | 5 mobile routes | 17 route files under `src/app/api/mobile/v1` (section 2) |
| 02, field notes for `topics/{id}` | "Starting an activity needs the practice routes (not built yet)" | Practice routes are built (`src/lib/mobile-practice.ts`); the same document's "Practice" section is correct |
| 11 progress tracker | Phase 5 Practice "☐ (services exist)"; native app HEAD b79c655 | Practice routes exist on `integration`; app HEAD is 682b4c1 |
| 03 "Who logs in" | Phone keeps the device token in memory only | Still true on 682b4c1 (`mobile/MobileAccess.js` keeps tokens in `useRef`) |
| App, `mobile/App.js` "Choose your companion" | Buddy chosen by the child and stored in AsyncStorage | The server's `avatarKey` (set by the parent, `src/lib/learners.ts`) is the child's picture; the cosmetic choice on the server is the **outfit** (hat, background) via `chooseOutfit`. The local companion choice must be replaced (section 8) |

---

## 2. Backend architecture overview

*In plain English: the website and the phone share one server; the phone talks to a small set of "doors" that call the exact same code the website uses.*

- **Framework:** Next.js 16 App Router (`src/app`), TypeScript strict. Server pages and **server actions** (`"use server"` files) serve the website; the phone cannot call server actions, so each phone feature needs a JSON route under `src/app/api/mobile/v1/`.
- **Database:** PostgreSQL through Prisma (`src/db/client.ts`, schema under `prisma/`). Curriculum lives in the database, never in code.
- **Where logic lives:** plain functions taking `(db, learner|parentId, …)`: `src/curriculum/browse.ts`, `src/practice/*`, `src/diagnosis/*`, `src/learning/*`, `src/missions/*`, `src/exams/*`, `src/dashboard/dashboard.ts`, `src/lib/*` (accounts, children, calendar, study, consent, push, devices). Mobile routes are thin adapters over these (document 01).
- **Config:** only through `getConfig()` (`src/lib/config.ts`): `isProduction`, `allowDraftContent`, `teachingEngine`, `push`.
- **Parent auth:** Better Auth (`src/lib/auth.ts`) mounted at `src/app/api/auth/[...all]/route.ts`, cookie sessions, origin/CSRF checks on.
- **Mobile conventions** (document 02): no envelope; `version: 1` on child data and practice replies; errors `{"error": "<reason>"}`; `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` (`mobileJson` in `src/lib/mobile-api.ts`); `Authorization: Bearer <token>` with 32–256 chars `[A-Za-z0-9_-]` (`mobileBearer`); JSON bodies ≤ 2 KB with `Content-Type: application/json` (`mobileBody` in `src/lib/mobile-device-api.ts`).

### 2.1 Every route under `src/app/api/mobile/v1` (all read for this document)

| # | Method | Path (`/api/mobile/v1/…`) | Token | Handler | Purpose |
|---|---|---|---|---|---|
| 1 | POST | `device/link` | none | `linkMobileDevice` (`src/lib/mobile-device-api.ts`) → `redeemLinkCode` (`src/lib/phone-link.ts`) | Redeem a parent's 10-character link code; returns `{deviceToken}` |
| 2 | GET | `device/children` | device | `mobileDeviceChildren` → `childrenForDevice` (`src/lib/family-device.ts`) | "Who is learning?": `{children:[{id,nickname,avatarKey,language}]}` |
| 3 | POST | `session/login` | device | `mobileChildLogin` → `childLogin` | PIN login; returns `{sessionToken, expiresAt}` |
| 4 | POST | `session/logout` | session | `mobileChildLogout` → `endLearnerSession` | End the child session |
| 5 | GET | `profile` | session | inline in `src/app/api/mobile/v1/profile/route.ts` | `{version, profile:{id,nickname,gradeNumber,avatarKey,language,homeLanguage,outfitHat,outfitBackground}, expiresAt}` |
| 6 | GET | `subjects` | session | `mobileSubjects` (`src/lib/mobile-curriculum.ts`) | The child's subjects |
| 7 | GET | `subjects/{code}` | session | `mobileSubject` | Terms, topics, in-class pin, offers, stars |
| 8 | GET | `topics/{topicId}` | session | `mobileTopic` | Objectives and available activities |
| 9 | POST | `practice` | session | `mobileStart("topic")` (`src/lib/mobile-practice.ts`) | Start a round `{topicId, size?: 10|5}` |
| 10 | POST | `practice/quick` | session | `mobileStart("quick")` | Quick challenge `{subjectCode}` |
| 11 | POST | `practice/memory` | session | `mobileStart("memory")` | Memory challenge `{subjectCode}` |
| 12 | POST | `practice/mastery` | session | `mobileStart("mastery")` | Mastery challenge `{topicId}` |
| 13 | POST | `practice/puzzles` | session | `mobileStart("puzzles")` | Puzzles `{topicId}` |
| 14 | GET | `practice/{sessionId}` | session | `mobilePracticeView` | Current question (never its answer), progress, open help |
| 15 | POST | `practice/{sessionId}/answer` | session | `mobileAnswer` | Submit an answer; idempotent replay |
| 16 | POST | `practice/{sessionId}/help` | session | `mobileHelp` | Try after help, or "Show me the answer" |
| 17 | POST | `practice/{sessionId}/example` | session | `mobileExample` | "Show me how" worked example |
| 18 | GET | `practice/quick` | session | `mobileQuickSubjects` | Subjects Quick is offered for (new, 13 Dec) |
| 19 | GET | `practice/open` | session | `mobileOpenPractice` | Unfinished rounds to carry on (new, 13 Dec) |
| 20 | GET | `tests` | session | `mobileTests` (`src/lib/mobile-tests.ts`) | The child's tests and exams for 8 weeks, what can be practised (new, 13 Dec) |
| 21 | POST | `tests` | session | `mobileStartTest` → `startPracticeTest`, `checkOffer` | Start a practice test or "Where are we?" check `{eventId, kind?}` (new) |
| 22 | GET | `tests/{testId}` | session | `mobileTestView` → `testView` | Current question, including written questions (new) |
| 23 | POST | `tests/{testId}/answer` | session | `mobileTestAnswer` → `submitTestAnswer` | Store an answer, no right/wrong yet; idempotent replay (new) |
| 24 | GET | `tests/{testId}/result` | session | `mobileTestResult` → `testResult` | Marks and answers after the last question; written answers may be "waiting" for a parent (new) |
| 25 | GET | `topics/{topicId}/steps` | session | `mobileTopicSteps` (`src/lib/mobile-checkups.ts`) → `topicDiagnosis`, `journeyCards` | Check-up button, next steps, journey cards (Priority 2) |
| 26 | POST | `checkups` | session | `mobileStartCheckup` → `startCheckup` | Start or carry on today's check-up `{topicId}` |
| 27 | POST | `topics/{topicId}/steps` | session | `mobileStartStep` → `startPlannedStep` | Open the next step `{skillId, kind}` (lesson or practice session) |
| 28 | GET | `checkups/{sessionId}` | session | `mobileCheckupView` → `dxView` | Check-up or practice-step question (never its answer), help |
| 29 | POST | `checkups/{sessionId}/answer` | session | `mobileCheckupAnswer` → `submitDx`, `awardSticker` | First try; no right/wrong in check-ups; idempotent replay |
| 30 | POST | `checkups/{sessionId}/help` | session | `mobileCheckupHelp` → `submitDxHelp` | Try after help, or "Show me the answer" |
| 31 | GET | `lessons/{skillId}?way=1\|2` | session | `mobileLesson` → `lessonFor` | Lesson steps with pictures and picture words |
| 32 | POST | `lessons/{skillId}/complete` | session | `mobileLessonDone` → `completeLesson` | Lesson read to the end `{explanation}`; repeat-safe |
| 33 | POST | `journeys` | session | `mobileStartJourney` (`src/lib/mobile-journeys.ts`) → `startSkillSitting` | Teaching journey: today's sitting or carry on (`TEACHING_ENGINE` only) |
| 34 | POST | `journeys/extra` | session | `mobileStartExtraPractice` → `startExtraPractice` | "Practise more" (never evidence) |
| 35 | GET | `journeys/{sessionId}` | session | `mobileJourneyView` → `sittingView`, `lessonFor` | Sitting: lesson, question, help, end |
| 36 | POST | `journeys/{sessionId}/answer` | session | `mobileJourneyAnswer` → `submitJourneyAnswer` | First try; idempotent replay |
| 37 | POST | `journeys/{sessionId}/help` | session | `mobileJourneyHelp` → `submitJourneyHelp` | Try after help |
| 38 | POST | `journeys/{sessionId}/lesson-done` | session | `mobileJourneyLessonDone` → `finishJourneyLesson` | Sitting's lesson read `{explanation}`; repeat-safe |

Other HTTP routes on `integration` (not mobile): `src/app/api/auth/[...all]/route.ts` (Better Auth, website cookies), `src/app/api/health/route.ts`, `src/app/account/children/[childId]/export/route.ts` (POST, same-origin check, parent cookie), `src/app/kids/app.webmanifest/route.ts`.

Tests that already cover the mobile routes (not re-run for this document): `src/lib/mobile-api.test.ts`, `src/lib/mobile-device-api.test.ts`, `src/lib/mobile-curriculum.db.test.ts`, `src/lib/mobile-practice.db.test.ts` (includes "another family's child cannot see or answer it"), `src/lib/mobile-p1.db.test.ts` (Priority 1: every format, no leaks, Afrikaans, drafts off, carrying on, safe starts, practice tests and written answers, another family on every route), `src/app/access-checks.test.ts`.

---

## 3. Authentication

*In plain English: children can already sign in on the phone with a code and a PIN; parents cannot sign in on the phone yet, and parent sign-up on the phone also needs an email service the founder has not chosen.*

### 3.1 Children (no email, no password)

| Item | Status | Detail |
|---|---|---|
| Link a phone with a code | **Supported now** — `src/app/api/mobile/v1/device/link/route.ts`, `src/lib/phone-link.ts` | Code: 10 chars from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (any case, spaces/dashes ignored), valid 10 min, used once (atomic), SHA-256 stored. Parent's consent and each child's consent re-checked at redemption. Errors: 400 `invalid_request`, 400 `bad_code` (wrong, used, expired, consent withdrawn — deliberately indistinguishable), 429 `busy` |
| Who is learning | **Supported now** — `device/children` | Only children chosen for that code, not deleted, consent current |
| PIN login | **Supported now** — `session/login`, `childLogin` in `src/lib/family-device.ts` | Body `{childId: uuid, pin: "dddd"}`. 401 `wrong_pin` + `triesLeft`; 429 `locked` + `until` (5 wrong → 15 min lock, **shared with the website**); 429 `device_busy` (20 PIN tries per device per 15 min); 401 `not_found`; 401 `unauthorized` (bad/revoked device token) |
| Session token | **Supported now** | 2 hours (`CHILD_SESSION_MINUTES`). No refresh endpoint: on 401 go back to the PIN screen (document 03 rule 3). Practice sessions belong to the **child**, not the token, so after a new login `GET practice/{sessionId}` continues the same round (`practiceView(db, learnerId, sessionId)`) |
| Logout | **Supported now** — `session/logout` | Revokes the child session; audit `learner.logout` |
| Revocation | **Supported now** (server) | `revokeDevice` / `revokeAllDevices` (`src/lib/family-device.ts`) revoke device and child sessions; `findDevice` refuses a device whose parent has withdrawn consent. Every route then answers 401 |
| Device token lifetime | Note | The server does not expire device tokens by age (`findDevice` checks only `revokedAt` and consent; the 180 days in `DEVICE_COOKIE_DAYS` is the website cookie only). Keep the token until a 401 |
| Phone forgets itself ("unlink") | **Backend work needed** | `POST device/unlink` (device token) → wrap `revokeDevice` with a device-scoped variant (new small function in `src/lib/family-device.ts` that revokes by token hash) → `{ok:true}`. Proposed already in document 02 |
| Store tokens securely | **App work needed** | 682b4c1 keeps both tokens in memory (`useRef` in `mobile/MobileAccess.js`): the child must re-link after every app restart. Device token → `expo-secure-store`; session token → memory or SecureStore with `expiresAt`. Never AsyncStorage, logs or URLs |
| Audit events | **Supported now** (server) | `device.link_code_created`, `device.linked_with_code`, `device.created`, `device.revoked`, `learner.login`, `learner.login_failed`, `learner.locked`, `learner.logout` (`src/lib/phone-link.ts`, `src/lib/family-device.ts`) |

### 3.2 Parents

| Item | Status | Detail |
|---|---|---|
| Sign-up (web) | Exists on web only (`src/app/signup/page.tsx`, Better Auth `/sign-up/email`) | Requires `acceptTerms: true`, `acceptPrivacy: true`; name never collected; password 10–128 chars, argon2; consent recorded (`giveAccountConsent`); audit `auth.signup`; **email verification required** before sign-in (`requireEmailVerification: true`, link valid 1 hour) |
| Sign-up on phone | **Backend work needed** + **founder decision** | `POST parent/auth/register` `{email, password, acceptTerms: true, acceptPrivacy: true}` → wrap Better Auth `getAuth().api.signUpEmail` (same accounts as the website) → 202 `{status:"check_email"}` whether or not the email exists (no account enumeration). **Blocked:** the shared preview has **no email service** (`src/lib/mail.ts`: "No real email provider has been chosen yet"; `src/db/test-family.ts`: "previews have no email service"), so a new parent can never verify. Email provider = cost decision |
| Email verification | **Backend work needed** | The verification link currently opens the website. Options for a founder decision: (a) the link opens the website's confirmation page, then the parent returns to the app (website then still needed for one step); (b) a universal/app link into the app that calls `POST parent/auth/verify {token}`; (c) a 6-digit email code. Each needs the email service |
| Sign-in on phone | **Backend work needed** | No route exists. Document 03 recommends the Better Auth **Expo plugin** (option B) or the bearer plugin (option A); founder approval needed. Proposed: `POST parent/auth/sign-in {email, password}` → `{parentToken, expiresAt}` (7-day session as the website), 401 `invalid_credentials`, 403 `email_not_verified`, 429 `rate_limited` (Better Auth rule: 5 per minute on `/sign-in/email`). Do **not** call `/api/auth/*` directly from the app: it is built for cookies with origin/CSRF checks (`src/lib/auth.ts`); whether it accepts native requests is **Not verified** |
| Two-step (TOTP) | Exists on web for admins only | Not needed for parents on the phone |
| Sign-out | **Backend work needed** | `POST parent/auth/sign-out` → Better Auth `signOut`; audit `auth.logout` |
| Password reset | **Backend work needed on web and phone** | Not configured at all (`src/lib/auth.ts` has no reset sender). Needs the email service. Required before real families (document 03) |
| Parent re-authentication on a shared phone | **Backend work needed** | `POST parent/reauth {password}` → short-lived unlock; a child PIN must never open the parent area (document 03, "Shared family phone") |
| Consent re-acceptance (new notice version) | **Backend work needed** | `POST parent/consent` → `giveAccountConsent` (`src/lib/consent.ts`), as `acceptConsentAction` in `src/app/account/actions.ts` |

**Parent rate limits and audit** (server, verified in `src/lib/auth.ts`): sign-in 5/min, sign-up 3/min, send-verification 3/min, delete-user 5/min; audit `auth.signup`, `auth.email_verified`, `auth.login`, `auth.login_failed`, `auth.logout`. Every new parent route must keep these by calling Better Auth, never by re-implementing.

---

## 4. Curriculum retrieval

*In plain English: the phone can already ask the server for exactly the subjects, terms, topics and objectives each child should see, in their language, with the same rules as the website.*

| Item | Status | Detail |
|---|---|---|
| Subjects for the signed-in child | **Supported now** — `src/app/api/mobile/v1/subjects/route.ts`, `mobileSubjects` (`src/lib/mobile-curriculum.ts`) → `subjectsForGrade` (`src/curriculum/browse.ts`) | `{version, gradeNumber, subjects:[{code,name}], showsDraft}` |
| Subject page (terms 1–4, topics) | **Supported now** — `subjects/[code]/route.ts`, `mobileSubject` → `topicsForSubject`, `classTopicIds`, `subjectOffers`, `masteryStars` | `{version, subject, inClassTopicId, offers:{quick,memory}, terms:[{number, topics:[{id,title,weeks,inClass,star}]}], showsDraft}`; code must match `^[A-Z0-9_]{2,20}$`, else 404 |
| Topic page (objectives, activities) | **Supported now** — `topics/[topicId]/route.ts`, `mobileTopic` → `topicForLearner`, `hasPracticeQuestions`, `topicContent`, `classTopicIds`, `topicOffers` | `{version, topic:{id,title,subject,term}, objectives:[{id,concept,text,shownInEnglish,afrikaans}], activities:{practice,checkup,mastery,masteryTriedToday,puzzles}, star, inClass, showsDraft}` |
| Grade, EN/AF learning language, Home Language vs First Additional Language, Grade 7 Creative Arts pair, active curriculum version, approval status | **Supported now** (decided on the server by `learnerOptions(learner, allowDraftContent)`) | The phone never filters, translates or reorders curriculum. `shownInEnglish: true` = no official Afrikaans wording yet |
| Prototype banner | **Supported now** (flag) / **App work needed** (banner) | `showsDraft` on subjects, subject, topic, practice view. Production shows approved content only; all content is currently draft (document 11) |
| Mark/unmark "we're doing this in class" | **Backend work needed** | `PUT topics/{topicId}/in-class` → `setClassTopic(db, learner.id, topicId, {…learnerOptions})`; `DELETE topics/{topicId}/in-class` → `clearClassTopic` (`src/lib/class-topics.ts`); reply `{ok:true}` (as `src/app/kids/topics/actions.ts`) |
| Subject artwork | **App work needed** | Choose art by `code`; `name` always text from the server (document 12) |
| Phone screens use these routes | **App work needed** | 682b4c1 uses `mobile/learningPreview.cjs` (Grade 6 visual fixtures; "Never use these to determine curriculum eligibility") and a single `sample-fractions` topic |

Equivalence tests (grades 1–7, both Home Languages, all Grade 7 art pairs, Terms 1–4, drafts on/off, another family) are in `src/lib/mobile-curriculum.db.test.ts` (document 02).

---

## 5. Questions, answers, help and marking

*In plain English: the phone can already run real practice with real marking, hints, worked examples and "try a similar one", and the server never sends the answer early.*

The authoritative contract is **document 02, "Practice (built 13 December 2026)"**. Summary only:

| Item | Status | Detail |
|---|---|---|
| Start a round / quick / memory / mastery / puzzles | **Supported now** — routes 9–13, `mobileStart` | 201 `{version, sessionId, resumed: false}`; 404 `not_available`. **Safe to retry:** the same start within 2 minutes, while the round is untouched, returns that round (200, `resumed: true`). Unfinished rounds: `GET practice/open` |
| Current question | **Supported now** — `GET practice/{id}` | `current: {type: "numeric"|"multiple_choice"|"tap", prompt, choices?, visual, visualText?, level, tap}`; `noHints`, `startWithTutor`, `passMark`, `help`, `xpEarned`, `showsDraft` |
| Multiple choice | **Supported now** | Answer = position `"0"`, `"1"`… |
| Numeric (typed) | **Supported now** | Whole number up to 7 digits, spaces ignored |
| Hand-written "tap" formats | **Supported now** | `choose_one`, `best_explanation`, `word_bank`, `true_false`, `choose_all` ("a,c"), `order`, `match` ("a:1,b:2"), `build_word`, `spell`; marking in `src/questions/formats.ts` (`markAnswer`); 422 `cannot_mark` = not counted, ask again |
| Hint before answering | **Supported now** | Only tap questions carry `tap.hint` (empty when `noHints`). Send `hintShown: true` if opened: the answer becomes "supported", never "independent" |
| "Show me how" worked example | **Supported now** — `POST practice/{id}/example` | Same kind, different numbers, never the child's own question; seen before answering → supported. 404 `not_available` for hand-written questions |
| Step-by-step tutor teaching | **Supported now** | `tutor: [{say, scene, mood?}]` in the answer/help reply (code-made maths only); 10 scene kinds + 1 animation (document 12-C) |
| Wrong first answer → help ladder | **Supported now** — `POST practice/{id}/help` | `help.step: "again"` (`ruledOut`, `hint`, `canShowExample`, `given`) then `help.step: "twin"` (`first` explained + `twin` question); "Show me the answer" = `{index, step, gaveUp: true}`. Help tries never change score, level or XP |
| Answer reveal timing | **Supported now** | Right, or wrong with no help possible: `correctAnswer`, `workedStep`, `tutor`. Wrong with help open: those are `""`/`null` until help is finished |
| Visuals | **Supported now** (data) / **App work needed** (drawing) | `visual` is data with a `kind` (29 kinds, document 12-A); `visualText` is the server's spoken description in the child's language: read it aloud and show it when a kind cannot be drawn yet |
| Idempotent replay | **Supported now** | Same `POST answer` (same `index` and `answer`) → stored result with `replayed: true`, no `xp`, `levelUp: false`. Different answer → 409 `already_answered`. Repeated `POST help` → 409: then `GET practice/{id}`. Concurrent requests are serialised (`writePlan`/`retryOnPlanChange` in `src/practice/session.ts`) |
| Written answers (typed words and sentences) | **Supported now** (13 Dec) — routes 20–24 | Only in practice tests, as on the website (Stage 46). `current.written: {format, prompt, marks, language, maxLength}`; refusals 422 `empty`, `too_long`, `not_allowed`, `long_number`. Short answers marked by the app against the memo; others `markedBy: "waiting"` until a parent checks them (parent route: section 9). Never AI |
| Practice tests and "Where are we?" check | **Supported now** (13 Dec) — routes 20–24 | No right/wrong until the end; result shows given, right answer, worked step, marks. Document 02 |
| Check-up / lesson / journey questions | **Backend work needed** | Separate engine (sections 6–7). Fraction answers like "2 3/4" and "I'm not sure yet" (`notSure`) exist only there |
| Phone uses these routes | **App work needed** | 682b4c1's `mobile/QuestionScreen.js` + `mobile/questionPreview.cjs` and `mobile/model.cjs` hold answer keys and mark on the phone: **delete**, do not connect |

---

## 6. Diagnostic evidence and misconception identification (check-ups)

*In plain English: for Grade 6 fractions the server finds which "mix-up" a child has and plans lessons and checks; since 13 December 2026 the phone can reach all of it (document 02, "Check-ups, next steps and lessons").*

What the server does (all **existing** logic):
- `startCheckup` (`src/diagnosis/checkup.ts`): today's check-up for a topic; an unfinished one is resumed; refuses `done_today`, `not_unlocked`, `not_available`.
- Evidence rules (`src/diagnosis/evidence.ts` `RULES`): a mix-up becomes "likely" only after ≥2 sightings over ≥2 days and ≥2 kinds of question; "some" evidence needs ≥5 answers over ≥2 days; re-check pass 4 of 5; week-later retention re-check after 7 days (earliest 6), 3 questions, pass 2.
- Independent vs assisted: only first tries without hint, example or help count as independent (`src/learning/independence.ts`, `src/learning/brain.ts` `answerIndependence`). Check-ups and retests show **no** right/wrong to the child (`DxAnswerResult.feedback` is null there); guided practice shows feedback and the mix-up explanation.
- One session never labels a child (`src/practice/mastery.ts`, `src/learning/brain.ts`).
- "Never gave up" sticker is awarded when a skill session finishes (`awardSticker` in `src/learning/stickers.ts`, called by `dxAnswerAction`).

| Item | Status | Proposed route (session token) | Wraps |
|---|---|---|---|
| Topic check-up button, next steps, journey cards | **Supported now** (13 Dec) | route 25 `GET topics/{topicId}/steps` (named `steps`, not `diagnosis`: it carries only what the child's panel shows; the full diagnosis is parent-only) | `topicDiagnosis`, `journeyCards`, as `CheckupPanel.tsx` |
| Start check-up | **Supported now** | route 26 `POST checkups {topicId}` → 201, or 200 `resumed: true`; 409 `done_today`/`not_unlocked`; 404 `not_available` | `startCheckup` |
| Start a plan step | **Supported now** | route 27 `POST topics/{topicId}/steps {skillId, kind}` → `{kind: "lesson", skillId, explanation}` or 201 `{kind: "session", sessionId}`; 409 `not_next`, 409 `in_journey` | `startPlannedStep`, `journeySkillIds` |
| Session view | **Supported now** | route 28 `GET checkups/{sessionId}` (+ `visualText`) | `dxView` |
| Answer (+ sticker) | **Supported now** | route 29 `POST checkups/{sessionId}/answer`; 409 `help_open` while help is open | `submitDx`, `awardSticker` |
| Help | **Supported now** | route 30 `POST checkups/{sessionId}/help` | `submitDxHelp` |
| Lesson | **Supported now** | routes 31–32 `GET lessons/{skillId}?way=1\|2`, `POST lessons/{skillId}/complete {explanation}` | `lessonFor`, `completeLesson` |
| Replay of a lost answer | **Supported now** | the same answer again → `replayed: true` with what was recorded; built in the mobile adapter (`replayedCheckupAnswer` in `src/lib/mobile-checkups.ts`), read-only, so the engine is unchanged | — |

**App work needed** (routes exist now): check-up screens with "I'm not sure yet", fraction keypad (whole + fraction), no right/wrong in check-ups, kind end words, sticker moment; replace `mobile/lessonFixture.json`.

---

## 7. Adaptive teaching engine: journeys, re-checks and extra practice

*In plain English: the step-by-step Grade 6 fractions teacher works on the website preview, and since 13 December 2026 on the phone too (document 02, "Teaching journeys"); it stays switched off for real families until the founder approves.*

Key behaviours (verified in the header of `src/learning/engine/sitting.ts`): one journey per mix-up; one engine sitting per day per journey (otherwise "come back tomorrow" or on the memory check's day); right/wrong shown only on practice questions, "thanks" on finding-out questions; memory (retention) checks at about 1 and 3 weeks (`src/learning/engine/rules.ts` `retention`); finished journeys show `alone` / `grown-up` / `not-yet`, never "mastered"; the visit day is the server's South African date, never the phone's; extra practice is never evidence.

| Item | Status | Proposed route (session token; every handler returns 404 unless `getConfig().teachingEngine`) | Wraps |
|---|---|---|---|
| Journey cards (topic) | **Supported now** (13 Dec); home still needs `GET home` | in route 25 `GET topics/{topicId}/steps` → `journeys` | `journeyCards` |
| Start / continue today's sitting | **Supported now** | route 33 `POST journeys {skillId}` → 200 `{version, sessionId}` / 409 `{error:"wait", on}` / 404 | `startSkillSitting` |
| Extra practice sitting | **Supported now** | route 34 `POST journeys/extra {skillId}` (never evidence) | `startExtraPractice` |
| Sitting view (lesson content, question, help, end) | **Supported now** | route 35 `GET journeys/{sessionId}` (lesson content included when the engine asks for it; + `visualText`) | `sittingView`, `lessonFor` |
| Answer | **Supported now** | route 36 `POST journeys/{sessionId}/answer`; 409 `lesson_first`, `help_open` | `submitJourneyAnswer` |
| Help | **Supported now** | route 37 `POST journeys/{sessionId}/help` | `submitJourneyHelp` |
| Lesson finished | **Supported now** | route 38 `POST journeys/{sessionId}/lesson-done {explanation}` (only the explanation the engine asked for) | `finishJourneyLesson` |
| Replay safety | **Supported now** (tested): the same answer again → `replayed: true`; a repeated `lesson-done` → `replayed: true`; the engine checks every change against the journey's own event count, so nothing is counted twice | `src/learning/engine/sitting.ts` |
| Ordinary delayed review for all subjects | **Supported now** — `POST practice/memory` | Review only, never "remembers it" |

---

## 8. XP, rewards, missions and activities

*In plain English: XP and level-ups already come back from practice; the outfit shop, stickers, missions and the home screen still need doors.*

| Item | Status | Detail / proposal |
|---|---|---|
| XP per round, daily cap | **Supported now** — in answer reply `xp:{earned, reachedDailyCap}` and `xpEarned` in the session view | 10 per finished round, 5 quick challenge, 5 weak topic improved, 10 mission bonus, cap 50 per SA day (`src/practice/xp.ts`). Never taken away |
| Level-up | **Supported now** — `levelUp: true` | Celebrate; no penalty for dropping |
| XP total and next unlock | **Backend work needed** | in `GET home`: `totalXp` (`src/practice/session.ts`), `nextUnlock` (`src/lib/outfits.ts`) |
| Dress-up (hats, backgrounds unlocked by XP) | **Backend work needed** | `GET outfit` → `{version, xp, hats:[{key,label,xp,unlocked}], backgrounds:[…], chosen:{hat,background}}`; `PUT outfit {hat?, background?}` → `chooseOutfit` (`src/lib/choose-outfit.ts`; 409 `locked` on `LockedItemError`). Item lists from `src/lib/outfits.ts` |
| Buddy / avatar | **Supported now** (read: `avatarKey` in `device/children` and `profile`) / **App work needed** | The parent chooses the avatar (one of 10 keys in `src/lib/avatars.ts`). Replace the local AsyncStorage "Choose your companion" in `mobile/App.js`; changing the avatar is a parent action (section 9) |
| "Never gave up" sticker | **Backend work needed** | returned by `POST checkups/{id}/answer` when awarded; `GET stickers` → `stickerCount` (`src/learning/stickers.ts`). Cosmetic, no XP, not in reports |
| Today's adventure (missions) | **Backend work needed** | `GET mission` → `todaysMission` (`src/missions/mission.ts`) (null when the parent turned missions off); `POST mission/steps/{index}/start` → `startStep` → `{to:"session", sessionId}` / `{to:"topic", topicId}` / `{to:"study"}`; `POST mission/steps/{index}/swap` → `swapStep`; `POST mission/steps/{index}/book-done` → `markBookStepDone`; `GET mission/end` → `missionEnd`; step reactions via `roundInMission`/`stepReaction` |
| Home screen | **Backend work needed (P0)** | `GET home` → `{version, xp, nextUnlock, subjects, inClass, carryOn, nextSteps, journeys, mission|null, todaySession|null, calendarSoon, showsDraft}` wrapping exactly what `src/app/kids/home/page.tsx` calls: `totalXp`, `subjectsForGrade`, `classTopicsForLearner`, `checkupTopicIds`+`topicDiagnosis`, `journeyCards`, `childCalendar`+`isReminderDue`, `todaysSession`, `todaysMission` |
| Quick challenge picker | **Supported now** (13 Dec) | `GET practice/quick` → `{version, subjects:[{code, name}], showsDraft}` from `quickSubjects` (`src/practice/activities.ts`), as `src/app/kids/quick/page.tsx`; start with `POST practice/quick` |
| Memory, mastery, puzzles | **Supported now** (start routes) | Show only when `offers`/`activities` say so |
| Learners World, Homework Helper | Not built on the server | Phases 14/14b (document 11); camera/photos need a lawyer decision. Keep placeholders honest |

---

## 9. Parent features

*In plain English: everything a parent does today happens on the website; the phone needs a parent area with its own sign-in, and each website parent page needs a matching door.*

All proposed parent routes live under `/api/mobile/v1/parent/…`, use a **parent token** (section 3.2), are refused in production like the child routes, and **scope every query by the signed-in parent** by calling the same functions the website calls (they already take `parentId` and throw `ChildNotFoundError` for another family's child). A child session token must never work on a parent route (test required).

| Feature | Status | Proposed route | Wraps (existing) |
|---|---|---|---|
| Family dashboard (children, minutes, last active, XP, upcoming tests, consents, devices) | **Backend work needed** | `GET parent/overview` | `familyOverview` (`src/dashboard/dashboard.ts`), `familyCalendar`, `listAccountConsents`, `listDevices`, `upcomingReady` |
| Child progress report (topics, levels, recent activity, worth practising, answers to check) | **Backend work needed** | `GET parent/children/{id}/progress` | `childProgress`, `answersToCheck`, `checkupTopicIds`, `classTopicsForLearner`, `missionsOn` |
| "What Learners knows" (Brain) + journeys + check-up report | **Adapter ready and tested (13 Dec); route waits for parent sign-in (D2)** | `GET parent/children/{id}/learning` (one route for all three) | `parentLearningInsights` (`src/lib/mobile-parent-insights.ts`) over `parentDiagnosis`, `parentFractionsBrain`, and (only if `teachingEngine`) `parentJourneys` + `journeyForParent` |
| Practice tests list / report | **Backend work needed** | `GET parent/children/{id}/tests`, `GET …/tests/{testId}`, `DELETE …/tests/{testId}` | `practiceTestsForParent`, `practiceTestReport`, `deletePracticeTest` (`src/exams/practice-test.ts`) |
| Mark written answers (parent ticks memo points) | **Backend work needed** | `POST parent/children/{id}/tests/{testId}/check {index, ticked:[…]}` | `checkTestAnswer` |
| Calendar (family) | **Backend work needed** | `GET parent/calendar?from&to`; `POST parent/children/{id}/events`; `PUT/DELETE parent/events/{eventId}`; `PUT parent/events/{eventId}/done {done}`; `GET parent/children/{id}/event-choices` | `familyCalendar`, `createEvent`, `updateEvent`, `deleteEvent`, `setDoneByParent`, `getEvent`, `eventFormChoices` (`src/lib/calendar.ts`) |
| "Ready for Friday?" + "Help tonight" | **Backend work needed** | `GET parent/events/{eventId}/ready` (parent only: contains answers) | `readyForTest` (`src/exams/ready.ts`, includes `helpTonight`) |
| Study plan (availability, days) | **Backend work needed** | `GET parent/children/{id}/plan`; `PUT …/plan/availability`; `PUT …/plan/days/{day}` | `studyPlanForParent`, `saveAvailability`, `setStudyDay` (`src/lib/study.ts`) |
| Missions on/off and history | **Backend work needed** | `GET/PUT parent/children/{id}/missions` | `missionsForParent`, `setMissionsOn` |
| Class-this-week picker | **Backend work needed** | `GET/PUT parent/children/{id}/class-topics` | `classTopicChoices`, `saveClassTopicChoices` (`src/lib/class-topics.ts`) |
| Add child (nickname, grade, avatar, language, Home Language, Grade 7 art forms, PIN) | **Backend work needed** | `POST parent/children` | `createChild` (`src/lib/learners.ts`, schemas `ChildDetailsSchema`, `NewPinSchema`; records child consent and audit) |
| Edit child / language choices | **Backend work needed** | `PUT parent/children/{id}` | `updateChild` |
| PIN reset (also unlocks) | **Backend work needed** | `POST parent/children/{id}/pin {pin, pinConfirm}` | `resetChildPin` |
| Delete child (type nickname to confirm) | **Backend work needed** | `DELETE parent/children/{id} {confirmName}` | `deleteChild` (`src/lib/child-data.ts`) |
| Export child data | **Backend work needed** | `POST parent/children/{id}/export` → JSON (rate limit `exportPerParent` 10/h, consent check) | `exportChildData`, `hitRateLimit` (as `src/app/account/children/[childId]/export/route.ts`) |
| Link a child's phone (code + QR) | **Backend work needed (P0)** | `POST parent/link-codes {childIds}` → `{code, formatted, expiresAt}` (QR drawn by the app) | `createLinkCode`, `formatLinkCode` (`src/lib/phone-link.ts`) |
| Use this phone for my children (shared device) | **Backend work needed** | `POST parent/devices/this` → `{deviceToken}` | `createFamilyDevice` (`src/lib/family-device.ts`); requires parent re-auth to return (section 3.2) |
| Linked phones list / remove | **Backend work needed** | `GET parent/devices`; `DELETE parent/devices/{deviceId}` | `listDevices`, `revokeDevice` |
| Notifications settings | **Backend work needed** | `GET/PUT parent/notifications`; `PUT parent/devices/{id}/notify` | `notificationSettings`, `saveNotificationSettings`, `setDeviceNotify` (`src/lib/push.ts`) |
| Push to the phone | **Backend work needed + founder decision** | Web push exists (`src/lib/push.ts`, `src/notifications/notify.ts`, VAPID). Native push would be new: Expo push service (third party relaying to Apple/Google), a schema change for push tokens, data-inventory update, privacy review |
| Consent record / withdraw | **Backend work needed** | `GET parent/consents`; `POST parent/consent/withdraw` (revokes all devices and signs out) | `listAccountConsents`, `withdrawAccountConsent` (`src/lib/consent.ts`) |
| Delete account (password required) | **Backend work needed** | `POST parent/account/delete {password}` | Better Auth `deleteUser` with `beforeDelete: removeFamilyData` (`src/lib/auth.ts`, `src/lib/account-deletion.ts`) |
| Privacy notice and terms | **App work needed** | Static pages `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`; show in-app (bundled copy with version, or a read-only route; founder/lawyer to confirm) |

POPIA on the phone: no third-party analytics, trackers or crash reporters; fonts bundled (Nunito Sans; 682b4c1 uses `@expo-google-fonts/nunito-sans`, which ships font files inside the npm package so they are bundled at build time — confirm no runtime download); every on-device item listed in `docs/data-inventory.md` (device token, session token, cached data, unsent answers).

---

## 10. Errors, loading, offline and session recovery

*In plain English: the phone must never lose a child's answer or give XP twice when the signal drops, and it must store only two tokens, safely.*

| Rule | Status |
|---|---|
| Status codes and `{error}` reasons per route (document 02) | **Supported now** |
| Check the HTTP status **before** parsing JSON; treat non-JSON (e.g. a Vercel protection HTML page) as `preview_locked`/`network` | **App work needed**: `mobile/mobileApi.cjs` calls `response.json()` first |
| Request timeout (e.g. 15 s with `AbortController`) | **App work needed** (none today) |
| 401 → back to PIN screen (child) or parent sign-in; never loop | **App work needed** |
| 429 `locked` → show `until`; `device_busy`/`busy` → "try again later" | **App work needed** (messages partly exist in `mobile/MobileAccess.js`) |
| Answer retries: resend the **same** body; `replayed: true` is success | **Supported now** |
| After any network error during practice: `GET practice/{sessionId}`, continue from `index` and `help` | **Supported now** |
| Safe retry of start routes | **Supported now** (13 Dec), without a header or schema change: a start repeated within 2 minutes while the round (or practice test) is untouched returns the same id with 200 and `resumed: true`. On a start timeout, resend the same start once |
| Carry on after the app was closed | **Supported now**: `GET practice/open` (unfinished rounds, last 7 days) and `openTestId` / `check.continueTestId` in `GET tests` |
| Persist on device | **App work needed**: device token (SecureStore), current child session token + `expiresAt` (memory or SecureStore), open `sessionId` (non-secret, may be AsyncStorage), nothing else about the child |
| Offline practice | Not built: **Backend work needed (P2)**, document 06 (provisional marking, `sync/batch`, offline answers never independent evidence; needs a schema decision) |
| Loading/empty states | **App work needed**: skeletons; honest empty states when `subjects` is empty or `not_available` |

---

## 11. Secure preview connectivity and environment configuration

*In plain English: the phone talks to the shared test server through a secret door key that only the founder types into the phone, and that key must never end up in the code or the app store version.*

Source of truth: document 03, "Shared preview protection" (founder decision A).

1. **API address.** `EXPO_PUBLIC_LEARNERS_API_URL` holds only the server address (public by design). `createMobileApi` accepts only `https://host[:port]`. The current workflow `.github/workflows/mobile-preview.yml` does **not** set it (verified: no `EXPO_PUBLIC` anywhere in `.github/`), so preview builds show "backend not connected". Per document 10 item 9, the tester types the address into the Preview connection screen; alternatively the founder sets a GitHub Actions **variable** (not a secret, not in a file) for the address only. The address is not written in the repository (document 02).
2. **Bypass key.** Typed by the founder into a developer-only **"Preview connection"** screen; stored with `expo-secure-store`; sent as `x-vercel-protection-bypass` on every request; never logged; error messages never include headers. Never in GitHub, `EXPO_PUBLIC_*`, `app.json`, `app.config.*`, `eas.json`, workflow files or Actions secrets that feed the app build. `scripts/preview-secret.test.ts` on `integration` fails CI if a key or `EXPO_PUBLIC_…BYPASS` appears in committed files.
3. **Excluded from store builds.** Gate the screen and the header code behind a **compile-time, non-secret** flag, e.g. `EXPO_PUBLIC_PREVIEW_TOOLS=1` set only in the preview/development build profile (Expo inlines `EXPO_PUBLIC_*` at build time, so `if (process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1") require("./PreviewConnection")` is removed by the minifier in production). Add a test that exports the production bundle and asserts it contains neither `x-vercel-protection-bypass` nor the Preview connection screen.
4. **https only** (already enforced). Local development over http needs a development-only override compiled out of release builds (document 03).
5. **Production backend.** Every mobile route answers 404 `not_found` while `isProduction` (verified in `src/lib/mobile-api.ts` and `src/lib/mobile-device-api.ts`). Enabling mobile production is a founder decision.
6. **Data.** The shared preview database is outside South Africa: only made-up data (the synthetic test family). Real families require South African hosting first (CLAUDE.md).
7. **Branch hygiene.** The phone branch must not run the old database-reset build script (document 13, done in 3ec8c7d) and should take the `integration` fixes at the next approved sync (document 09).

---

## 12. Complete feature-parity audit

*In plain English: this table lists every screen of the website and says whether the phone can already get its data from the server and whether the phone app already has it.*

Method: every `page.tsx` under `src/app` (44 files) and every server action / route they use was listed (`find src/app -name page.tsx`, `grep "use server"`). Phone status is for `origin/learners-mobile-development` at 682b4c1. "Backend for phone": **S** = Supported now (route path), **B** = Backend work needed (proposed route).

### 12.1 Child (Learner Portal)

| # | Feature | Web location | Audience | Backend for phone | Phone (682b4c1) | Dependencies / notes |
|---|---|---|---|---|---|---|
| C1 | Enter link code | `src/app/kids/link/page.tsx`, `kids/link/actions.ts` (`redeemLinkCode`) | Child/parent | **S** `POST device/link` | Done | Token held in memory only (App work: SecureStore) |
| C2 | Who is learning? | `src/app/kids/page.tsx` (`childrenForDevice`) | Child | **S** `GET device/children` | Done | |
| C3 | PIN login | `src/app/kids/[childId]/page.tsx`, `kids/actions.ts` (`childLogin`) | Child | **S** `POST session/login` | Done | Lock/`triesLeft` messages partly done |
| C4 | Switch child / sign out | `kids/actions.ts` (`switchChildAction`) | Child | **S** `POST session/logout` | Done | |
| C5 | Profile (nickname, grade, avatar, outfit) | layout/header of kids pages | Child | **S** `GET profile` | Done (shown after login only) | Home still shows demo "Thabo" |
| C6 | Home: subjects list | `src/app/kids/home/page.tsx` (`subjectsForGrade`) | Child | **S** `GET subjects` | Sample only | `learningPreview.cjs` |
| C7 | Home: XP, next unlock, in-class topics, carry-on card, next steps, journeys, calendar soon, today's session | `kids/home/page.tsx` | Child | **B** `GET home` | Sample only | `AdventureHome.js` + `daily.cjs` |
| C8 | Home: daily reminder opt-in | `kids/home/page.tsx`, `account/notifications/actions.ts` (`addDevicePhoneAction`) | Child (parent-enabled) | **B** native push registration | Missing | Native push decision |
| C9 | Subject page (terms, topics, stars, offers) | `src/app/kids/subjects/[code]/page.tsx` | Child | **S** `GET subjects/{code}` | Sample only | |
| C10 | Topic page (objectives, activities) | `src/app/kids/topics/[topicId]/page.tsx` | Child | **S** `GET topics/{topicId}` | Sample only | One `sample-fractions` topic |
| C11 | Mark/unmark in class | `kids/topics/actions.ts` (`setClassTopic`, `clearClassTopic`) | Child | **B** `PUT/DELETE topics/{id}/in-class` | Missing | |
| C12 | Check-up panel on topic (plan steps, journey cards, re-check) | `kids/checkup/CheckupPanel.tsx` (`topicDiagnosis`, `journeyCards`) | Child | **B** `GET topics/{id}/diagnosis` | Missing | Grade 6 fractions |
| C13 | Practice round | `src/app/kids/practice/[sessionId]/page.tsx`, `kids/practice/actions.ts` (`startPractice`, `submitAnswer`, `submitHelp`, `tutorExample`) | Child | **S** `POST practice`, `GET practice/{id}`, `/answer`, `/help`, `/example` | Sample only | Local marking in `QuestionScreen.js` to delete |
| C14 | Quick challenge picker | `src/app/kids/quick/page.tsx` (`quickSubjects`) | Child | **S** `GET practice/quick`, `POST practice/quick` (13 Dec) | Missing | |
| C15 | Memory challenge | `kids/practice/actions.ts` (`startMemory`) | Child | **S** `POST practice/memory` | Missing | |
| C16 | Mastery challenge | `kids/practice/actions.ts` (`startMastery`) | Child | **S** `POST practice/mastery` | Missing | |
| C17 | Puzzles | `kids/practice/actions.ts` (`startPuzzles`) | Child | **S** `POST practice/puzzles` | Missing | |
| C18 | Check-up session (incl. guided/independent/retest) | `src/app/kids/checkup/[sessionId]/page.tsx`, `kids/checkup/actions.ts` (`startCheckup`, `startPlannedStep`, `submitDx`, `submitDxHelp`) | Child | **B** `POST checkups`, `POST topics/{id}/steps`, `GET checkups/{id}`, `/answer`, `/help` | Missing | Replay rule needed |
| C19 | "Never gave up" sticker | `kids/checkup/actions.ts` (`awardSticker`), `components/kids/NeverGaveUpSticker.tsx` | Child | **B** in check-up answer reply; `GET stickers` | Missing | |
| C20 | Lesson (explanation 1/2) | `src/app/kids/lesson/[skillId]/page.tsx` (`lessonFor`, `completeLesson`) | Child | **B** `GET lessons/{skillId}`, `POST …/complete` | Sample only | `lessonFixture.json` copied FR6-EQUIV lessons |
| C21 | Teaching journey sitting (+ its lesson) | `src/app/kids/journey/[sessionId]/page.tsx`, `kids/journey/actions.ts` | Child | **B** `POST journeys`, `GET journeys/{id}`, `/answer`, `/help`, `/lesson-done` | Missing | `TEACHING_ENGINE`, preview only |
| C22 | Extra practice sitting | `kids/journey/actions.ts` (`startExtraPractice`) | Child | **B** `POST journeys/extra` | Missing | Never evidence |
| C23 | Today's adventure (mission) | `src/app/kids/mission/page.tsx`, `kids/mission/actions.ts` (`startStep`, `swapStep`, `markBookStepDone`) | Child | **B** `GET mission`, `POST mission/steps/{i}/start|swap|book-done`, `GET mission/end` | Sample only | `daily.cjs` holds answers: delete |
| C24 | Today's study session | `src/app/kids/study/page.tsx`, `kids/study/actions.ts` (`todaysSession`, `markBookDayDone`) | Child | **B** `GET study/today`, `POST study/book-done` | Missing | Placeholder tile |
| C25 | Child calendar | `src/app/kids/calendar/page.tsx`, `kids/calendar/actions.ts` (`childCalendar`, `setDoneByChild`) | Child | **B** `GET calendar?from&to`, `PUT calendar/{eventId}/done` | Missing | |
| C26 | Practice test and "Where are we?" check | `src/app/kids/test/[testId]/page.tsx`, `kids/test/actions.ts` (`startPracticeTest`, `checkOffer`, `testView`, `submitTestAnswer`, `testResult`) | Child | **S** `GET/POST tests`, `GET tests/{id}`, `POST tests/{id}/answer`, `GET tests/{id}/result` (13 Dec) | Missing | Exam Centre placeholder; written answers ≤300 chars |
| C27 | Dress-up (hats, backgrounds) | `src/app/kids/dress-up/page.tsx`, `kids/dress-up/actions.ts` (`chooseOutfit`) | Child | **B** `GET/PUT outfit` | Sample only | Local companion picker conflicts with server `avatarKey` |
| C28 | PWA manifest | `src/app/kids/app.webmanifest/route.ts` | — | Not needed | n/a | |

### 12.2 Parent (Parent Portal) and public pages

| # | Feature | Web location | Audience | Backend for phone | Phone (682b4c1) | Dependencies / notes |
|---|---|---|---|---|---|---|
| P1 | Landing page | `src/app/page.tsx` | Public | Not needed (app welcome screen) | Missing | |
| P2 | Sign-up with consent | `src/app/signup/page.tsx` (Better Auth) | Parent | **B** `POST parent/auth/register` | Missing | Email service decision |
| P3 | Email verification | Better Auth link (`src/lib/auth.ts`) | Parent | **B** `POST parent/auth/verify` or link flow | Missing | Email service decision |
| P4 | Sign-in | `src/app/login/page.tsx` | Parent | **B** `POST parent/auth/sign-in` | Missing | Auth mechanism decision (document 03) |
| P5 | Sign-out | `account/actions.ts` (`logoutAction`) | Parent | **B** `POST parent/auth/sign-out` | Missing | |
| P6 | Password reset | none (not built on web) | Parent | **B** web + phone | Missing | Email service decision |
| P7 | Accept updated notice | `src/app/consent/page.tsx`, `account/actions.ts` (`acceptConsentAction`) | Parent | **B** `POST parent/consent` | Missing | |
| P8 | Family dashboard | `src/app/account/page.tsx` | Parent | **B** `GET parent/overview` | Missing | |
| P9 | Add child | `src/app/account/children/new/page.tsx`, `children/actions.ts` (`createChild`) | Parent | **B** `POST parent/children` | Missing | |
| P10 | Edit child, languages, PIN reset | `src/app/account/children/[childId]/edit/page.tsx` (`updateChild`, `resetChildPin`) | Parent | **B** `PUT parent/children/{id}`, `POST …/pin` | Missing | |
| P11 | Child progress | `src/app/account/children/[childId]/page.tsx` | Parent | **B** `GET parent/children/{id}/progress` | Missing | |
| P12 | What Learners knows + journeys | `src/app/account/children/[childId]/learning/page.tsx` | Parent | **B** `GET parent/children/{id}/learning` | Missing | Journeys only where engine on |
| P13 | Check-up report | `src/app/account/children/[childId]/checkup/page.tsx` | Parent | **B** `GET parent/children/{id}/checkups` | Missing | |
| P14 | Class this week | `src/app/account/children/[childId]/class/page.tsx` | Parent | **B** `GET/PUT parent/children/{id}/class-topics` | Missing | |
| P15 | Missions on/off, history | `src/app/account/children/[childId]/missions/page.tsx` | Parent | **B** `GET/PUT parent/children/{id}/missions` | Missing | |
| P16 | Practice tests list | `src/app/account/children/[childId]/tests/page.tsx` | Parent | **B** `GET parent/children/{id}/tests`, `DELETE …/{testId}` | Missing | |
| P17 | Test report + mark written answers | `src/app/account/children/[childId]/tests/[testId]/page.tsx` (`practiceTestReport`, `checkTestAnswer`) | Parent | **B** `GET …/tests/{testId}`, `POST …/check` | Missing | |
| P18 | Delete child | `src/app/account/children/[childId]/delete/page.tsx` (`deleteChild`) | Parent | **B** `DELETE parent/children/{id}` | Missing | |
| P19 | Export child data | `src/app/account/children/[childId]/export/route.ts` | Parent | **B** `POST parent/children/{id}/export` | Missing | |
| P20 | Family calendar | `src/app/account/calendar/page.tsx` | Parent | **B** `GET parent/calendar` | Missing | |
| P21 | Add event | `src/app/account/calendar/add/[childId]/page.tsx` (`createEvent`) | Parent | **B** `POST parent/children/{id}/events` | Missing | |
| P22 | Edit/delete/done event | `src/app/account/calendar/event/[eventId]/page.tsx` | Parent | **B** `PUT/DELETE parent/events/{id}`, `PUT …/done` | Missing | |
| P23 | Ready for Friday + Help tonight | `src/app/account/calendar/event/[eventId]/ready/page.tsx` (`readyForTest`) | Parent | **B** `GET parent/events/{id}/ready` | Missing | Contains answers: parent token only |
| P24 | Study plan settings | `src/app/account/calendar/plan/[childId]/page.tsx` | Parent | **B** `GET/PUT parent/children/{id}/plan…` | Missing | |
| P25 | Link a child's phone (code + QR) | `src/app/account/phones/new/page.tsx`, `phones/actions.ts` (`createLinkCode`) | Parent | **B** `POST parent/link-codes` | Missing | Today the website is required here |
| P26 | Linked phones list / remove | `account/page.tsx` + `children/actions.ts` (`listDevices`, `revokeDevice`) | Parent | **B** `GET parent/devices`, `DELETE …/{id}` | Missing | |
| P27 | Use this phone for my children | `children/actions.ts` (`setUpDeviceAction`) | Parent | **B** `POST parent/devices/this` + `POST parent/reauth` | Missing | |
| P28 | Notification settings, phone push | `src/app/account/notifications/page.tsx`, `notifications/actions.ts` | Parent | **B** `GET/PUT parent/notifications`, native push | Missing | Native push decision |
| P29 | Consents shown / withdraw | `account/page.tsx`, `account/actions.ts` (`withdrawConsentAction`) | Parent | **B** `GET parent/consents`, `POST parent/consent/withdraw` | Missing | |
| P30 | Delete account | `src/app/account/delete/page.tsx`, `account/actions.ts` (`deleteAccountAction`) | Parent | **B** `POST parent/account/delete` | Missing | |
| P31 | Privacy notice | `src/app/privacy/page.tsx` | Public | App work (bundled/read-only) | Missing | Lawyer/founder |
| P32 | Terms | `src/app/terms/page.tsx` | Public | App work (bundled/read-only) | Missing | Lawyer/founder |

### 12.3 Admin (out of scope for the phone)

| # | Feature | Web location | Note |
|---|---|---|---|
| A1 | Content overview and status changes | `src/app/admin/page.tsx`, `admin/actions.ts` (`changeStatusAction`) | Out of scope: admins use the website (2-step required) |
| A2 | Topic review | `src/app/admin/topics/[topicId]/page.tsx` | Out of scope |
| A3 | Admin two-step setup | `src/app/admin/two-step/page.tsx` | Out of scope |

### 12.4 Counts (rows above, excluding admin)

60 audited rows = 28 child (C1–C28) + 32 parent/public (P1–P32).

| Measure | Child | Parent/public | Total | Rows |
|---|---|---|---|---|
| Backend: **Supported now** | 14 | 0 | **14** | C1–C6, C9, C10, C13–C17, C26 |
| Backend: **Backend work needed** | 13 | 29 | **42** | C7, C8, C11, C12, C18–C25, C27; P2–P30 |
| App work only (no route needed) | 0 | 2 | **2** | P31, P32 |
| Not needed on the phone | 1 | 1 | **2** | C28, P1 |
| Phone 682b4c1: **Done** | 5 | 0 | **5** | C1–C5 |
| Phone 682b4c1: **Sample only** | 8 | 0 | **8** | C6, C7, C9, C10, C13, C20, C23, C27 |
| Phone 682b4c1: **Missing** | 14 | 32 | **46** | all other rows except C28 (n/a) |

Of the 14 supported rows, 9 are **App work needed** (route exists, phone does not use it yet): C6, C9, C10, C13–C17, C26. Every parent feature needs new backend routes: **no parent feature can be done natively today.**

### 12.5 Consolidated list of NEW endpoints (prefix `/api/mobile/v1/`)

**P0 — a child learns end-to-end and a parent sees progress, natively**

| Group | Endpoints | Wraps |
|---|---|---|
| Home | `GET home` | `src/app/kids/home/page.tsx` services (section 8) |
| Curriculum | `PUT/DELETE topics/{id}/in-class` | `src/lib/class-topics.ts` |
| ~~Check-ups and lessons~~ | **Built 13 December 2026** (routes 25–32) | `src/lib/mobile-checkups.ts` |
| ~~Journeys (preview only)~~ | **Built 13 December 2026** (routes 33–38) | `src/lib/mobile-journeys.ts` |
| Parent auth | `POST parent/auth/sign-in`, `POST parent/auth/sign-out`, `POST parent/reauth`; `POST parent/auth/register` + `verify` (blocked by email decision) | `src/lib/auth.ts` (Better Auth) |
| Parent onboarding | `POST parent/children`, `POST parent/link-codes`, `POST parent/devices/this` | `src/lib/learners.ts`, `src/lib/phone-link.ts`, `src/lib/family-device.ts` |
| Parent progress | `GET parent/overview`, `GET parent/children/{id}/progress`, `GET parent/children/{id}/learning` (adapter built: `src/lib/mobile-parent-insights.ts`; also covers check-ups) | `src/dashboard/dashboard.ts`, `src/learning/fractions-brain.ts`, `src/learning/engine/store.ts`, `src/diagnosis/report.ts` |
| Device | `POST device/unlink` | `src/lib/family-device.ts` |

**P1 — full parity for everyday family use**

Child: `GET/PUT outfit`; `GET stickers`; `GET mission`, `POST mission/steps/{i}/start|swap|book-done`, `GET mission/end`; `GET study/today`, `POST study/book-done`; `GET calendar`, `PUT calendar/{id}/done`; (practice tests, the Quick list and safe starts were built on 13 December 2026).
Parent: `PUT parent/children/{id}`, `POST …/pin`, `DELETE parent/children/{id}`, `POST …/export`; `GET/PUT …/class-topics`; `GET/PUT …/missions`; `GET …/tests`, `GET/DELETE …/tests/{testId}`, `POST …/check`; `GET parent/calendar`, event create/update/delete/done, `GET parent/events/{id}/ready`; study plan routes; `GET parent/devices`, `DELETE parent/devices/{id}`; `GET parent/consents`, `POST parent/consent`, `POST parent/consent/withdraw`; `POST parent/account/delete`; `GET/PUT parent/notifications` (settings only); password reset (needs email).

**P2 — later**

Native push registration and delivery (Expo push), child reminders; offline `sync/batch` and content packs (documents 04, 06); `X-Learners-App`/426 `update_required`, `ETag`; entitlements/subscriptions (Phase 15b); a server strings endpoint if shared EN/AF wording is to be fetched rather than bundled.

### 12.6 Integration dependencies needing founder decisions

| # | Dependency | Why | Note |
|---|---|---|---|
| D1 | **Email provider** | Sign-up verification, password reset, "existing account" notice | Cost decision; prefer free tier for development |
| D2 | **Parent auth mechanism on the phone** | Better Auth Expo plugin (recommended in document 03) vs bearer plugin | Security review; may touch auth config |
| D3 | **Native push** | Expo push service is a third party relaying to Apple/Google; needs schema change (push tokens), data-inventory and privacy review | Cost/privacy/lawyer |
| D4 | **App-store accounts** | Apple Developer Program and Google Play Console accounts; EAS build plan | Costs; Play "Data safety" and Families policy need a lawyer |
| D5 | **South African hosting before real families** | CLAUDE.md rule | Cost; database and app server |
| D6 | **Shared preview database and Vercel bypass key** | Preview connectivity (documents 02, 03, 07) | Founder creates them; never pasted in chat |
| D7 | **Teaching engine in production** | Journeys are refused in production | Separate approval; phone must hide journeys when the server says off |
| D8 | **Teacher approval of content** | Production shows approved content only; all is draft | Gates launch |
| D9 | **Enable mobile routes in production** | All return 404 in production today | Approval |
| D10 | **Schema changes** | Push tokens, offline evidence origin (document 05), possibly `clientRequestId` | Each needs approval and `docs/data-inventory.md` |
| D11 | **Subscriptions / entitlements** | Phase 15b; app-store billing rules | Provider, pricing, legal |
| D12 | **Crash reporting** | Not allowed without decision | Privacy/cost |

---

## 13. Current phone app inventory (682b4c1)

*In plain English: apart from signing in, everything the child sees in the phone app today is made-up demo content that must be replaced by the real server data.*

86 files under `mobile/` (read with `git show`/`git ls-tree`). Images under `mobile/assets/` (mascots, `adventure/`, `subjects/`, `worlds/`; `.webp`) are artwork and stay.

| File | Data source | What must happen |
|---|---|---|
| `index.js` | — | Keep |
| `App.js` | **Sample**: `model.cjs` questions and centres, demo profile `demo-learner-1`, name "Thabo", grade picker, AsyncStorage companion | Replace with real navigation: link → children → PIN → home from `GET home`; remove inline sample practice and grade picker; companion → server `avatarKey`/outfit |
| `MobileAccess.js` | **Real API** (`mobileApi.cjs`: link, children, login, profile, logout); tokens in memory | Move tokens to SecureStore; this becomes the real entry flow; add Preview connection (dev builds only) |
| `mobileApi.cjs` | **Real API** client (https only, `redirect: "error"`, `credentials: "omit"`, Bearer) | Add timeout, status-before-JSON, bypass header (dev only), all new routes; never log headers |
| `AdventureHome.js` | **Sample**: `daily.cjs` missions, AsyncStorage "done" flags | Drive from `GET home` / `GET mission` |
| `AdventureHeader.js`, `Mascot.js`, `mascotAssets.js`, `LearningMotion.js` | Presentation | Keep |
| `LearningCentre.js` | **Sample**: `learningPreview.cjs` | Use `GET subjects`, `GET subjects/{code}`, `GET topics/{id}`; prototype banner |
| `SubjectCarousel.js`, `subjectCarousel.cjs` | Presentation (art by code) | Keep; key art by server `code` |
| `LessonScreen.js`, `lessonPreview.cjs`, `lessonFixture.json` | **Fixture** (FR6-EQUIV lessons copied from `data/diagnostics/grade6_fractions.json`) | Replace with `GET lessons/{skillId}` / journey lesson; delete fixture |
| `FractionExplorer.js`, `fractionExplore.cjs` | Presentation-only arithmetic ("never used for marking or learner evidence") | May stay as visual exploration only; must never mark or record |
| `QuestionScreen.js`, `questionPreview.cjs` | **Sample with answer keys**, marks on the phone | Delete marking; rebuild on `GET practice/{id}` + `/answer` `/help` `/example` |
| `model.cjs` | **Sample** questions with answers; centre tiles | Delete questions; centre tiles may stay as navigation |
| `daily.cjs` | **Sample** missions with answers, rotated by phone date | Delete; use `GET mission` (server SA date) |
| `previewProfile.cjs` | **Sample** mascot ids/labels, mission key helper | Replace with server `avatarKey`; remove mission key |
| `responsive.cjs` | Layout | Keep |
| `package.json`, `package-lock.json` | Expo ~58, RN 0.88, AsyncStorage, Nunito Sans font package | Add `expo-secure-store`; pin `react-native-safe-area-context` (currently `*`) |
| `app.json` | Expo config (no secrets) | Never add keys; add a non-secret build-profile flag via `app.config`/EAS for preview tools |
| `.gitignore`, `.preview-request`, `PREVIEW.md` | Preview workflow trigger and notes | Keep; preview tunnel only with made-up data |
| `README.md`, `RESPONSIVE.md`, `LEARNING-CENTRE.md`, `LC27.md`, `LC52.md`, `LC53.md`, `M3-INTEGRATION.md` | Notes | Update when screens go real |
| `tests/*.test.cjs` (10 files) | Node tests of helpers; `mobileApi.test.cjs` tests the client with a fake fetcher | Keep; add tests in section 14; delete tests of deleted fixtures |

---

## 14. Integration and end-to-end acceptance tests

*In plain English: before anything is called "done", these tests and this iPhone walk-through must pass on the shared test server with the made-up test family.*

### 14.1 Phone-side unit tests (mocked `fetch`)

- [ ] Every client method sends the right method, path, `Authorization`, JSON body and `Content-Type`; never sends cookies or follows redirects.
- [ ] Status checked before JSON; non-JSON body → typed error; timeout → typed error.
- [ ] Bypass header present **only** when a key is stored and only in preview builds; no key in source (`grep`), no headers in any error message.
- [ ] 401 → returns to PIN screen once (no loop); 429 `locked` shows `until`.
- [ ] Answer retry sends an identical body; `replayed: true` handled as success; no XP animation on replay.
- [ ] Help-open state: the UI calls `/help`, never `/answer`, while `help` is non-null.
- [ ] `showsDraft: true` renders the prototype banner (EN and AF text).
- [ ] No module in the shipped bundle contains `correct:` answer keys (static test over `mobile/`).

### 14.2 Contract tests

- [ ] Golden JSON examples per route (from `src/lib/mobile-*.db.test.ts` and document 02) parsed by the app's types; unknown fields ignored.
- [ ] A production-profile `expo export` contains neither `x-vercel-protection-bypass` nor the Preview connection screen.

### 14.3 Server-side tests the backend owner adds with each new route

Cross-family refusal (another family's child/session/test/event → 404/401), child token refused on parent routes, production 404, `TEACHING_ENGINE` off → 404 on journey routes, no answer key in any question payload, replay without double records or XP, audit entries.

### 14.4 Manual iPhone acceptance script (shared preview, synthetic Grade 6 test family only)

Pre-conditions: preview database and bypass key set up by the founder (D6); the test family exists (`src/db/test-family.ts`, run by `scripts/db/test-family.ts` from `scripts/vercel-build.ts`: one parent with a made-up example-domain email, one Grade 6 child, default nickname "Tester"); no real data. Note: when this document was written, the test-family files were present in the `integration` working tree but **not yet committed**; confirm they are committed and deployed before the run.

1. **Link phone.** Until `POST parent/link-codes` exists, the parent makes the code on the preview website (`/account/phones/new`) — **temporary**; afterwards, from the phone's parent area. Enter the code; app shows "Who is learning?".
2. **Pick child → PIN.** Wrong PIN once shows tries left; correct PIN opens home. Kill and reopen the app: still linked (SecureStore).
3. **Curriculum.** Subjects match the website's `/kids/home` for this child; open Mathematics → Term with fractions → topic; objectives and activities match `/kids/topics/{id}`; prototype banner visible.
4. **Grade 6 fractions journey.** Do the fractions check-up (no right/wrong shown), then open the journey card when offered. **Not verified:** the exact answers that make the check-up see a mix-up and offer a journey; the backend owner supplies a scripted path before this run.
5. **Answer, including a wrong answer.** In a practice round: answer one right (feedback, worked step, tutor steps), one wrong → help "again" with ruled-out choices and hint.
6. **Hint / worked example.** Tap "Show me how" (`POST example`) before answering a maths question; the answer is recorded as supported.
7. **Independent re-try.** Twin question after help; then a fresh question answered with no help.
8. **XP.** Finish the round: XP shown once, within the 50/day cap.
9. **Interrupted answer.** Enable flight mode just after tapping an answer (or kill the app mid-request); reopen, log in, `GET practice/{id}` resumes at the right index; resending the same answer gives `replayed: true`; **XP total unchanged** (check `profile`/`home` before and after).
10. **Parent sees it on the phone.** Parent signs in on the phone (requires P0 parent routes) and sees the round in progress/recent activity and, for fractions, "What Learners knows" — same words and numbers as the website's `/account/children/{id}` and `/learning`.
11. **Isolation.** With a second made-up family (backend owner creates it on preview), family A's device token cannot list, log in to or read family B's child; a child token on a parent route → 401.
12. **No answer leakage.** Inspect network payloads (dev proxy on preview only): no `correctAnswer`/`workedStep`/`tutor` before the child finishes a question; no `Help tonight` on child routes.
13. **Revocation.** Parent removes the phone: next request → 401, app returns to the link screen.

---

## 15. Suggested build order and what to send back

*In plain English: build the child's real learning first, then the parent's real view, then everything else, and after each step send a short report so it can be checked.*

| Phase | App (ChatGPT) | Backend (other owner) |
|---|---|---|
| A. Foundations | SecureStore tokens; timeouts; status-before-JSON; Preview connection screen (dev builds only); remove sample answer keys from shipped paths | `POST device/unlink` |
| B. Learning Centre real | Subjects, subject, topic screens on the existing routes; prototype banner; art by code | `PUT/DELETE topics/{id}/in-class` |
| C. Real practice | Question, feedback, help ladder, twin, "Show me how", tutor scenes, all tap formats, visuals + `visualText` fallback, replay handling; delete `QuestionScreen` local marking | — (routes exist) |
| D. Home and rewards | Home from `GET home`; XP, next unlock; dress-up; quick/memory/mastery/puzzles | `GET home`, `GET/PUT outfit`, `GET stickers` |
| E. Check-ups, lessons, journeys | Check-up, lesson, journey and extra-practice screens (journeys only when offered) | — (routes exist since 13 December 2026) |
| F. Parent Portal P0 | Parent sign-in, re-auth, overview, child progress, learning, check-up report, add child, link code, shared device | Parent P0 routes (needs D2; register/verify need D1) |
| G. Parity P1 | Missions, study, calendar, practice tests, parent reports/marking, settings, consent, export, deletes, devices | P1 routes |
| H. Later | Native push (D3), offline (document 06), store release (D4, D5, D8, D9) | P2 routes |

**Send back for review after each phase** (as a request/report note on your branch, document 10):
1. Commit hash and the list of files changed (only under `mobile/`).
2. `npm test` output (mobile) and the new tests added.
3. Which routes each screen calls, and confirmation that no screen uses fixture or sample data.
4. Screenshots or a screen recording on iPhone (and Android when available) in EN and AF, including the prototype banner and error states.
5. The acceptance-script steps (14.4) passed, failed or not yet possible, with reasons.
6. Any backend request (route, shape, why), written as a note, never as an edit to `src/`.
7. Confirmation that no secret, token, bypass key or real person's data appears in code, logs, screenshots or chat.
