# 00 · Integration overview: one Learners platform: native app first, website kept and grown later

Status: **Overall direction approved by the founder (12 December 2026), with the corrections recorded below.** These documents are prepared for permanent inclusion in GitHub (`docs/mobile/integration/`) so that ChatGPT can review and use them.
Date: 12 December 2026 (second review). Based on `claude/hopeful-planck-40qwru` (e1a66ed), `integration` (d001ca4) and `learners-mobile-development` (**b79c655**, native Learning Centre).

## Reliability labels used in all 13 documents (00–12)

- **[CONFIRMED]**: I checked it in the code or in git.
- **[REPORTED]**: a research agent reported it and I spot-checked part of it.
- **[PROPOSED]**: a design, not built.
- **[DECISION]**: needs your decision.

## The idea in one paragraph

Learners already has one complete educational backend. It holds the curriculum, about 22,000 questions, marking, the help ladder, the Learning Brain, check-ups, practice tests, study plans, missions, XP and parent reports. It lives in the Next.js app on Claude's branch. The mobile app on ChatGPT's branch is a beautiful native shell, but apart from login it runs on **made-up, built-in data**: one demo learner "Thabo", 3 fraction questions, 4 missions, and marking done on the phone. The integration job is therefore **not** to build a second app brain. It is to put a thin, versioned, secure **mobile API** in front of the services that already exist, and then switch each mobile screen from its demo data to that API, one screen at a time. [CONFIRMED]

## Product architecture (founder clarification, 12 December 2026)

**Long-term vision: one educational platform with two front ends.**

```
        Customer website (Next.js)          Native app (Expo)
        parents: register, sign in,         Parent Portal + Learner Portal
        manage family, reports,             (shared family phone or
        subscriptions; learner side         separate parent and child phones)
        decided later
                 \                           /
                  \                         /
           ONE backend: accounts, learner profiles, sign-in and permissions,
           curriculum, questions and marking, Learning Brain, evidence,
           mastery and retention, recommendations, study plans, calendars,
           parent reports, XP and rewards, subscription entitlements
                              |
                       ONE database
```

- **One account everywhere.** A parent who registers on the website signs into the app with the same email and password, and the reverse. There are no duplicate accounts and no duplicate subscriptions.
- **One family, many devices.** Progress made on any authorised device shows on every other device and on the website.
- **The website is not being abandoned.** It is the future customer website for parents: registration, sign-in, family management, reports and subscriptions. Its learner-facing scope will be decided separately. No existing website feature is removed, and nothing mobile-specific may block the website from growing later.
- **Platform differences are handled at the edges.** That covers how each platform signs people in (cookies on the web, secure tokens in the app) and how app-store payment rules work. They never become separate educational systems.

**Immediate priority: the native app.**

| Now (first milestone)                                                                                                                         | Next (mobile roadmap)                                                                                                                                                                | Later (future website phase)                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| The existing website is used **temporarily** for parent sign-up, sign-in and linking a child's phone, because it already exists and is tested | **Native Parent Portal**: registration and email verification, sign-in, sign-out, password recovery, children, reports, Brain insights, devices, subscriptions, privacy and deletion | Customer-facing website development: the parent experience polished for the public, subscriptions on the web, and a learner-side scope to be decided |
| Learner Portal on the phone uses real data                                                                                                    | Shared-device mode: Parent Portal and Learner Portal on one phone, with **secure parent re-authentication** to return to the Parent Portal                                           |                                                                                                                                                      |
|                                                                                                                                               | Separate-device mode: a child's own phone linked to the family account                                                                                                               |                                                                                                                                                      |

## Founder decisions of 12 December 2026 (second review)

| #   | Decision                                                                                                                                                                                                                                                                                                            | Where                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | **Mobile first, not mobile only.** Parents eventually register, sign in and see dashboards on both the website and the native app, with one family account, one entitlement and one progress record                                                                                                                 | 00, 03, 11                |
| 2   | **Curriculum integration is the immediate priority.** The Learning Centre uses the same curriculum services as the website, proven by equivalence tests across all grades and language configurations. No curriculum rules in the app                                                                               | 02, 08, 11 (Phase 4)      |
| 3   | **Offline: immediate provisional marking** for ordinary downloaded practice (with hints, explanations, worked examples), from shared versioned rules; the server re-marks after sync; offline never establishes independent mastery, diagnostic confirmation or retention; protected assessments never downloadable | 04, 05, 06, 11 (Phase 13) |
| 4   | **Learning Brain scope stated per component**: most features cover all grades and subjects; detailed diagnosis and the teaching engine are Grade 6 fractions; experimental parts never in production                                                                                                                | 05                        |
| 5   | **Artwork:** the Adventure art and mascots were generated with ChatGPT specifically for Learners; ChatGPT owns all mobile graphics; text always stays editable and separate from art; accurate diagrams come from data; provenance recorded, rights questions listed separately                                     | 10, 12                    |
| 6   | **Database:** a new free PostgreSQL database after the Phase 0 build fixes; do not wait for the Neon reset; keep the existing database; never delete, reset or replace a database without approval; a failed import never wipes anything                                                                            | 07, 11 (Phases 0–1)       |
| 7   | **Subscriptions:** stay on the roadmap; no provider, pricing or billing implementation yet; a provider-independent family entitlement later                                                                                                                                                                         | 11 (Phase 15b)            |
| 8   | **New phases:** Homework Helper (14b); Learners World as genuine interactive learning (14); stronger integration testing (12)                                                                                                                                                                                       | 11                        |
| 9   | **Integration branch** approved in principle; each merge and push needs approval with a prepared procedure                                                                                                                                                                                                          | 09                        |

## What I found (short version)

| Area                        | Finding                                                                                                                                                                                                                                                                                                                   | Label       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Branches                    | The mobile branch is at b79c655. Since the first sync (5f872cf) it changed only files under `mobile/`; a second sync would have no conflicts (document 09).                                                                                                                                                               | [CONFIRMED] |
| Mobile app (visual)         | Expo foundation, Adventure dashboard, bottom navigation, ten mascots with breathing animation, temporary cloud preview, and the **native Learning Centre** (b79c655) with Grade 6 demonstration subject cards in English and Afrikaans, opened from Practice Centre and the Learn tab and tested on the founder's iPhone. | [CONFIRMED] |
| Mobile app (real data)      | Only phone linking, child login and profile call the real API. Subjects, topics, questions, missions and progress are still demonstration data. Original subject illustrations, the live curriculum connection and full subject pages are outstanding.                                                                    | [CONFIRMED] |
| Mobile branch backend       | 5 small API routes under `/api/mobile/v1/`, reusing the existing family-device and PIN code, switched off in production. A setting in them broke the website build; fixed on `integration` (d001ca4).                                                                                                                     | [CONFIRMED] |
| Duplicate educational logic | The sample activity holds answer keys and marks on the phone, labelled "not recorded as mastery". It must be removed when real practice arrives.                                                                                                                                                                          | [CONFIRMED] |
| Backend readiness           | Nearly every service is a plain function that takes the database and an ID. A mobile API is mostly a thin adapter, not new logic.                                                                                                                                                                                         | [CONFIRMED] |
| Learning Brain              | Mastery, recommendations, help and spaced review work for **all grades and subjects**; detailed diagnosis and the teaching engine are **Grade 6 fractions**; the teaching engine is preview/development only (document 05).                                                                                               | [CONFIRMED] |
| Pictures                    | All 29 question picture types are already sent as data, not images.                                                                                                                                                                                                                                                       | [REPORTED]  |
| Database                    | Neon Free is suspended (transfer used up by builds re-reading every question). Phase 0 fixes are committed on `integration` (8e534fc); a new free database follows.                                                                                                                                                       | [CONFIRMED] |

## The plan in one paragraph

1. Make the backend ready: fix the build traffic and agree the API rules.
2. Build the **first vertical slice**: open the app, log in, switch between children, see each child's real subjects and topics, practise real questions, get real marking, see progress kept, see updated recommendations, and see it in the parent report. **The immediate priority within it is the curriculum connection (Phase 4).**
3. Extend phase by phase (Phases 0–17, including 2b Parent Portal accounts, 14b Homework Helper and 15b subscriptions; document 11).
4. ChatGPT owns how things **look** on the phone, including **all graphics** (founder decision, 12 December). Every place that needs drawing is marked [GRAPHICS NEEDED – ChatGPT] and listed in document 12. Claude owns what is **true**: content, marking, the Brain, the API and the database (document 10).
5. Every phase ends with a report that separates designed / built / tested / integrated.

## The 13 documents

| #   | Document                     | What it answers                                                                      |
| --- | ---------------------------- | ------------------------------------------------------------------------------------ |
| 00  | This overview                | What, why, and what to decide                                                        |
| 01  | Backend inventory            | What the backend already does, and where                                             |
| 02  | Mobile API contracts         | The exact endpoints, versioning, the visual data format                              |
| 03  | Authentication and security  | Logins, tokens, the phone, and what must never leak                                  |
| 04  | Curriculum and content packs | How content reaches the phone without a Play Store release                           |
| 05  | Learning Brain integration   | One Brain on the server; evidence classes                                            |
| 06  | Offline learning and sync    | What works offline, and how it counts                                                |
| 07  | Database migration           | Neon now, Launch or Aiven next, South Africa later                                   |
| 08  | Regression testing           | Proving web and mobile give the same results                                         |
| 09  | Branch synchronisation       | How the two branches meet without overwriting anything                               |
| 10  | Development responsibilities | Claude versus ChatGPT, and the hand-off process                                      |
| 11  | Integration progress         | Phases 0–17, the first milestone, and the progress trackers (backend and native app) |
| 12  | Graphics needed              | Every place ChatGPT must draw something, and the data Claude sends for it            |

## Open decisions and approvals

Answered on 12 December: the overall direction, the branch strategy (in principle), parent login (website temporarily, native Parent Portal before commercial launch), the database approach, offline marking, art provenance and the subscription approach (see the table above).

Still open:

1. **Commit approvals:** Phase 0 code; these documents in `docs/mobile/integration/`.
2. **Second sync** of the mobile branch (b79c655) into `integration` (document 09).
3. **New free database:** you create it and add its address in Vercel (document 07).
4. **Schema changes** later: evidence origin for offline and games (Phases 13–14), entitlements (15b). Each needs your approval and a data-inventory update.
5. **Commercial rights questions** for generated art (document 12, section G).
6. **Homework Helper photos:** lawyer review before any photo feature reaches real families.
7. **Subscriptions:** provider, pricing and app-store billing, reviewed separately before implementation.

Nothing is committed, pushed, merged, deployed or purchased without your explicit approval.
