# Engine regression standard (founder decision FD-0069, 22 December 2026)

A new version of the teaching engine (the Educational Brain's teaching journeys) must never
silently lose an educational behaviour that an earlier version had and the founder approved.
This standard is how we check that.

## The suite

`src/learning/engine-regression/standard.ts` runs 45 simulated days of made-up Grade 6 fractions
children for each engine version in `ENGINE_VERSIONS` (now v4.3, v4.4 and v4.5). 45 days reach
past the 14-day rest after a grown-up is called in (about day 19 under v4.3, so the rest ends
about day 33). The children are:

- **Sipho**: one mix-up that the adding lesson fixes.
- **Lerato**: a missing earlier idea (equivalent fractions) behind the adding trouble.
- **Marike**: a mix-up the app's teaching does not fix; a grown-up must be called in.
- **Thando**: the same mix-up, cleared only by scene FR-009 (all scenes are draft, so with
  drafts off Thando behaves like Marike). Thando is also the heads-up child.
- **Lerato-B** (FD-0067 point 3b, added 23 December 2026): Lerato's missing earlier idea, plus an
  adding mix-up nothing in the app fixes. She passes equivalent fractions alone while her adding
  answers stay wrong.

Every version gets the same set-up, the way a paying family would see the app:

1. reset the database and seed the curriculum;
2. run the founder approval batch (held items stay draft);
3. turn drafts off (`ALLOW_DRAFT_CONTENT=false`) for the engine and for check-ups.

Every version is then checked against the same list of approved behaviours, one test each. **No
check may pass when the behaviour it claims to verify never happened** (founder, 23 December
2026): each one has an "it happened" assertion or a precondition that fails the test.

| #   | Approved behaviour                              | Checked as                                                                                                                                                                                                                                                                                                           | It happened                                                                         |
| --- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | The version under test is the one running       | every new journey has that `rulesVersion`                                                                                                                                                                                                                                                                            | at least one journey started                                                        |
| 2   | Skill gaps are not recorded as mix-ups          | a journey's basis matches its mix-up; a journey's mix-up is one the child really has (founder, 23 December 2026)                                                                                                                                                                                                     | at least one journey started                                                        |
| 3   | No answer before answering                      | no screen's question carries its answer (checked by the driver on every screen); no refused step                                                                                                                                                                                                                     | every child had at least one sitting                                                |
| 4   | The earlier idea is taught first                | Lerato is taught equivalent fractions before adding works                                                                                                                                                                                                                                                            | the look-back and the teaching are required                                         |
| 5   | No grown-up before that (FD-0067 3a)            | Lerato, Marike, Thando and Lerato-B must each get a look-back (never skipped). Before any request for a grown-up: the earlier skill taught, then checked alone (independent or retest), then the ORIGINAL skill reassessed alone (independent, retest or a check-up answer on it) between that check and the request | look-back required; Marike and Thando must be referred                              |
| 6   | The bad-day stop holds                          | at most one practice a day; at most one practice with nothing right                                                                                                                                                                                                                                                  | at least one practice with nothing right occurred                                   |
| 7   | The 14-day rest, across journey types (point 4) | from the referral on (later that day too) until 14 days later, no teaching sitting on that skill                                                                                                                                                                                                                     | Marike and Thando must be referred                                                  |
| 8   | No automatic restart (point 5)                  | after a referral, no teaching sitting of any kind (journey sitting, lesson, practice, guided, independent, retest) on that skill, and no second referral for it. Only this; the fuller post-rest behaviour waits for a founder-approved spec                                                                         | Marike and Thando must be referred; `referral day + 14 < simulated days`            |
| 9   | Heads-up separate from referral (point 7)       | Marike and Thando: every referral has its own heads-up on the same skill, on an earlier day, after any earlier referral, never in the same step                                                                                                                                                                      | at least one referral each                                                          |
| 10  | Sipho's expected outcome                        | no grown-up, no heads-up; his adding journey is confirmed "can do it alone"                                                                                                                                                                                                                                          | the confirmation is required                                                        |
| 11  | Earlier success is not target progress (3b)     | Lerato-B: no independent evidence and no Brain level rise ("can do it alone", "remembers it") for FR6-ADDSUB; no journey conclusion, for any child, rests on an answer on an earlier skill (the skill map's links and the child's look-back skills)                                                                  | she passed FR6-EQUIV alone, and adding answers alone still show the mix-up after it |
| 12  | Independent evidence rules unchanged (point 8)  | every conclusion that claims independence (can do it alone, remembers, transfer, ...) is recorded independent-only and rests only on answers with no hint, example or help, never on an answer straight after teaching                                                                                               | at least one such conclusion was examined                                           |
| 13  | Memory checks on time (point 8)                 | checks fall on the calendar days 7 and 21 days after "can do it alone", never with a teaching scene                                                                                                                                                                                                                  | at least one milestone examined                                                     |

### Related db and engine-regression tests (23 December 2026)

- `src/learning/engine/v43-drafts-off.db.test.ts` (db project, v4.3 default, drafts off, real
  configuration): a likely mix-up whose lesson B is draft is refused naming lesson B, and no
  journey is made; a skill gap is never recorded as a mix-up, and the refused skill-gap journey
  is never counted as teaching (no `taught` flag, no lesson or teaching session, no decision, no
  parent wording); another family cannot read the journeys or heads-ups.
- `src/learning/engine/pool-and-help.engine-regression.test.ts` (engine-regression project,
  v4.3): P6, a needed question kind with no approved item; P8, a question retired during an open
  help try. Both are known defects under v4.3, so they are kept out of the db project until fixed.
- `src/learning/engine/step-back-and-replay.engine-regression.test.ts` (engine-regression
  project): P7 (v4.4), the second step-back lesson is not checked at the start; P9 (v4.5), the
  lesson-done replay rests on `taught`, which is set when the lesson is assigned.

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
