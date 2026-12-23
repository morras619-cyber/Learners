# CAR1 — Comprehensive App Reconciliation: inventory and gap analysis

**Issue:** #60. **Checked against:** `integration` fd0e580 (23 December 2026). **Status:** inventory
and gap analysis only. **No corrective work starts** until ChatGPT has reviewed these findings
independently (#42) and the founder has approved the priorities.

## What this is

This register lists everything previously approved for Wraggies and checks it against what the
unified app does today: the website (`src/`), the phone app (`mobile/`) and their shared server
(`src/app/api/mobile/v1/`). It records missing features on both platforms, not only the
differences between them.

| File                            | Contents                                                           |
| ------------------------------- | ------------------------------------------------------------------ |
| [README.md](README.md)          | Method, summary, key findings, founder questions, proposed roadmap |
| [register.md](register.md)      | One short table per area, 314 items                                |
| `register.csv`, `register.json` | The full record for every item: all 17 fields                      |

## The baseline

The baseline is the approved specifications and founder decisions. Neither the current website nor
the phone app is automatically correct. Sources, in order of authority:

1. Founder decisions: `docs/decisions/register.md` (FD-0001 to FD-0075; a later decision
   supersedes an earlier one), `docs/founder/directives/`, and founder messages cited by date.
2. `PROJECT_STATUS.md` and `docs/archive/project-status-history-2026-12-22.md`.
3. Approved specifications and standards: `docs/specs/`, `docs/standards/`, `docs/design/`,
   `docs/integration/`, `docs/mobile/`, `mobile/*.md`, `docs/open-questions.md`,
   `docs/learners-philosophy.md`.
4. GitHub issues #2 to #60 (read only; linked, not duplicated).
5. The 10 branches that hold work not on `integration`. Each was inspected read-only and
   classed as approved, superseded or unreviewed. #17 tracks their archiving.

The code was used only as evidence of status, never as the standard.

## Method

- Nine read-only inventory passes, one per area, all working from one shared brief. Each pass
  cited a file path or record for every status. All nine left the checkout unchanged
  (`git status` was checked after each).
- The coordinator (Claude) merged the results and checked the most important claims against the
  code. For example, the Pizza Shop placeholder is `mobile/pizzaShopPreviewPayload.json`, a
  14-byte file.
- Two "verified" claims were downgraded because their evidence was tests only (MAS-03, SEC-22).
  One approval was corrected: EXP-04, the native Pizza Shop rebuild, was approved by the founder
  in chat on 23 December 2026. It is not yet in the decision register.
- Read-only checks run along the way:
  - `dx-freeze` reported "Frozen system intact: 51 files match 2026-12-22".
  - The behaviour-lock, marking-lock, independence, Brain, evidence and Early Help unit tests
    passed (17 files, 177 tests).
  - The mobile mascot tests passed (12/12).
  - The teacher-pose checksums matched.

These inventory passes are AI agents writing their own first reading. **They are not independent
verification.** ChatGPT's review under #42 is the independent check.

## Definitions

- **Lifecycle** is the highest stage an item has reached, with evidence:
  - `proposed`: no approval was found.
  - `approved`: a founder decision or approved specification exists, and is cited.
  - `implemented`: code exists somewhere, possibly only on a side branch.
  - `integrated`: on `integration`, and either reachable through normal navigation or
    deliberately behind a switch. The row says which.
  - `verified`: independently checked by ChatGPT, a teacher, a founder device check or a
    canary-trusted reviewer, with the record cited. Tests alone never count as verified.
- **Website / phone status:**
  - `built`: available to children or parents on that platform.
  - `partial`: some of it is available.
  - `sample-only`: fixtures, not live data.
  - `switched-off`: built but turned off.
  - `preview-only`: only on the preview.
  - `branch-only`: only on a side branch.
  - `missing`: not built.
  - `n/a`: not meant for that platform; the row gives the reason.
- **Priority:**
  - `P1`: educational safety or correctness, or a release blocker.
  - `P2`: a core learning function, or a parity gap a child or parent would meet.
  - `P3`: visual consistency or a secondary feature.
  - `P4`: later.
- **Owner:** Claude (code), Astra (graphics), ChatGPT (independent review and research), or the
  founder (decisions and device checks).

## Summary

| Area                                             | Items   | P1     | P2     | Missing on both | Verified |
| ------------------------------------------------ | ------- | ------ | ------ | --------------- | -------- |
| EDI Educational intelligence                     | 37      | 14     | 11     | 19              | 0        |
| ASM Assessment, marking, retention, transfer     | 29      | 8      | 12     | 10              | 4        |
| ITM Intelligent Teaching and interactive objects | 32      | 5      | 13     | 11              | 0        |
| MAS Mascot teachers and poses                    | 27      | 1      | 7      | 7               | 1        |
| GFX Graphics and visual standards                | 28      | 0      | 5      | 5               | 1        |
| RSP Responsive layout                            | 11      | 0      | 2      | 0               | 0        |
| RDG Reading content and genre templates          | 26      | 3      | 4      | 6               | 13       |
| CUR Curriculum and content bank                  | 29      | 1      | 9      | 6               | 2        |
| CAL Calendars, study plans, exam preparation     | 10      | 0      | 6      | 3               | 0        |
| EXP Pizza Shop and other experiences             | 23      | 0      | 10     | 6               | 0        |
| NAV Dashboards, reports, settings, navigation    | 21      | 0      | 10     | 1               | 0        |
| LNG English and Afrikaans                        | 16      | 1      | 3      | 5               | 0        |
| SEC Security, privacy, child protection          | 25      | 3      | 7      | 3               | 0        |
| **Total**                                        | **314** | **36** | **99** | **82**          | **21**   |

By lifecycle: 20 proposed, 44 approved, 32 implemented, 197 integrated and 21 verified.

**What "verified" rests on.** All 21 verified items rest on founder device checks or ChatGPT
reviews. Thirteen are reading templates the founder approved on an iPhone between 14 and
15 December, on the legacy branch build. No item in the whole register has been reviewed by a
teacher (#26 and #29 are blocked). No assessment, Brain or engine rule has been independently
verified.

## Key findings

### 1. Educational safety and correctness (P1)

- **The five mandatory #51 release blockers are intact and still failing, as recorded**
  (EDI-19 to EDI-23, ASM-27). Engine v4.3 stays the default. v4.4 and v4.5 stay off. None of
  this was changed.
- **No teaching journey can start under the default engine (EDI-13, ITM-16 to ITM-18).**
  - All 10 journey files are skill-gap journeys, and those need engine v4.4, which is off
    (FD-0069).
  - The approved D1 to D3 check-ups and lessons run on both platforms, but no journey follows
    them.
  - FD-0070 accepts this only until #51 is fixed. In practice it suspends FD-0035's D1 to D3
    activation outside controlled tests.
- **Same-day teaching (#6), day-one intervention and adaptive question volume** exist only in
  v4.5, which is off. They are missing on both platforms (EDI-12, ITM-20).
- **Transfer checks** (FD-0032) exist only in v4.4. The Brain has no "can use it" level, so
  they are missing on both platforms (ASM-21).
- **A held lesson is built into the phone app's files.** `mobile/lessonFixture.json` contains
  the FR6-EQUIV explanation-2 lesson, which is on the hold list (CUR-11). The content check does
  not scan the phone bundle (CUR-21).
- **A known Afrikaans reading wording error is still served** on the website and the phone
  (RDG-03). In AFRFAL-G7-T1-02-01-Q6, the correct answer says "sy", which the passage never
  uses. The fix was recorded in R0 but never applied, and the question is not on the hold list.
- **Answer shown in the picture (#25).** The guard covers maths templates only. Authored
  picture questions and the phone's picture descriptions are not guarded (ASM-04).
- **Read-aloud is mandatory for Foundation Phase before release (FD-0026), and is missing on both
  platforms** (RDG-20, RDG-21, LNG-14, ITM-25). No GitHub issue tracks it, and the voice and cost
  decision is open.
- **Release prerequisites are still open:** the POPIA lawyer review (#34), South African hosting
  (#33), and the infrastructure and store requirements (#8, #35) (SEC-16 to SEC-18).

### 2. Core learning parity: server routes the phone app does not use yet (P2)

- These server routes exist, but the phone app never calls them:
  - practice tests and written answers;
  - "Where are we?", the dress rehearsal and "Ready for Friday?";
  - memory, mastery and quick challenges.

  This is the quickest parity work (ASM-05, ASM-07, ASM-11, ASM-12, ASM-18, EXP-08 to EXP-10).

- **Calendar, study plan and Exam Centre** are placeholders on the phone ("not connected yet")
  (CAL-01 to CAL-06).
- **The phone has no parent area at all.** The dashboard, reports, settings, calendar, consent,
  export and delete, phone linking and account are website-only (NAV-06 to NAV-18, SEC-03 to
  SEC-05). Whether the phone needs one is an open founder decision; it depends on how parents
  sign in on the phone (handover decision D2) and on an email provider (FD-0050).
- **Home works differently on each platform.** The website runs "Today's adventure" (Stage 32).
  The phone runs the tutor's single "Start learning" button and the new-child welcome; the
  website has neither (EXP-05 to EXP-07, EDI-09). The single topic planner (#38) should settle
  this before anything is built.
- **The "Never gave up" sticker** is awarded on the phone but never shown there (ASM-25).

### 3. Teaching mechanisms that never reach a child (P2)

- **The approved child-centred interactions exist only in the review player.** These are the G2
  board compositions, the G4.1 base-ten blocks, the G4.2 number line with magnifier, and the
  G5.1A tap-to-count, digit taps and building tens. Live lessons copy only the "show" and
  "together" frames as still pictures, with no "you try" step. Live Grade 2 bundles do not use
  the FD-0027 colours (ITM-12 to ITM-15, ITM-24, GFX-20).
- **Teaching scenes** are phone-only. The website cannot draw them (`sitting.ts:862`). All 11
  scenes are still `draft`, so they appear only where drafts are allowed (ITM-02, ITM-04,
  ITM-05).
- **The practice desk, chalkboard, teaching board and Fraction Explorer** are phone-only. The
  board covers 2 of 108 maths families. The phone's "Show me how" steps are words only, while
  the website draws a picture for each step (ITM-08, ITM-09, ITM-11, ITM-21).

### 4. Mascot teachers (P2)

- The sources confirm the founder's ten (FD-0047): lion, owl, elephant, zebra, fox, rabbit,
  giraffe, penguin, panda and rhino. Each has six approved teaching poses, 60 in total
  (21 December 2026).
- **The website shows none of the poses.** The phone shows them only in development and
  test-environment builds, because the living mascot is still switched off (#16). Even there,
  only three of the six poses are used (MAS-06 to MAS-11).
- **The two platforms use a different teacher.** The website uses the lion guide; the phone uses
  the child's own buddy, which G1 makes the standard (MAS-17).

### 5. Visual consistency (P3, two P2)

- Only the first view of the home screen looks the same on both platforms.
  - Every other website screen uses the superseded Stage-24 colours and look (teal #105B56, not
    the approved #075353 set), and the lion mark with typed text instead of the approved
    wordmark.
  - The website has no Practice Centre (GFX-06, P2), and none of the approved question-screen
    look (GFX-09, P2).
- **131 of Astra's approved files (58.7 MB) are only on side branches** (#19, GFX-18). Importing
  them into this public repository may raise a storage question, which is flagged rather than
  decided. The approved Teaching Board app icon is only on `astra/31` (#31).
- **No screen has been accepted on a physical tablet, in landscape, on Android or with large
  text** (RSP-01, RSP-08). The phone's connected screens and four reading templates still don't
  adapt to window size (RSP-05). Controls under 48 px remain (#32).
- The website shared page frame (WUI6R.2) was never committed. The record says the experiment
  exists only as uncommitted local work, so it may be lost (RSP-02).

### 6. Reading (P2)

- The six approved genre templates (story, drama, diary, poetry, newspaper, information) and the
  instructions pilot are **phone-only**. The website shows passages as plain text with
  "[Picture: …]" lines (RDG-04 to RDG-12).
- About 30 further genres (roughly 280 passages) have no template on either platform. Their
  design plan is still a draft (RDG-14).
- Approved reading illustrations exist on the phone only (31 images). Most passages show
  "Coming soon". The importer runs only on a retired branch (RDG-13).

### 7. Curriculum and calendar (P2, time-sensitive)

- **The 2027 school year starts on 13 January 2027.**
  - The term is still guessed from the month on both platforms (`mission.ts:139`). The real term
    dates exist but are switched off, and the fix is parked on the academic-calendar branch
    (#20) (CAL-08).
  - The revised 2027 plans for Maths Grades 6 to 7 and Social Sciences Grades 4 to 7 have been
    audited but not imported. No issue tracks the import (CUR-05).
  - Nothing prompts parents to move a child up a grade in January (CAL-10).
- **Content gaps on both platforms:**
  - Probability (Grades 6 to 7) and algebra (Grade 7) have no question templates.
  - 24 maths objectives in Grades 4 to 7 have no question type yet (#30).
  - Written answers for Grades 4 to 5 are paused (CUR-12 to CUR-18).

### 8. Pizza Shop (P2)

- The switch is on by default and the route is reachable from the "Wraggies World" tile. But
  the hosted website gets a 14-byte placeholder, because the game file is prepared only in the
  test and phone workflows, never in the Vercel build. Children see "The game is not ready here
  yet" (EXP-01, #41).
- The founder's native rebuild instruction is recorded as EXP-04.

### 9. Language and security (P2)

- **No Afrikaans teacher has reviewed the child-facing wording.** `af.ts` is marked draft, and
  about 1,620 Grade 1 to 3 Afrikaans questions are unreviewed. No issue tracks the general
  review (LNG-11).
- The phone app keeps its own list of about 170 English/Afrikaans word pairs, apart from the
  website catalogue (LNG-04).
- **The phone app opens on a sample learner, with answer keys built in.** This breaks handover
  rule 1.2, and it must be fixed before any store build (NAV-03, SEC-20).
- **The security review in #10 is not trusted verification.** It was done by an internal agent
  that has had no canary run (SEC-07). The mobile sign-in hardening checklist (MI-3) is still
  unticked (SEC-08).
- The data inventory leaves out what the phone stores on the device (SEC-02).

## Contradictions and out-of-date records to correct (documentation only)

The founder confirmed earlier that these switches are on by default (FD-0040), so these documents
are now wrong:

| Record                                                         | What it says                                                             | What is true now                                   |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------- |
| `docs/release/readiness.md` line 79 and the readiness register | Pizza Shop, Early Help and the teaching engine are refused in production | On by default (FD-0040)                            |
| `docs/release/production-readiness.md`                         | Four migrations are not on any hosted database                           | Applied to the preview under #12                   |
| `docs/specs/pizza-shop-v2-ps3-ps7-connected.md` (Safety)       | Off by default                                                           | On by default                                      |
| `PROJECT_STATUS.md:45`                                         | Names v4.4 as the authoritative policy                                   | v4.3 is the default; v4.4 is off                   |
| `docs/mobile/integration/14-native-app-handover.md`            | Journeys are preview-only; check-ups need backend work                   | Both are live on the phone                         |
| `src/learning/early-help.ts` (header)                          | "A proposal"                                                             | Live                                               |
| `docs/specs/grade6-fractions-pilot-completion.md`              | Early Help is refused in production                                      | Live                                               |
| Readiness row 17                                               | Reading genre approval "not recorded"                                    | Dated founder approvals exist in the rg3 documents |
| Readiness row 12                                               | Seven Life Skills corrections pending                                    | Already on integration                             |
| `CLAUDE.md` UI section                                         | Nunito Sans only                                                         | Superseded by the Fredoka decision                 |
| `CLAUDE.md` UI section                                         | 48 px minimum                                                            | The universal standard allows 44 px                |

The two `CLAUDE.md` rows are founder rules. **They are flagged here and not changed.**

Approvals that exist only in specifications, issue comments or chat, and are not yet in the
decision register (ITM-32, RDG-25, CUR-15 and others), include:

- the reading genre approvals;
- WUI5/WUI5d;
- the auto-chalk decision;
- STB decision 1;
- MTL server delivery;
- G1/G2/G3/G4.1;
- Early Help;
- the Teaching Board app icon;
- the 7- and 14-day memory-check windows;
- most of the 34 curriculum-audit decisions;
- the native Pizza Shop rebuild (founder, 23 December 2026).

Recording them is a founder task: the decision register is the founder's record.

## Questions for the founder

1. **The phone's parent area.** Should the phone app get a parent area, or stay child-only with
   parents on the website? (NAV-06 to NAV-18; depends on D2 and FD-0050.)
2. **One teacher.** Should the child's own buddy replace the lion guide on the website's teaching
   screens, as G1 implies? (MAS-17)
3. **Home.** Should both platforms use one home flow: the tutor button and welcome, or "Today's
   adventure"? (EXP-05 to EXP-07; decide with #38.)
4. **The held lesson in the phone files.** Remove it, or put it behind the preview switch?
   (CUR-11)
5. **The three Afrikaans reading questions.** Hold them, or approve the corrected wording? The
   correction needs an Afrikaans reviewer. (RDG-03)
6. **The sample learner on the phone.** Keep sample practice, or remove it, with its answer keys,
   before any store build? (NAV-03, SEC-20)
7. **Read-aloud.** Voice, storage and cost decision (OQ 214), and whether to open an issue for it.
   (RDG-20, RDG-21)
8. **The 2027 curriculum.** Authorise importing the revised 2027 plans, and decide the holiday and
   term questions before 13 January? (CUR-05, CAL-08, CAL-10, #20)
9. **The freezes.** Do the 18 December freezes on new illustrations, teaching-board expansion and
   new games still apply? (#22; this blocks ITM-10, RDG-13 and EXP world items.)
10. **XP dress-up.** Keep it? It is website-only, and building it on the phone would be wasted if
    it is retired. (MAS-20, OQ 252)
11. **Astra's 58.7 MB library.** Import it into this public repository, or keep it on Astra's
    branches and link to it? (#19, GFX-18)
12. **The "2026 ATP" label.** Keep it or rename it? (CUR-03, OQ 278)
13. **Practice-test timing.** Is the time taken shown to parents for display only? FD-0031 says
    speed is never evidence. (ASM-28)
14. **The assessment diversity rule (D1R.3).** It was a Claude work item; no committed record of
    it was found. Was it superseded, or should it be written down? (ASM-22)

## Proposed roadmap (for ChatGPT review and founder approval)

The order puts educational safety and effectiveness first, then working features, then parity,
then the visual standard. Every step keeps the five #51 blockers, the frozen assessment rules,
production untouched, no engine activation and no new spending, unless the founder decides
otherwise.

**Phase A — accuracy and safety, no new features (small, mostly Claude):**

- Remove or hold the bundled held lesson, once the founder decides (CUR-11).
- Extend the content check to the phone bundle (CUR-21).
- Apply or hold the three Afrikaans reading corrections (RDG-03).
- Extend the picture-answer guard to authored questions and picture descriptions (ASM-04, #25).
- Correct the out-of-date status documents listed above (documentation only).
- The founder records the listed approvals in the decision register.

**Phase B — the educational core (#51 first; ChatGPT reviews behaviour before it is built):**

- The #51 safeguard specification, including post-rest behaviour and intervention choice. Its
  independent review (#52, #43) comes before any code.
- The cross-version regression standard (EDI-24).
- Then restore skill-gap teaching, so the D1 to D3 journeys can start (EDI-13).
- Then same-day teaching (#6) and transfer checks.
- The single topic planner (#38), which also settles home parity.

**Phase B2 — the 2027 curriculum and calendar (time-sensitive, founder decision first):**

- Term-date logic and the 2027 plans (CAL-08, CUR-05, #20).

**Phase C — learning parity on existing server routes:**

- Phone practice tests and written answers, "Where are we?", memory, mastery and quick
  challenges, and the child calendar and study plan view.
- The "Never gave up" sticker on the phone.
- The Pizza Shop game file in the hosted build, and a visible entrance (EXP-01).
- The website: reading templates and illustrations, and teaching scenes.

**Phase D — interactive teaching:**

- The G5.1A interactions and G4.1/G4.2 objects in live lessons, with a real "you try" step.
- FD-0027 colours in live pictures.
- Releasing the living mascot after the founder's phone check (#16).
- Read-aloud, after the founder's cost decision.

**Phase E — visual standard and responsive layout (Astra and Claude):**

- The website palette, wordmark, Practice Centre and question screens.
- The shared web frame.
- Responsive and 48 px fixes (#32).
- Astra's library (#19) and the app icon (#31), as decided.
- Device acceptance on tablet, landscape and Android.

**Phase F — release prerequisites (founder and legal):**

- The parent area on the phone, if chosen (D2, FD-0050).
- The native Pizza Shop rebuild (#41, EXP-04).
- Removing the sample learner before store builds.
- POPIA (#34), South African hosting (#33), and the infrastructure and store items (#8, #35).

## Coordination

- **Learning Science Research Programme (#52).** Phase B is educational behaviour: ChatGPT
  reviews each specification before it is implemented, under #52 and #43. CAR1 adds no new
  intelligence system and changes no rule.
- **The Educational Constitution, Master Educational Implementation Plan and Educational
  Verification Register** are forthcoming; none exists in this repository yet. CAR1's IDs are
  stable, so those documents can refer to them. Once the Verification Register exists, it should
  become the record behind each `verified` lifecycle entry here.
- **ChatGPT's independent review (#42).** Suggested approach: sample the P1 and P2 rows and
  re-check their evidence paths on `integration` fd0e580; challenge every `verified` entry; and
  look for approved work this register missed. Each finding should end as a fix, a test or a
  recorded question.
- **Existing issues** are linked in each row's `issues` field. No issue was duplicated. Gaps with
  no existing issue (read-aloud, the general Afrikaans review, the 2027 plan import, the sample
  learner, the held phone lesson) are listed for the founder, and no issue has been opened for
  them yet.

## What was not changed

No application code, content, schema, status, switch, workflow, test or hosted setting was
changed. No engine was activated. Production, Neon and Vercel were not touched. The only new files
are the four in this folder.
