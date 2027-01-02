# One App content compatibility

Founder decision FD-0075, 23 December 2026. This replaces the BMR7 cross-branch content
compatibility workflow. Workflow: `.github/workflows/oneapp-content-compatibility.yml`
(job `oneapp-content-compatibility`). Main new test:
`src/lib/oneapp-content-compatibility.db.test.ts`.

## Why the old check was retired

The BMR7 workflow (`bmr7-content-compatibility.yml`) checked out two branches, `integration` and
the legacy `learners-mobile-development`, and compared their question-bank files against a
ledger of reviewed differences. Two things made it wrong for the One App:

- The web app and the phone app now live in one tree. There is no second branch whose content the
  phone uses, so comparing with the legacy branch tests a branch nobody ships.
- The legacy branch does not have the approved Life Skills safety corrections (commits 32fcf35,
  41d14bc, 72b0304). The comparison therefore failed, and the only way to make it pass would have
  been to record the corrected banks as "reviewed differences" from stale content.

Its stand-in on the candidate, `check-content.cjs . .` in `candidate-mobile-verification.yml`,
compared the tree with itself, so it could never fail. It has been replaced by the real check.

The old workflow file is kept, manual-only (`workflow_dispatch`), for reproducing historical runs.
The divergence ledger `docs/mobile/bmr7/content-divergence-ledger.json` (with its
`retiredExceptions`) and every file in `docs/mobile/bmr7/` and `docs/mobile/bmr6/` are kept for
audit. Nothing was deleted.

## What the new check proves

Everything runs on one pinned commit; the step summary records it (`git rev-parse HEAD`).

The new test seeds a throwaway database through the real importer (`seedCurriculum`, every file
in `data/questions`), runs the founder approval batch as in the release candidate, and then, with
draft content OFF:

1. For every question the phone app bundles next to a reading passage (story, drama, diary,
   poetry, newspaper, information, instructions and illustration registries, plus the explicit
   stored-text variants: 2,453 associations, 2,327 questions), it uses the real eligibility query
   (`questionsForTopics`), builds a real practice round (`createSession`, which uses the real
   projection `tapVariant`), and reads it back through the real phone route
   `GET /api/mobile/v1/practice/[sessionId]` and through `practiceView`, the function the web
   practice page (`src/app/kids/practice/[sessionId]/page.tsx`) renders from. Phone and web must be
   identical; both must equal the bundled passage title, passage text, prompt and format; and the
   phone's own renderer (`mobile/readingPassage.cjs` and the genre modules) must pick the served
   question up.
2. For every bundled preview sample (121 tap samples in the five `*PreviewFixtures.json` files),
   prompt, format, options (key and text) and hint must equal what the phone route serves.
3. Held and written questions listed on bundled passages must exist in the bank with the same
   wording, and the phone renderer must not pick them up from the real projection.
4. Missing (bundled but not served), stale (served differently) and extra (served on a reviewed
   passage whose snapshot lists its held questions, but not listed there) items all fail.
5. No answer key, marking data or worked explanation appears in the bundle or in any phone payload
   (the union of the existing no-leak key lists in `src/lib/mobile-*.db.test.ts`, plus a check that
   no bank explanation text is copied into the bundle).
6. Life Skills: the banks hold exactly the seven approved corrections, each identical to the
   approved version (fingerprint pinned); phone and web are served the corrected wording in English
   and Afrikaans; the corrected key is marked right through the phone answer route; no option tells
   a child to boil water; the superseded originals are retired and never served (drafts on or off),
   including through a real round started with the phone start route; question holds on
   `data/approval/hold-list.json` are never served with drafts off (none are listed today); and no
   original id appears in the bundle.
7. Every JSON file in `mobile/` is either checked or listed with the reason it is not bank content,
   so a new bundled content file fails the test until it is classified.
8. The bundled lesson sample (`mobile/lessonFixture.json`) equals the stored lesson text.

The same test file is a normal database test, so it also runs inside `required-full-ci` (db shards).
It takes about 100 seconds, most of it the seeding.

## Old-to-new coverage

| Old BMR7 step or BMR6/BMR7 requirement                                                                           | New step                                                                                                                                 | Notes                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Check out integration and the current `learners-mobile-development` head; record the commit pair                 | One checkout of the event commit; "Record the one tested commit"                                                                         | Stronger: backend, content and app come from one commit, so a pass cannot mix two moving heads.                                                                                                                                                 |
| `node --test check-content.test.cjs` (drift guard unit tests)                                                    | "BMR7 drift-guard unit tests"                                                                                                            | Unchanged. Keeps the comparison logic tested for audit and reproduction.                                                                                                                                                                        |
| `check-content.cjs backend mobile-source` (blob hashes of `data/questions` against the exact-pair ledger)        | Not carried over as a step                                                                                                               | With one tree there is no second bank to compare; the candidate's `. .` run compared a tree with itself. Replaced by the actual-consumption test, which compares what the app bundles with what the backend serves. The ledger stays for audit. |
| Marking lock is backend-owned; mobile copy must not differ                                                       | "Authoritative marking lock" (`marking-lock.test.ts`) and no-leak check                                                                  | The app bundle may carry no answer or marking key at all (checked).                                                                                                                                                                             |
| `npm ci --include=dev` in the mobile app                                                                         | "Install exact mobile dependencies"                                                                                                      | Unchanged.                                                                                                                                                                                                                                      |
| `verify-freeze.cjs` (RG2C frozen classification)                                                                 | "Reading registry integrity and frozen classification (RG2/RG2C)"                                                                        | Stronger: `verify.cjs` (registry integrity) also runs.                                                                                                                                                                                          |
| Mobile `npm test` (native presentation)                                                                          | "Mobile tests (native presentation)"                                                                                                     | Unchanged. Added: mobile lint and the offline iOS and Android bundle export (as in candidate mobile verification).                                                                                                                              |
| Backend `npm ci`                                                                                                 | "Install backend dependencies"                                                                                                           | Unchanged.                                                                                                                                                                                                                                      |
| BMR6 connected reading replay against the seeded backend                                                         | "Connected reading replay (BMR6) against the seeded content"                                                                             | Unchanged test file, now on the same commit as the app instead of the legacy branch's app.                                                                                                                                                      |
| BMR7.1: integration banks are authoritative; never copy mobile snapshots over them                               | Actual-consumption test                                                                                                                  | The banks are the only source; the test fails if a bundled snapshot differs from what is served, never the other way round.                                                                                                                     |
| BMR7.1: no copy of live answer keys into the mobile runtime                                                      | No-leak check (bundle and payloads)                                                                                                      | Stronger: checked on every served payload and every bundled JSON content file (snapshots, preview samples, picture lists, in every folder of `mobile/`). Not scanned: JavaScript modules and the exported bundle (open question).               |
| BMR7.1: stale or unreviewed content falls back to source-faithful rendering                                      | Renderer check and held check                                                                                                            | The phone renderer must pick up every bundled question and must not pick up held ones.                                                                                                                                                          |
| BMR7.2/7.3: "more than Git equality: actual importer/projection and renderer eligibility, exact registered text" | Actual-consumption test                                                                                                                  | Stronger: every bundled question goes through the real importer, eligibility query, round builder, phone route and web function, with drafts off after the founder approval batch.                                                              |
| BMR7: new, changed or missing divergences fail; stale exceptions fail                                            | Missing, stale and extra checks; file classification check                                                                               | Same fail-closed intent, applied to what is served.                                                                                                                                                                                             |
| BMR7: report changed IDs, held items                                                                             | Failure messages name file, passage key and question id                                                                                  |                                                                                                                                                                                                                                                 |
| BMR6: written, held and unsupported items keep their existing routes                                             | Held check                                                                                                                               |                                                                                                                                                                                                                                                 |
| Life Skills safety corrections (FD, 22 December 2026)                                                            | Life Skills section of the new test                                                                                                      | New. The old check could not hold these at all (the legacy branch lacks them).                                                                                                                                                                  |
| Web and phone show the same content                                                                              | Phone route vs `practiceView` on every question; source check that the web page and actions still use `practiceView` and `startPractice` | New.                                                                                                                                                                                                                                            |

Not carried over, on purpose:

- The cross-branch blob comparison and ledger matching (nothing to compare in one tree). The
  ledger file and `retiredExceptions` remain unchanged for audit.
- Running on pushes to `learners-mobile-development`. That branch is retired as a content source.
  Other workflows that only trigger on that branch (for example `bmr6-connected-reading.yml`,
  which replays BMR6 against the pinned BMR5 backend `deafa91`) are left unchanged; they never run
  on the One App branches.

Not covered by this check (unchanged from before, still separate gates): founder device checks,
hosted read-only preflight, content approval fingerprints, and the three local demo questions in
`mobile/model.cjs` (made-up sample content with no bank id; covered by `mobile/tests/model.test.cjs`).

## Run it locally

Use a throwaway test database (the database name must contain "test"):

```sh
node docs/mobile/reading-genre-audit/rg2/verify.cjs
node docs/mobile/reading-genre-audit/rg2/verify-freeze.cjs
node --test docs/mobile/bmr7/check-content.test.cjs
(cd mobile && npm ci --include=dev && npm run lint && npm test)
(cd mobile && npx expo export --platform ios --output-dir /tmp/dist-ios && npx expo export --platform android --output-dir /tmp/dist-android)
npm ci
npx vitest run --project unit src/questions/marking-lock.test.ts
npx vitest run --project db src/lib/oneapp-content-compatibility.db.test.ts
```

The BMR6 replay refuses any database except `localhost/learners_test` (its own safety guard). In
CI that is the throwaway service database. Locally, if `learners_test` is a database you use for
other work, run a temporary, uncommitted copy of `docs/mobile/bmr6/connected-reading.db.test.ts.txt`
whose guard names your own throwaway database instead, and delete the copy afterwards.
