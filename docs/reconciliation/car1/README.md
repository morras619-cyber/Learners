# CAR1 — Comprehensive App Reconciliation: inventory and gap analysis

**Issue:** #60. **Checked against:** `integration` fd0e580 (23 December 2026). **Revision 3.1**
(24 December 2026) applies the small errata from ChatGPT's third review (#42) and the LE5
handover. **Revision 3**
(24 December 2026) answers ChatGPT's seven remaining findings on revision 2, maps the
founder-approved LE3 and LE4 directions (PR #61 at 690a37e), records the founder's decisions of
24 December, and adds the bounded assignments ([assignments.md](assignments.md)). **Revision 2**
(24 December 2026) addresses ChatGPT's first independent evidence review (#42, nine findings)
and reconciles the founder-approved LE1 and LE2 directions (PR #61 at c83c118). **Status:**
inventory, gap analysis and prepared assignments. The founder approved the roadmap order on
24 December 2026. Revision 3 is submitted for independent review before PR #62 is merged. **No
corrective work starts** until it has been reviewed and each assignment is opened.

## What this is

This register lists everything previously approved for Wraggies and checks it against what the
unified app does today: the website (`src/`), the phone app (`mobile/`) and their shared server
(`src/app/api/mobile/v1/`). It records missing features on both platforms, not only the
differences between them.

| File                             | Contents                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------- |
| [README.md](README.md)           | Method, summary, key findings, founder questions, proposed roadmap               |
| [assignments.md](assignments.md) | Bounded implementation assignments in the approved order (prepared, not started) |
| [register.md](register.md)       | One short table per area, 321 items                                              |
| `register.csv`, `register.json`  | The full record for every item: all 22 fields                                    |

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
- Revision 2 applied each of ChatGPT's nine findings (see "Revision 2" below). The changes were
  made in the structured data and the tables were regenerated; no row was deleted, and no approval
  or test record was erased.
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

Revision 2 records three things separately for every item, because approval, building and
checking are different facts (ChatGPT finding 5):

- **Approval** (`approval_status`): `proposed` (no approval found; 20 items, which must not be
  built until approved), `approved` (a founder decision or approved specification, cited), or
  `approved; direction replaced in part by LE1/LE2`, or `approved; retired by founder decision`.
  Current counts (revision 3): 299 approved, 2 retired, 1 replaced in part and 19 proposed.
  [Historical, rev. 2: 301 approved and 20 proposed. Earlier wording that called all 314
  "previously approved" was wrong.]
- **Stage** (`lifecycle`), the highest stage reached, with evidence:
  - `proposed` / `approved`: not built.
  - `implemented`: code exists somewhere, possibly only on a side branch.
  - `integrated`: on `integration`, and either reachable through normal navigation or
    deliberately behind a switch. The row says which.
  - `verified`: an **independent, current-build** check of the item's function, with the record
    and its exact scope cited. **No item meets this** (revision 3 moved RDG-01's historical
    data-scope check out of this stage).
- **Verification evidence** (`verification`), a list that can hold several kinds, none of which
  is counted as another:
  - `automated checks`: unit, database or browser tests, guards, fingerprints, preflight runs.
  - `historical founder approval` or `historical founder device check`: dated, and on the build
    that existed then (often the legacy branch build), not the current unified build.
  - `current-build founder device check, partial`: #15 on f884b37, which covered one practice,
    one check-up and one teaching sitting, not every format or rule.
  - `independent review`: ChatGPT or a canary-trusted reviewer, with its scope and date.
    A historical review of data is not a current-build check.
  - `AI specialist review`: a validated specialist AI agent, cross-checked by ChatGPT
    (`docs/review/ai-specialist-review-validation.md`). It is never human teacher
    verification.
  - Teacher review and measured educational outcomes: **none recorded anywhere.**

  Tests alone never count as verified. Visual or asset approval is not integration
  verification, and functional verification is not educational effectiveness.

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

| Area                                             | Items   | P1     | P2     | Missing on both | Independent current-build verified | Historical or partial founder check |
| ------------------------------------------------ | ------- | ------ | ------ | --------------- | ---------------------------------- | ----------------------------------- |
| EDI Educational intelligence                     | 37      | 15     | 10     | 19              | 0                                  | 1                                   |
| ASM Assessment, marking, retention, transfer     | 29      | 9      | 11     | 10              | 0                                  | 4                                   |
| ITM Intelligent Teaching and interactive objects | 32      | 5      | 13     | 11              | 0                                  | 0                                   |
| MAS Mascot teachers and poses                    | 27      | 1      | 7      | 7               | 0                                  | 1                                   |
| GFX Graphics and visual standards                | 28      | 0      | 5      | 5               | 0                                  | 1                                   |
| RSP Responsive layout                            | 11      | 0      | 2      | 0               | 0                                  | 0                                   |
| RDG Reading content and genre templates          | 26      | 3      | 4      | 6               | 0                                  | 5                                   |
| CUR Curriculum and content bank                  | 29      | 2      | 8      | 6               | 0                                  | 0                                   |
| CAL Calendars, study plans, exam preparation     | 10      | 0      | 6      | 3               | 0                                  | 0                                   |
| EXP Pizza Shop and other experiences             | 23      | 0      | 10     | 6               | 0                                  | 0                                   |
| NAV Dashboards, reports, settings, navigation    | 21      | 1      | 9      | 1               | 0                                  | 0                                   |
| LNG English and Afrikaans                        | 16      | 2      | 2      | 5               | 0                                  | 0                                   |
| SEC Security, privacy, child protection          | 25      | 5      | 5      | 3               | 0                                  | 0                                   |
| LEX Learner experience (LE1/LE2, new in rev. 2)  | 7       | 1      | 3      | 5               | 0                                  | 0                                   |
| **Total**                                        | **321** | **44** | **95** | **87**          | **0**                              | **12**                              |

- **By approval:**
  - 299 approved;
  - 2 approved, then retired by the founder on 24 December 2026 (dress-up: MAS-20, EXP-15);
  - 1 approved with its direction replaced in part by LE1/LE2 (EXP-05);
  - 19 proposed. CAL-10, the January grade prompt, was approved on 24 December.
- **By stage:** 19 proposed, 52 approved but not built, 32 implemented (4 only on side branches),
  218 integrated and 0 verified.
- **By priority:** 44 P1, 95 P2, 131 P3 and 51 P4.
- **Revision 1 said** 314 items, 36 P1, 99 P2, 82 missing on both, and 21 verified.
- **Why the totals changed:**
  - Seven LE rows were added (LEX-01 to LEX-07).
  - The 21 "verified" entries were reclassified: 20 in revision 2, and RDG-01 in revision 3.
  - Seven existing rows moved from P2 to P1: EDI-36, ASM-29, CUR-21, NAV-03, LNG-11, SEC-20 and
    SEC-24. The new LEX-02 is also P1, making net +8. CUR-11, ITM-25 and LNG-14 were already P1
    in revision 1; revision 2's "eleven rows raised" was wrong.
  - 176 rows name automated checks as evidence. That is coverage, not verification.

**What "verified" rests on now.**

- No item has an independent check on the current build.
- RDG-01 keeps its historical independent check: ChatGPT's RG2B review and the RG2C recomputation
  of 15 December. That check covered 847 frozen records and 3,867 questions. It did not cover the
  11 later additions, the presentation, the wording or current-build behaviour.
- **Twelve items have historical or partial founder checks** (ASM-01, ASM-10, ASM-13, ASM-15,
  EDI-10, MAS-01, GFX-05, RDG-04, RDG-05, RDG-06, RDG-17 and RDG-22), each kept with its date
  and the build it ran on.
- CUR-09's re-check was an AI subject specialist with no canary run, so it is recorded as AI
  review.
- No item has been reviewed by a teacher, and no educational outcome has been measured.

## Key findings

### 1. Educational safety and correctness (P1)

- **The five mandatory #51 release blockers are intact and still failing, as recorded**
  (EDI-19 to EDI-23, ASM-27). Engine v4.3 stays the default. v4.4 and v4.5 stay off. None of
  this was changed.
- **No skill-gap teaching journey can start under the default engine (EDI-13, ITM-16 to
  ITM-18).** Revision 2 narrows the revision 1 claim (finding 1).
  - `journeyStartCheck` refuses a skill-gap start when reteach is off
    (`src/learning/engine/store.ts:515-519`). All 10 files in `data/journeys` are skill-gap
    journeys, including D1 to D3 and batches 1 and 2.
  - Misconception journeys in the Grade 6 fractions pack are not refused by this check, and can
    still start, subject to the pack's own blocks.
  - #15 covered one synthetic teaching sitting. It is not evidence that every live journey
    starts.
  - FD-0069 and FD-0070 keep v4.3 as the default and accept this restriction only until #51 is
    fixed. There is no activation without an independent behaviour review and an explicit
    founder decision.
- **Same-day teaching (#6), day-one intervention and adaptive question volume** exist only in
  v4.5, which is off. They are missing on both platforms (EDI-12, ITM-20).
- **Transfer checks** (FD-0032) exist only in v4.4. The Brain has no "can use it" level, so
  they are missing on both platforms (ASM-21).
- **A held lesson is built into the phone app's files (CUR-11, CUR-21, now P1).** Traced in
  revision 2 (finding 2):
  - `mobile/lessonFixture.json` has four lessons, not five: FR6-EQUIV explanations 1 and 2, in
    English and Afrikaans.
  - Explanation 2 is `FR6-EQUIV/2` on the hold list.
  - `lessonPreview.cjs` can select it. The sample learner reaches it through "Learn equivalent
    fractions" without the preview tools (`mobile/LearningCentre.js:124-127`).
  - The existing rule is that held content never reaches children, so the fix is to remove it
    from every child-facing bundle, not hide it.
  - This needs positive and sabotage tests over the exported store bundle, covering held
    content, real answer keys and superseded questions, including against an already-populated
    database.
- **A known Afrikaans reading wording error is still served** on the website and the phone
  (RDG-03). In AFRFAL-G7-T1-02-01-Q6, the correct answer says "sy", which the passage never
  uses. R0 records three _proposed_ corrections, not approved ones. Recommendation (finding 3):
  hold the affected questions until a fluent Afrikaans reviewer and the founder approve the
  wording. Any corrected wording takes a new id under the marking lock, and the reading
  fingerprints are updated through the approved content process.
- **Answer shown in the picture (#25).** The guard covers maths templates only. Authored
  picture questions and the phone's picture descriptions are not guarded (ASM-04).
- **Teaching audio is mandatory for Foundation Phase before release (FD-0026), and available
  across Grades 1 to 7. It is missing on both platforms** (ITM-25, LNG-14, RDG-21; question and
  passage "Read to me" is the separate RDG-20 scope).
  - One tracked work item now exists: #63, opened in revision 2 (finding 6). It covers planning
    only.
  - It follows the fingerprinted bilingual clip architecture, with no procurement.
  - It belongs early in the roadmap, not in late polish.
- **Release dependencies raised to P1 (finding 9):**
  - teacher review of assessment rules and the question bank (ASM-29);
  - the fluent Afrikaans review (LNG-11);
  - independent educational verification planning (EDI-36).

  Legal, rights and device gates are not to be deferred until after an intended launch.

- **Release gates raised to P1 (finding 4):**
  - Store builds must have no sample learner, no local marking path and no answer data
    (SEC-20, NAV-03). The sample answers are made-up items, not leaked live-bank keys.
  - The synthetic-only preview needs technical isolation against real-family sign-up, not only
    policy (SEC-24). Consent, token lifecycle and family isolation are to be verified under
    SEC-07/08 and #34. No hosting change is approved here.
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
  website has neither (EXP-05 to EXP-07, EDI-09). **LE1 and LE2 now settle the direction:** see
  "LE1 and LE2 reconciliation" below.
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
  the child's own buddy. G1 and LE2.21 together settle the direction: the chosen mascot teaches
  and invites, and the lion stays the brand mark (MAS-17). The roster is to be checked against
  the original G3 library asset IDs, not prose names.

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
  - Nothing prompts parents to move a child up a grade in January (CAL-10). The grade change
    stays parent-confirmed only.
  - Finding 7: start read-only verification of the curriculum and calendar sources, and a local
    rehearsal, in parallel with Phase A.
    - No hosted migration or import is implied.
    - FD-0064 stays: the term is the default, and the class choice, retention and difficulties
      persist.
    - The CRA release migrations are reconciled separately; there is no blanket import.
- **Content gaps on both platforms:**
  - Probability (Grades 6 to 7) and algebra (Grade 7) have no question templates.
  - 24 maths objectives in Grades 4 to 7 have no question type yet (#30).
  - Written answers for Grades 4 to 5 are paused (CUR-12 to CUR-18).

- **Preview content status (corrected in revision 3).** The founder approved content version
  fdc06fd7 for the preview on 23 December. It was imported on fe6c572, the read-only preflight
  confirmed it (run 51449440834), and the founder signed in (#12;
  `deploy/database-approval.json`). That proves which version is on the preview. It does not show
  that each question's status is approved there: preview rows stay draft unless the
  founder-approval run has been applied, which is not recorded. Production is null (CUR-01,
  CUR-07, CUR-20).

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
- **The phone app opens on a sample learner, with made-up answer keys built in.** This breaks
  handover rule 1.2, and it is now a P1 release gate (NAV-03, SEC-20).
- **The security review in #10 is not trusted verification.** It was done by an internal agent
  that has had no canary run (SEC-07). The mobile sign-in hardening checklist (MI-3) is still
  unticked (SEC-08).
- The data inventory leaves out what the phone stores on the device (SEC-02).

## LE1 and LE2 reconciliation (finding 8)

LE1.01 to LE1.10 and LE2.01 to LE2.24 are founder-approved product direction (24 December 2026,
PR #61 at c83c118). They are later approvals, so where they differ from an earlier record they
govern. They do not create a separate engine: #38's one authoritative topic planner chooses, and
LE2's personal mascot invitation is its presentation layer. Twenty-nine rows record the
reconciliation in their `le_reconciliation` field. The main effects:

| Area                                         | Rows                   | What LE1/LE2 settle                                                                                                                                                                                                                    |
| -------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                                         | NAV-02, EDI-09, EDI-27 | One personal welcome, one Brain-owned invitation and six stable destinations (Learn & Practise, Exam Centre, Homework Helper, My Calendar, Wraggies World, My Progress), all reachable without accepting the invitation; no game gate. |
| Today's adventure                            | EXP-05, NAV-13, CAL-09 | No compulsory daily mission; hidden in holidays. The Stage 32 planner becomes an input to the invitation, not a separate home engine. No phone Stage 32 mission is to be built.                                                        |
| Tutor button and welcome                     | EXP-06, EXP-07         | Become the invitation and the first-login welcome on both platforms; no lengthy compulsory diagnostic.                                                                                                                                 |
| Teacher                                      | MAS-17                 | The chosen approved mascot invites and teaches.                                                                                                                                                                                        |
| Dress-up and Clubhouse                       | MAS-20, EXP-15         | My Progress replaces My Clubhouse as a primary destination. Retired clothing and accessory rewards do not return; dress-up is not built on the phone. Removing it from the website is a separate approved change (OQ 252).             |
| Calendar and study plan                      | CAL-02, CAL-03, EXP-20 | Study planning sits inside My Calendar; tests are shown only when recorded and relevant; no empty test cards or repeated warnings.                                                                                                     |
| Exam Centre, Homework Helper, Wraggies World | EXP-18, EXP-17, EXP-01 | Stay directly accessible; games are optional and never gated behind learning. LE4, LE6 and LE7 will specify them.                                                                                                                      |
| Practice Centre                              | GFX-06                 | "Learn & Practise" is the proposed label; the approved PC1 artwork stays until a design approval replaces it.                                                                                                                          |
| Pizza Shop                                   | EXP-04                 | LE2 section 2 (native interaction on the phone, not an embedded website) agrees with the founder's native-rebuild instruction.                                                                                                         |

Seven approved LE directions had no earlier row and were added:

- LEX-01: the mascot invitation contract.
- LEX-02: Brain-owned selection, with safety filtering first (P1).
- LEX-03: the homepage situations.
- LEX-04: the session ending.
- LEX-05: My Progress.
- LEX-06: grade-adapted presentation.
- LEX-07: privacy-preserving measurement.

All seven are approved direction; none is authorised for implementation. LE3 to LE9 are being
written in parallel and will be reconciled the same way, using the stable CAR IDs.

## LE3 and LE4 handover (24 December 2026, PR #61 at 690a37e)

LE3.01 to LE3.22 (Learning and Practice Centre) and LE4.01 to LE4.26 (Exam Centre and practice
papers) are founder-approved product direction. They were mapped to existing CAR IDs as
**candidate links**, not completion claims:

- LE3: 46 rows, in `le_reconciliation`;
- LE4: 15 rows;
- these are 61 links on 60 distinct rows, because one row carries both. (Revision 3's "61 rows"
  counted links, not rows.)
- 80 rows carried an LE link after revision 3. No new rows were needed: every LE3 and LE4 direction matched
  existing approved work or an existing gap.

| LE  | Main CAR rows                                                                                                                                     | What it confirms or adds                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LE3 | EDI-01/04/05/09/12/13/15/18/27/36; ASM-15/16/21/22/29; ITM-02 to ITM-25; MAS-06 to 11, MAS-17; GFX-06/09/17; LNG-14; EXP-05 to 07, EXP-09; NAV-04 | #38 serves both the invitation and manual subject choice. The chosen mascot teaches on both platforms, through the "I show you / we do it together / you try / independent check" phases. Approved interactive objects (ITM-12 to ITM-15) are the means of participation. Blocked teaching cannot be bypassed (LE3-AC06). No mathematics thresholds are copied into other subjects. |
| LE4 | ASM-05 to 08, ASM-11/12/28/29; CAL-01, CAL-04 to 06; EXP-18/19; SEC-03                                                                            | Five functions on existing Stage 31/46/47/48 infrastructure; no new engine. The 20-question cap, the gentle clock, Stage 47 readiness and the paused Grades 4 to 5 written answers stay. Supported paper mode must be separate from the existing independent tests.                                                                                                                 |

**Conflicts LE4 raises, to settle before its assignments:**

- A supported paper mode alongside the existing no-hints tests: a design point, with independent
  tests unchanged.
- Duration data: settled on 24 December. Display to parents only, consistent with FD-0031; never
  evidence.
- Grades 4 to 5 written answers stay paused.
- Old readiness logic is to be reconciled with the independent-evidence rules through review.

**How later LE milestones are handled.** LE5 to LE9 will be mapped the same way: a dated handover
section and `le_reconciliation` links against the stable CAR IDs. The inventory is not
restarted. Unapproved items stay out of build scope, and no final design or engine approval is
implied.

## LE5 handover (24 December 2026, PR #61 at 7b64440)

LE5.01 to LE5.26 (Intelligent Academic Calendar and Personalised Study Planning) are
founder-approved product direction. PR #61 now holds 108 LE requirements (LE1 to LE5). LE5 was
mapped against the existing register, as **candidate links**: 24 rows, with no new rows and no
restart of the inventory.

| Area                           | CAR rows                               | LE5                                          |
| ------------------------------ | -------------------------------------- | -------------------------------------------- |
| Official calendar and terms    | CAL-07, CAL-08                         | LE5.03, LE5.04, LE5.14, AC01, AC05           |
| Events and parent management   | CAL-01, NAV-09                         | LE5.05, LE5.06, LE5.10, AC02                 |
| My Calendar and planning       | CAL-02, CAL-03, CAL-04, EXP-19         | LE5.01, LE5.02, LE5.09 to LE5.13, AC03, AC04 |
| Exam preparation and readiness | CAL-05, CAL-06, ASM-12                 | LE5.19, LE5.21, AC08                         |
| Holidays and rest              | CAL-09, EXP-05                         | LE5.18, AC07                                 |
| Grade progression              | CAL-10                                 | LE5.16, LE5.17, AC06                         |
| One recommendation authority   | EDI-27, LEX-02, EDI-15                 | LE5.15, LE5.25, AC03                         |
| Reminders                      | NAV-11                                 | LE5.20, AC09                                 |
| Privacy and isolation          | SEC-03, SEC-04, SEC-07, SEC-16, NAV-16 | LE5.23, AC10                                 |
| Verification before release    | EDI-36                                 | LE5.26, AC12                                 |

**What LE5 does not authorise:** no new planning algorithm beyond #38, no hosted 2027 import, no
new paid reminder service and no school or location data. LE5's acceptance checks are proposed
checks, not passed ones.

**Three kinds of status are kept apart throughout this register:**

1. **Approved direction:** an approved LE or FD says what should exist.
2. **An opened assignment:** a bounded piece of work, started separately (`assignments.md`).
3. **Completion and deployment:** what is built, on `integration`, and on the preview, each with
   its evidence.

A candidate link is a mapping for planning. It is not requirement-by-requirement traceability or
proof that a requirement is met.

## Founder decisions recorded on 24 December 2026

| Decision                                                                                                                                                                                                             | Rows                           | Assignment       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------- |
| Roadmap and priority order approved                                                                                                                                                                                  | all                            | assignments.md   |
| No paid teachers now. Use validated specialist AI agents, with ChatGPT reviewing method and findings. AI review is never human verification; the human-review requirement is kept for reconsideration before release | ASM-29, LNG-11, EDI-36         | A-REV-1, A-REV-2 |
| 2027: source verification and local rehearsal approved; hosted imports and database changes need separate approval                                                                                                   | CAL-07, CAL-08, CUR-05         | A-CAL-1          |
| Parent-confirmed January grade-progression prompt; a grade never changes automatically                                                                                                                               | CAL-10                         | A-CAL-2          |
| Teaching audio: feasibility research, voice comparisons, storage and cost analysis under #63; no expenditure                                                                                                         | ITM-25, RDG-20, RDG-21, LNG-14 | A-AUD-1          |
| The freezes on new illustrations, teaching-board expansion and new games are retained, to be reconsidered after the educational implementation plan                                                                  | ITM-10, RDG-13, EXP-13         | none             |
| Dress-up retired on both platforms. The website removal is prepared as a bounded change that keeps the necessary history; celebrations and encouragement stay                                                        | MAS-20, EXP-15                 | A-DRS-1          |
| Preserve all approved assets in a consolidated, version-controlled library; verify ownership, storage, access and deployment first                                                                                   | GFX-18                         | A-AST-1          |
| Accurate academic-year and curriculum-source labels, verified against the official documents before database changes                                                                                                 | CUR-03                         | A-CAL-3          |
| Keep the gentle exam clock; duration for parents only where consistent with FD-0031; speed never influences any educational decision                                                                                 | ASM-28                         | A-SAF-7          |

## Revision 3: ChatGPT's seven remaining findings

| #   | Finding (short)                                                 | Outcome                                                                                                                                                                                                                                                                |
| --- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | RDG-01's check is historical and data-scope only                | Fix: RDG-01 moved to `integrated`, with its historical independent check kept and scoped. Current-build verified total is 0.                                                                                                                                           |
| 2   | Stale hosted status in CUR-20, CUR-07 and CUR-01; stale PR body | Fix: rows corrected from `deploy/database-approval.json` and the #12 closeout. The content version imported is kept separate from row-level status. PR body updated.                                                                                                   |
| 3   | "Eleven rows raised" is wrong                                   | Fix: seven P2→P1 rows plus the new LEX-02; net +8.                                                                                                                                                                                                                     |
| 4   | RDG-03 id policy conflicts; containment vs correction           | Fix: policy checked (`docs/deployment-safety.md` sections 2, 3 and 9). Q6 changes the meaning of its correct option, so a correction is superseded with a new id; Q7 and Q8 wording may keep their ids. Containment (hold) is separate from the unapproved correction. |
| 5   | Stale notes contradict LE1/LE2; ASM-22 D1R.3 source             | Fix: stale notes labelled historical with provenance kept (MAS-17, CUR-11, SEC-20, SEC-24, ITM-25, RDG-20, RDG-21, LNG-11 and others). D1R.3 was an unfinished Claude work item, never committed or approved; it is not a rule.                                        |
| 6   | #51 gate sequence; SEC-24 belongs in Phase A                    | Fix: the gates are written out in order (specification → failing regression tests → bounded correction → independent cross-version re-verification → separate founder activation decision). SEC-24 is in Phase A as read-only verification.                            |
| 7   | LE3 and LE4 now approved                                        | Fix: dated handover above; 61 candidate links on 60 rows; conflicts listed; later LE milestones follow the same method.                                                                                                                                                |

## Revision 2: ChatGPT's nine findings and what changed

| #   | Finding (short)                                                   | Outcome                                                                                                                                                                        |
| --- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | "No teaching journey can start" is too broad                      | Fix: narrowed to skill-gap journeys, with code reference (EDI-13, ITM-16 to ITM-18). #51 stays first.                                                                          |
| 2   | Held lesson reachable on the phone; fixture count wrong           | Fix: count corrected to four, reachability traced, CUR-11 and CUR-21 raised to P1. Test requirement recorded: store-bundle positive and sabotage tests.                        |
| 3   | RDG-03 confirmed; R0 corrections are proposals                    | Fix: hold recommended until a fluent reviewer and the founder approve; new id under the marking lock.                                                                          |
| 4   | Store-bundle sample keys and preview isolation are release gates  | Fix: SEC-20, NAV-03 and SEC-24 raised to P1 release gates.                                                                                                                     |
| 5   | Verification semantics                                            | Fix: approval, stage and verification recorded separately; 20 of 21 "verified" entries reclassified with dated scope; totals recalculated. No approval or test record removed. |
| 6   | FD-0026 teaching audio                                            | Fix: scopes separated; one tracked item opened (#63, planning only); moved early in the roadmap.                                                                               |
| 7   | Calendar approximation and the 13 January deadline                | Fix: B2 read-only verification and local rehearsal moved to run in parallel with Phase A; no hosted import implied; grade change parent-confirmed only.                        |
| 8   | LE1 and LE2 approved                                              | Fix: reconciled into 29 rows plus 7 new LEX rows, through #38; no new engine or issue duplicated.                                                                              |
| 9   | Teacher review and verification planning are release dependencies | Fix: ASM-29, LNG-11 and EDI-36 raised to P1; approval status separated from stage, so the 20 proposed items are visibly not to be built.                                       |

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

**A-SAF-6 (24 December 2026):** each other row has been corrected, or marked historical where the
document is a dated specification: readiness rows 8, 9, 12, 17, 19 and notes 8, 18, 19;
`production-readiness.md` (39 migrations on the preview, run 51449440834); the Pizza Shop and
fractions pilot specifications (dated status notes); `PROJECT_STATUS.md`; the handover (dated
note; current parity is NAV-01); the `early-help.ts` header. Also corrected: `data-inventory.md`
(content-approval migration) and `docs/mobile/release-checklist.md` (SEC-23), where whether the
engine stays on for the first real families is left to the founder. Approvals that exist only
outside the decision register (below) are unchanged: recording them is the founder's register.
Also flagged, not changed: the founder standing rule in `PROJECT_STATUS.md` ("Local migrations …
are not applied to any hosted database") is out of date since #12 (open question 317).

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
- the memory checks due 7 and 21 days after "can do it alone", with windows of 7 and 14 days (src/learning/engine/rules.ts `retention`; ChatGPT review, 24 December 2026: the window lengths, not the check days);
- most of the 34 curriculum-audit decisions;
- the native Pizza Shop rebuild (founder, 23 December 2026).

Recording them is a founder task: the decision register is the founder's record.

## Founder decisions: what is still genuinely open

Revision 1 asked 14 questions. LE1, LE2 and existing rules have since answered several, so they
are not asked again:

| Revision 1 question                       | Now                                                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 2 One teacher (MAS-17)                    | Settled by G1 and LE2.21: the chosen mascot teaches.                                                                             |
| 3 One home flow (EXP-05 to EXP-07)        | Settled by LE1 and LE2: one Brain-owned invitation through #38, six destinations, no compulsory mission.                         |
| 4 Held lesson in the phone files (CUR-11) | Settled by the existing hold rule: held content never reaches children. A Phase A fix, not a new decision.                       |
| 5 Afrikaans reading questions (RDG-03)    | Hold under the existing content rules; the reworded questions come to the founder for approval later, after review.              |
| 6 Sample learner (NAV-03, SEC-20)         | Settled by handover rule 1.2: nothing sample-only in store builds. A release gate.                                               |
| 10 XP dress-up (MAS-20)                   | Direction settled by FD-0011 and LE1/LE2: not built on the phone, not reintroduced. Only the website removal stays open (below). |
| 14 Diversity rule record (ASM-22)         | A record-keeping task for Claude, not a founder decision.                                                                        |
| 1 Phone parent area                       | Deferred to LE8 (parent experience), which ChatGPT and the founder are drafting; not asked now.                                  |

**Still open (founder), after the decisions of 24 December 2026:**

1. **Hosted 2027 import.** After A-CAL-1's source verification and local rehearsal, approve (or
   not) importing the 2027 term dates and revised plans to the preview (CUR-05, CAL-08).
2. **Teaching-audio voice and cost (OQ 214).** After A-AUD-1's research under #63.
3. **Human teacher review.** Kept as a release requirement, to be reconsidered before release
   (ASM-29, LNG-11). No recruitment or cost now.
4. **The freezes.** To be reconsidered after the educational implementation plan.
5. **[Settled 24 Dec 2026, after ChatGPT's third review] The semantic marking principle.** Once
   previous answers exist, a change to what counts as correct, the meaning of options, accepted
   alternatives, rubrics or assessment validity needs a new question id or version. Cosmetic
   wording, spelling and punctuation follow the existing correction process. Historical answers
   are never silently reinterpreted. A specification and safeguards go to independent review
   before any marking rule changes.
6. **[Settled 24 Dec 2026] Recording approvals.** LE1 to LE9 will be consolidated into the
   decision register once the whole Learner Experience Programme is approved. Approved
   specifications in PR #61 are not re-approved.

Settled on 24 December 2026 (see the table above): the priorities, AI specialist review instead of
paid teachers, the January grade prompt, dress-up retirement, the asset library approach,
curriculum labels, exam timing, the freezes for now, and #63 research. Settled earlier by LE1, LE2
and existing rules: one teacher, one home flow, the held lesson, the sample learner, and the
ASM-22 record.

## Roadmap (approved by the founder on 24 December 2026)

This follows ChatGPT's recommended order, and the founder approved it on 24 December 2026. Each
assignment still needs to be opened before work starts; see [assignments.md](assignments.md).

- **Order:** containment and accuracy first; then the #51 behaviour specification and its
  independent review. Two read-only tracks run in parallel. Safe skill-gap teaching comes back
  only after its gates. Then come bounded vertical slices of real learning, before broad parity
  and polish.
- **Kept throughout:**
  - the five #51 blockers;
  - the frozen assessment rules;
  - the engine off-switches;
  - production isolation;
  - no spending;
  - no real-child use.
- **Approval:** the 19 `proposed` items are not built until approved. Holding defective or held
  content is containment under existing rules, not a new feature, so "proposed" never blocks
  it.

**Approved by the founder on 24 December 2026, in this order.** The bounded assignments are in
[assignments.md](assignments.md).

**Phase A: containment and accuracy (Claude; no new features):**

- Remove held material from child-facing bundles, and add the store-bundle positive and sabotage
  tests (CUR-11, CUR-21).
- Put the RDG-03 questions on hold, pending review.
- Separate dev-only fixtures, so store builds have no sample learner, local marking or answer
  data (SEC-20, NAV-03).
- Preview isolation: read-only verification and containment of the synthetic-only preview
  (SEC-24). Record the evidence of what protects it; make no claim about Vercel settings without
  evidence, and no hosting change.
- Extend the picture-answer guard (ASM-04, #25).
- Correct the out-of-date status documents (documentation only).

**In parallel with A: two read-only tracks:**

- **B2 calendar and curriculum:**
  - read-only verification of the latest sources, and a local rehearsal (CAL-08, CUR-05, #20);
  - the founder's import decision follows.
- **Audio and review readiness:**
  - #63 design and voice-feasibility planning;
  - the teacher and Afrikaans review plan (ASM-29, LNG-11);
  - the educational verification plan, with stable CAR IDs linked to the forthcoming
    Educational Verification Register (EDI-36).

**Phase B: the educational core:**

1. The founder approves the #51 behaviour specification, after ChatGPT's independent review
   (#52, #43).
2. Regression tests are written that actually reproduce each recorded failure (EDI-24,
   cross-version).
3. A bounded correction of all five mandatory blockers follows.
4. Independent cross-version re-verification.
5. A separate founder activation decision, for example to restore skill-gap teaching so the D1
   to D3 journeys can start (EDI-13).

Nothing is activated by writing a specification or tests alone. Same-day teaching (#6) and
transfer checks follow under the same gates.

**Phase C: one recommendation authority and the LE2 home:**

- Build #38 as the single planner, with safety filtering first (LEX-02).
- Then the LE2 mascot invitation and the six destinations on both platforms (LEX-01, LEX-03,
  NAV-02, EXP-05 to EXP-07).
- No second recommendation engine.

**Phase D: bounded vertical slices of real learning:**

- One topic at a time, end to end on both platforms: discover, teach with the approved
  interactive objects (G4.1, G4.2, G5.1A with a real "you try" step), independent fresh check,
  retention, and the parent view.
- The existing server routes the phone does not use yet come in with the slice that needs them:
  practice tests, "Where are we?", memory, mastery and challenges.

**Phase E: broader parity and visual standard (Astra and Claude):**

- Reading templates, illustrations and teaching scenes on the website.
- The website palette and wordmark, and the shared frame.
- Responsive and touch-target fixes (#32).
- The living mascot (#16).
- The Pizza Shop hosted build and native rebuild (EXP-01, EXP-04).
- Astra's library (#19) and the icon (#31), as decided.
- Device acceptance on tablet, landscape and Android.

**Phase F: release gates (founder and legal; planned early, not after an intended launch):**

- POPIA (#34) and South African hosting (#33).
- Infrastructure and store requirements (#8, #35).
- Preview isolation (SEC-24).
- Teacher review sign-off, teaching audio (#63), and the parent area as LE8 decides.

## Coordination

- **Learning Science Research Programme (#52).** Phase B is educational behaviour: ChatGPT
  reviews each specification before it is implemented, under #52 and #43. CAR1 adds no new
  intelligence system and changes no rule.
- **The Educational Constitution, Master Educational Implementation Plan and Educational
  Verification Register** are forthcoming; none exists in this repository yet. CAR1's IDs are
  stable, so those documents can refer to them. Once the Verification Register exists, it should
  become the record behind each `verified` lifecycle entry here.
- **ChatGPT's independent review (#42).** The first pass produced nine findings, all answered
  in revision 2. Suggested second pass:
  - check each revision 2 change against its finding;
  - re-check the reclassified verification entries and the new totals;
  - review the LE reconciliation and the LEX rows;
  - review the revised roadmap order;
  - continue the omission review.

  CAR1 and #42 are not closed by this revision. Revision 3 is submitted for independent review
  before PR #62 is merged. #42's broader educational, source and omission audit stays open.

- **LE3 to LE9** are being written by ChatGPT and the founder in parallel. Each one will be
  reconciled against the stable CAR IDs, in the way LE1 and LE2 were.
- **Existing issues** are linked in each row's `issues` field. No issue was duplicated.
  - Revision 2 opened one, #63 (teaching audio), as finding 6 asked.
  - Other gaps with no issue have none opened yet: the general Afrikaans review, the 2027 plan
    import, the sample learner and the held phone lesson. They wait for the priority decision.

## What was not changed

No application code, content, schema, status, switch, workflow, test or hosted setting was
changed in either revision. No engine was activated. Production, Neon and Vercel were not
touched. The only files are the five in this folder and `docs/review/ai-specialist-review-validation.md` (a proposed process, added in revision 3). LE1 and LE2 stay in PR #61; they were read,
not copied or changed.
