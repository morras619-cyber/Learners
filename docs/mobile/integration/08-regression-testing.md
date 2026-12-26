# 08 · Regression testing

Status: The current state is [CONFIRMED]. The strategy is [PROPOSED].

## What already protects us

- `npm run ci` runs format, lint, typecheck, about 3,800 unit and database tests, the build, and the Playwright browser tests.
- **Family isolation tests** (`src/authorization.db.test.ts`) and **access guard tests** (`src/app/access-checks.test.ts`).
- **Educational behaviour-lock tests:** help ladder, independence, Brain, evidence, mastery, journeys, parent honesty wording.
- **Content guards:**
  - no wrong option equals the answer;
  - numbers stay within the grade's CAPS range;
  - objectives exist in their grade;
  - every objective has 8+ questions (CF-5).
- **Frozen diagnostic baseline** (DX v2/v2.1 fingerprints).
- The mobile branch has its own small `node:test` suite: API client, models, previews.

## New tests for the integration

### 1. API contract tests (Claude, server side)

For every mobile endpoint:

- Zod schemas for request and response, written once in `src/mobile/contracts.ts` and exported as JSON Schema for the phone.
- Database tests: correct data for the right child; 401 without a token; 404/401 for another family's child, session, test or device; 404 in production mode.
- **No-answer-key test:** a recursive scan of every child-facing response, for every question format and template kind, asserts that no field equals or contains the answer key. This is checked against the server's marking plan.
- **No-logic-in-routes test:** route files under `src/app/api/mobile/` may import only identity helpers, contracts and services. A test like `access-checks.test.ts` enforces it.

### 2. Web ↔ mobile parity tests (the core of "one system")

These also cover accounts: a parent registered on the website signs in on the app, and the reverse; children, devices and (later) entitlements are the same on both.

The goal is to prove that **the same child doing the same thing through the web actions and through the mobile API gets identical results**. Method:

1. Two identical made-up children are seeded in the test database, with the same random seed.
2. A scripted path is run through **both** entry points:
   - start practice;
   - answer (right, wrong, with hint, after "Show me how");
   - help steps;
   - finish;
   - a check-up;
   - a week-later re-check.
3. Compare after each step:
   - the question shown;
   - marking result and worked step;
   - stored `Attempt` and `HelpTry` rows (ignoring IDs and times);
   - mastery row;
   - XP;
   - Brain output;
   - mission state;
   - parent report wording.
4. Any difference fails the test.

The paths are run per subject type: a template Maths question, each of the 9 tap formats, a written test answer, and a Grade 6 fractions check-up.

### 2b. Curriculum equivalence tests (Phase 4, required)

For every combination below, the mobile curriculum routes must return **the same subjects, terms, topics, objectives, activities, in-class topics and progress** as the website services for the same learner:

- Grades 1–7;
- English Home Language + Afrikaans FAL, and Afrikaans Home Language + English FAL, with each screen language;
- every applicable Grade 7 Creative Arts pair;
- Terms 1–4;
- eligibility: other grades' topics, subjects not taken, assessment rows and retired content are refused;
- curriculum version and approval restrictions: draft hidden when draft content is off;
- profile switching: one child's session never returns another child's data; another family's child is refused.

### 2c. Marking equivalence tests (Phase 13)

Every question in every practice pack is marked by the server marker and by the pack's versioned rule set, with right, wrong and edge-case answers. Any difference fails CI. A test also proves no protected assessment answer is ever in a pack.

### 3. Visual specification tests

- Every `Visual` kind the server can produce validates against the published JSON Schema.
- Golden examples: one fixed example per kind, saved as JSON. ChatGPT's renderer tests draw these; Claude's tests check the server still produces the same shapes.
- When educational numbers move from web components to the server (document 02), a test asserts the web picture uses the server value and gives the same numbers as before.

### 4. Offline and sync tests (Phase 13)

- Duplicate `clientId` is stored once.
- Offline answers get the `practice_offline` class and never change "Can do it alone" or "Remembers it".
- Clock-shifted answers cannot exceed the daily XP cap or change due dates.
- Another family's session is refused.
- Sync after content retirement stores the answer as practice without error.

### 5. Mobile app tests (ChatGPT side)

- Unit tests for the API client:
  - timeouts;
  - 401 → back to PIN;
  - 426 → "please update";
  - unknown visual kind → fallback.
- Renderer tests for every golden visual example.
- On-device checks per phase, with a short written log:
  - Android low-end device, slow 3G;
  - EN and AF;
  - Reduce Motion;
  - screen reader.

### 6. Performance and data tests

- Response size budgets from document 02 are checked in tests, e.g. "a question response is ≤ 3 KB compressed for every format".
- Database query count per endpoint is checked by counting queries in a test, so that N+1 regressions fail.

### 7. Device and production-readiness tests (Phase 12, required)

- Low-end Android performance (cold start, memory, scrolling, data use).
- iPhone compatibility.
- Interrupted network connections (mid-answer, mid-sync, airplane mode).
- Shared-device security (parent re-authentication; a child cannot reach the Parent Portal).
- Cross-family isolation on every route.
- Offline synchronisation (duplicates, clock changes, server re-marking).
- Visual renderer accuracy against golden examples.
- Database recovery: restore a backup into a scratch database and compare row counts and newest records.

### What tests can and cannot show

Passing automated or simulated tests shows the software behaves as designed. It **does not** show that Learners improves real children's learning, and is never presented as evidence of educational effectiveness. Content approval and any external professional review are discussed separately before commercial launch.

## Where tests run

| Suite                                                        | Runs on                          | When                                              |
| ------------------------------------------------------------ | -------------------------------- | ------------------------------------------------- |
| Root `npm run ci` (includes contract, parity and size tests) | GitHub Actions, local            | Every push to Claude's and the integration branch |
| Mobile `npm test` + `expo export`                            | GitHub Actions (`mobile-ci.yml`) | Every push touching `mobile/`                     |
| Device checks                                                | ChatGPT / you on real phones     | End of each mobile phase                          |

The root CI must **ignore `mobile/`** for prettier and eslint (document 09). The mobile CI must **not** skip the root CI on the integration branch.

## Phase report format (every phase)

| Item                             | Designed | Implemented     | Tested              | Integrated                   |
| -------------------------------- | -------- | --------------- | ------------------- | ---------------------------- |
| e.g. `POST practice/{id}/answer` | ✓ doc 02 | ✓ commit abc123 | ✓ contract + parity | ☐ phone screen still on demo |

Plus:

- which tests ran and their counts;
- what was uncertain;
- what to check by hand.
