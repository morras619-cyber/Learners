# 01 · Backend inventory: what already exists

Status: **AUDIT.** This document describes Claude's branch `claude/hopeful-planck-40qwru` at 0f39c7b, updated 12 December 2026 for the `integration` branch (d001ca4) and the Phase 0 changes committed on `integration` as 8e534fc (13 December 2026): content fingerprint skip, no automatic database reset, bulk import reads, exists queries.
Labels: [CONFIRMED] I checked it in code. [REPORTED] from a research agent, spot-checked.

## How the backend is built (why a mobile API is mostly an adapter)

- **Services are plain functions.** Almost every service has the shape `fn(db, scopeId, input, options)`, and none of these services import Next.js. Only three files outside `src/app` use web-only features: `src/lib/session.ts`, `src/lib/child-session.ts` and `src/lib/app-icons.ts`. [CONFIRMED]
- **Scoping is already inside the services.** Parent services call `getChild(db, parentId, childId)`, which checks the guardian link; another family's child gives "not found". Child services check that the session or test belongs to that child (`ownSession`, `ownTest`, `ownSitting`). [REPORTED]
- **Web actions are thin.** Each one:
  1. checks the input with Zod;
  2. calls `requireParent()` or `requireChild()`;
  3. calls the service;
  4. redirects.

  A mobile route only has to replace step 2 (identity from a header instead of a cookie) and step 4 (JSON instead of a redirect). [REPORTED]

- **A guard test already exists.** `src/app/access-checks.test.ts` fails if any route or action under `src/app` forgets an identity check. New mobile routes will be covered automatically. [REPORTED]
- **Language.** Questions, hints and explanations are produced on the server in the child's language (`messagesFor`).
- **Dates.** "Today" is always the South African day on the server, never the phone's clock. [REPORTED]

## Service inventory

| #   | Area                                                                                   | Main files                                                                                 | Ready for mobile?                                 | Notes                                                                                                                                                    |
| --- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Parent sign-up/sign-in (Better Auth, argon2, email verification, admin 2FA)            | `src/lib/auth.ts`, `session.ts`                                                            | **Ready for the website; needs work for the app** | Cookie-only today. The native Parent Portal adds bearer/Expo support on the **same accounts** (Phase 2b). **No password reset exists** (website or app). |
| 2   | Children: create, edit, PIN, consent, export, delete                                   | `src/lib/learners.ts`, `consent.ts`, `child-data.ts`                                       | Ready (parent-scoped)                             | Export checks the Origin header; mobile needs its own export path                                                                                        |
| 3   | Phone link and child PIN login                                                         | `src/lib/family-device.ts`, `phone-link.ts`                                                | **Already used by mobile branch**                 | Device token and 2-hour child session; only hashes stored; PIN lock 5 tries / 15 min                                                                     |
| 4   | Curriculum browsing (subjects → topics → objectives, EN/AF names, draft filter)        | `src/curriculum/browse.ts`, `status.ts`                                                    | Ready                                             | Every result carries `showsDraft`, so the phone must show the prototype banner                                                                           |
| 5   | Practice (sessions, server marking, help ladder, "Show me how", levels, mastery, XP)   | `src/practice/session.ts`, `help.ts`, `levels.ts`, `mastery.ts`, `xp.ts`                   | Ready                                             | Answers stay in `PracticeSession.plan` on the server; the phone never receives them                                                                      |
| 6   | Activities (quick, memory, mastery challenge, puzzles)                                 | `src/practice/activities.ts`                                                               | Ready                                             | All produce ordinary practice sessions                                                                                                                   |
| 7   | Check-ups and fractions Brain (Grade 6)                                                | `src/diagnosis/*`, `src/learning/fractions-brain.ts`, `brain.ts`                           | Ready                                             | Brain is recomputed on each read, never stored                                                                                                           |
| 8   | Teaching engine journeys                                                               | `src/learning/engine/*`                                                                    | **Preview/dev only**                              | Switched off in production by `TEACHING_ENGINE`; must stay so                                                                                            |
| 9   | Stickers, XP, dress-up                                                                 | `src/learning/stickers.ts`, `src/practice/xp.ts`, `src/lib/outfits.ts`, `choose-outfit.ts` | Ready                                             | Daily XP cap 50; cosmetic only                                                                                                                           |
| 10  | Practice tests and exams (written answers, parent checking, readiness, "Help tonight") | `src/exams/*`, `src/questions/written.ts`                                                  | Ready                                             | "Help tonight" contains answers, so it is **parent-only**                                                                                                |
| 11  | Calendar and study plans                                                               | `src/lib/calendar.ts`, `study.ts`, `study-plan.ts`                                         | Ready (form helper must be replaced)              | `familyCalendar` deletes old events when read                                                                                                            |
| 12  | Daily missions                                                                         | `src/missions/*`                                                                           | Ready                                             | `todaysMission` creates today's row when read                                                                                                            |
| 13  | Parent dashboard and reports                                                           | `src/dashboard/*` plus the report sources above                                            | Ready                                             |                                                                                                                                                          |
| 14a | Subscriptions and entitlements                                                         | —                                                                                          | **Does not exist**                                | New server-side system for both front ends (Phase 15b), after pricing, provider and legal decisions                                                      |
| 14  | Notifications (web push) and audit log                                                 | `src/lib/push.ts`, `src/notifications/*`, `src/lib/audit.ts`                               | **Needs work** for native push                    | Sender interface is pluggable; native push (Expo/FCM/APNs) is a new sender, and a possible cost and privacy question                                     |
| 15  | Config switches                                                                        | `src/lib/config.ts`                                                                        | Ready                                             | `TEACHING_ENGINE` and `NEXT_ENGINE_SHADOW` are refused in production; drafts refused in production unless explicitly overridden                          |

## Existing HTTP routes

- `/api/auth/[...all]` is Better Auth.
- `/api/health` is the liveness check.
- The child export POST.
- The kids web-app manifest.

Everything else is a server action, of which there are 21 files. There is no `/api/v1` and no `proxy.ts`. [REPORTED]

**On the mobile branch only**, there are five more routes under `/api/mobile/v1/`:

- `device/link`
- `device/children`
- `session/login`
- `session/logout`
- `profile`

All return 404 in production. [CONFIRMED]

## Database

There are two schemas:

- **`curriculum`**: versions, subjects, grades, terms, topics, objectives, translations, questions, diagnostic skills and items, misconceptions, lessons. It is read-only at run time, except admin status changes.
- **`app`**: users, consent, children, devices, sessions, practice, attempts, help tries, mastery, journeys, decisions, XP, calendar, tests, missions, audit, push.

Full list: `prisma/schema.prisma` and `docs/data-inventory.md`. [CONFIRMED]

## Things a mobile adapter must handle carefully

These are [REPORTED], and I checked the most important ones.

1. **Some reads also write.** `familyCalendar` removes old events, `todaysMission` creates today's row, and `tutorExample` records that an example was shown. These must never sit behind a cache.
2. **Parent-only data.** "Help tonight" and the "Ready for Friday" cards contain answers and must never appear in a child endpoint.
3. **Test helpers.** `scriptedAnswer`, `scriptedHelpAnswer`, `scriptedDxAnswer` and `scriptedTestAnswer` read the answer key. They must never be reachable from an API.
4. **Two services read config themselves.** `engine/sitting.ts` and `engine/store.ts` read the engine switch internally. That is fine, but the mobile API must not add its own switch that bypasses them.

## Performance points that matter for mobile data costs

These were measured during the network audit. [CONFIRMED]

- `questionsForTopics` and `hasPracticeQuestions` load **whole question banks** (median 23 KB, largest 177 KB per topic) just to start a session or to answer yes or no.
- The study plan calls these once per topic (N+1).
- These reads hit the database, not the phone; the phone only gets one question at a time. They still use database transfer.
- **Phase 0 (local, 12 Dec):** `hasPracticeQuestions` now reads one id; the study plan uses one grouped query for all topics; the quick-challenge offer reads hand-written questions only when no code-made question exists. An equivalence test proves the answers are unchanged for every topic of every grade. Starting a session still loads the topic's bank, which it needs.
