# Production readiness: one Wraggies application

Founder directive, 22 December 2026: "the private test environment must represent the
application we intend to release". The production configuration now switches on every approved,
finished feature by default (engines v4.4 and v4.5 excepted, FD-0069) (`src/lib/config.ts`). The private test environment uses the same
defaults; only its testing utilities (made-up children, "pretend a day has passed", in-memory
email) are its own. This page says, per feature, what state it is in and what is still needed
before launch. Nothing here opens Wraggies to real families, deploys anything, migrates a hosted
database or costs money.

## Features

| Feature                                                                         | State in production configuration                                                                                                                                                                                      | Remaining release step                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Teaching engine, journeys, independent and retention checks (`TEACHING_ENGINE`) | **On** (kill switch `TEACHING_ENGINE=false`)                                                                                                                                                                           | Migrations below on the production database                                                                                                                                                                                                            |
| Engine v4.4 reteaching, skill-gap journeys D1-D3 (`RETEACH_V44`)                | **Off by default; refused in production** (FD-0069): off until #51 is resolved; not complete or commercially ready. Engine v4.3 is the stable default. Controlled synthetic testing only (preview, development, tests) | Correct the #51 safeguards shared with v4.5 (P1), pass the engine regression suite for v4.4, independent review, then founder approval to make it the default                                                                                          |
| Engine v4.5, same-day teaching (`TEACHING_V45`)                                 | **Off by default; refused in production** (FD-0067, FD-0069): off until #51 is resolved; not complete or commercially ready. Controlled synthetic testing only                                                         | Correct the #51 safeguards (P1, a mandatory release requirement), pass the engine regression suite for v4.5, independent review, then founder approval                                                                                                 |
| Early Help (`EARLY_HELP`)                                                       | **On** (kill switch)                                                                                                                                                                                                   | None beyond the migrations                                                                                                                                                                                                                             |
| Master Teaching Library scenes                                                  | **On** wherever the engine runs; approved scenes show everywhere, draft scenes only where drafts are allowed                                                                                                           | Scenes are still `draft` in the library: they need approval (founder or teacher) to show in production                                                                                                                                                 |
| Approved curriculum content                                                     | **On** by status (`ALLOW_DRAFT_CONTENT=false`)                                                                                                                                                                         | Founder approval batch run on the production database (after the `content_approval` migration)                                                                                                                                                         |
| Pizza Shop (`PIZZA_SHOP`, phone `EXPO_PUBLIC_PIZZA_SHOP`)                       | **On** on the website and the phone API; in the phone app only in the private test environment (its workflow installs the webview and the game payload)                                                                | Migration `20270521090000_pizza_shop_games` on the production database (until then, `PIZZA_SHOP=false` there). **Pizza Shop in store builds is blocked until the `react-native-webview` dependency and the real game payload are packaged and tested** |
| Phone app API (`/api/mobile/v1/...`)                                            | **On**: the production-only 404 is removed; tokens, family scoping, PIN limits, consent and audit apply everywhere                                                                                                     | EAS store build (needs the app IDs and store icon decisions)                                                                                                                                                                                           |
| Animated mascot teachers (Skia 2.14.0)                                          | On in development and the private test environment; **off in store builds** (`mobile/livingMascot/switch.cjs` `RELEASED = false`) until the founder verifies it on their phone (FD-0046)                               | Founder phone check, then the one-line `RELEASED = true`; device tests; reduced motion and still fallback kept                                                                                                                                         |
| Parent reporting, reading, check-ups, web                                       | **On** (never gated)                                                                                                                                                                                                   | None                                                                                                                                                                                                                                                   |
| Commercial functionality                                                        | Not changed here                                                                                                                                                                                                       | Payment provider decision (a cost: founder)                                                                                                                                                                                                            |

**Engines v4.4 and v4.5: off until #51 is resolved; not complete or commercially ready**
(FD-0067, FD-0069, 22 December 2026). Engine v4.3 is the stable default. With drafts off and the
founder approval applied, the guided made-up children show safeguard regressions under both newer
engines (`docs/review/engine-comparison-2026-12-22.md`). A version becomes the default only when
the whole engine regression suite passes for it and the founder approves
(`docs/standards/engine-regression-standard.md`); the preserved failing tests run in the
`engine-regression` test project, not part of `npm run ci`. Open question 287 (teacher review of
the v4.5 first-guess numbers) stays open.

## Held for a genuine safeguard (stay off in production)

- **Draft content** (`ALLOW_DRAFT_CONTENT`): production refuses to start with it true unless the
  explicit override is set. Includes the 8 held items (five Grade 6 fractions items and lessons, three Afrikaans FAL Grade 7
  reading questions; corrected 24 December 2026, A-SAF-6) until their educational issues are fixed.
- **Next diagnostic engine shadow** (`NEXT_ENGINE_SHADOW`): unvalidated diagnostic research;
  production refuses it.
- **Test-environment utilities** (`TEST_ENVIRONMENT`, the day shift, made-up families, demo data):
  refused in production and on Vercel; the day shift works only with a local database.
- **In-memory email** (`MAIL_TRANSPORT=memory`): refused in production.
- **MIF2 r2, dx3, MIF3 research and Homework Helper photo recognition**: stay inactive.
- **Frozen DX system and assessment rules**: unchanged.

## Migrations on the hosted databases

**Corrected 24 December 2026 (A-SAF-6).** The shared preview database (Neon) has all 39
migrations: the read-only preflight run 51449440834 (23 December 2026, #12 closeout) found 39
migrations and the imported content version `fdc06fd7` (`deploy/database-approval.json`). There
is no production database. Applying the migration `20270525090000_content_approval` is not the
same as running the founder approval batch there: that run is not recorded on the preview.

Historical (before #12): the preview was last checked at 35 migrations, the last
`20270513090000_buddies_ten` (`docs/specs/cra5e3/hosted-preflight-expected.md`, P7), and these
four were not yet on any hosted database:

1. `20270520090000_learner_welcome`
2. `20270521090000_pizza_shop_games`
3. `20270522090000_journey_basis`
4. `20270525090000_content_approval`

A new South African production database would receive all 39 in order through the approved route
(`docs/deployment-safety.md`, approval gate S9).

## Launch sequence (each step needs the founder's go-ahead)

1. South African hosting for the app and database (a cost decision; CLAUDE.md rule).
2. Apply the migrations through the approved route, with the read-only preflight before and after.
3. Run the founder approval batch on the production database (`/admin/founder-approval`).
4. Set production variables: real `AUTH_SECRET`, https `APP_URL`, SMTP; no feature switches
   needed. Do not set `ALLOW_DRAFT_CONTENT`, `NEXT_ENGINE_SHADOW` or `TEST_ENVIRONMENT`.
5. EAS store build (`production` profile) with the API address, the mascot switch and the
   approved app IDs; device test on Android, iPhone and a tablet.
6. Only then, a controlled opening to real families (not yet authorised).
