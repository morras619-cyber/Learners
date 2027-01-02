# 11 · Phased implementation plan and progress tracker

Status: **Roadmap approved in principle by the founder (12 December 2026), with the amendments below incorporated.** Phase 0 is approved and committed on `integration` (8e534fc). Each phase:

1. ends with checks and a report (designed / implemented / tested / integrated);
2. then **stops for your approval**.

Owners: **C** = Claude (backend, education). **G** = ChatGPT (native app). **F** = you (decisions, settings, money).

**Architecture (founder, 12 Dec 2026; see document 00):** one platform with two front ends, the native app (Parent Portal and Learner Portal) and the customer website. They share one backend and database: accounts, content, Learning Brain, progress and subscriptions. **This plan puts the native app first.** In the first milestone the website is used _temporarily_ for parent sign-up and phone linking. The native Parent Portal follows in Phases 2b and 11, and the customer website is developed further in Phase 17. Nothing in this plan removes a website feature.

---

## Immediate priority (founder, 12 December 2026)

**Real learner profiles, real subjects, real curriculum topics and real educational practice on the native app.** The founder must be able to switch between learners in different grades on the phone and see exactly the subjects and topics the website's own services give each of them.

## First milestone: the vertical slice

The first milestone spans **Phases 0 to 6, in reduced form**: each of those phases delivers only what the slice needs, and finishes in full later. **The milestone is complete only when every step below works, including the home recommendations endpoint (step 12).** No single phase declares the milestone complete on its own. With made-up data on the preview backend only:

| #   | Step                                             | Uses (existing)                                                                              | New work                                                                                              | Phase    |
| --- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------- |
| 1   | Open the app                                     | Existing Expo app                                                                            | —                                                                                                     | done (G) |
| 2   | Authenticate                                     | Phone link code + PIN (`redeemLinkCode`, `childLogin`)                                       | C: harden routes; G: SecureStore                                                                      | 2        |
| 3   | Select and switch learners                       | `childrenForDevice`                                                                          | C: tests for switching; G: learner switcher                                                           | 2, 3     |
| 4   | See real name, grade, language, buddy            | `findLearnerSession` → `/profile`                                                            | G: replace "Thabo" demo with profile                                                                  | 3        |
| 5   | See real subjects, terms and topics              | `learnerOptions`, `subjectsForGrade`, `topicsForSubject`, `topicForLearner`, `classTopicIds` | C: curriculum routes + equivalence tests; G: Learning Centre uses them                                | 4        |
| 6   | Start real practice                              | `startPractice`, `topicOffers`                                                               | C: route                                                                                              | 5        |
| 7   | Submit answers                                   | `practiceView`, `submitAnswer`                                                               | C: 2 routes; G: question screen. **[GRAPHICS NEEDED – ChatGPT]** pictures for that topic (12-A, 12-B) | 5        |
| 8   | Real marking, hints, explanation, worked example | Server marker, help ladder, `workedStep`, tutor steps                                        | G: feedback screen. **[GRAPHICS NEEDED – ChatGPT]** tutor scenes (12-C)                               | 5        |
| 9   | The server records the evidence                  | `Attempt`, independence rule, mastery                                                        | — (automatic)                                                                                         | 6        |
| 10  | Progress persists                                | `Attempt`, `Mastery`, `XpLedger`                                                             | —                                                                                                     | 6        |
| 11  | Reopen the app; progress kept                    | Same reads                                                                                   | G: keep device token in SecureStore                                                                   | 2        |
| 12  | Updated recommendations on the home screen       | `todaysMission`, `topicOffers`, `subjectOffers`                                              | C: `/home` route (**required for the milestone**); G: Adventure dashboard uses it                     | 6        |
| 13  | Parent sees it                                   | Website parent pages (**temporary** for milestone 1)                                         | — (the native Parent Portal follows in Phases 2b and 11)                                              | —        |

**Suggested slice topic: Grade 6 Maths fractions.** It has visuals, the help ladder and the full fractions diagnosis, so step 9 is visible on the parent's "What Learners knows" page. Steps 5 and 12 cover **all grades and subjects**, not only the slice topic.

**Done means:**

- a scripted test and a recorded device run both complete steps 1–13;
- the curriculum equivalence tests (Phase 4) pass for all seven grades;
- parity tests pass for practice;
- no answer key reaches the phone in online practice;
- root CI and mobile CI are green on `integration`.

---

## Phases

Each phase below lists:

- **Exists / Adapt / Build**
- **API**
- **DB**
- **Mobile**
- **Risks**
- **Tests**
- **Done when**
- **Owner**

### Phase 0: Backend readiness — **approved; committed on `integration` (8e534fc)**

- **Exists:** All services (document 01); 5 mobile routes on the mobile branch.
- **Adapt:**
  - Root ignores for `mobile/` in prettier and eslint.
  - Format the mobile backend files.
  - The access guard recognises the mobile identity helpers.
- **Build:**
  - Seed fingerprint skip (4a).
  - Bulk seed reads (4b).
  - Docs-only build skip (4c).
  - "Exists" queries instead of whole-bank loads.
  - Study-plan N+1 fix.
- **API:** —
- **DB:** No schema change. The fingerprint is stored as the description of the `curriculum` schema.
- **Founder rule (12 Dec):** a failed content import must **never** wipe or reset a database. The automatic preview reset was removed from the build.
- **Mobile:** —
- **Risks:**
  - Changing the seed could skip a real content change. Mitigation: the fingerprint covers every data file and is tested.
- **Tests:**
  - Seed skip and no-skip tests.
  - Query-count tests.
  - Full CI.
- **Done when:**
  - A preview build with unchanged content reads under 2 MB from the database.
  - CI is green.
- **Owner:** C (code), F (Vercel build setting).

### Phase 1: Database connectivity and environments

- **Exists:** `getConfig()`, `DATABASE_URL`, Neon preview.
- **Adapt:** —
- **Build:**
  - Environment table and check (document 07).
  - App build guard (`EXPO_PUBLIC_LEARNERS_API_URL` must not be production in preview builds).
  - `integration` branch (document 09).
- **API:** `/api/health` extended with `{v, contentVersion, visualSpec}` (no secrets).
- **DB:** **Founder decision (12 Dec):** create a **new free PostgreSQL database** once Phase 0 is in place; do not wait for the Neon reset. No paid plan. The existing Neon database is kept untouched, never deleted or reset without approval (document 07).
- **Mobile:** Preview build points at the shared preview.
- **Risks:**
  - Running out of transfer again. Mitigation: Phase 0 first.
- **Tests:**
  - Health contract.
  - Environment guard.
- **Done when:** Both apps reach the same preview backend.
- **Owner:** C, G, F.

### Phase 2: Authentication

- **Exists:** Link code, device token, PIN login, logout, profile.
- **Adapt:**
  - Security checklist (document 03).
  - Audit entries for mobile.
  - Error shapes.
  - `device/unlink`.
- **Build:**
  - SecureStore.
  - 401 handling.
  - Timeouts.
- **API:**
  - `device/link`, `device/children`, `session/login`, `session/logout`, `profile`, `device/unlink`.
- **DB:** None.
- **Mobile:** Access screens connected to app state. **[GRAPHICS NEEDED – ChatGPT]** login, child choice, PIN pad (12-F).
- **Risks:**
  - Token leakage.
  - PIN brute force (existing limits).
- **Tests:**
  - Cross-family tests.
  - Revoked device, withdrawn consent.
  - Shared PIN lock.
  - No token in logs.
- **Done when:** All checklist items in document 03 are ticked.
- **Owner:** C (server), G (phone).

### Phase 2b: Native Parent Portal: accounts (mobile roadmap) [PROPOSED]

The website remains available for parent accounts; this phase adds the same accounts to the app.

- **Exists:**
  - Better Auth accounts (argon2), email verification and consent recording.
  - Child create, edit and PIN; device link codes and revocation.
- **Adapt:**
  - Better Auth Expo/bearer support (document 03, option B), on the **same** user, session and account tables as the website.
  - Parent and child tokens are kept separate, with parent re-authentication to leave the Learner Portal.
- **Build:**
  - Native registration and email verification, sign-in, sign-out.
  - **Password recovery, for website and app together** (it does not exist yet). Development uses the local test mailbox; a real email provider is a cost decision for you [DECISION F].
  - Shared-device mode ("children can use this phone") and switching between children.
  - Device list and revoke in the app.
  - Account deletion in the app, using the existing family delete.
- **API:** `parent/auth/*` (thin wrappers over Better Auth), `parent/children`, `parent/devices`, `parent/account`.
- **DB:** None expected; Better Auth's existing tables. Any change needs your approval and a data-inventory update.
- **Mobile:** Parent Portal sign-in, registration, verification, recovery, children, devices, settings. **[GRAPHICS NEEDED – ChatGPT]** (12-F2).
- **Risks:**
  - Account takeover. Mitigation: existing rate limits, verified email, audit entries.
  - A child reaching the Parent Portal on a shared phone. Mitigation: the re-authentication step and tests.
- **Tests:**
  - Register on the website, sign in on the app, and the reverse.
  - One family, one set of children, whichever front end created them.
  - Child token refused on every parent route; cross-family tests.
- **Done when:** A parent can do everything in milestone 1 without opening the website, and the website still works unchanged.
- **Owner:** C (server), G (screens).

### Phase 3: Learner profiles

- **Exists:** `/profile`; `AVATARS`; outfits.
- **Adapt:** Add next-unlock and XP total to the profile.
- **Build:** Shared buddy-key list.
- **API:** `profile`, `outfit` GET/PUT.
- **DB:** None.
- **Mobile:** Dashboard shows the real nickname, grade, language and buddy; dress-up. **[GRAPHICS NEEDED – ChatGPT]** buddy moods, hats, backgrounds (12-E).
- **Risks:**
  - Buddy list drift. Mitigation: served list.
- **Tests:**
  - Outfit lock test (exists) through the API.
- **Profile switching:** the phone lists only the children the parent linked to it; switching learner ends the previous child's session first (tested).
- **Done when:** The demo learner "Thabo" is gone from the app, and switching between two linked children of different grades shows each child's own profile.
- **Owner:** C, G.

### Phase 4: Curriculum and question delivery (immediate priority)

- **Rule:** the app uses **the same curriculum services as the website**. No curriculum rule (grades, Home Language and First Additional Language, Grade 7 Creative Arts choices, terms, visibility, approval status) is written into the app or into a mobile-only copy. The app shows what the server returns.
- **Exists (reused unchanged):**
  - `learnerOptions` (grade, language, Home Language, FAL, art forms, draft visibility).
  - `subjectsForGrade`, `topicsForSubject`, `topicForLearner`, `classTopicsForLearner` / class pins.
  - `subjectOffers`, `topicOffers`, `masteryStars`, `hasPracticeQuestions`, `topicContent`.
  - `QuestionView` / `TapView` / `Visual`.
- **Adapt:**
  - Server-computed educational numbers for 6 visual kinds.
  - Server `alt` text.
  - Fix the 2 untranslated picture words.
- **Build:**
  - Thin JSON routes over the services above (document 02).
  - Visual spec v1 document, JSON Schema, golden examples.
- **API:** `subjects`, `subjects/{code}/topics?term=`, `topics/{id}` (objectives, content, activities), `class-topics`.
- **DB:** None.
- **Mobile:**
  - The existing Learning Centre (b79c655) switches from its Grade 6 visual fixtures to these routes.
  - **[GRAPHICS NEEDED – ChatGPT]** subject illustrations (art separate from the subject name text), renderers for question pictures (12-A).
  - Prototype banner. **[GRAPHICS NEEDED – ChatGPT]** (12-F)
- **Risks:**
  - Mobile and website disagree about what a child should see. Mitigation: the equivalence tests below.
  - Renderer mistakes show wrong pictures. Mitigation: golden examples reviewed by a content reviewer.
- **Tests (completion requires all of these):** automated **equivalence tests** proving the mobile routes return exactly what the website's services return for the same learner:
  - Grades 1–7;
  - both Home Language configurations (English HL with Afrikaans FAL, Afrikaans HL with English FAL) and the screen language;
  - every applicable Grade 7 Creative Arts pair;
  - Terms 1–4;
  - subject and topic eligibility (other grades' topics and subjects not taken are refused);
  - curriculum version and content approval restrictions (draft hidden when draft content is off);
  - learning objectives;
  - available activities (practice, quick, memory, mastery, puzzles);
  - current classroom topics;
  - learner progress (mastery stars, evidence);
  - profile switching (a session for one child never returns another child's data; another family's child is refused).
- **Done when:** All the tests above pass, and real subjects and topics appear in EN and AF, with the banner.
- **Owner:** C (routes, tests, spec), G (screens, renderers).

### Phase 5: Practice centre

- **Exists:**
  - `startPractice` and activities.
  - `practiceView`, `submitAnswer`, `submitHelp`, `tutorExample`.
- **Adapt:** JSON adapter only.
- **Build:**
  - Routes.
  - No-answer-key test.
  - Parity tests.
- **API:** `practice*` (document 02).
- **DB:** None.
- **Mobile:**
  - Question screen for all 9 tap formats plus numeric and choice.
  - Help ladder.
  - "Show me how". **[GRAPHICS NEEDED – ChatGPT]** tutor scenes and animation (12-C).
  - Feedback. **[GRAPHICS NEEDED – ChatGPT]** tap-question pictures, buddy reactions (12-B, 12-E).
  - Remove local questions and marking.
- **Risks:**
  - Duplicate marking left in the app. Mitigation: G removes `model.cjs` questions; review checks for it.
- **Tests:**
  - Parity on every format.
  - Size budgets.
- **Done when:** Practice works for the slice topic end to end (steps 6–8). Formats beyond the slice follow. **This phase alone does not complete the first milestone**: that needs steps 1–13, including the home recommendations endpoint (Phase 6).
- **Owner:** C, G.

### Phase 6: Learning Brain integration

- **Exists:** Brain, evidence, mastery, independence.
- **Adapt:** Evidence class made explicit (computed, or stored, which is a schema change for F) (document 05).
- **Build:** Read endpoints for child-safe progress (levels without percentages).
- **API:** `progress/topics/{id}` (child view); `home` (today's mission, offers, recommendations), **required for the first milestone**.
- **DB:** Maybe an `Attempt.origin` column [DECISION F].
- **Mobile:** Progress display with honest wording. **[GRAPHICS NEEDED – ChatGPT]** (12-F).
- **Risks:**
  - Showing claims the evidence does not support. Mitigation: server-made wording plus honesty tests.
- **Tests:**
  - Brain parity.
  - Wording ban-list.
  - Evidence-class tests.
- **Scope note:** the general progress, mastery and recommendation systems work for all grades and subjects; the detailed fractions diagnosis and the teaching engine are narrower (document 05). The phone shows each at its real scope.
- **Done when:** Phone and web show the same progress and the same recommendations for the same child. Together with Phases 0–5, this completes the first milestone.
- **Owner:** C (logic, wording), G (display).

### Phase 7: Exam centre

- **Exists:**
  - `startPracticeTest`, `testView`, `submitTestAnswer`, `testResult`.
  - Written answers (Grades 4–7).
- **Adapt:** JSON adapter.
- **Build:**
  - Routes.
  - Timer display (server time).
- **API:** `tests*`.
- **DB:** None.
- **Mobile:**
  - Test screens. **[GRAPHICS NEEDED – ChatGPT]** (12-F)
  - Written-answer input.
  - "Parent will check" state.
- **Risks:**
  - Written answers from a phone keyboard. Mitigation: existing length limits.
- **Tests:** Parity; no answers before finish.
- **Done when:** A practice test can be taken on the phone and checked by the parent in the Parent Portal (the website until Phase 11, then the app as well).
- **Owner:** C, G.

### Phase 8: Study plans and calendars

- **Exists:** `childCalendar`, `setDoneByChild`, `todaysSession`, `markBookDayDone`.
- **Adapt:** Replace the FormData helper with a JSON schema.
- **Build:** Routes.
- **API:** `calendar`, `study/today`.
- **DB:** None.
- **Mobile:** "Coming up" and week view; today's study. **[GRAPHICS NEEDED – ChatGPT]** (12-F).
- **Risks:** Writes on read (`familyCalendar`). Mitigation: no cache.
- **Tests:** Family-scope; parity.
- **Done when:** The child sees real tests and today's plan.
- **Owner:** C, G.

### Phase 9: Missions and recommendations

- **Exists:** `todaysMission`, `startStep`, `swapStep`, `missionEnd`, `stepReaction`.
- **Adapt:** Remove the phone's 4-day rotation (`daily.cjs`).
- **Build:** Routes.
- **API:** `mission*`, `home`.
- **DB:** None.
- **Mobile:** Adventure "Today's mission" uses real steps. **[GRAPHICS NEEDED – ChatGPT]** (12-F).
- **Risks:** Writes on read. Mitigation: no cache.
- **Tests:** Parity; mission caps.
- **Done when:** The mission card is real for every grade.
- **Owner:** C, G.

### Phase 10: XP, stickers, Clubhouse

- **Exists:** XP ledger (daily cap 50), stickers, outfits.
- **Adapt:** —
- **Build:** Clubhouse content as cosmetic items only.
- **API:** `rewards`, `stickers`, `outfit`.
- **DB:** New cosmetic items, if any: schema plus F approval.
- **Mobile:** Clubhouse screens (G). **[GRAPHICS NEEDED – ChatGPT]** (12-E, 12-F).
- **Risks:**
  - Drift into paid currency or loss-based streaks. These are **forbidden** by CLAUDE.md.
- **Tests:** Cap tests; no purchasable items.
- **Done when:** Rewards shown match the server ledger.
- **Owner:** G (design), C (ledger).

### Phase 11: Native Parent Portal: dashboards and reports

- **Exists:**
  - `familyOverview`, `childProgress`.
  - `parentFractionsBrain`, `parentDiagnosis`.
  - Test reports, missions, plan.
  - Study plans, calendars, activity history.
- **Adapt:** Uses the parent sign-in from Phase 2b.
- **Covers:** subject and topic performance, Learning Brain insights, misconception reports, mastery and retention, exam readiness, recommendations, study plans and calendars, activity history, security and privacy settings, data export.
- **Build:**
  - Parent routes.
  - Parent export on the phone.
- **API:** `parent/*`.
- **DB:** None.
- **Mobile:** Native parent dashboard (G). **[GRAPHICS NEEDED – ChatGPT]** (12-F).
- **Risks:**
  - Child phone sees parent data. Mitigation: separate tokens and scopes; tests.
- **Tests:** Cross-family; child token refused on parent routes.
- **Done when:** The Parent Portal in the app shows the same data and wording as the website's parent pages for the same family. Both are produced by the same server code.
- **Owner:** C, G.

### Phase 12: Integration testing

- **Exists:** All suites.
- **Build:**
  - End-to-end scripted runs against preview.
  - Device test log.
  - Load test at about 50 made-up users.
- **Tests (all required):**
  - low-end Android performance (cold start, memory, scrolling, data use);
  - iPhone compatibility;
  - interrupted network connections (mid-answer, mid-sync, airplane mode);
  - shared-device security (parent re-authentication, child cannot reach the Parent Portal);
  - cross-family isolation;
  - offline synchronisation (duplicates, clock shifts, server re-marking);
  - curriculum equivalence (Phase 4);
  - visual renderer accuracy against golden examples;
  - educational marking equivalence (server marker versus any offline rule set, every question);
  - database recovery and backup verification (restore into a scratch database and compare).
- **DB:** The new free shared preview database (document 07).
- **Mobile:** Release-candidate builds.
- **Honesty rule:** passing simulated or automated tests shows the software behaves as designed. It is **not** evidence that Learners improves real children's learning, and is never presented that way.
- **Done when:** Two full days of scripted use with no failures, and every test above passes.
- **Owner:** C, G.

### Phase 13: Offline learning and sync (revised, founder 12 Dec)

- **Founder decision:** ordinary downloaded practice gives **immediate provisional marking, hints, explanations and worked examples** offline. The server remains the only authority: it validates and re-marks every answer after sync.
- **Build:**
  - Content packs for **ordinary practice only**.
  - A versioned, deterministic marking rule set generated from the server's marking code (no hand-written second marker), shipped inside the pack with a `markingVersion`.
  - Pre-issued offline sessions; `sync/batch`; `practice_offline` evidence class (document 06).
- **Never in a download:** answers for check-ups, re-checks, practice tests and exams, teaching-engine checks, or any other protected assessment.
- **Evidence rule:** offline practice never establishes independent mastery, diagnostic confirmation or retention on its own.
- **API:** `packs`, `sync/batch`.
- **DB:**
  - `Attempt.origin` and `clientId` uniqueness: schema change, needs founder approval.
  - Update the data inventory.
- **Mobile:** Queue, pack download, "saved" and provisional-feedback states (G). **[GRAPHICS NEEDED – ChatGPT]** offline states (12-F).
- **Risks:**
  - Offline evidence inflation. Mitigation: class rules and tests.
  - Practice answers on the phone can be extracted. Accepted for ordinary practice only, because it never counts as independent evidence.
- **Tests:**
  - Marking equivalence: the offline rule set and the server marker agree on every question in every pack.
  - Duplicates, clock shift, family scope.
  - A pack never contains a protected assessment answer.
- **Done when:** A child practises in airplane mode with immediate feedback, and the server's re-marking after sync is correct.
- **Owner:** C, G.

### Phase 14: Learners World: genuine interactive learning (revised, founder 12 Dec)

- **Intent:** real interactive educational experiences, **not practice questions with a game skin**. Examples:
  - Pizza Shop (fractions);
  - Supermarket Manager (mathematics);
  - Word Detective (language comprehension);
  - Power the Town (science);
  - Treasure Island (geography);
  - Bridge Builder (measurement and problem-solving);
  - Story Builder (language development).
- **Roles:**
  - **ChatGPT:** gameplay, artwork, animation and native interaction systems.
  - **Claude:** curriculum-aligned objectives for each game, validated content, marking rules on the server, and Learning Brain integration.
- **Learning rules:**
  - Every game names the CAPS objectives it serves, with source references.
  - Game moments are classed as **experimentation**, **assisted learning**, **ordinary practice** or **independently assessed understanding**. Only the last can count as independent evidence, and only through the server marker under the existing independence rule.
  - **Completing a game never establishes mastery by itself.**
- **DB:** A new activity kind or evidence origin: schema change, needs founder approval.
- **Tests:** Server marking parity for any assessed game moment; tests that game completion alone changes no mastery.
- **Done when:** One game (for example Pizza Shop) teaches a real objective, records honest evidence, and passes the tests.
- **Owner:** G (game), C (content, rules, Brain).

### Phase 14b: Homework Helper [PROPOSED] (founder, 12 Dec)

The app already has a Homework tab, with camera and text recognition switched off.

- **Goal (eventual):**
  - photograph a homework question, crop it;
  - recognise the text **on the phone** where the phone supports it;
  - the child confirms or corrects the recognised text;
  - identify a supported concept and match it to existing curriculum skills;
  - guided explanation, worked example, progressive hints;
  - independent follow-up practice from the existing question bank;
  - Learning Brain evidence class "homework (assisted)", never independent evidence.
- **Limits:**
  - **No paid external AI services.**
  - Start with **printed mathematics questions** of supported kinds; **safely reject** anything unsupported ("I can't help with this one yet; ask your teacher or parent").
  - Never claim that arbitrary homework can be solved reliably unless that has been demonstrated with measured results.
- **Privacy:** photos stay on the phone, are not uploaded or stored; only the confirmed text may be sent. Lawyer review before any photo feature reaches real families (docs/open-questions.md).
- **Owner:** G (camera, cropping, on-device recognition, screens), C (concept matching, explanations, practice, evidence), F (privacy approval).

### Phase 15: Performance and security

- **Exists:** Rate limits, CSP, audit.
- **Adapt:** —
- **Build:**
  - Independent security review agent run.
  - Dependency pinning.
  - Response size checks.
- **API:** All.
- **DB:** Indexes as measured.
- **Mobile:**
  - Bundle size.
  - Cold start on a low-end Android phone.
- **Risks:** —
- **Tests:** Security suite; size budgets.
- **Done when:** No open high findings.
- **Owner:** C, G.

### Phase 15b: Subscriptions and entitlements [PROPOSED] [DECISION F]

**Nothing exists yet.** There is no subscription or payment code in the backend.

- **Founder decision (12 Dec):** keep subscriptions on the roadmap; **no payment provider is chosen, bought or built yet**. Prepare a **provider-independent** entitlement design when appropriate.
- **Principle:** **one entitlement per family, stored on our server**, whatever the purchase route (website, Google Play, App Store). Each purchase channel is an adapter that the server validates before changing the family's entitlement. Both front ends ask the server "what may this family use?". Neither decides on its own.
- **Build:**
  - Server-side entitlement table and checks (schema change: your approval and a data-inventory update).
  - Website payments, and app-store purchases where the store rules require them, each recorded against the same family entitlement.
  - Subscription screens in the Parent Portal (app and website).
- **Decisions needed from you before any code:**
  - prices;
  - the payment provider;
  - legal advice: consumer law, POPIA, children;
  - the app-store rules: Google Play and Apple require their own billing for digital content bought inside the app, and take a fee.

  Each of these is a cost or legal question, so it is flagged, not decided.

- **Risks:**
  - Double charging across platforms. Mitigation: one entitlement record, with tests.
  - Paywalled learning leaking to unpaid families. Mitigation: server checks only.
- **Tests:** A purchase on one platform unlocks the other; a cancellation is respected on both; cross-family tests.
- **Owner:** F (decisions), C (server), G (app screens).

### Phase 16: Production and commercial launch

- **Gate (founder, 12 Dec):** native parent registration, sign-in, learner management and educational reporting (Phases 2b and 11) must be available before the commercial mobile launch. Content approval and any external professional review are discussed separately before launch.

- **Exists:** Production switches all off.
- **Adapt:** —
- **Build:**
  - South African hosting.
  - Production email provider for verification and password recovery (built in Phase 2b) [DECISION F, cost].
  - Backups.
  - Store listing.
  - Data-safety form.
- **API:** Mobile routes enabled in production (F approval).
- **DB:** Migration to South Africa (document 07).
- **Mobile:** Store builds.
- **Risks:**
  - Legal (POPIA, children).
  - Cost.
- **Tests:** Full regression on production-like hosting.
- **Done when:** Lawyer, teachers and you sign off.
- **Owner:** F, C, G.

### Phase 17: Customer website (future) [PROPOSED]

- **Exists:** The current website: parent sign-up, sign-in, family pages, reports, and the learner pages used for testing. **All of it is kept.**
- **Build (later, after your decisions):**
  - A public-facing parent website: polish, landing pages, subscriptions (Phase 15b).
  - The learner side of the website: scope to be decided by you.
- **Rule from now on:** no mobile-only shortcut may block this phase. Accounts, entitlements, progress and reports live on the server and serve both front ends.
- **Owner:** F (scope), C (server and website), G (shared visual direction).

**Content still needing teacher review before real use:** all content is still draft. Production shows approved content only. So, before launch, either teachers approve content or nothing appears. This is not a mobile task, but it gates Phase 16.

---

## Progress tracker

### Backend and integration (Claude)

| Phase                             | Designed | Implemented                                                                                              | Tested                                                                                                                                              | Integrated       | Notes                                                                               |
| --------------------------------- | -------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------- |
| 0 Backend readiness               | ✓        | ✓ on `integration` (8e534fc)                                                                             | Targeted tests ✓; full CI re-run in progress                                                                                                        | ☐                | Waits for the new free database to run on a preview                                 |
| 1 DB/environments                 | ✓        | ☐                                                                                                        | ☐                                                                                                                                                   | ☐                | New free database after Phase 0 (founder)                                           |
| 2 Auth                            | ✓        | Partly (5 routes from the mobile branch)                                                                 | Partly                                                                                                                                              | On `integration` | Security checklist open (MI-3)                                                      |
| 2b Parent Portal accounts         | Outline  | ☐                                                                                                        | ☐                                                                                                                                                   | ☐                | Website covers this temporarily in milestone 1                                      |
| 3 Profiles                        | ✓        | Partly (`/profile`)                                                                                      | ☐                                                                                                                                                   | ☐                |                                                                                     |
| 4 Curriculum                      | ✓        | Partly: `subjects`, `subjects/{code}`, `topics/{id}` on `integration` (42045e4); contract in document 02 | Equivalence tests ✓ (grades 1–7, both Home Languages, all six Grade 7 art pairs, Terms 1–4, drafts on/off, refusals, child switching, other family) | ☐                | Still to build: `in-class` mark/unmark; phone screens to use these routes (ChatGPT) |
| 5 Practice                        | ✓        | ☐ (services exist)                                                                                       | ☐                                                                                                                                                   | ☐                | Phone has demo marking to remove                                                    |
| 6 Brain, progress, home           | ✓        | ☐                                                                                                        | ☐                                                                                                                                                   | ☐                | `/home` required for the milestone                                                  |
| 7–17 (incl. 11, 13, 14, 14b, 15b) | Outline  | ☐                                                                                                        | ☐                                                                                                                                                   | ☐                | 15b waits for your provider, pricing and legal decisions                            |

### Native app (ChatGPT, `learners-mobile-development`, HEAD b79c655)

Visual implementation and real backend integration are tracked separately.

| Item                                                                     | Visual / device-tested                                  | Connected to real backend                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------- | --------------------------------------------- |
| Expo application foundation                                              | ✓                                                       | —                                             |
| Adventure dashboard                                                      | ✓                                                       | ☐ (demo data: "Thabo", demo mission)          |
| Bottom navigation                                                        | ✓                                                       | —                                             |
| Ten selectable mascots, dynamic selection, breathing animation           | ✓                                                       | Buddy choice saved on the phone only          |
| Temporary cloud preview infrastructure                                   | ✓                                                       | —                                             |
| Phone link, child login, profile screens                                 | ✓                                                       | ✓ routes exist (preview only), hardening open |
| Native Learning Centre (b79c655), from Practice Centre and the Learn tab | ✓ (opened on the founder's iPhone)                      | ☐ Grade 6 visual fixtures only                |
| Grade 6 demonstration subject cards, bilingual labels                    | ✓                                                       | ☐                                             |
| Original subject illustrations                                           | ☐ (temporary vector icons)                              | —                                             |
| Full subject pages (terms, topics, objectives, activities)               | ☐                                                       | ☐                                             |
| Real practice and marking                                                | ☐ (sample questions marked on the phone; to be removed) | ☐                                             |

## What I need from you next

1. Approve committing Phase 0 (seed fingerprint skip, no automatic reset, bulk import reads, exists queries, study-plan grouped query, docs-only build skip) to `integration`.
2. Approve the second sync of the mobile branch (b79c655) into `integration`, following the procedure in document 09.
3. Approve committing these documents to `docs/mobile/integration/`.
4. Create the new free PostgreSQL database yourself and add its address in Vercel (document 07). Never paste it in chat.
