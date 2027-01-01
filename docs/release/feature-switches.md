# Feature switches

The one register of feature switches (FD-0090, section 6). Owner of every switch: Claude, unless
named. All are read in `src/lib/config.ts`; a test (`src/lib/feature-switches.test.ts`) fails when a
switch is missing here. "Off is safe" means: the released behaviour is unchanged, no new table or
column is needed, and the feature's pages and phone routes refuse a direct visit.

## Off by default (being built or verified)

| Switch               | Purpose                                                                                                                                                                                                                                                                                             | Default        | Where it may be on                                                                                 | Needs                                                         | Verification so far                                                                                                                                                        | To activate for made-up children                                           | Still blocks release                                                                                                                                    | End of the switch                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `INTELLIGENT_HOME`   | The new learner screens (LE1 to LE9): home, subjects, My Calendar, Exam Centre, practice tests, My Progress, Homework Helper, Wraggies World, and the parent's progress, week and learning pages                                                                                                    | Off everywhere | Local, test, preview. Production refuses to start                                                  | Nothing                                                       | Unit, database, phone and browser tests on and off; nine simulated families end to end; independent reviews                                                                | Founder says yes for the preview                                           | Phone parity, Afrikaans by a first-language reader, teacher wording, device check, accessibility on a real device                                       | Becomes the only home; the old home is removed                                      |
| `MOBILE_PARENT_AREA` | The server doors of the phone's parent area (LE8.01): to read only (opening the calendar also removes the family's own expired events, as on the website), and the parent's sign-in on the phone through the website (#83)                                                                          | Off everywhere | Local, test, preview. Production refuses to start                                                  | `INTELLIGENT_HOME`                                            | Unit and database tests, including another family's child and a child's own session, both refused                                                                          | Built, not yet approved; only a preview build has its screens              | An independent security review, a try on a real phone, and the founder's approval (#83, questions 430 and 585)                                          | Removed once parent sign-in on the phone is approved                                |
| `PARENT_DASHBOARD`   | The approved Parent Dashboard V1.0 on the website, filled with the child's own records (WP10, issue #67)                                                                                                                                                                                            | Off everywhere | Local, test, preview. Production refuses to start                                                  | `INTELLIGENT_HOME`                                            | Unit, database and browser tests; accepted by ChatGPT for the made-up preview; Afrikaans waits for a first-language reader                                                 | The founder approves the exact version and the preview switch-on (FD-0112) | Founder looks at the real screen; teacher and first-language checks before any real family                                                              | Becomes the parent's home, or removed                                               |
| `B51_SLICE1`         | The improved Brain for new Grade 6 fractions journeys (rules `v4.3-b51`, issue #51)                                                                                                                                                                                                                 | Off everywhere | Local, test, preview. Production refuses; refused with `RETEACH_V44`                               | Teaching engine on                                            | Regression rig on three seeds, eight learners, nine families, five independent reviews                                                                                     | A-B51-5: founder activation                                                | Teacher review (OQ348 and others), transfer check, two results that cannot be observed                                                                  | Becomes the default rules; v4.3 stays only to replay old journeys                   |
| `B51_TRANSFER`       | Also asks whether the child can use the skill in a new kind of question                                                                                                                                                                                                                             | Off everywhere | As above; refused without `B51_SLICE1`                                                             | `B51_SLICE1`                                                  | Unit and database tests, independent review                                                                                                                                | After `B51_SLICE1`                                                         | Content: question kinds kept only for transfer; teacher review (OQ357)                                                                                  | Folded into `B51_SLICE1`                                                            |
| `B51_REPEATED_KIND`  | A kind of question missed on two different days is asked once more, alone, before "can do it alone", and taught first if it is wrong again (rules `v4.3-b51-kind`, question 452; proposed numbers)                                                                                                  | Off everywhere | Local, test, preview. Production refuses; refused without `B51_SLICE1` and with `B51_TRANSFER`     | `B51_SLICE1`                                                  | Unit and database tests; simulated children on and off (`docs/review/repeated-kind-correction.md`). Independent test: accept with changes, made but not yet reviewed again | After `B51_SLICE1`, and the founder's answer to question 452               | Founder and teacher agree the rule and its two numbers; an independent review; tested together with the transfer check                                  | Folded into `B51_SLICE1`, or removed                                                |
| `B51_JOINED`         | The one consolidated line of the new Brain: the slice, the transfer check, the proposed repeated-kind rule and the corrections approved for the new Brain (rules `v4.3-b51-joined`, issues #90, #51, #81, #91, #106)                                                                                | Off everywhere | Local, test, preview. Production refuses; refused without `B51_SLICE1` and with either single step | `B51_SLICE1`                                                  | Unit and database tests; safety simulation; family walk-through in a browser with made-up children; independent AI review. No phone or real child                          | With `B51_SLICE1`                                                          | ChatGPT's independent review; the founder approves the exact version and the preview switch-on; teacher and first-language checks before any real child | Becomes the one new line, or removed                                                |
| `UEI_PILOT`          | The Brain's pilot areas (UEI2, issue #6, FD-0124; `src/learning/brain-areas.ts`): now Grade 6 comparing decimals. The Brain may add a skill to My Progress or a difficulty to the plan, and never replaces what practice shows. "How it is going" and the learning page for parents stay without it | Off everywhere | Local and test, made-up children. Not yet approved for the preview. Production refuses to start    | `INTELLIGENT_HOME` and draft content, for anything to be seen | Unit and database tests on and off, English and Afrikaans; fractions compared with the app before the change                                                               | Independent review, then the founder's yes for the preview                 | Maths teacher on the decimals lessons and wording; first-language Afrikaans reader; the curriculum version for Grade 6 in 2027; parent wording          | Removed per area once that area is approved                                         |
| `RETEACH_V44`        | Older attempt at one reteaching policy                                                                                                                                                                                                                                                              | Off everywhere | Preview, local, test. Production refuses                                                           | Teaching engine                                               | Known safeguard failures, pinned                                                                                                                                           | Not recommended                                                            | Issue #51                                                                                                                                               | Retire (consolidation proposal: v4.3-b51 is the only future line; founder decision) |
| `TEACHING_V45`       | Older attempt at teaching on the same day                                                                                                                                                                                                                                                           | Off everywhere | As above, only with `RETEACH_V44`                                                                  | `RETEACH_V44`                                                 | Known safeguard failures, pinned                                                                                                                                           | Not recommended                                                            | Issue #51                                                                                                                                               | Same-day teaching is rebuilt on v4.3-b51, then retire                               |

## On by default (approved features; the switch only turns them off)

| Switch            | Purpose                                                     | Default                                  | End of the switch                            |
| ----------------- | ----------------------------------------------------------- | ---------------------------------------- | -------------------------------------------- |
| `TEACHING_ENGINE` | The teaching engine, rules v4.3                             | On everywhere                            | Keep as an emergency stop                    |
| `EARLY_HELP`      | Another teaching scene after three sittings without success | On everywhere                            | Keep as an emergency stop                    |
| `PIZZA_SHOP`      | The Pizza Shop game                                         | On everywhere; not in store phone builds | Keep until the store build includes it (#41) |

## Safeguards and test tools (never features)

| Switch                | Purpose                                                       | Default                                                                                 |
| --------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `ALLOW_DRAFT_CONTENT` | Shows content that is not approved, with the banner           | On locally and on the preview; production refuses it without a second, explicit setting |
| `NEXT_ENGINE_SHADOW`  | Research comparison in the labelled "Test view" only          | On outside production; production refuses it                                            |
| `TEST_ENVIRONMENT`    | "Pretend a day has passed" for the temporary test environment | Unset; refused in production and on Vercel                                              |

## Phone app build settings

| Setting                     | Purpose                                          | Default                                             |
| --------------------------- | ------------------------------------------------ | --------------------------------------------------- |
| `EXPO_PUBLIC_PREVIEW_TOOLS` | Sample learner and test tools in a private build | Off; a store build starts at sign-in                |
| `EXPO_PUBLIC_PIZZA_SHOP`    | The game inside the phone app                    | Off in store builds (#41)                           |
| `EXPO_PUBLIC_LIVING_MASCOT` | Animated teachers                                | Off in store builds until the founder's phone check |

The phone app has no copy of the server switches: it asks the server, so both always agree.

## Two cautions about `B51_SLICE1`

- **Going back is by the switch, never by older code.** Older versions cannot read the journeys made
  under it (question 352).
- **Turning it off keeps each open journey on its own rules,** but the "stop for now" of ordinary
  practice and the second-failed-explanation guard are then off for those journeys too.

With `INTELLIGENT_HOME`, "Ready for the test?" and the study plan count only questions new to the
child. Without it they read the marks as Stage 47 always did (question 361).

## What this version changes even with every new switch off

Decided corrections that need no switch (independent review, 25 December 2026):

- "Recent activity" and "What next" no longer count a teaching sitting the app closed by itself.
- "What Wraggies knows" has English and Afrikaans links; `?lang=af` opens it in Afrikaans (FD-0086).
- From 1 January the parent is asked which grade each child is in now (A-CAL-2).
- The study plan says so when all topics of a test are gone, instead of "no study days left".
- The phone may offer to carry on an unfinished "Where are we?" check, as the website does.
- No early heads-up without current consent (FD-0084); a saved teaching step is never overwritten.

### Added by the version prepared on `le-complete` (independent review, 25 December 2026)

With all four new switches off, these still change:

- **Logging in.** A badly typed email says "Please check your email address". At another web address
  the parent is told so, with a link to the right page (log in, sign up, forgot password).
- **Four new draft teaching journeys** (Grade 3 adding and taking away to 400, Grade 4 dividing,
  Grade 5 fractions of numbers, Grade 7 input and output rules). They **cannot start** under the
  default rules (v4.3): a gap without a named mix-up needs v4.4, which is off and refused in production
  (`src/learning/engine/store.ts`, question 297). Their check-ups, lessons and re-checks do work wherever
  drafts are allowed. (Corrected 1 January 2027; this used to say they could start.)
- **Hints on the website.** The open tab remembers that a hint was opened. When a round is reopened
  and that note is gone, the answer counts as "with a hint", never as alone (the careful side).
- **Parent wording.** Calmer mix-up texts, plain words for an unknown mix-up, more Afrikaans.
- **Grade 7 rate questions** no longer ask for the price they already give.
- **The check-up panel** offers no next step once the day's questions are used up.
- **A new build of the phone app:** the topic page opens journeys and next steps, its buttons are
  larger, hint notes stay on the phone until sign-out, and a preview build has a made-up
  parent area to look at.
- **The Pizza Shop on the preview website** opens: the preview build now prepares the game.
- **New databases only:** the Grade 7 Maths project is an assessment, not a topic (question 444).
