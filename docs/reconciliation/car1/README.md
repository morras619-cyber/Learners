# CAR1 — Comprehensive App Reconciliation: inventory and gap analysis

**Issue:** #60. **Checked against:** `integration` fd0e580 (23 December 2026). **Revision 2**
(24 December 2026) addresses ChatGPT's first independent evidence review (#42, nine findings)
and reconciles the founder-approved LE1 and LE2 directions (PR #61 at c83c118). **Status:**
inventory and gap analysis only, submitted for a second independent review. **No corrective
work starts** until ChatGPT has reviewed this revision and the founder has approved the
priorities.

## What this is

This register lists everything previously approved for Wraggies and checks it against what the
unified app does today: the website (`src/`), the phone app (`mobile/`) and their shared server
(`src/app/api/mobile/v1/`). It records missing features on both platforms, not only the
differences between them.

| File                            | Contents                                                           |
| ------------------------------- | ------------------------------------------------------------------ |
| [README.md](README.md)          | Method, summary, key findings, founder questions, proposed roadmap |
| [register.md](register.md)      | One short table per area, 321 items                                |
| `register.csv`, `register.json` | The full record for every item: all 22 fields                      |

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
  `approved; direction replaced in part by LE1/LE2`. The register lists 301 approved items and
  20 proposed ones; earlier wording that called all 314 "previously approved" was wrong.
- **Stage** (`lifecycle`), the highest stage reached, with evidence:
  - `proposed` / `approved`: not built.
  - `implemented`: code exists somewhere, possibly only on a side branch.
  - `integrated`: on `integration`, and either reachable through normal navigation or
    deliberately behind a switch. The row says which.
  - `verified`: an **independent, current-build** check of the item's function, with the record
    and its exact scope cited. Only one item meets this (RDG-01).
- **Verification evidence** (`verification`), a list that can hold several kinds, none of which
  is counted as another:
  - `automated checks`: unit, database or browser tests, guards, fingerprints, preflight runs.
  - `historical founder approval` or `historical founder device check`: dated, and on the build
    that existed then (often the legacy branch build), not the current unified build.
  - `current-build founder device check, partial`: #15 on f884b37, which covered one practice,
    one check-up and one teaching sitting, not every format or rule.
  - `independent review`: ChatGPT or a canary-trusted reviewer, with its scope.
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
| RDG Reading content and genre templates          | 26      | 3      | 4      | 6               | 1                                  | 5                                   |
| CUR Curriculum and content bank                  | 29      | 2      | 8      | 6               | 0                                  | 0                                   |
| CAL Calendars, study plans, exam preparation     | 10      | 0      | 6      | 3               | 0                                  | 0                                   |
| EXP Pizza Shop and other experiences             | 23      | 0      | 10     | 6               | 0                                  | 0                                   |
| NAV Dashboards, reports, settings, navigation    | 21      | 1      | 9      | 1               | 0                                  | 0                                   |
| LNG English and Afrikaans                        | 16      | 2      | 2      | 5               | 0                                  | 0                                   |
| SEC Security, privacy, child protection          | 25      | 5      | 5      | 3               | 0                                  | 0                                   |
| LEX Learner experience (LE1/LE2, new in rev. 2)  | 7       | 1      | 3      | 5               | 0                                  | 0                                   |
| **Total**                                        | **321** | **44** | **95** | **87**          | **1**                              | **12**                              |

- **By approval:** 298 approved, 3 approved with their direction replaced in part by LE1/LE2
  (EXP-05, EXP-15, MAS-20), and 20 proposed.
- **By stage:** 20 proposed, 51 approved but not built, 32 implemented (4 only on side branches),
  217 integrated and 1 verified.
- **By priority:** 44 P1, 95 P2, 131 P3 and 51 P4.
- **Revision 1 said** 314 items, 36 P1, 99 P2, 82 missing on both, and 21 verified.
- **Why the totals changed:**
  - Seven LE rows were added (LEX-01 to LEX-07).
  - Twenty "verified" entries were reclassified (finding 5).
  - Eleven rows were raised to P1: CUR-11, CUR-21, SEC-20, NAV-03, SEC-24, ITM-25, LNG-14,
    ASM-29, LNG-11, EDI-36 and LEX-02.
  - 176 rows now name automated checks as evidence. That is coverage, not verification.

**What "verified" rests on now.**

- RDG-01 is the only item with an independent check: ChatGPT's RG2B review and the RG2C
  recomputation of 15 December. That check covers the passage inventory and the frozen genre
  registry only, not presentation, wording or current-build behaviour.
- **Twelve items have historical or partial founder checks** (ASM-01, ASM-10, ASM-13, ASM-15,
  EDI-10, MAS-01, GFX-05, RDG-04, RDG-05, RDG-06, RDG-17 and RDG-22). Each check is kept with
  its date and the build it ran on.
- CUR-09's re-check was an AI subject specialist with no canary run, not a teacher, so it is
  recorded as such.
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

**Still open (founder):**

1. **Implementation priorities.** Approve, change or reorder the roadmap below, after ChatGPT's
   review of this revision.
2. **The 2027 curriculum and calendar (needed early January).** When the read-only verification
   is done, should the revised 2027 plans and term dates be imported to the preview? Should
   parents get a January "move up a grade?" prompt? (CUR-05, CAL-08, CAL-10, #20)
3. **Teacher and fluent-Afrikaans reviewers (release dependency).** How they are found, and at
   what cost (OQ 45). (ASM-29, LNG-11)
4. **Teaching-audio voice, storage and cost (OQ 214).** Planning can start under #63 without
   this; recording cannot.
5. **The 18 December freezes.** Do the freezes on new illustrations, teaching-board expansion and
   new games still apply now that LE7 (Wraggies World) is being planned? (#22; blocks ITM-10,
   RDG-13 and EXP world items.)
6. **Website dress-up.** Remove the existing XP hats and backgrounds from the website under
   FD-0011? Removal needs a schema change, data inventory and export updates. (MAS-20, OQ 252)
7. **Astra's 58.7 MB library.** Import it into this public repository, or keep it on Astra's
   branches and link to it? (#19, GFX-18)
8. **Smaller wording questions:** keep or rename the "2026 ATP" label (CUR-03, OQ 278); show
   practice-test time to parents for display only, given FD-0031 (ASM-28).
9. **Recording approvals.** The approvals listed above that are not in the decision register
   wait for the founder to add them. LE1 and LE2 deliberately carry no FD number.

## Proposed roadmap (revision 2: for ChatGPT review and founder approval)

This revision follows ChatGPT's recommended order. It is a proposal, not clearance.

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
- **Approval:** every item needs the founder's priority approval before work starts. The 20
  `proposed` items are not built until approved.

**Phase A: containment and accuracy (Claude; no new features):**

- Remove held material from child-facing bundles, and add the store-bundle positive and sabotage
  tests (CUR-11, CUR-21).
- Put the RDG-03 questions on hold, pending review.
- Separate dev-only fixtures, so store builds have no sample learner, local marking or answer
  data (SEC-20, NAV-03).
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

1. Write the #51 behaviour specification (post-rest behaviour, intervention choice).
2. ChatGPT reviews it independently under #52 and #43 before any code.
3. Then the cross-version regression standard (EDI-24).
4. Then, only after those gates and an explicit founder decision, restore safe skill-gap teaching
   so the D1 to D3 journeys can start (EDI-13).
5. Same-day teaching (#6) and transfer checks follow under the same gates.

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

  CAR1 and #42 are not closed by this revision.

- **LE3 to LE9** are being written by ChatGPT and the founder in parallel. Each one will be
  reconciled against the stable CAR IDs, in the way LE1 and LE2 were.
- **Existing issues** are linked in each row's `issues` field. No issue was duplicated.
  - Revision 2 opened one, #63 (teaching audio), as finding 6 asked.
  - Other gaps with no issue have none opened yet: the general Afrikaans review, the 2027 plan
    import, the sample learner and the held phone lesson. They wait for the priority decision.

## What was not changed

No application code, content, schema, status, switch, workflow, test or hosted setting was
changed in either revision. No engine was activated. Production, Neon and Vercel were not
touched. The only files are the four in this folder. LE1 and LE2 stay in PR #61; they were read,
not copied or changed.
