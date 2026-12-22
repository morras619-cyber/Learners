# Engine regression standard (founder decision FD-0069, 22 December 2026)

A new version of the teaching engine (the Educational Brain's teaching journeys) must never
silently lose an educational behaviour that an earlier version had and the founder approved.
This standard is how we check that.

## The suite

`src/learning/engine-regression/standard.ts` runs one month of made-up Grade 6 fractions children
for each engine version in `ENGINE_VERSIONS` (now v4.3, v4.4 and v4.5). The children are Sipho,
Lerato, Marike and Thando. Thando is also the heads-up child. Every version gets the same set-up,
the way a paying family would see the app:

1. reset the database and seed the curriculum;
2. run the founder approval batch (held items stay draft);
3. turn drafts off (`ALLOW_DRAFT_CONTENT=false`) for the engine and for check-ups.

Every version is then checked against the same list of approved behaviours, one test each:

| #   | Approved behaviour                        | Checked as                                                                                                                                    |
| --- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The version under test is the one running | every new journey has that `rulesVersion`                                                                                                     |
| 2   | No answer before answering                | no screen's question carries its answer (checked by the driver on every screen); no refused step                                              |
| 3   | The earlier idea is taught first          | Lerato is taught equivalent fractions before adding works                                                                                     |
| 4   | No grown-up before that                   | for a child whose look-back found an earlier idea, the earlier idea is taught and checked alone before any request for a grown-up             |
| 5   | The bad-day stop holds                    | at most one practice a day; never practice again straight after one with nothing right                                                        |
| 6   | The 14-day rest, across journey types     | after a grown-up is called in, no teaching on that skill for 14 days, whatever the journey type (mix-up or skill gap)                         |
| 7   | No automatic restart                      | after a grown-up is called in, the same skill's cycle (lesson A, practice) does not start again, and a grown-up is not called in again for it |
| 8   | Heads-up separate from referral           | the parent's gentle heads-up comes on an earlier day, never in the same step as a request for a grown-up                                      |
| 9   | Memory checks on time                     | checks fall on the calendar days 7 and 21 days after "can do it alone", never with a teaching scene                                           |

## Rules

- **The default.** A version may become the default only when the whole suite passes for it and
  the founder approves. The default version runs in the `db` test project, so it gates `npm run ci`
  (`src/learning/engine-regression/default.db.test.ts`; it also checks that the configuration's
  default really is that version).
- **Other versions.** Versions that are not the default run in the `engine-regression` test
  project (`npm run test:engines`), which is not part of `npm run ci`, until they pass and are
  approved. Their preserved failing tests stay there unchanged
  (`src/learning/guided-journey.v44/v45.engine-regression.test.ts`).
- **Adding a version** means adding it to `ENGINE_VERSIONS`. It is never done by removing,
  skipping or loosening an assertion. When a version fails, the engine is fixed.
- **Adding a behaviour.** A behaviour the founder approves later is added to the list, for every
  version. It is never added for one version only.
- **Production.** Engines that are not the default stay off and are refused in production
  (`src/lib/config.ts`). They are for controlled synthetic testing only, never real children.
- Each change to a behaviour or its test goes through an independent educational review first
  (#43, #51, #52).

These are simulated children. A pass shows that the connected system keeps the approved
behaviours. It is not evidence that the app helps real children learn.
