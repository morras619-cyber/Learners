# Founder decision register

The one list of founder decisions. Started 22 December 2026 (consolidation directive, section 9).
First pass: it covers the decisions of November and December 2026 that are still in force, the
permanent principles, and the ones superseded since. Older detail stays in its source.

## How to read and add entries

- **IDs never change or get reused** (FD-0001, FD-0002, …). Add new decisions at the end.
- **Decision** gives the founder's exact words in quotation marks where they were found. Otherwise
  it says "summary", and "wording not located; summary" where no record of the words was found.
  Nothing here reinterprets a decision: the source wins.
- **Category** is one of: product direction, implementation, educational content, expenditure,
  database change, public release, rejected, deferred. A decision that covers two gives both
  ("educational content; implementation"). An approval in one category does not authorise
  another (directive, section 9).
- **Status** is one of: In force, In force (temporary), Approved, being prepared (approved but
  not done yet), Partly superseded, Superseded, Open (still the founder's call). A note in
  brackets may follow, such as "(merging)".
- Decision packs that explain options in depth stay in this folder:
  [hosting and email](hosting-and-email.md),
  [leaked-password check](leaked-password-check.md),
  [marking in other subjects](marking-other-subjects.md).
- Open questions are numbered in [docs/open-questions.md](../open-questions.md) ("OQ 268" below).

## Permanent principles

### FD-0001 · Learning philosophy: alongside teachers

- Date: 8 December 2026 · Category: product direction · Status: In force
- Decision (summary): Learners works alongside teachers, never replaces them; patient, adaptive
  teaching; "we don't know yet" when evidence is thin; call in a parent or teacher when needed.
- Scope: all teaching and reporting.
- Source: [learning philosophy](../learners-philosophy.md); `CLAUDE.md` core principle.

### FD-0002 · No AI marking, no paid runtime AI, no external AI in the product

- Date: 5 December 2026 (marking); 18 December 2026 (runtime AI) · Category: product direction ·
  Status: In force
- Decision (summary): "No AI marking." Children's answers are never sent to an AI service;
  no paid runtime AI; no external AI, APIs or API keys in the product or the simulations.
- Source: [marking in other subjects](marking-other-subjects.md); archived project status,
  standing rules ([history](../archive/project-status-history-2026-12-22.md)); OQ 56.
- Limitations: development-time agents are internal tools, never shown to families.

### FD-0003 · Children's data: nickname, grade, avatar, PIN only

- Date: project rules (before December 2026) · Category: product direction · Status: In force
- Decision (summary): no surname, photo, ID, address, school, phone or free text for children;
  consent recorded; export and real deletion; no trackers, leaderboards or child messaging.
- Source: `AGENTS.md` "Children's data and POPIA"; [data inventory](../data-inventory.md).
- Limitations: retention periods and consent proof need a lawyer (OQ 2, OQ 5).

### FD-0004 · Founder approval, AI review and teacher review stay distinct

- Date: 22 December 2026 · Category: educational content · Status: In force
- Decision (exact): "Founder approval, AI review and teacher review remain distinct."
- Scope: every record, screen and report; founder-approved content is never called
  teacher-reviewed.
- Source: FD-0034; `AGENTS.md` curriculum rules.

### FD-0005 · Never invent CAPS; flag CAPS/ATP conflicts

- Date: project rules; refined 10 December 2026 · Category: educational content · Status: In force
- Decision (summary): curriculum lives in the database with document, version and page; imports
  never reword. "CAPS sets the curriculum requirements and year-end outcomes; the applicable DBE
  ATP sets the term sequence where it clearly gives one, but never silently erases or contradicts
  a CAPS requirement."
- Source: OQ 110 (decided 10 December 2026); `AGENTS.md`.

### FD-0006 · The existing curriculum authority governs (CRA, K4.1)

- Date: 21 December 2026 · Category: educational content · Status: In force
- Decision (exact): "the existing curriculum authority governs. Its Grade 2 bound is 99, so the
  102 items are withheld" (OQ 260); "the existing curriculum authority governs; unresolved items
  are withheld" (OQ 261).
- Files: `data/curriculum/difficulties/catalogues/curriculum-holds.json`.

### FD-0007 · No automatic database reset

- Date: 12 December 2026 · Category: database change · Status: In force
- Decision (summary): "No build ever wipes, resets or replaces a database." A failed import
  stops the build and leaves the database as it was.
- Source: `docs/deployment.md` "No automatic database reset".
- Supersedes: the preview-reset rule of 11 December 2026.

### FD-0008 · Deployment and database safeguards (S1-S9)

- Date: 12-13 December 2026 · Category: database change · Status: In force
- Decision (summary): marking lock (a published id's marking never changes; corrections get a
  new id and a `superseded` entry); one import at a time; only `integration` and `main` may
  change the shared database; the S9 approval gate.
- Source: [deployment safety](../deployment-safety.md), approval list items 1, 3, 6.
- Files: `deploy/database-approval.json`, `scripts/build/database-approval.ts`.

### FD-0009 · No public release or promotion to main without founder release authorisation

- Date: 22 December 2026 · Category: public release · Status: In force
- Decision (exact): "Nothing may be promoted to main or publicly deployed without the
  appropriate founder release authorisation. Do not promote the candidate into main simply to
  improve the appearance of GitHub."
- Source: [directive](../founder/directives/2026-12-22-business-grade-consolidation.md),
  section 4.

### FD-0010 · Brand: Wraggies, "Nou verstaan ek!"

- Date: 22 December 2026 (commit date; the commit message says 23 December) · Category: product
  direction · Status: In force
- Decision (wording not located; summary): Learners becomes Wraggies on every customer-facing
  screen, with the tagline "Nou verstaan ek!".
- Files: commit 1e5e352; [store listing draft](../store/listing.md).
- Limitations: repository, package, database, env var and API names deliberately unchanged.

### FD-0011 · Tamagotchi-style care removed

- Date: 21 December 2026 (A1 milestone) · Category: product direction · Status: In force
- Decision (wording not located; summary): "The founder removed pet care, clothing bought with
  stars and accessory economies" (as recorded in the integration document).
- Source: [living mascot integration](../design/living-mascot-integration.md); OQ 252.
- Limitations: the leftovers (XP dress-up, Pizza Shop decorations, buddy moods) are listed, not
  deleted; what to retire is open (OQ 252).

### FD-0012 · Rewards: XP only, cosmetic, no loss-based streaks

- Date: project rules · Category: product direction · Status: In force
- Decision (summary): XP only, small daily cap, cosmetic only; no purchasable currency, loot boxes
  or loss-based streaks; never "struggling" from one session.
- Source: `AGENTS.md` "Children's data and POPIA".

### FD-0013 · South Africa first

- Date: project rules · Category: public release · Status: In force
- Decision (summary): before any real family data exists, the live app and database run on
  South African hosting; until then only made-up data on hosted links.
- Source: `AGENTS.md`; [hosting and email](hosting-and-email.md) (choice still open, FD-0050).

## Working rules

### FD-0014 · Sixteen specialist agents

- Date: 9 December 2026 · Category: implementation · Status: In force
- Decision (summary): development-time agents in `.claude/agents/`; writers never review their
  own work; no agent approves content, merges, deploys or adds paid services.
- Source: `CLAUDE.md` "Specialist agents"; test `src/lib/agents-config.test.ts`.

### FD-0015 · Product and educational standards charter

- Date: 15 December 2026 · Category: product direction · Status: In force
- Decision (summary): read the approved charter before planning, building, reviewing or closing
  a milestone; approval of the charter is not approval of features, spending or deployment.
- Source: [charter](../standards/learners-product-standards.md).
- Limitations: one canonical charter from the `learners-product-standards` branch is still to be
  reconciled (directive, section 5).

### FD-0016 · Universal design standard

- Date: 17 December 2026 · Category: product direction · Status: In force
- Decision (summary): every screen works in six formats (phone and tablet portrait and
  landscape, desktop, ultrawide), English and Afrikaans, one design system, web and native.
- Source: [standard](../standards/wraggies-universal-design-standard.md); GitHub issue #4.

### FD-0017 · Smart Teaching Board brief

- Date: 17 December 2026 · Category: product direction · Status: In force
- Decision (summary): trusted steps only (generator numbers or validated annotations equal to
  the marking answer); off in tests, checks and diagnostics; Astra's graphics preserved.
- Source: [Smart Teaching Board spec](../specs/wraggies-smart-teaching-board.md).

### FD-0018 · A full GitHub CI run counts as `npm run ci`

- Date: 17 December 2026 · Category: implementation · Status: In force
- Decision (summary): a green full CI run (`ci-result` at level `full`) on the same commit
  counts the same as a local `npm run ci`; a light or skipped run does not.
- Source: `CLAUDE.md` "How we work".

### FD-0019 · Verification levels 1-3

- Date: 18 December 2026 · Category: implementation · Status: In force
- Decision (summary): verify by risk (rapid, feature, full); unsure means the higher level;
  founder preview links first once the environment's own checks pass.
- Source: `CLAUDE.md` "Verification levels";
  [CI efficiency](../integration/wui2-ci-efficiency.md) section 7.

### FD-0020 · Test environment (Option B) and its one password secret

- Date: 18 December 2026 · Category: implementation · Status: In force
- Decision (summary): "Founder approval: Option B": a throwaway private copy with made-up data,
  opened in Expo Go; only `TEST_ENVIRONMENT_PASSWORD` may be read, in that workflow only (WUI2
  exception).
- Source: [test environment](../test-environment.md).

### FD-0021 · Pizza Shop for every learner in the test environment

- Date: 18 December 2026 · Category: implementation · Status: In force
- Decision (summary): every test-environment learner sees the Pizza Shop; production builds
  leave it out until its review items are cleared and the founder approves.
- Source: [test environment](../test-environment.md) "Pizza Shop for every learner".

### FD-0022 · Grade 6 fractions priority and freeze list

- Date: 18 December 2026 · Category: product direction · Status: Superseded by FD-0092
- Decision (summary): one guided Grade 6 fractions experience behind one Home button, reusing
  the Brain; frozen: STB expansion, new games, new illustrations, advanced Homework Helper,
  unnecessary redesigns.
- Source: [archived project status](../archive/project-status-history-2026-12-22.md), "Earlier".
- Superseded by: the pilot was declared complete (FD-0023) and the priorities of FD-0041 list
  Grades 1-7 expansion and Homework Helper. Which freezes still apply: decided in FD-0092.

## Educational decisions

### FD-0023 · Grade 6 fractions pilot complete (synthetic)

- Date: 20 December 2026 · Category: educational content · Status: In force
- Decision (summary): the pilot is complete in the synthetic testing environment; no further
  refinement cycle.
- Source: [pilot completion](../specs/grade6-fractions-pilot-completion.md).

### FD-0024 · Mathematics Intelligence Framework; MIF1 accepted

- Date: 20 December 2026 · Category: educational content · Status: In force
- Decision (summary): MIF1-MIF6 plan for Grades 1-7; MIF1 accepted; MIF1.1 and MIF2 approved
  to build; approval to change the frozen `src/learning/brain.ts` for MIF1.2 (re-frozen DX v2.2).
- Source: [pedagogical framework](../standards/wraggies-pedagogical-framework.md);
  [archived project status](../archive/project-status-history-2026-12-22.md).
- Limitations: MIF2 r1/r2 readers stay inactive and frozen (FD-0029).

### FD-0025 · Fraction symbols, ranges and wrong options (Foundation Phase)

- Date: 10 December 2026 · Category: educational content · Status: In force
- Decision (summary): Grades 2 and 3 use no written fraction symbols (OQ 111); "at least" is a
  minimum, never an upper limit (OQ 109); wrong options stay in the taught range (OQ 112).
- Source: OQ 109, 111, 112.

### FD-0026 · Read-aloud mandatory for Foundation Phase teaching

- Date: 21 December 2026 · Category: product direction · Status: In force
- Decision (exact): "read-aloud is mandatory for Foundation Phase teaching before release and
  should be available in Grades 1-7."
- Source: OQ 214; [read-aloud audio](../standards/read-aloud-audio.md).
- Limitations: voice, storage and cost still open (OQ 214).
- Supersedes: "recordings later" (7 December 2026, OQ 46) for Foundation Phase teaching.

### FD-0027 · Base-ten colours

- Date: 21 December 2026 · Category: product direction · Status: In force
- Decision (exact): "permanent base-ten colours are ones turquoise, tens golden yellow and
  hundreds lavender. Colour reinforces the maths and is never the only cue."
- Source: OQ 226.

### FD-0028 · Child-centred teaching; D1 as provisional benchmark

- Date: 21 December 2026 · Category: educational content · Status: In force
- Decision (summary): the first D1 was not approved as benchmark; the redesigned D1 is the
  provisional benchmark with refinements; permanent requirements in the child-centred standard.
- Source: [child-centred teaching](../standards/child-centred-teaching.md); archived project
  status, MIF3.2R and D1 refinements.

### FD-0029 · Research stays inactive: MIF2 r1/r2, K0-K4

- Date: 21-22 December 2026 · Category: deferred · Status: In force
- Decision (summary): K0-K3 approved as draft research, not teacher-validated; K4.1 and limited
  K4.2 approved; K4 research phase closed (no K4.3-K4.6). MIF2 r2 and the EI engines are never
  activated without approval; the two r2 shortcomings stay unresolved (OQ 263).
- Source: OQ 259-267; [K4.1](../review/k4-1-external-evidence-feasibility.md),
  [K4.2](../review/k4-2-external-case-reading.md).

### FD-0030 · Research access: hosts yes, paid library no, restricted data excluded

- Date: 21 December 2026 · Category: expenditure · Status: In force
- Decision (exact): "approved; 16 hosts added" (OQ 264); "deferred; no paid library access for
  now" (OQ 265); "restricted or ambiguously licensed learner datasets are excluded from internal
  benchmarks unless permission is established; children's scanned work is not reproduced without
  authorisation" (OQ 266).

### FD-0031 · Marking: no response time; comma or point

- Date: 21 December 2026 · Category: educational content · Status: In force
- Decision (exact): "no response-time data … speed is never evidence" (OQ 259); "equivalent
  decimal answers are accepted with a comma or a point where they can be read only one way"
  (OQ 262).

### FD-0032 · Teaching without a label; one reteach policy; transfer checks

- Date: 21 December 2026 · Category: educational content · Status: In force
- Decision (exact, OQ 268): "approved … never invent a misconception ID; keep observed difficulty
  and inferred cause apart; any database change designed, tested and rehearsed locally only."
  OQ 269: "select one authoritative policy". OQ 270: "Simulated transfer checks … kept distinct
  from immediate success and retention."
- Files: [reteach policy](../specs/reteach-policy.md); migration `20270522090000_journey_basis`
  (local only).

### FD-0033 · Reasons, co-occurring difficulties, step-back threshold, honest uncertainty

- Date: 22 December 2026 (OQ 275 says 23 December; recorded on 22 December) · Category:
  educational content · Status: In force
- Decision (exact): OQ 271 "approved in principle … never after every question; must not
  contaminate independent assessment"; OQ 272 "A learner may have several difficulties at once";
  OQ 273 "keep 2 of 3 provisionally, only as readiness to resume teaching the original skill;
  never as mastery, confirmed prerequisite repair or resolution of a difficulty"; OQ 275 "reasons stay
  observation only … children are never penalised for honestly saying they are unsure."

### FD-0034 · Founder approval of the existing content

- Date: 22 December 2026 · Category: educational content · Status: In force
- Decision (exact): "I approve the existing curriculum content and question bank for
  integration into Wraggies and preparation for release across Grades 1-7 ... Founder approval,
  AI review and teacher review remain distinct."
- Scope: release-candidate integration; teacher review stays a separate, ongoing record.
- Files: commit b567026; `data/approval/hold-list.json`; `/admin/founder-approval`;
  migration `20270525090000_content_approval` (local only).
- Limitations: not applied to any hosted database; not public release.
- Supersedes: the rule that teacher review is mandatory before release.

### FD-0035 · D1-D3 in the private release candidate

- Date: 22 December 2026 · Category: educational content; implementation · Status: In force
- Decision (exact): "I approve D1–D3 for integration and activation in the private release
  candidate. I approve the teaching quality, but the previously requested day-one intervention and
  adaptive question-volume improvements must still be completed."
- Files: commit 1b186c0. Limitations: not public release; day-one work continues (v4.5).

### FD-0036 · Curriculum source labels

- Date: 22 December 2026 · Category: educational content · Status: In force
- Decision (exact): "Correct the curriculum source labels using the verified source documents.
  Do not unnecessarily withhold otherwise eligible journeys because of a labelling issue."
- Source: OQ 278 (resolved), OQ 285 (Grade 6-7 label still unconfirmed).

### FD-0037 · Holds: Grade 6 fractions and Life Skills

- Date: 22 December 2026 · Category: educational content · Status: Partly superseded
- Decision (exact): "Keep the seven Grade 6 fractions items and three Life Skills questions held
  until their actual educational issues have been resolved."
- Superseded by: FD-0038 for the Life Skills part. The fractions part stays in force.

### FD-0038 · Life Skills questions released

- Date: 22 December 2026 · Category: educational content · Status: In force (merging)
- Decision (exact): "Approved. Release the seven corrected Life Skills questions into the approved
  question bank. Record my founder approval and preserve the independent review results. Keep the
  Afrikaans first-language teacher review requirement separately recorded. Ensure the previous
  incorrect versions remain retired and cannot be presented to children."
- Source: `docs/review/holds/life-skills-recheck-2026-12-22.md` (on branch `rc/holds` until
  merged).
- Files: commit 988ff51 on `rc/holds` (not yet merged). Supersedes: Life Skills part of FD-0037.

### FD-0039 · Journey checking: Build, Challenge, Correct, Verify, Integrate, Expand

- Date: 22 December 2026 (the source says 23 December; recorded on 22 December, commit
  2c04d49) · Category: implementation · Status: In force
- Decision (summary): new journeys are challenged by the existing reviewer agents; blocking
  defects fixed with a test; teacher review recorded, not a gate on development.
- Source: [archived project status](../archive/project-status-history-2026-12-22.md).

## Application, preview and release

### FD-0040 · Complete Production Application

- Date: 22 December 2026 · Category: product direction · Status: In force
- Decision (wording not located; summary): the preview represents the release; approved
  features on by default in production; child, accuracy, security and privacy safeguards kept;
  unvalidated research, unreliable photo recognition and defective content stay inactive; only
  testing utilities, fictional data and simulated dates are private-only.
- Source: founder message of 22 December 2026; no written record of it was found on any branch.
- Limitations (summary): does not authorise real families, public deployment, live database
  migration or spending. Implementation: production feature settings (in development).

### FD-0041 · One unified application, permanent preview, priorities 1-7

- Date: 22 December 2026 · Category: product direction · Status: In force
- Decision (summary): one stable preview address on the existing Neon test database, test
  family preserved, mobile on the same backend, no costs, no live customer database. The
  directive (section 2) records the rule in these words: "A completed feature must be integrated
  into our authoritative application, appropriately verified and accessible through normal
  application navigation."
- Source: [directive](../founder/directives/2026-12-22-business-grade-consolidation.md),
  sections 2 and 12; the priorities are listed in `PROJECT_STATUS.md`.
- Priorities: 1 one app and permanent preview; 2 same-day teaching; 3 Grades 1-7 expansion;
  4 animated teaching; 5 accuracy and assessment integrity; 6 Homework Helper; 7 commercial and
  launch readiness.

### FD-0042 · Standing integration approval

- Date: 22 December 2026 · Category: implementation; database change · Status: In force
- Decision (exact): "Yes. As I said, I want everything under one roof now."
- Scope: merge the verified candidate into `integration`; Claude records the preview database's
  S9 approval after a passing read-only preflight with no marking change.
- Source: [deployment safety](../deployment-safety.md) approval list item 8; commit fc943a1.
- Limitations: marking changes to answered questions, `main`, production data, resets, Vercel or
  Neon settings and anything that costs money stay the founder's call each time.

### FD-0043 · Business-grade consolidation directive

- Date: 22 December 2026 · Category: product direction · Status: In force
- Decision (exact, section 29): "There must be one application, one source of truth, one shared
  development direction and one clear path to commercial release."
- Source: [directive](../founder/directives/2026-12-22-business-grade-consolidation.md).
- Limitations: section 27 lists what it does not authorise (public deployment, main, real
  families, deletion of branches, history rewriting, visibility, spending).

### FD-0044 · One permanent app ID

- Date: 22 December 2026 · Category: public release · Status: In force
- Decision (wording not located; summary): one app, one permanent identifier on both platforms,
  `za.co.wraggies.app`; "Wraggies Kids" is the website's home-screen shortcut, not a separate
  store app.
- Source: [phone app release checklist](../mobile/release-checklist.md) item 3.
- Files: `mobile/app.json` (commit 7fda971).

### FD-0045 · 1024 px store icon from existing artwork

- Date: 22 December 2026 · Category: product direction · Status: In force
- Decision (exact): "Ask Astra to prepare the 1024px store icon using our existing approved
  artwork. Do not redesign it." Source: GitHub issue #4 comment.

### FD-0046 · React Native Skia for the animated mascot teachers

- Date: 22 December 2026 · Category: implementation · Status: In force
- Decision (exact): "I approve adding React Native Skia at no additional cost. Enable it in the
  private test environment and integrate Astra's approved animated mascot teachers."
- Source: `docs/design/living-mascot-integration.md`, "A1.15 on iPhone and Android with React
  Native Skia" (on branch `rc/mascot` until merged).
- Requirements (summary): keep the approved 3D look; smooth, no mouth glitches; no teaching
  delays; battery and memory; Android, iPhone, tablets; reduced motion; still fallback; no paid
  APIs; Expo-compatible version; no separate engine or mascot redesign.
- Supersedes: in part, "still poses only" of 21 December 2026 (`LIVING_LAYER_ON = false`), once
  the Skia work is verified.

### FD-0047 · Ten mascots only

- Date: 11 December 2026 · Category: product direction · Status: In force
- Decision (exact): "We only keep the 10 mascots I shared now."
- Limitations: ownership of the artwork still to confirm (OQ 133).

### FD-0048 · No store accounts or EAS builds yet

- Date: 22 December 2026 (the checklist says 23 December; recorded on 22 December, commit
  0cccc59) · Category: expenditure · Status: In force
- Decision (summary): no EAS build, store account or public release is authorised; no
  additional expenditure.
- Source: [phone app release checklist](../mobile/release-checklist.md).

### FD-0049 · Outdated journeys close on deploy (option 2)

- Date: 11 December 2026 · Category: database change · Status: In force
- Decision (summary): "option 2": every deploy's seed closes an unfinished journey whose question
  pool or rules are out of date; nothing is removed; finished journeys never change.
- Source: archived project status, "Founder decisions of 10 December 2026 (evening)".

### FD-0050 · Hosting and email provider

- Date: 3 December 2026 (pack) · Category: deferred · Status: Open
- Decision: not yet taken; nothing bought. Source: [decision pack](hosting-and-email.md);
  [low-cost hosting brief](../founder/hosting-low-cost-2026-12.md).

### FD-0051 · Leaked-password check

- Category: deferred · Status: Open
- Decision: not yet taken; not switched on. Source: [decision pack](leaked-password-check.md).

### FD-0052 · Default GitHub branch becomes `integration` (with conditions)

- Date: 22 December 2026 · Category: implementation · Status: Approved, being prepared
- Decision: "I approve making integration the default GitHub branch once it contains the
  complete, verified Wraggies application." Before the change: confirm Vercel explicitly uses
  `main` as its production branch; verify the effect on GitHub Actions, manual workflow triggers,
  pull request destinations and deployment settings; ensure no unintended public deployment or
  database modification; ensure the new homepage and founder dashboard are on `integration`.
- How: Claude tells the founder once `integration` holds the complete verified app; the founder
  switches it (FD-0061). The founder confirmed Vercel's production branch is `main` (FD-0062).
- Limitations: does not authorise promotion to `main` or any deployment.

### FD-0053 · Free branch protection for `integration` and `main`

- Date: 22 December 2026 · Category: implementation · Status: Approved, being prepared
- Decision: "I approve enabling free branch protection for integration and main. Protect both
  against accidental deletion and force-pushes. Establish appropriate required checks and a
  controlled integration process. Main must remain subject to explicit founder release approval.
  Ensure the protections also account for administrator bypass permissions and do not
  inadvertently prevent authorised development."
- How: GitHub refused protection changes from Claude's environment, so the founder configures
  protection and the private Project board by hand (FD-0056), following
  [GitHub setup steps](../founder/github-setup-steps.md). The required check is
  `required-full-ci` (FD-0057).

### FD-0054 · Repository stays public temporarily

- Date: 22 December 2026 · Category: deferred · Status: In force (temporary)
- Decision: "I approve keeping the repository public temporarily because of the potential
  additional costs. However, this is not our permanent business strategy." Required: measure
  actual Actions consumption by aggregate job time, find duplicate runs, reduce avoidable CI use
  without weakening verification, estimate the saving from the permanent preview, and assess the
  real cost and implications of going private (including branch protection and deployment
  approval safeguards). "Do not change repository visibility or incur additional expenditure."
- Update: no self-hosted runner and no additional paid infrastructure (FD-0059).
- Source: [CI usage and repository visibility](../release/ci-usage-and-repository-visibility.md).

### FD-0055 · Database identity must be verified, not inferred

- Date: 22 December 2026 · Category: database change · Status: In force
- Decision: "Do not assume that a Preview-only environment assignment proves database isolation.
  Verify the actual database identity before authorised changes." The founder verifies the Vercel
  environment assignments and production branch.

### FD-0056 · Founder configures branch protection and the Project board

- Date: 22 December 2026 · Category: implementation · Status: In force
- Decision (exact): "I will configure branch protection and create the private GitHub Project
  board manually."
- Source: founder message of 22 December 2026; steps in
  [GitHub setup steps](../founder/github-setup-steps.md).

### FD-0057 · Required CI checks compatible with branch protection

- Date: 22 December 2026 · Category: implementation · Status: Approved, being prepared
- Decision (exact): "Ensure the exact required CI checks are available and compatible with the
  new branch protection rules."
- Files: `.github/workflows/ci-required.yml`, check `required-full-ci`.

### FD-0058 · CI efficiency improvements

- Date: 22 December 2026 · Category: implementation · Status: Approved, being prepared
- Decision (exact): "I approve the proposed CI efficiency improvements, provided none of our
  educational, security or technical verification requirements are weakened."
- Source: [CI usage and repository visibility](../release/ci-usage-and-repository-visibility.md),
  section 2.

### FD-0059 · Public for now; no self-hosted runner or paid infrastructure

- Date: 22 December 2026 · Category: expenditure · Status: In force (temporary)
- Decision (exact): "Keep the repository public temporarily. Do not introduce a self-hosted
  runner or additional paid infrastructure."
- Updates: FD-0054.

### FD-0060 · No sensitive commercial information in public issues

- Date: 22 December 2026 · Category: implementation · Status: In force
- Decision (exact): "Keep sensitive commercial information out of public GitHub issues."
- Scope: the repository and its issues are public; prices and commercial terms stay off them.

### FD-0061 · Founder changes the default branch when told

- Date: 22 December 2026 · Category: implementation · Status: In force
- Decision (exact): "Once integration contains the complete verified application, inform me so
  that I can change the default branch."
- Updates: FD-0052.

### FD-0062 · Vercel settings verified by the founder

- Date: 22 December 2026 · Category: database change · Status: In force
- Decision (exact, the founder's confirmation): "Production branch: main. DATABASE_URL: Preview
  only. DATABASE_URL_UNPOOLED: Preview only. No active production deployment." Existing Neon
  integration: `neon-byzantine-house`.
- Limitations: does not prove which database the preview uses; Claude verifies the database
  identity with the read-only preflight before any authorised change (FD-0055).

## Not yet registered

Earlier decisions (Stages 1-49, I3/I4 of 10 December 2026, notifications of 8 December 2026,
and the resolved open questions below 200) remain in their sources:
[open questions](../open-questions.md) and the
[archived project status](../archive/project-status-history-2026-12-22.md). Add them here when
they are next relied on.

### FD-0063 · Repository labels are the authoritative task record

- Date: 22 December 2026 · Category: process · Status: Approved, in effect
- Decision: "I approve the project management structure and issue organisation. For now, use the
  repository labels as the authoritative task status, owner, priority and workstream records. I do
  not want to maintain duplicate task information manually. Do not introduce a new access token
  yet. Prepare a secure, least-privilege synchronisation proposal if it becomes necessary."
- How: labels `status:`, `owner:`, `workstream:`, `priority:` on each issue; documents link to
  live label views instead of copying them (`docs/founder/project-board.md`). Astra follows the
  same procedure.
- Limitations: no token, no new workflow, no paid service.

### FD-0064 · Adaptive Topic Progression

- Date: 22 December 2026 · Category: educational · Status: Approved, being prepared (issue #38)
- Decision: "The tutor must not remain indefinitely attached to the topic of the child's most
  recent check-up. I want the Educational Brain to balance current classroom learning, individual
  difficulties, curriculum progression and retention."
  1. "When a parent changes 'What I'm doing in class now', prioritise the new classroom topic when
     planning the child's next suitable learning activity."
  2. "Do not interrupt an active lesson unnecessarily."
  3. "Preserve all unresolved difficulties, existing teaching journeys, learning evidence and
     scheduled retention checks from previous topics."
  4. "When a child completes a topic, progress towards the next appropriate CAPS/ATP-aligned
     objective, subject to prerequisite knowledge and classroom pacing."
  5. "Where prerequisite knowledge is missing, provide targeted teaching before progressing."
  6. "Avoid repetitive teaching when sufficient independent evidence already demonstrates
     understanding."
  7. "Do not interpret a topic change or lesson completion as evidence of mastery."
  8. "Ensure the welcome screen, tutor, Today's Mission and learning recommendations use the same
     authoritative topic-planning logic."
  9. "Preserve parent and learner control over ordinary subject and topic selection."
  10. "Reuse the existing Educational Brain. Do not introduce a competing scheduling or
      recommendation engine."
- Refinements approved on 22 December 2026 (after the architecture plan on issue #38):
  - **Pacing.** "Automatic curriculum progression should remain within the current classroom term
    by default." After sufficient independent understanding, the child moves to the next authorised
    objective within that term. When the term's content is done, the child gets "meaningful
    application, transfer, revision and challenging activities rather than unnecessary
    repetition". Optional learning ahead is allowed "where prerequisite knowledge and curriculum
    authorisation support it", and must not replace the parent's classroom topic. "Never confuse
    advancing through content with demonstrated mastery."
  - **Cross-topic prerequisites.** Keep the verified within-topic look-back. "Do not activate
    unchecked AI-proposed prerequisite relationships." Verify the existing map progressively
    against official sources, mathematical reasoning and educational review, starting with
    counting, place value, the four operations, fractions, decimals and percentages. "Distinguish
    curriculum sequencing from genuine prerequisite dependency." Where uncertain, make no
    definitive diagnosis and do not block progression. Reuse the existing skill map; there is no
    second prerequisite system, and this work must not block #38.
  - **Today's Mission.** "Approved: move Today's Mission to the authoritative independent-evidence
    record used by the Educational Brain." Historical records are kept, but older mastery values
    never override the evidence rules, and missing evidence is shown as uncertainty.
  - **Adaptive priority, not a rigid queue.** Unfinished journeys and retention checks are kept,
    balanced against classroom learning, outstanding difficulties, urgency, prerequisites,
    independent understanding, engagement and workload, and learner choice. An overdue
    retention check stays outstanding until resolved, but several overdue checks "must not
    indefinitely prevent access to current classroom learning". "Do not force a child to resume
    an unfinished activity before allowing ordinary subject or topic selection." The four
    surfaces share one planning logic, though their recommendations may differ by purpose.
  - **Verification scenarios:** rapid progress through a term; learning ahead; missing
    prerequisite; several overdue retention checks; parent changes the class topic; child chooses
    another subject; older mastery conflicting with newer independent evidence; return after a
    long absence.
- Second refinement, 22 December 2026 (supersedes the pacing point above where they differ): "The
  official academic term must serve as a default curriculum recommendation, not a hard
  restriction."
  - Wraggies keeps four things apart: the official calendar term; the recommended curriculum
    sequence; the child's actual classroom topic; and the child's individual learning needs.
  - Parents and learners may select approved topics from any of the four terms in the child's
    grade. An explicitly selected classroom topic takes priority even when its curriculum term
    differs from the calendar term.
  - "Do not classify a child as ahead or behind solely because their school follows a different
    sequence."
  - The official grade and term classifications of all content are kept. Curriculum authorisation,
    content approval and educational safeguards are never bypassed.
  - Unresolved difficulties, prerequisite teaching and retention checks carry across term
    boundaries.
  - A new calendar term never overrides the parent's classroom selection. Parents can return to
    automatic recommendations at any time. Topic selection stays simple and per subject, and
    reuses the existing classroom topic selector.
  - Tests: schools covering earlier-term content, schools covering later-term content, different
    pacing between subjects, and transitions between terms.
  - Principle: "Wraggies adapts to the child and their classroom, rather than forcing the child to
    adapt to our calendar."
- Principle: "identify early, teach immediately, verify carefully and continue adapting."
- Limitations: does not block #9, #10 or the permanent preview. No change to scoring, evidence
  thresholds, parent wording or frozen files.

### FD-0065 · Automatic label-to-board synchronisation

- Date: 22 December 2026 · Category: process · Status: Approved, being prepared
- Decision: "Please prioritise the secure, cost-free automatic synchronisation between repository
  labels and the GitHub Project fields. ... Labels remain the authoritative source of truth. Use
  the minimum required permissions, protect the credentials, prevent unnecessary workflow
  executions and ensure untrusted pull requests cannot access the token."
- How: `.github/workflows/project-sync.yml`, environment `project-sync`, one classic token with
  only the `project` scope, created and saved by the founder (`docs/founder/project-board.md`).
- Limitations: no paid service; Claude never sees the token.

### FD-0066 · Measured progress and status reporting on the board

- Date: 22 December 2026 · Category: process · Status: Approved, starts after the first
  integration milestone and a successful board sync (#40)
- Decision: the proposal in issue #40 (22 December 2026) is approved, with four additions from the founder:
  - Parent milestone completion is shown separately from progress inside a single assignment.
  - Long-running tests or processes are flagged during active development against their expected
    run times, without waiting for the three-day inactivity threshold.
  - A reopened issue lowers its parent's progress again.
  - The expanded sync workflow gets an independent review, especially its handling of issue text
    that users can edit and of confidential information.
- How:
  - Parent completion is GitHub's own count of closed sub-issues. An issue is closed only when the
    evidence for its "Done when" line is posted on it.
  - Progress inside an assignment comes from its own checklist of verified steps.
  - Each open issue has one status block: Now, Last meaningful update, Blocked by, Next action. The
    existing sync copies it to the board.
  - Test reports use the shard runner's results (#18).
  - Claude, Astra and ChatGPT follow the same standard.
- Limitations:
  - The existing board and workflow only; no paid service.
  - No confidential commercial details in public issues.
  - Required checks are never dropped automatically.

### FD-0067 · Engine v4.5 off by default until its safeguards are corrected

- Date: 22 December 2026 · Category: education and release · Status: Approved
- Context: the independent reviews of the 22 database failures (rc/oneapp,
  `docs/review/oneapp-db-failures-review-2026-12-22.md`).
- Decisions:
  1. v4.5 stays off by default in production, and v4.4 stays on. v4.5 remains available for
     controlled synthetic testing on the preview. Correcting and verifying v4.5 is P1 — Critical
     and a mandatory release requirement.
  2. The six independently reviewed safe corrections go ahead.
  3. Safeguards #5 and #6:
     - Where the evidence identifies missing foundational knowledge, teach that knowledge first
       and reassess the original skill before asking for a grown-up.
     - Success on an easier prerequisite never counts as improvement in the target skill, and
       never overrides the approved bad-day stopping safeguard.
  4. The approved 14-day rest applies to every teaching journey type that targets the same skill.
  5. After the rest:
     - the same unsuccessful teaching cycle does not restart automatically;
     - learning in other topics continues;
     - the parent gets a gentle reminder, and the child gets an optional, low-pressure
       reassessment;
     - a child is never blocked indefinitely because a parent has not responded.

     This behaviour is specified and independently reviewed before it is built.

  6. Skill-gap teaching and teaching for a specific misconception are both kept. The Brain chooses
     the most appropriate approved intervention from the evidence. Neither replaces the other
     automatically.
  7. The parent's gentle heads-up stays. Early awareness is kept separate from a request for
     grown-up help, and every message is supported by evidence.
  8. The 7- and 21-day memory checks, marking, mastery and the independent evidence requirements
     are unchanged.
- Verification:
  - regression tests for the affected learner journeys;
  - an independent review of the educational behaviour before v4.5 is switched on by default.
- Limitations:
  - v4.5 is not described as complete or commercially ready until these defects are resolved;
  - no expenditure and no public deployment.

### FD-0068 · Learning Science Research Programme

- Date: 22 December 2026 · Category: education · Status: Approved, permanent programme
- Decision:
  - Wraggies' ultimate objective is genuine, measurable and lasting improvement in children's
    education across every applicable CAPS subject in Grades 1–7, in English and Afrikaans.
  - Helping a struggling child move, for example, from 50% towards 80–90% is an educational
    ambition, not a guaranteed outcome or a marketing claim.
  - ChatGPT leads a permanent Learning Science Research Programme, covering all subjects:
    developmental and educational psychology, cognitive science, motivation, emotional
    wellbeing, instructional methodology, subject pedagogy, language development, memory,
    adaptive learning and assessment.
- How:
  - Research builds on the existing Pedagogical Framework, Educational Brain, Master Teaching
    Library and skill maps. No competing intelligence system is set up.
  - Research is critically evaluated, documented, traceable and independently reviewed.
  - Relevant findings become specific educational requirements, intervention specifications and
    measurable validation criteria.
  - Roles:
    - Claude implements.
    - ChatGPT investigates educational principles and reviews proposed behaviour.
    - Astra supports visual teaching.
    - The founder approves significant educational and product decisions.
  - Linked to #43 (Brain evaluation) and #51 (v4.5 corrections).
- Limitations:
  - The Brain adapts to each learner over time. Any collective improvement drawn from learner
    outcomes must preserve children's privacy and be reviewed and validated before activation.
  - Existing child-safety, evidence, marking, mastery and retention safeguards are kept.
  - Proprietary research and confidential specifications stay private while the repository is
    public. Their authoritative location is the private repository `morras619-cyber/Wraggies-Research`
    (founder, 22 December 2026). ChatGPT maintains it; GitHub Actions stay disabled there; nothing
    confidential is copied into this public repository. Public issues link to it by name only.
  - No expenditure, no collection of real-child data and no commercial deployment.

### FD-0069 · v4.3 stays the stable default; cross-version educational regression standard

- Date: 22 December 2026 · Category: education and release · Status: Approved. Amends FD-0067,
  decision 1.
- Context: the four guided-journey safeguard tests also fail under v4.4. With drafts off and the
  founder approval batch applied, children can reach the failing Grade 6 fraction journeys.
- Decisions:
  1. Both v4.4 and v4.5 are off by default. v4.3 stays the stable default, subject to full
     verification under the actual default configuration.
  2. Both newer engines are available only for controlled synthetic testing. Real children are
     never exposed to the unresolved safeguard defects.
  3. The six safe corrections under #10 go ahead.
  4. #51 covers the safeguard regressions in both v4.4 and v4.5. It first investigates their
     shared causes, then decides whether separate corrections are needed.
  5. The failing tests are preserved. The comparative results for Lerato, Marike, Thando and Sipho
     across v4.3, v4.4 and v4.5 are recorded, with drafts off and the appropriate approvals
     applied.
  6. A permanent cross-version educational regression standard is established, so a future Brain
     version cannot silently lose a previously approved educational behaviour.
  7. #51 is connected to #52 (Learning Science Research Programme) and #43 (independent Brain
     evaluation). ChatGPT reviews the proposed educational behaviour before it is implemented.
  8. Neither newer engine is switched on by default until the required safeguards pass, the
     educational behaviour has been independently reviewed, and the founder has approved
     activation.
- Limitations: no weakening of tests, no expenditure, no public deployment.

### FD-0070 · Regression checks must observe what they verify; #51 acceptance requirements

- Date: 23 December 2026 · Category: education and testing · Status: Approved. Follows the
  independent review of the FD-0067 safe corrections and the FD-0069 regression standard.
- Decisions:
  1. The independent review findings are accepted. The regression checks are tightened without
     changing engine behaviour. Every finding of the review is addressed.
  2. A check must not pass when the behaviour it claims to verify has never occurred. Honest
     failures, existing tests and all frozen assessment safeguards are preserved.
  3. If a corrected test fails under v4.3, the failure is documented and brought to the founder
     before the engine is changed or the test is weakened.
  4. Skill-gap teaching: the temporary restriction to mix-up teaching under v4.3 is accepted while
     #51 is outstanding. Both teaching mechanisms remain mandatory for the long-term Educational
     Brain. Restoring and validating skill-gap teaching is an explicit #51 acceptance requirement.
     Skill gaps are never misclassified as mix-ups, and unavailable interventions are never counted
     as delivered teaching.
  5. Persistent unsuccessful teaching: the existing v4.3 behaviour is kept for the current
     stabilisation work and is investigated and improved under #51. Teaching a child repeatedly for
     about 17 days without meaningful improvement is not a standard to keep indefinitely. #51 must
     distinguish ineffective teaching, incorrect diagnosis, missing prerequisites, supported versus
     independent performance, appropriate rest, early parental notification and referral for
     additional support. The Learning Science Research Programme (#52) informs these decisions. No
     arbitrary new thresholds are introduced yet.
  6. Before the candidate is pushed and the integration pull request opened: the database
     verification, a clean unit-test rerun and an independent review are complete.
- Limitations: no production deployment; v4.4 and v4.5 are not activated.

### FD-0071 · Known v4.3 defects move out of the CI gate; integration preview stays synthetic-only

- Date: 23 December 2026 · Category: education, testing and release · Status: Approved (Option A).
- Context: the tightened regression standard (FD-0070) shows genuine v4.3 failures: the same
  unsuccessful cycle restarts after the 14-day rest; a referral without its own heads-up; no
  reassessment of the original skill before a referral; and the bad-day stop lifted by helped
  answers. An independent review confirmed them.
- Decisions:
  1. The genuine v4.3 failures stay unchanged, keep running in the separate engine-regression
     suite and are mandatory #51 release blockers. The remaining checks keep gating CI.
  2. The integration preview stays strictly limited to synthetic learners and non-production data.
  3. The unexercised regression scenario (earlier-skill success lifting the bad-day stop) is a test
     coverage gap, not an engine defect. A synthetic scenario exercises it in both tie orders.
  4. Nondeterministic question selection and same-day journey ordering are mandatory #51
     investigations. Pinning them in tests does not resolve the engine behaviour.
  5. v4.3 stays the temporary development baseline. v4.4 and v4.5 stay inactive.
  6. F5 (#51 requirement): supported answers never qualify as independent evidence for lifting a
     bad-day restriction. The approved stop duration is kept, and earlier-skill success never
     overrides it.
  7. F6 (#51 requirement): the Educational Brain reconsiders its original diagnostic interpretation
     when the evidence changes. It does not repeatedly teach an outdated misconception or refer a
     child based solely on an unsupported historical diagnosis. The absence of a misconception is not
     automatically read as resolution.
  8. ChatGPT's specifications LSR10-A to LSR10-D (in the private research repository) inform the
     #51 work. They are not incorporated into the current stabilisation candidate.
  9. The integration pull request goes ahead only if the synthetic-only preview restrictions and the
     mandatory release blockers are preserved.
- Limitations: no production authorisation.

### FD-0072 · Every safeguard gets a genuine witness; where earlier-skill teaching is required

- Date: 23 December 2026 · Category: education and testing · Status: Approved.
- Context: the independent review of the round-3 checks found gate checks that could pass without
  their behaviour occurring, passing parts of the moved checks lost from the CI gate, and a narrowed
  scope for the FD-0067 3a check (round 4 handled the first two).
- Decisions:
  1. An important educational safeguard is never left untested because a failure is expected. Every
     applicable check has a genuine behavioural witness.
  2. Add a regression test showing that right answers on an earlier skill alone cannot lift an
     applicable bad-day stop on the main skill, genuinely exercised in both tie orders. A resulting
     v4.3 failure is reported to the founder before it moves to the release-blocker suite.
  3. The passing parts of the moved checks are restored to the main regression set.
  4. F7: teaching and reassessing an earlier skill before formal referral is required where the
     evidence supports a relevant prerequisite gap. Mix-up (misconception) journeys do not get
     unnecessary prerequisite teaching. They receive targeted teaching and meaningful reassessment of
     the main skill before referral. All existing stopping and rest safeguards take precedence.
  5. Kagiso stays as a synthetic regression scenario. His response pattern is educationally plausible.
     Its deterministic nature is recorded as a simulation assumption, for review by a qualified teacher.
  6. The premature referrals under v4.4 and v4.5 (a grown-up called in straight after a fully right
     sitting, for Naledi and Kagiso) are recorded as #51 findings.
  7. The release-blocker tests are mandatory before any production authorisation. For now they run
     locally or manually. Any recurring GitHub Actions run is coordinated with #18 first.
- Limitations: frozen files, marking rules, independence criteria and existing engine behaviour are
  preserved. The synthetic-only preview restrictions are unchanged. No recurring CI expenditure and no
  production authorisation.

### FD-0073 · Fifth v4.3 release blocker: earlier-skill answers lift the bad-day stop

- Date: 23 December 2026 · Category: education, testing and release · Status: Approved, subject to
  a fresh independent reviewer confirming the failure is a genuine v4.3 defect.
- Context: the FD-0072 test (right answers on an earlier skill alone must never lift an applicable
  bad-day stop on the main skill) fails under v4.3 in both tie orders. v4.3 lifts the stop on the
  sitting's count of right answers, whatever skill they are on.
- Decisions:
  1. The test moves, completely unchanged, into the separate release-blocker set as the fifth
     mandatory #51 release blocker.
  2. Both tie-order cases, the positive control and the complete failure evidence are preserved.
  3. The v4.3 defect is recorded as latent on its normal teaching path (it never puts earlier-skill
     questions into a main-skill journey sitting). v4.4 and v4.5 can expose similar behaviour
     naturally.
  4. A green main check is not educational release readiness. All five mandatory blockers must be
     resolved and independently verified before the affected teaching engine is authorised for
     release.
  5. Ayo's original check-up evidence requirement (at least RULES.some chosen code-free wrong answers
     in check-ups) stays explicitly unresolved. Her chosen wrong answers across all independent
     sessions are useful additional evidence but do not satisfy it.
  6. No change to engine behaviour, question selection, educational thresholds or frozen validation
     files during stabilisation.
  7. The independent round-5 review and the required checks are complete before the integration pull
     request is opened.
- Limitations: no production authorisation. Clarified the same day: the standing approval to merge
  fully checked candidates into integration stands. This candidate may merge into integration once
  the round-5 independent review is complete, the five mandatory #51 release blockers are preserved,
  the security requirements are satisfied and required-full-ci is green. v4.4 and v4.5 restrictions
  are unchanged.
- Next priorities after the merge (founder): one consolidated, accessible Wraggies app. (1) The
  permanent working preview (#12). (2) Reconcile the remaining approved app functionality and Astra's
  approved assets. (3) A One App feature reconciliation register: every approved feature, source
  branch, integration status, web and native availability, limitations and verification evidence,
  separating "present in the repository" from "integrated, reachable through normal navigation and
  independently verified". (4) The permanent preview link and phone steps. (5) Prepare the app for
  ChatGPT's independent audit (#42). No new broad stabilisation round without a specific blocking
  issue.

### FD-0074 · F5 covers every other skill; the reachable v4.3 scenario joins blocker 5

- Date: 23 December 2026 · Category: education and release · Status: Approved.
- Decisions:
  1. F5 is extended. Success on any skill other than the main skill, whether an earlier prerequisite,
     a related skill at the same level, a more advanced skill or an unrelated skill, never on its
     own lifts a bad-day stop on the main skill. Even independent success on the main skill respects
     the approved stopping, rest and reassessment rules.
  2. The normally reachable v4.3 scenario (right answers on a same-level skill, such as FR6-EQUIV,
     inside a main-skill journey sitting, with the main skill wrong) is recorded under the fifth
     mandatory #51 blocker. #51 explicitly covers every affected engine version, v4.3 included.
  3. Test A's documented limitations are preserved. The eventual correction phase must add a
     representative normal-path regression test.
  4. The remaining round-5 corrections are approved. No new broad stabilisation round.
- Next: final verification, required-full-ci, the integration merge and the permanent preview under
  the existing conditions. Then One App consolidation, followed by targeted Educational Brain
  corrections.
- Limitations: integration approval does not authorise real-child use or production release.

### FD-0075 · One App content compatibility replaces the BMR7 cross-branch workflow

- Date: 23 December 2026 · Category: release and verification · Status: Approved.
- Context: the BMR7 workflow compared integration with the legacy `learners-mobile-development`
  branch. It failed because integration carries the approved Life Skills safety corrections
  (32fcf35, 41d14bc, 72b0304) that the legacy branch lacks, and its stand-in on the candidate
  (`check-content.cjs . .`) compared the tree with itself.
- Decision: replace it with one One App content compatibility workflow, under seven conditions:
  1. Let the full CI checks on PR #53 finish before the candidate is modified.
  2. Retire the dependency on `learners-mobile-development` once its remaining relevant safeguards
     are accounted for.
  3. Preserve all applicable BMR6/BMR7 verification: authoritative question banks, frozen reading
     classifications, marking integrity, native presentation and connected reading verification.
  4. Verify actual web and phone content consumption from the same pinned One App commit, not a
     canonical file compared with itself.
  5. Preserve all approved Life Skills safety corrections.
  6. Do not weaken, bypass or remove required-full-ci.
  7. Document the old-to-new verification coverage, review the replacement independently and rerun
     the required checks on the final candidate commit.
- Also: keep the historical divergence ledger for audit rather than deleting it.
- Implementation: `.github/workflows/oneapp-content-compatibility.yml`,
  `src/lib/oneapp-content-compatibility.db.test.ts` (also runs in required-full-ci), the old
  workflow kept manual-only with a retirement note; coverage map in
  `docs/mobile/oneapp-content-compatibility.md`.
- Limitations: no production release and no additional educational engine activation authorised.
  Final verification evidence is reported before merging.

### FD-0076 · #51 revision 6.3, decisions D1–D6 and ChatGPT's implementation clarifications approved

- Date: 24 December 2026 · Category: educational content; implementation · Status: In force.
- Decision (founder, verbatim): "I also explicitly confirm my founder approval of revision 6.3,
  decisions D1–D6, and ChatGPT's implementation clarifications:
  https://github.com/morras619-cyber/Learners/issues/51#issuecomment-8037734868"
- What it covers: spec revision 6.3 (commit b47482b, `docs/specs/b51-behaviour-specification.md`
  section 0.9); decisions D1 A, D2 A, D3 A, D4 (amended P-a, G4 off in slice 1), D5, D6; and the
  clarifications in the linked comment, which are the acceptance rules for A-B51-2 and A-B51-3
  (execution boundary, Q2/Q3/Q4/Q5/Q9/Q11 resolutions, "do not mark unavailable paths as pass").
- Also in force (founder, 24 December 2026): tapping "lesson read" never counts as
  participation, teaching or understanding; exposure, active participation, supported
  understanding and independent understanding stay separate.
- Founder direction with it: "Continue A-B51-2, A-B51-3 and the scheduled OQ316 corrections
  without unnecessary delays. Correct the non-vacuous test findings before accepting the
  regression suite. No additional comprehensive audit or specification revision is required. All
  existing activation and integration approval gates remain in force."
- Limitations: only the first Grade 6 fractions slice, behind a new off switch. v4.3 stays the
  default; v4.4 and v4.5 stay off. A-B51-4 independent verification and A-B51-5 founder activation
  remain mandatory. No schema or hosted change, production use, real-child data or spending
  without separate approval.

### FD-0077 · Teaching screens: learning tags, quiet buddy, honest support, calm assessments

- Date: 24 December 2026 · Category: product direction; implementation · Status: In force.
- Decision (founder, verbatim): "Retain the three learning tags, with clear wording, accessible
  colours and recognisable icons. Keep the child's personal mascot beside independent questions,
  but neutral and quiet, without reactions or gestures that could provide clues. If help is
  provided during an 'On my own' activity, the interface must accurately reflect that the answer
  is now supported. Preserve our approved independence rules. Keep formal assessments calm,
  structured and free from unintended assistance. Ensure the calendar, study and mission features
  work coherently with our Unified Recommendation Planner, without introducing duplicate learning
  recommendations."
- Context: Sketchbook rollout step 3 approved the same day (commit d661cc0); step 4 (calendar,
  study, tests, missions) authorised. Design detail: `docs/design/visual-direction.md`, "Teaching
  screens".
- Limitations: looks only; no Educational Brain decision, evidence or marking rule changes.

### FD-0078 · #51 open questions 325-330 resolved; parent assistance refined

- Date: 24 December 2026 · Category: educational engine (#51) · Status: Approved educational
  direction. Source: the founder-approved recommendations in
  [#51 comment 8045006599](https://github.com/morras619-cyber/Learners/issues/51#issuecomment-8045006599).
- Scope: approved educational direction, not test acceptance, release approval or scope
  expansion. FD-0076 and the earlier #51 implementation clarifications stand except where this
  entry resolves them explicitly.
- Decision (the six open questions):
  1. **OQ325, D4 productive practice.** Precedence P-d voluntary stop, P-c nothing right (B2),
     P-b the same error again after help, then P-a only with positive, relevant, observed
     task-specific performance under appropriate, non-escalating support; otherwise P-e. No
     mandatory first-try-right answer. Partial progress is P-a only if the items are
     comparable, fresh where applicable and independence is genuinely established. All right
     after light help alone is P-e. P-a means an optional next block, never mastery or proof of
     independent improvement. No new threshold. G4 and multi-block practice stay off; the
     one-practice-a-day protection and its tests stay.
  2. **OQ326, strategy identity.** Register the approved substantive strategy and version per
     target, not the scene id. A check-up explanation equals journey explanation A only where
     content and approach equivalence is established; unresolved identity is uncertain and never
     a way around failed-strategy protection.
  3. **OQ327, D5 parent words.** Remove the unconditional "Nothing for you to do now" default
     wherever the parent projection uses it. A no-action message only when the current review
     outcome justifies it. Exact English and Afrikaans wording goes to language and
     parent-experience review. Awareness stays separate from a qualified-help request.
  4. **OQ328, D1 delivery.** Opening, a route returning content, an acknowledgement or a
     lesson-read tap never establishes a completed intervention. Offered, opened or exposure;
     participation; supported performance; and eligible independent evidence are kept apart.
     Incomplete or unobservable delivery is not an established failure. A prohibited
     failed-strategy offer or start is a route defect even if nothing is delivered. P9 replay
     controls stay.
  5. **OQ329, G8.** Exposure-only reading, listening or watching is permitted and not
     automatically a defect. It is measured apart from participation; a defect is a missing
     required guided action, or exposure falsely credited as teaching, understanding or
     mastery. Widened witnesses are inspected before any defect status.
  6. **OQ330, B8.** Anchored to the preceding relevant sitting of the requesting journey;
     later genuinely relevant evidence across journeys is considered in time order. Later
     unrelated errors, a new journey id, a single ambiguous answer or a different mix-up never
     remove the safeguard. A fully right sitting, even supported, needs reconsideration before a
     request. No threshold.
- Decision (parent assistance). The founder's words: "we should try our utmost best to assist
  the kid before we ask the parent to talk to a teacher. We could also suggest an activity and
  if they parents do not want to do it, we can suggest talking to a teacher." Wraggies makes its
  best evidence-informed effort first (teaching, adaptation, prerequisite support, reassessment,
  voluntary practice), with no mandatory sequence, no arbitrary deadline and no repeated failed
  strategy. A brief, reviewed, curriculum-aligned optional parent-child activity may be offered;
  the parent may decline or ignore it, with no response gate, penalty, lost access or evidence
  credit. Declining alone never establishes a need for referral, and necessary qualified help is
  never delayed for it.
- Implementation: A-B51-2 tests and fixtures (`src/learning/engine-regression/`), spec
  `docs/specs/b51-behaviour-specification.md` 0.9.12, open questions 325-330 marked resolved.
  The optional parent-child activity is a separate future item, tracked on the private
  dashboard (to be added there as its own item). It is not in slice 1, and A-B51-3 does not build it.

### FD-0079 · Sketchbook step 4: screenshots, visual design and functional decisions approved

- Date: 24 December 2026 · Category: visual approval; product direction · Status: In force.
- Decision (founder, verbatim, recorded on #38 comment 8047029271): "The screenshots are
  approved. Commit." Then (founder, 24 December 2026): "I approve the step 4 screenshots, visual
  design and ChatGPT's functional recommendations, including OQ331(a–c)."
- Visual: the calendar, study and practice-test screenshots and the step 4 visual design
  (commit 2b185f1 on `a-pln-1-planner`, behind `INTELLIGENT_HOME`, off by default).
- Functional (the founder's own summary, with the recommendations on #38 comment 8047029271):
  - **Mission page:** with the switch on, the old missions page redirects to the new homepage.
    Valid direct activity access, historical evidence and the parent's missions setting are kept;
    one optional Brain-owned invitation, no parallel recommendation list. Switch-off unchanged.
  - **Open question 331 (a):** the existing Stage 47 readiness eligibility is kept until it is
    reconciled with A-B51-3 (and voluntary, low-pressure independent reassessment). No blanket
    new rest rule and no automatic override of existing eligibility or safety.
  - **Open question 331 (b):** the separate homepage study card is removed once My Calendar gives
    full, usable access to the study plan (queued as Q7-b). A relevant study activity may still be
    the one primary Brain-owned invitation. No dead links and no duplicate planner.
  - **Open question 331 (c):** verification is required that calendar, study and practice-test
    start follow the improved Brain without conflicting educational rules: a real referred-journey
    witness (Q7-a) and integration verification after A-B51-3. An adapter alone is not proof;
    current safeguards stay until a verified replacement.
  - The seven queued follow-ups (Q7-a to Q7-d, Q6-a to Q6-c) stay tracked with their
    dependencies (#67); held scope is not started as part of SK-5.
- ChatGPT's check of commit 2b185f1 was a source and document review, not an independent test
  run or a screenshot inspection.
- Verification record: the combined unit and db run had 6,998 passed and 1 failed. The failure
  was `src/curriculum/release-candidate-d1-d3.db.test.ts` ("the replaced Life Skills
  originals ..."), a 30-second timeout under machine load in a file SK-4 does not touch; rerun
  alone it passed 10/10. The combined run is therefore not recorded as all green. Build,
  trace-size and e2e then passed: 86 passed and 1 skipped (`e2e/journey-preview.spec.ts`, which
  runs only with the temporary test environment's switches). No browser test yet creates a real
  Brain hold (Q7-a).
- Next: SK-5 (child picker and PIN) is authorised (founder, 24 December 2026), while the
  Educational Brain assignments continue independently.
- Limitations: no merge, deployment or activation. No need to repeat the whole local CI run now;
  full CI on the exact final candidate before integration remains mandatory, including the
  tracked skip and real Brain-hold coverage. All release gates and switches remain in force.

### FD-0080 · Sketchbook step 5 approved; priorities move to what Wraggies does for children

- Date: 24 December 2026 · Category: visual approval; product direction · Status: In force.
- Decision (founder, verbatim): "i approve the screenshots. I recommend that you prioritise:
  Completing A-B51-2 and OQ316. Starting A-B51-3 — the actual Educational Brain improvements.
  Reconciling the redesigned learner experience with our outstanding LE1–LE9 functional
  requirements. Integrating the verified work into one application. I would avoid starting another
  major redesign assignment immediately. We have made substantial progress with the appearance of
  Wraggies. Now we need to concentrate on what Wraggies can actually do for children."
- Visual: the child picker and PIN screenshots (commit 959a40e on `a-pln-1-planner`, behind
  `INTELLIGENT_HOME`, off by default). Looks only; PIN rules unchanged.
- Priority order: (1) finish A-B51-2 and the OQ316 closeout; (2) start A-B51-3; (3) reconcile the
  learner experience with LE1–LE9 (the queued follow-ups on #67); (4) integrate verified work into
  one application through the candidate → integration route. No new major redesign assignment now.
- Limitations: no merge to main, deployment or activation. Full CI on the exact final candidate
  before integration remains mandatory. All review, activation and release gates remain in force.

### FD-0081 · OQ332: the checker accepts the approved slip-then-clean path, nothing more

- Date: 25 December 2026 · Category: educational evidence · Status: Approved (direction); implemented in 0e80d40 (independently reviewed, GitHub CI green).
- Source: the founder approved ChatGPT's recommendation, recorded on #51 (comment 8050242035), and
  confirmed it in the overnight work instructions of 25 December 2026.
- Decision: correct the mismatch between `corrected-checks.ts` and the existing approved verify
  rule in `policy.ts` (firstBlock 5, growBy 1, extendBy 4, minDays 2, minForms 2). An extension is
  allowed only after exactly one wrong answer in the current eligible block, with no target
  misconception in that block and the wrong answer not marked "not sure"; every extension answer
  must be right. The checker accepts only that exact path with a complete fresh independent
  extension.
- Not changed: the engine's evidence requirements and thresholds. No new threshold. The wrong
  answer stays wrong and in the evidence trail, with no mastery credit. A repeated
  misconception, "not sure", a helped answer, an incomplete or wrong extension, more than one
  wrong answer, or unknown provenance never passes. Where the records cannot show the needed
  provenance, the checker reports "insufficient" rather than assume it.
- Tests: a genuine positive control and negative controls for each excluded case, including the
  exact extension boundary and a wrong answer inside the extension. v4.3 seed pins, known-defect
  guards and unrelated assertions stay as they are.
- Limitations: no merge, deployment, activation or engine change; ChatGPT reviews the result.

### FD-0082 · OQ333: reliable order of answers and decisions (approved direction)

- Date: 25 December 2026 · Category: educational evidence · Status: Approved direction; bounded
  design follow-up, not a blocker for A-B51-2 or A-B51-3.
- Source: #51 comment 8050242035, approved by the founder.
- Decision: educational decisions need a durable, unambiguous order against the answers they
  rest on, distinct from calendar day, replay time and record ids, consistent across routes,
  retries, concurrent submissions and resumed sessions. Legacy ambiguous records are never given
  a made-up order. Until a replacement is verified, the two simulated tie orders and the cautious
  ambiguity handling stay required.
- Next: first inspect whether existing storage can support it. If a schema change is needed,
  present a bounded proposal (migration, backfill, compatibility, tests) for review under the
  existing migration and approval rules. Not approval for a hosted migration or broad rewrite.

### FD-0083 · A-B51-3 Step 10: D3 and D5 replacement checks for v4.3-b51

- Date: 25 December 2026 · Category: educational evidence, parent reporting · Status: Approved;
  implementation in progress. No merge, deployment or activation is authorised.
- Source: the founder's written approval of the presented replacements, 25 December 2026.
- Decision, D3 (failed-intervention protection): for v4.3-b51 only, two older rows (the 14-day
  rest, and its automatic restart) are replaced by checks that genuinely failed strategies are
  not repeated on the target, by the approved strategy identity, participation and failure
  criteria; not every strategy delivered in an unsuccessful cycle counts as failed; previously
  effective strategies and genuine recurrence are preserved; voluntary, low-pressure
  reassessment and valid due memory checks stay open; missed referrals are found independently
  of the Brain's own referrals. A learner's choice cannot be seen in the simulation: it stays
  NOT OBSERVABLE and is verified by the route tests.
- Decision, D5 (parental reporting): the shared display rule and the four additional checks,
  with independent assertions on the page a parent actually sees, so one fault cannot pass both.
  Early warnings and updates need standing consent. Reports stay truthful and uncertain where
  they must be, and keep delivered apart from intended teaching, in English and Afrikaans.
- Not changed: the v4.3, v4.4 and v4.5 standards, pins and counts.

### FD-0084 · A-B51-4 corrections: the teaching window, requests for help, practice after a bad day

- Date: 25 December 2026 · Category: educational evidence · Status: Approved; implemented behind
  `B51_SLICE1` (off by default); not accepted until independently verified. No merge, deployment
  or activation is authorised.
- Source: the founder's written message of 25 December 2026 (morning), on the A-B51-4 reviews.
- Decision, open question 347: the 21-day threshold triggers a review, never by itself a request
  or an end to teaching. A genuinely different explanation gets its own fair try and enough checks
  alone; teaching goes on while there is meaningful improvement; help is never asked for on the day
  a new explanation was given; the window is not restarted again and again. Existing approved
  numbers are used. Any further number is only a proposal for a qualified teacher.
- Decision, inherited blocker 1: after a practice with nothing right, more practice on that skill
  waits until the child gets a question on that same skill right alone. An easier earlier skill,
  help, a lesson the same day or time never lift it. Teaching goes on.
- Decision, inherited blocker 2: no request for help before the earlier gap is taught and checked
  alone, and the original skill is checked alone again. Where no approved teaching for the earlier
  idea exists, that limit is recorded.
- Decision, open question 344: v4.3 too no longer shows an early warning once consent is withdrawn.

### FD-0085 · Open question 343: which answers show that a child took part in teaching

- Date: 25 December 2026 · Category: educational evidence · Status: Approved; implemented behind
  `B51_SLICE1`; not accepted until independently verified.
- Source: the same founder message.
- Decision: a question on a related skill may count as taking part when it serves the teaching
  objective, read from the approved curriculum and prerequisite links and what the question can
  show. An unrelated question never counts because the journey chose it. Exposure, taking part,
  success with help and understanding alone stay four different things: taking part never
  establishes mastery. The Brain, the checker and the parent's page use the same rule.

### FD-0086 · A-B51-4 acceptance conditions

- Date: 25 December 2026 · Category: release conditions · Status: Approved.
- Source: the same founder message.
- Decision: A-B51-3 and A-B51-4 stay unaccepted until every defect is corrected and independently
  verified, on the routes and not only the functions, with failing tests first and positive,
  negative and boundary controls. "Not observable" never counts as verified. The simulated
  children must improve at once, improve slowly, keep struggling, lack an earlier skill, forget,
  succeed only with help, stop by choice, and have a real mix-up return. Forgetting, an unresolved
  mix-up and a missing earlier skill are kept apart.
- Transfer checks may follow this slice, but stay an explicit outstanding requirement, next in
  line; until then no claim of transfer is made. This is not final release approval.
- Open question 346: the parent's learning page must work in English and Afrikaans before release.
- Open question 348 (what teaching suits forgetting) goes to a teacher. Open question 353 (what a
  parent sees after withdrawing consent) goes to legal and privacy review.

### FD-0087 · Open question 363: practice tests while an earlier idea is taught, or after a stop

- Date: 25 December 2026 · Category: assessment · Status: Approved (product direction);
  implemented behind `INTELLIGENT_HOME` and `B51_SLICE1`; not accepted until independently verified.
- Source: issue #70, comment 8066309449, written up by ChatGPT from the repository owner's account,
  which quotes the founder: "Yes I agree with these recommendations." Not yet repeated by the
  founder in the development chat; listed for confirmation in the morning report.
- Decision: a practice test leaves out the objectives that depend on an earlier idea still being
  taught, and a skill stopped for today; other topics and unrelated learning stay open. No
  subject-wide lock and no invented number.
- How: `src/learning/planner/held-objectives.ts` reads the Brain's own rules; the topic stays open
  and only that skill's objectives are left out. The approved short "Where are we?" check (open
  question 331a) is unchanged: see question 378.
- How long: a skill the child stopped is back the next day. After a practice with nothing right the
  Brain's own stop holds until the child gets the skill right alone in teaching, so tests wait as
  long as practice does.
- "Depends on" is read narrowly: only the skill whose own teaching waits. Other skills that also
  build on the earlier idea are still asked: question 377.
- Corrected after independent review (25 December 2026): the practice stop had fallen away the next
  morning; the wait for an earlier idea began a day late; the phone could hand back an untouched
  test or challenge begun before the stop; a held topic could be reported as having no questions.
  An unfinished test or challenge that would still ask the skill is no longer offered to carry on
  with (nothing is deleted). One already open on the screen can still be finished.

### FD-0088 · Open question 373: the same limits for quick, memory and mastery challenges

- Date: 25 December 2026 · Category: assessment · Status: Approved (product direction);
  implemented on the website and the phone behind the same switches; not accepted until
  independently verified. Source: the same comment.
- Decision: the challenges follow the same Brain decisions as practice tests, on both. Ordinary
  practice that the child picks stays open: no wider rest is added without its own decision.
- How: `challengeRests` (`src/learning/planner/practice-rests.ts`), used by both. A mastery challenge
  speaks about a whole topic, so it waits while any skill of that topic is held.

### FD-0089 · Open question 372: the four groups on the parent's progress page

- Date: 25 December 2026 · Category: parent wording · Status: Approved in English; the Afrikaans
  still needs a first-language review. Source: the same comment.
- Decision: "Can do alone", "Getting there", "Needs more teaching", "We don't know yet". A child who
  has not been assessed is never called struggling, and no group implies mastery without evidence.

### FD-0090 · One application, continuous integration and proportionate approval (permanent)

- Date: 25 December 2026 · Category: governance · Status: Approved, permanent, in force.
- Source: the founder in the development chat. Full words, and what they replace:
  [directive](../founder/directives/2026-12-25-one-application.md).
- Decision: one app, one `integration` branch, one permanent preview, one dashboard. Finished and
  verified work goes to `integration` at each milestone, switched off where needed. Integration,
  controlled testing with made-up children, and commercial release are three separate steps.
  Routine work needs no new approval; section 5 of the directive lists what still does.
- Registers: [feature switches](../release/feature-switches.md), [branches](../release/branches.md).
- Unchanged: all educational, privacy, legal, spending, database and release safeguards.

### FD-0091 · One consolidated integration pull request

- Date: 25 December 2026 · Category: integration · Status: Approved approach; the merge waits for
  the checks and for approval of the exact hosted content version.
- Source: the founder in the development chat (second part of the same record).
- Decision: `night-2-candidate`, which contains all of pull request #65, goes to `integration` as one
  pull request. `deploy/database-approval.json` is not changed, and the hosted database is not
  updated, before the founder approves the exact content version. The curriculum migrations of
  issue #20 stay separate and may be rehearsed only on a local database.

### FD-0092 · The 18 December freeze list is replaced by the current roadmap

- Date: 25 December 2026 · Category: product direction · Status: Approved, in force. Supersedes the
  freeze list of FD-0022.
- Source: issue #22, comment 8066655564, written up by ChatGPT from the repository owner's account,
  quoting the founder: "Great. I approve".
- Decision: teaching-bank expansion resumes within the approved priorities; new games stay paused
  (finish the existing Pizza Shop); illustrations where approved teaching needs them; typed homework
  help may proceed, photo interpretation stays held; the Sketchbook rollout may proceed, other
  redesigns stay out; Grades 1 to 7 and LE1 to LE9 continue. No new scope, spending or activation.

### FD-0093 · Curriculum verification structure: prepare and rehearse locally only

- Date: 25 December 2026 · Category: curriculum, database · Status: Approved for preparation and
  local rehearsal; any hosted change needs a separate founder approval.
- Source: issue #20, comment 8066542924, written up by ChatGPT from the repository owner's account,
  quoting the founder: "Yes I agree. Its approved".
- Decision: the two curriculum migrations with their seed changes and tests, protection against
  activating an unapproved curriculum, and the active-version filter in `store.ts`. Rehearsals on
  throwaway local databases. The migrations stay out of `integration`, because an approved build
  there applies every migration it finds.

### FD-0094 · The combined version may go to the preview, and its new screens may be tested there

- Date: 25 December 2026 · Category: integration, activation · Status: Approved, with conditions.
- Source: the founder in the development chat: "Approved. I authorise: …".
- Decision: the existing preview database may be updated to content version
  `b8f5eab8bd3a4794984a9e3e0a48597f6a20565a4a6b1b40b65d33596fb69e7b`; pull request #72 may merge into
  `integration` once the database's identity is confirmed, the recovery time is recorded and all
  required checks pass; `INTELLIGENT_HOME` may then be turned on in the permanent preview, for made-up
  learners only, after the deployment has been verified.
- Recovery: the existing six-hour Neon history. No extra branch, infrastructure or cost.
- Still off until their own conditions are met: the improved Brain, knowledge transfer and every
  other separately controlled feature.
- Not authorised: commercial release, real families, production database changes, the issue #20
  migrations. This is not final acceptance of the application; the remaining LE1 to LE9 work,
  including the redesigned parent dashboard, continues.
- Carried out (25 December 2026): recovery time `2026-12-25T21:07:20Z` posted, pull request #72 merged
  at 21:07 UTC (`2ba73a2`), and the hosted content version read back as `b8f5eab8` by the read-only
  check (run 51848518132). Switching `INTELLIGENT_HOME` on in Vercel is the founder's own step and is
  not yet confirmed.

### FD-0095 · Nine dashboard decisions of 26 December, first group

- Date: 26 December 2026 · Category: product, education, integration · Status: Recorded; in force for
  development. The hosted step in #80 is approved, with conditions (see below).
- Source: comments of 14:32 UTC on each issue, written by ChatGPT from the repository owner's account,
  saying that the founder authorised ChatGPT to decide these nine on their behalf. The full conditions
  are in those comments.

| Issue | Decision                                                                                                                                                                                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #80   | Preview only: content version `2d31c570…` and pull request #77, after joining the newest `integration`, with all checks, the read-only hosted check, the 107 added draft rows only, and a recovery time |
| #81   | Repeated errors of one kind are a difficulty, not slips. Build and test, switched off; no lasting threshold; teacher and independent review before activation                                           |
| #82   | Screens may use verified official 2026 and 2027 school term dates on the preview; hosted data still needs its own approval                                                                              |
| #83   | The phone uses the website's sign-in through a secure hand-over; tested and reviewed for security; not activated                                                                                        |
| #85   | The parent's language is kept with the account; a schema change still needs its own approval                                                                                                            |
| #86   | Modified: endings fit the moment. Carry on and stop are equally easy; after a rest or stop, "Stop for now" comes first                                                                                  |
| #90   | One future Brain line, `v4.3-b51`; v4.3 stays the live default; v4.4 and v4.5 are kept for reference                                                                                                    |
| #91   | The three stricter evidence rules (open questions 334, 339, 341), in the new Brain only, switched off                                                                                                   |
| #113  | Extra protection for the preview: notice, no search engines, restricted sign-up, safe demo sign-in; never claim it is protected before that is verified                                                 |

- **Confirmed by the founder in the development chat, 26 December 2026 (about 15:20 UTC):** "Yes, I
  explicitly approve #80 and the update of the hosted preview database to content version
  2d31c570d30494d23886d0589d42d179390d5ae561dae2161eaf9f8913e18f4a, for synthetic test families only."
  Conditions: join the latest `integration` and keep every improvement of #126; all required checks and
  the read-only check of the exact candidate pass; accounts, learners, answers, marks and progress stay;
  the recovery point and the way back are recorded; any other fingerprint or database change needs a new
  approval. Then the preview may be updated and #77 merged.
- In the same message: "I also personally confirm the other 28 decisions communicated by ChatGPT,
  including their modifications and conditions." This covers FD-0095 and FD-0096. "No production release,
  additional expenditure or unvalidated Educational Brain activation is authorised."
- **#80 carried out, 26 December 2026:** #77 merged as `3ce75c0` (recovery time 17:29:44 UTC). After the
  build a read-only check showed content version `2d31c570…`, 39 migrations and 23,423 questions. The
  founder's own sign-in on this version is still to come.

### FD-0096 · Twenty dashboard decisions of 26 December, second group

- Date: 26 December 2026 · Category: product, education, security · Status: Recorded; in force for
  development on branches. Nothing here activates an engine, changes hosted data or spends money.
- Source: comments of 14:47 UTC on each issue, written by ChatGPT from the repository owner's account,
  saying that the founder agreed with all twenty. The full conditions are in those comments.

| Issue | Decision                                                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| #125  | Most important: existing research guides what is built. Requirement, screen, review and test are linked in the private register; no new research |
| #107  | Modified: one bounded, hands-on teaching slice from start to finish; no mass rollout                                                             |
| #109  | Modified: the read-aloud button and player for Grades 1 to 3 may be built; no voices, recordings or spending yet                                 |
| #106  | Remembering is claimed only when there was no practice of that skill in between                                                                  |
| #117  | Corrections never rewrite old answers; design and local tests only                                                                               |
| #94   | Readiness rests on fresh work done alone; "not enough evidence" is not "not ready"; teachers confirm the amounts                                 |
| #92   | Modified: a closed teaching path may reopen on good evidence; one right answer never lifts a rest                                                |
| #95   | Check-ups leave out a resting or stopped skill                                                                                                   |
| #98   | Ordinary practice leaves out a skill the child stopped for today                                                                                 |
| #99   | Modified: daily limits hold everywhere, with a natural pause and the child's place kept                                                          |
| #105  | Grades 1 to 3 get short, calm check-ups, not mock exams; a teacher confirms the details                                                          |
| #115  | The most useful activity comes first; then shorten. Speed is never used to judge a child                                                         |
| #104  | A parent chooses the child's Home Language; nothing is chosen for them                                                                           |
| #84   | Modified: the phone's parent calendar first, then written answers                                                                                |
| #116  | Modified: stop relying on time per answer; prepare a plan to remove it; nothing deleted yet                                                      |
| #114  | Held questions and lessons cannot be reached by a child anywhere                                                                                 |
| #110  | Separate, honest claims; never a school-mark promise                                                                                             |
| #111  | Three classes of release stops as a minimum; no release is accepted by this                                                                      |
| #129  | Limits per parent account against password guessing, without locking a parent out for good                                                       |
| #127  | Modified: growing PIN limits with recovery by the parent; the times are a draft                                                                  |

### FD-0097 · Written answers marked by the app: direction only

- Date: 26 December 2026 · Category: education · Status: Direction recorded; nothing activated.
- Source: issue #130 and comments of 15:05 UTC, written by ChatGPT from the repository owner's account.
- Decision: Wraggies should mark written answers itself wherever that is shown to be reliable, with as
  little work for parents as possible, inside the existing marking and evidence system. First step:
  the read-only audit (#133). It does not replace or delay the current teaching work.

### FD-0098 · Educational excellence: the research must show in the app

- Date: 26 December 2026 · Category: education, product · Status: Recorded; in force for development.
- Source: the founder in the development chat, 26 December 2026, about 18:42 UTC, word for word in
  `docs/founder/directives/2026-12-26-educational-excellence.md`, after reading the two private
  reports of #125 (ten gaps; 69 research requirements).
- Decision: address all ten gaps and implement every applicable research requirement to the highest
  fitting standard, not the smallest change. Nine separate steps are recorded for each requirement,
  from "specification completed" to "effectiveness validated"; one never stands for another.
- It answers #146: when a difficulty persists, fitting teaching or a targeted check in that topic comes
  before an unrelated topic, balanced with class work, tests, remembering, wellbeing and free choice.
  A child is never sent back into the same unsuccessful practice without a change in the teaching.
- Unchanged: Brain activation (#51), teacher and first-language reviews, legal and privacy steps, exact
  content-version approvals, old marks and evidence, spending, real children, production.

### FD-0099 · Seven bounded product decisions (issues #98, #95, #114, #104, #105, #86, #82)

- Status: decided by the founder, 26 December 2026 (FD-0095, FD-0096), built for reversible development on a branch only.
- Not authorised: merging, database or content changes, activation, spending, new thresholds, or
  wording and numbers that a teacher must confirm.
- #98 (question 403, option B): an ordinary round a child starts (Start, Practise again, puzzles)
  leaves out the skill the child stopped for today, on the website and the phone, also when a round is
  opened again. The rest of the topic and other topics stay open; no new rest is added. This changes
  FD-0088's "an ordinary practice round that the child picks stays open".
- #95 (questions 378 and 446): a topic check-up and the "Where are we?" check leave out a skill the
  child stopped today, one whose practice the Brain stopped, and one that rests after a grown-up was
  asked (the Brain's own 14 days, which a teacher still confirms). Everything else is still asked,
  and answers already given stay. A skill that only waits for an earlier idea is still asked.
  If the question on the screen may not be asked now, the two differ. "Where are we?" is offered once
  per test: the question is taken out and the check carries on. A topic check-up ends there, with the
  answers already given; with none given it is removed, so a new one can start (question 524). In both,
  an answer already sent for that question is refused, never marked against the next one.
  Consequence for a teacher to judge: with no answers collected during the rest, the app teaches the
  skill again later than before (a made-up Grade 2 child: 31 days after asking, not 22).
- #104 (question 442): a parent must choose the child's Home Language when adding a child. Nothing is
  chosen beforehand and the learning language is never used instead. Children already added keep what
  they have. The phone app cannot add a child, so the form on the website is the only place.
- #114 (questions 310 and 313): every held question and lesson is out of reach of a learner on the
  website and the phone, also where draft content is shown and where a database approved it before:
  chosen rounds and tests, direct addresses, rounds and tests already open, homework, memory games
  and teaching. The list is data/approval/hold-list.json plus the ids, each with a reason and a
  source, in `src/curriculum/held-content.ts`. Answers already given stay; no content or database row
  was changed. A teacher re-checks before anything comes back. A parent is not given a held question
  to ask at supper either.
  Consequence: "Learn it another way" is held for FR6-EQUIV and FR6-MIXED, so a child whose first
  round failed has no second lesson there. The first one is not repeated: the round starts with
  practice with hints, and a grown-up may help (`src/diagnosis/held-steps.ts`). The lesson page leads
  back to the topic. This is less teaching than was planned until a teacher releases those lessons.
- #105 (question 451): Grades 1 to 3 are never asked for the marked practice test: not on the
  calendar, not under Tests and exams, not by a direct address. The short check that exists (six
  questions, no mark shown) stays, and so do the calendar, the topics and the parent's dates. When no
  check can be offered now, the test's card leads on to learning, never to nothing. A
  teacher must still confirm the six questions.
- #86 (question 376): after a round that went well, "Carry on" and "Stop for now" are equally easy.
  After a round where fewer than half were right, or where a skill of the topic rests or was stopped,
  "Stop for now" stays first and that skill is not offered. The existing half rule is reused.
- #82 (question 375): on the preview the calendars show the checked public-school dates of 2026 and
  2027 (Gazettes 52177 and 52178), and a parent can look at "This term", or in a holiday at "Last
  term". Nothing the app asks of a child follows these dates yet.

### FD-0100 · Read to me for Grades 1 to 3, in phases (issue #109)

- Status: decided by the founder, 26 December 2026 ("Modified: phased essential read-aloud"), built on a branch only.
- Source: issue #109, comment of 26 December 2026, 14:47 UTC. It says it is "not acceptance of implementation".
- Decision: first the essential teaching lines, the mascot's instructions and help for Grades 1 to 3.
  Build the button, the player and what happens without a recording now. Start with a small set;
  rewritten and reviewed hints and explanations follow before release, as the read-aloud rule already
  asks. Do not record thousands of changing lines.
- Not authorised, each a separate decision: voices and licences, recordings, spending, any outside
  service. No phone voice is used.
- Built: one button, "Read to me" and "Stop", in English and Afrikaans. One recording at a time, heard
  again as often as wanted, fetched only after a tap. It is there only when a person has approved a
  recording for exactly those words; none exists, so no child sees it yet. A recording that does not
  play takes its button away.
- Independence: options, hints, explanations and passages are still never read. Tests and check-ups have no
  button. Listening is not stored, counted or used as evidence.
- Without a recording: very short lines, the hand that shows where to tap (Grades 1 to 3, also on "Next" and at
  the end; never on an answer), and "Ask someone to read with you" with a picture only for a maths
  story longer than ten words without a picture (Grades 1 to 3), and in Grade 1 at the first question
  of a First Additional Language round. Never where the child must find a written word, never for a passage, the child's own language, a challenge, a test or a check-up.
- The first set: `docs/review/read-aloud-teaching-clips.md`, 29 lines in each language, about 4 minutes
  together. The words are drafts: a teacher and a language reviewer first.
- The phone app has the same button, "Ask someone" line and rules, built up to the player. It
  cannot play sound yet, so a child there sees the line and never the button.
- Not built: sound in the phone app. It needs a sound package with native code (for example
  expo-audio) and a new app build, which the founder approves first (open question 564). The
  app's own fixed lines (such as when the lion rests) have no button on the phone.

### FD-0101 · Waits after wrong PINs that grow, and "Open it now" for the parent (issue #127)

- Status: decided by the founder, 26 December 2026 ("Modified: progressive child PIN protection with
  recovery"), built on a branch only. FD-0096 lists the decision; this is the design.
- Source: issue #127, comment of 26 December 2026, 14:48 UTC; open question 465. It says it is "not
  acceptance of implementation".
- The times are a draft: five wrong PINs, 15 minutes; five more, 1 hour; then 1 hour after every
  five. A right PIN, a new PIN, the parent, or 12 quiet hours start again from the first wait. The
  proposed third step, "until a parent resets it", is not built: no lock may be permanent.
- One count for each child, for the website, the phone app and all devices together. Only the
  server's clock counts.
- The parent: "Open it now" keeps the PIN; "Set a new PIN" works as before. Both also end the
  15 minutes of "lots of tries" on the family's own devices. From the second lock in 7 days the parent reads
  how often it happened and what to do.
- The child: "Closed for now. Ask a grown-up, or try again in 15 minutes." No blame, because the
  child reading it may not be the one who typed. Before the last try: "One more try, then a break."
- Nothing new is stored and the database does not change: the count of wrong PINs now goes on after a lock.
- "Open it now" works 3 times a day for one child (draft, open question 563). A new PIN always works.
- Tries at a closed profile do not count for the device, so they cannot close it for a brother or
  sister (security review, 26 December 2026).
- No off switch: over a day there are far fewer guesses than before (at most about 140, it was 480).
  Over a short time there can be more: a parent's own signed-in browser can open the profile three
  times, and at the moment the 12 quiet hours end nine tries can follow each other.
- The audit log says on which device a wrong PIN was typed, so a parent can be told which one to
  remove (security review, 31 December 2026).
- An independent AI security re-review on 31 December 2026: passed with changes, made the same day.
  Not a professional security approval. Still open: questions 560 and 563, and #128.

### FD-0102 · Fairer progress reports (WP01) on the existing preview, with conditions

- Date: 27 December 2026 · Category: technical integration · Status: approved with conditions; carried out the same day
  (pull request #149).
- Source: the founder in the development chat; copied to issue #150.
- Decision (exact): "I approve content version f3ab3abdeaf8b7be0f86068eb914b5807421a40a498db17c235af6f581354a8d for our
  existing permanent integration preview, subject to ChatGPT's final technical clearance and successful hosted
  read-only verification." Then: "Once all applicable checks pass, proceed with deployment to our existing integration
  environment."
- To keep: the founder's accounts, learners, database, and the website and phone connections.
- Not authorised: a production release, a new environment, more spending, or protected Brain functionality.
- Still open: WP03 (#38) and WP05 (#51) keep their requirement that the check-up report and the Brain follow the same
  evidence rule. #117 stays open. The order of the test-readiness rules is unchanged.
- Also decided that day: one permanent `integration` environment for website and phone. No temporary website, second
  database or other preview. Reviewed and approved work is joined there regularly.

### FD-0103 · The phone shows the website's learner home

- Date: 27 December 2026 · Category: learner experience · Status: directed; the founder has not yet accepted the result.
- Source: the founder in the development chat, after testing on an iPhone. Work: #38 (WP03) and #67 (WP10).
- Decision (exact): "I want us to prioritise synchronising the website and mobile learner experience with our previously
  approved LE1–LE3 requirements. Use one authoritative educational planner, consistent functionality and the approved
  visual direction across both platforms. Do not create another application, redesign the approved graphics
  unnecessarily or simply activate unverified functionality."
- What it changes in protected files: one fingerprint, for `mobile/LiveLearner.js` in
  `mobile/wraggies-dashboard-baseline.json`. The earlier phone home and its artwork are untouched and still protected;
  the phone uses them when the switch is off.
- Not included: switching on anything new, a new environment, or a change to the Brain or the content version.

### FD-0104 · Improvement recognised fairly at the end of a round (WP01), on the existing preview

- Date: 28 December 2026 · Category: technical integration · Status: approved; carried out the same day (pull
  request #154).
- Source: the founder in the development chat; copied to #117. Technical clearance: #117, comment 8143171348, for
  `cb32eceb0e2b55140da5d9a060a48100ef9baabc`.
- Decision (exact): "I approve the English and Afrikaans wording and the exact content fingerprint:
  7d99750def399a000492503538e68fb3adf3795e2f4d2f0725088558bf1ae932. Proceed with the standard pre-merge checks,
  recovery point, protected integration merge and shared preview deployment."
- The wording: "Some of this was tricky for you before. You are getting better at it on your own!" and "Van hierdie werk
  was vroeër vir jou moeilik. Jy word op jou eie al beter daarmee!" The founder's approval is not a first-language
  review; that review is still open.
- Also decided (28 December): nothing announces that the next question is harder; questions still get harder as before.
  Improvement on the same day counts. It never means mastered, remembered or done with help.
- Still open: WP03 (#38), WP05 (#51), the test-readiness policy, and every release blocker. The wider WP01 study is not
  opened again without a confirmed material defect.
- Not authorised: a production release, more spending, or protected Brain functionality.

### FD-0105 · Fresh questions, fair teaching records and their wording (WP02), on the existing preview

- Date: 28 December 2026 · Category: technical integration · Status: approved; carried out only when the pull request
  that carries this entry is merged and #67 says so. Carried out on 28 December 2026 (#67, comment 8167186020); WP02
  accepted by the founder and closed (#67, comment 8167927068).
- Source: the founder in the development chat; copied to #67, comment 8165172074. Technical clearance: #67, comment
  8165059370, for `abc4817232d683cadb52e5c73d43d364a363d5f0`.
- Decision (exact): "Yes I approve", in answer to: "Do you approve the English and Afrikaans wording in the file and
  content version `59834253b77347d9575147679c56a8aa3a419d50b230f6c15a04773e2ff718bf` for the shared preview, and the
  merge of WP02 (`abc4817`) into `integration`?"
- The wording: every new sentence, button and topic name, listed in both languages in that file. In the code it is in
  `src/i18n/` (`round-length.ts`, `lesson-first.ts`, `test-length.ts`, `help-end.ts`, `kind-names.ts`, `session-end.ts`).
  The founder's approval is not a first-language review; that review is still open.
- Watch on the phone: once, in local tests only, the end of a round took more than 5 seconds after "See my results". It
  is looked into only if it comes back or stops a child.
- Still open: open questions 550 to 553 and 565 to 567, WP03 (#38), WP05 (#51), and every release blocker.
- Not authorised: a production release, more spending, or protected Brain functionality.

### FD-0106 · Help that stays with a hard topic (WP03) and its wording, on the existing preview

- Date: 29 December 2026 · Category: technical integration · Status: approved; carried out only when the pull request
  that carries this entry is merged and #38 says so. Carried out on 29 December 2026 (#38, comment 8175213872).
  Technically closed the same day: FD-0107.
- Source: the founder in the development chat; copied to #38, comment 8173902413. Technical clearance: #38, comment
  8173616003, for `a987626e64725572c15c42b1b729b0946a8da9fd`.
- Decision (exact): "Afrikaans; Daar is binnekort 'n toets oor die onderwerp, dus kom dit eerste. Then approved", in
  answer to: "Do you approve the English and Afrikaans wording above for the shared preview, and the merge of WP03
  (`a987626`) into `integration`, the shared preview branch?"
- The wording: `src/i18n/help-offer.ts`; `you.tried` in `progress-words.ts` and `mobile/parentWords.cjs`;
  `whyFirst.test_very_soon` (the Afrikaans is the founder's own sentence) and `whyFirst.look_back` in `calm-words.ts`.
  The founder's approval is not a first-language review; that review is still open.
- Content version: unchanged, `59834253b77347d9575147679c56a8aa3a419d50b230f6c15a04773e2ff718bf` (FD-0105).
- Still open: open questions 533, 536 and 568 to 573; the phone's topic page still says "Show me first" and has no line
  about a grown-up; WP05 (#51), and every release blocker. The 14 days after which the ways of helping begin again are
  not an approval of the recovery policy of #51.
- Not authorised: a production release, more spending, or protected Brain functionality.

### FD-0107 · Technical closeout of WP03 (help with hard topics) and WP04 (held content)

- Date: 29 December 2026 · Category: technical acceptance · Status: accepted, for the shared preview only.
- Source: the founder in the development chat. Independent review: #114, comment 8180563577 (WP04, and the WP03 fix).
- Decision (exact, in part): "ChatGPT has independently reviewed and technically accepted WP04. … The WP03 synthetic
  learner results and final merged checks are also accepted. … No additional WP03 or WP04 correction cycles are required
  unless a genuine functional defect is discovered. Its approved for integration. Wait before starting with WP05".
- WP03: merged in #159 (`7b7b4ae`); one fix after the nine made-up learner journeys, in #160 (`e0a2ddf`). Results: #38,
  comment 8178519810. The journeys ran on a separate copy, not on the hosted preview.
- WP04: the containment was already there (FD-0099). #162 (`aa762e0`) adds the evidence and an unused correction
  proposal. Not every way in has its own test with a held question: homework, the Pizza Shop, the calendar, missions and
  "Look again" rest on the shared protected view of the database.
- Content version: unchanged, `59834253b77347d9575147679c56a8aa3a419d50b230f6c15a04773e2ff718bf` (FD-0105).
- Still open for WP03: the founder's check on an iPhone; open questions 533, 536 and 568 to 573; first-language review of
  the Afrikaans; the wording and grown-up line on the phone's topic page.
- Still open for WP04: a teacher and first-language check of the two proposed corrections, then the founder's approval of
  a new content version. Until then all five questions and both lessons stay held.
- WP05 (#51) does not start until the founder says so. Every release blocker stays.
- Not authorised: a production release, more spending, or protected Brain functionality.

### FD-0108 · Faulty questions no longer steer the Brain or the report (WP05 part 1), on the existing preview

- Date: 30 December 2026 · Category: technical integration · Status: Implemented on the shared preview on
  30 December 2026 (PR #165, `93e06e6`; stored version read back: #51, comment 8238037921).
- Source: the founder in the development chat; copied to #51, comment 8205708109. Technical acceptance: #51, comment
  8205669167, for `dbfe80f8a302e8b4b2dfc0619f5aa488a56b392c`.
- Decision (exact, in part): "I approve commit dbfe80f8a302e8b4b2dfc0619f5aa488a56b392c and content version
  1d586449d43d4d44621dc4403c803d6793e0e13bbfa154bea229d3f98995804d for shared-preview integration. … Preserve all existing
  educational safeguards and outstanding release conditions. Production activation is not authorised."
- What it does: an answer to a retired or held check-up question stays stored as it was, but the Brain, the check-up
  report and the start of a journey no longer draw a conclusion from it.
- Still open: question 574 (the stored check-up score), the existing practice stop that reads the stored mark, the rest
  of WP05 (05A to 05D, not part of this approval), and every release blocker of #51.
- Not authorised: production, more spending, a new default Brain, or any protected Brain function.

### FD-0109 · Tell parents when only one kind of question could be checked (question 578)

- Date: 30 December 2026 · Category: product direction · Status: Approved, being prepared (built on the new Brain line,
  which is off).
- Source: the founder in the development chat.
- Decision (exact, in part): "my preferred product direction is that parents should be informed when independent
  understanding could only be assessed using one kind of question. Communicate this positively and in simple language.
  Distinguish demonstrated understanding from understanding across different question types. Do not change educational
  thresholds without the applicable teacher review. Please continue towards completing WP05 and preparing the
  consolidated Brain for controlled shared-preview activation. Once the implementation and verification are complete,
  provide ChatGPT with the final candidate for independent review. Production activation remains unauthorised."
- What it does: the parent reads what the child did alone in that one kind of question, and that we don't know yet about
  other kinds. The days and kinds needed for "can do it alone" are unchanged.
- Still open: a teacher's check, a first-language check of the Afrikaans, ChatGPT's review, and the founder's approval of
  the exact version before any switch-on.
- Added the same day: "Keep the existing thresholds unchanged and production untouched. Record question 579 separately
  without expanding the current scope." Question 579 has its own card, #166. The next aim is controlled preview testing
  and founder testing.
- Not authorised: production, any changed threshold, or switching the new line on yet.

### FD-0110 · Two corrections before commercial release: one status per skill, and no long wait for teaching (questions 580, 581)

- Date: 31 December 2026 · Category: product direction · Status: approved in principle; not built. Cards #167 and #168.
- Source: the founder in the development chat.
- Decision on 580 (exact): "Approved in principle. Parent reporting must accurately reflect the child's confirmed educational
  evidence and must not present contradictory learning statuses."
- Decision on 581 (exact): "Approved in principle. Persistent unsuccessful practice must trigger an appropriate educational
  intervention rather than unnecessarily delaying teaching. Preserve the existing learning safeguards and thresholds."
- "Track both corrections separately and address them before commercial release. Do not interrupt the current WP05
  verification."
- Not authorised: a new number (if no approved rule fits question 581, a proposal goes to the founder and a teacher), and
  any activation or production release.

### FD-0111 · The consolidated Brain on the shared preview, switched off, then for the founder's own test (WP05)

- Date: 31 December 2026 · Category: technical integration · Status: approved; carried out only when the pull request that
  carries this entry is merged and #51 says so.
- Source: the founder in the development chat; copied to #51, comment 8240492156. Technical acceptance: #51, comment 8240352925.
- Decision (exact, in part): "I formally approve the following: Commit: 80e8c575883b87b3767bbfee1e9468af70e073b7 · Content
  version: 75ce96df7d953c960e2a1d48a59a7479f2f637fc64ad89ec354c8d4bf114a7e3 … Merge through the normal protected integration
  process, with all new Brain switches initially off. … Preserve the 28 outstanding safety verification requirements and
  separately tracked issues for resolution before commercial release. Keep production untouched."
- Limits: made-up children only. The founder switches `B51_SLICE1` and `B51_JOINED` on in the preview. Switching them off
  stops the new Brain for new journeys only; a journey already begun keeps its rules, so going back needs a new made-up child.
- Still open: the 28 checks (#170), #166, #167, #168, the two proposed numbers (question 452), a phone, a teacher, a
  first-language reader and every release blocker of #51.
- Not authorised: production, real children, more spending, or a new default Brain.

### FD-0112 · The joined application on the shared preview, with the new Brain and the website Parent Dashboard

- Date: 31 December 2026 · Category: technical integration · Status: approved; carried out only when the pull request that
  carries this entry is merged and #67 says so.
- Source: the founder in the development chat; copied to #67, comment 8250072748. Independent acceptance: #67, comment 8249957633.
- Decision (exact, in part): "I formally approve the following candidate: Commit: e7f13b20fe0952f93fb76813c191241d62fd2914 ·
  Content version: c28781bcd345c223fed734cb7542527a8eb2c49cedffe312bc88017c9743cd55 … Please proceed with the protected
  integration process, required hosted database verification and deployment to our existing preview. I also authorise
  controlled preview activation of the consolidated Educational Brain, Intelligent Homepage and website Parent Dashboard,
  subject to ChatGPT's documented safeguards. … Keep the native parent area switched off and production untouched. Do not add
  further functionality to this candidate."
- On in the preview: `INTELLIGENT_HOME`, `PARENT_DASHBOARD`, `B51_SLICE1`, `B51_JOINED`. Off: `B51_TRANSFER`,
  `B51_REPEATED_KIND`, `RETEACH_V44`, `TEACHING_V45`, `MOBILE_PARENT_AREA`.
- Limits: made-up families only. Going back is by the switches; a journey already begun keeps its rules.
- Still open: #166, #168, #170, a teacher, a first-language reader, a lawyer, a real phone and every release blocker.
- Not authorised: production, real children, a commercial launch.

### FD-0113 · Teach again sooner when practice stays unsuccessful (#168)

- Date: 31 December 2026 · Category: educational rule · Status: approved in principle; not built.
- Source: the founder in the development chat; copied to #168, comment 8250072944.
- Decision (exact): "I approve the proposed earlier re-teaching rule under #168 in principle, subject to educational testing
  and teacher validation. Keep this separate from the current integration."
- The rule proposed: after a missed memory check, fewer than half right of the last six answers alone starts a new lesson.
- Not authorised: building it into the joined application of FD-0112, or switching it on before the testing and the teacher.

### FD-0114 · 27 product decisions, with ten amendments

- Date: 31 December 2026 · Category: product direction · Status: Approved, being prepared (each one closes on its own issue).
- Source: the founder in the development chat; copied to the issue of each decision.
- Decision (exact, in part): "I approve all 27 recommendations, subject to the following amendments: 2. Wait, but preserve this
  as an outstanding commercial release obligation. 3. Approved as an interim marking safeguard. The long-term objective remains
  reliable automatic marking with minimal parent involvement. … 4. Retain as draft content until a mathematics teacher
  confirms CAPS and ATP alignment. 5. Use age-appropriate terminology reflecting actual South African school assessments. 6.
  Approved in principle, subject to privacy and security review before activating the external service. 7. Postpone the optional
  Sunday parent progress notification rather than permanently removing it. 8. Use accurate wording explaining that children's
  homework answers are not sent to external AI services, provided this accurately reflects the implementation. 9. English
  approved. Proposed Afrikaans wording: "Wraggies is reg vir jou wanneer jy reg is!" 10. Reconcile the game standard with our
  approved WILE and WGI1 programmes, Taalwêreld gameplay standard and future Wiskundewêreld direction. … All other
  recommendations are approved as written, with their existing educational, security, legal and technical verification
  conditions preserved."
- Amendments by issue: 2 is #166, 3 is #144, 4 is #147, 5 is #102, 6 is #112, 7 is #123, 8 is #103, 9 is #87, 10 is #89.
- Not authorised: "No additional spending, production changes or hosted database modifications are authorised by these
  product-direction approvals."

### FD-0115 · A private parent login on the shared preview

- Date: 31 December 2026 · Category: implementation · Status: In force
- Source: the founder in the development chat; #113.
- Decision (summary): the made-up demo parent on the preview was turned into the founder's own private test login. The learners
  and their answers were kept. The publicly known demo password stays unusable, and Vercel's protection stays on.
- Not authorised: production; any new account, database or cost.

### FD-0116 · Precise and balanced parent feedback

- Date: 31 December 2026 · Category: product direction; implementation · Status: Approved, being prepared
- Source: the founder in the development chat; #67.
- Decision (summary): the more precise Parent Dashboard feedback is approved, "subject to ChatGPT's minor wording correction and
  successful final checks", for the shared preview. The approved design is preserved and production is untouched.

### FD-0117 · Intelligent Exam Preparation (E1 to E5)

- Date: 31 December 2026 · Category: product direction; implementation · Status: Approved, being prepared
- Source: the founder in the development chat; #176, comment 8258887151. Safeguards: #176, comment 8258861349.
- Decision (exact, in part): "I approve E1, E2, E3, E4 and E5, subject to the safeguards recorded in ChatGPT's independent
  review on issue #176. Please proceed with steps 1–4 as a coordinated Intelligent Exam Preparation implementation programme for
  our shared preview. Prepare steps 5 and 6 and bring the proposed database changes and privacy requirements back to me for
  approval. … keep production untouched."
- E1: fair planning, a study day that opens the right help, results that lead to teaching, a short answer for the parent.
  E2: in exam weeks one optional revision of at most 10 minutes for the next paper, inside the day's own minutes.
  E3: after a weak practice test, a short fresh check on exactly that part (settles OQ 550); a test mark alone never labels.
  E4 and E5: parts of a topic, and prescribed books, prepared as a proposal only
  ([exam scope and prescribed works](../proposals/exam-scope-and-prescribed-works.md)).
- Not authorised: the database changes of E4 and E5, the native parent area, production.

### FD-0118 · What the test really covers, and prescribed works: local build and rehearsal

- Date: 31 December 2026 · Category: product direction; implementation; database · Status: Approved for local work only
- Source: the founder in the development chat. ChatGPT's review of the proposal: #176, 31 December 2026, 16:46 UTC.
- Decision (exact): "I approve the local development and database rehearsal of steps 5 and 6, subject to ChatGPT's review and
  safeguards. Please proceed with: Precise selection of examinable curriculum concepts. Confirmed, partly known and unknown
  assessment scopes. Recording prescribed books, stories, plays and poems, including relevant chapters and page ranges.
  Integrating these requirements into personalised study planning. Appropriate privacy, security, data export and deletion
  safeguards. The shared preview database and production must remain untouched until I separately approve the exact changes.
  Regarding prescribed literature, I accept the proposed general reading and comprehension support as the initial
  implementation. However, our longer-term objective should include meaningful preparation for specific prescribed works
  wherever legally permitted and educationally reviewed content is available."
- Long-term objective (kept open): real preparation for a named work, only with the legal right to use it and reviewed content.
- Not authorised: any hosted database change, the content version of this work, text or uploads of a work, real families before
  the lawyer has looked at it, production.

### FD-0119 · Exam preparation steps 1 to 4: approved for the shared preview

- Date: 31 December 2026 · Category: release to the shared preview; content version · Status: Approved
- Source: the founder in the development chat. Independent review: #176, 31 December 2026, 18:16 UTC (accepted for the protected
  synthetic preview). FD-0118 (local work on steps 5 and 6) is the entry above.
- Decision (exact, in part): "I approve Intelligent Exam Preparation steps 1–4 for deployment to our shared preview. Approved
  commit: c47f0b007ef6efb5406ed382d587246dcedb7db4. Approved content version:
  15452cb7330e52190f483271322efc356f22c8a5399a3dc8fb93cc415e2a6899. Please proceed through the normal protected integration and
  deployment process … Production remains untouched."
- Not authorised: steps 5 and 6 on any hosted database, the native parent area, production.

### FD-0120 · Independent development while the founder is away

- Date: 31 December 2026 · Category: way of working; priorities · Status: Approved
- Source: the founder in the development chat; #67, comment 8262126167.
- Decision (exact, in part): "I want substantive development to continue independently, with Claude and ChatGPT coordinating
  directly through GitHub. … Continue the next eligible task when another is blocked. Consolidate founder decisions into clear
  approval requests."
- Order of work: 1 exam preparation steps 1 to 6; 2 teaching that fits the exact difficulty; 3 Afrikaans and English; 4 teaching
  in the other subjects; 5 assessment quality, with ChatGPT's marking work; 6 the complete product, web and phone.
- Not authorised: "new expenditure, production deployment, hosted database migrations, new content-version activation, changes
  to frozen educational thresholds, real-child participation or the collection of additional personal information."

### FD-0121 · The consolidated preview: approved for the shared preview and its database

- Date: 1 January 2027 · Category: release to the shared preview; content version; database change · Status: Approved
- Source: the founder in the development chat, on the packet in #176. Independent reviews: #176, 1 January 2027, 05:34 UTC
  (`53d857f`, `2b4714e`) and 05:46 UTC (`eef678c`); #179; #180.
- Decision (exact, in part): "I approve the consolidated preview: App version: 89b652d419b2a1892351858a6543d878e9019603. Content
  version: c8bbe5222129aa77502f35e34b7996f49d397528ecfadc6b54982b13ff41341e. Database migration:
  20270601090000_exam_scope_and_works. This approval applies exclusively to the shared preview and its database. … Production
  remains untouched. No additional spending or real-child participation is authorised. All outstanding teacher, Afrikaans
  language, legal and educational validation requirements remain in place."
- Recovery: the earlier app version and its content version go back through a pull request; the new tables can stay.
- Not authorised: production, more spending, real children, the native parent area.

### FD-0122 · Educational excellence and consolidation, while the founder sleeps

- Date: 1 January 2027 · Category: way of working; priorities · Status: Approved
- Source: the founder in the development chat (the "Autonomous Educational Excellence and Product Consolidation Programme").
- Decision (exact, in part): "We are measuring progress by the quality and effectiveness of the complete educational
  experience. … Above all, use your time to make Wraggies genuinely better, not simply bigger."
- Order of work: 1 finish the approved preview; 2 one truthful parent picture (#167); 3 earlier help (#168); 4 Brain release
  safeguards (#51, #166, #170); 5 the lock on written marking (#142); 6 teaching that is genuinely different; 7 complete
  simulated journeys; 8 readiness; 9 ChatGPT through GitHub; one report on return.
- The live preview is the stable baseline: later work stays on candidate branches until reviewed and, where needed, approved.
- Not authorised (exact, in part): "No production deployment. No additional spending. No new hosted database changes beyond the
  explicitly approved consolidated migration. No unapproved content activation. No unapproved Educational Brain activation. No
  real-child participation or real-family data."

### FD-0123 · The next shared preview: approved; then UEI1

**Date:** 1 January 2027. **Issues:** #67, #6.

- **Founder:** "I authorise merging app version 85d6513bdfcf96cc223481af323757d29cac2c90 into the integration branch and updating the shared preview and its database to content version 5425d6abe9292d611281937da2011861b69e930d2aba34ef59d05531b7b2718f. This approval applies exclusively to the shared preview. Production must remain untouched, with no additional expenditure or unapproved activation."
- **Before and after:** "Record the recovery point, complete the protected integration and deployment workflow, and verify that existing learner progress, answers and marks remain protected."
- **Then:** "Once deployment has been successfully verified, begin UEI1 with the six parallel agents, following the formally documented UEI master programme on GitHub #6." In UEI1 agents only investigate and document. Subject batches wait until the shared architecture and evidence contracts are accepted.
- **Priority:** "Universal Educational Intelligence is now our primary educational development priority, alongside Wraggies Marking Intelligence."
- **Not included:** #168, any new threshold, activation, content status or release. Draft lessons stay drafts.

### FD-0124 · Beliefs and behaviour labels, parent-marked answers, and the UEI pilot

**Date:** 1 January 2027. **Issues:** #6. Answers questions 610 and 612.

- **Labels:** "Wraggies must assess curriculum understanding, not a child’s character, morality, personality or personal beliefs. These labels must never appear in parental feedback, influence learner profiling or be used to judge a child. Continue teaching the relevant curriculum concepts in a supportive, age-appropriate manner."
- **Parent-marked answers:** "I approve retaining parent-marked answers as assessment evidence, provided the readiness card clearly discloses when parents have marked answers. Parent marking must not automatically establish independent mastery unless the existing independence requirements have been satisfied. Preserve the approved assessment thresholds and evidence rules."
- **Pilot direction approved:** "Grade 6 Mathematics — comparing decimals. Grade 3 Afrikaans FAL — plurals. Proceed with UEI2 and UEI3 in bounded increments once ChatGPT has independently accepted UEI1."
- **Objective:** "to establish a scalable educational intelligence framework across all CAPS subjects and grades, rather than developing separate intelligence engines for individual topics." Priorities: "genuine misunderstanding identification, targeted teaching, alternative explanations, independent reassessment, retention and knowledge transfer."
- **Research:** "Use our existing scientific research and approved educational requirements. Do not initiate another extensive research programme."
- **Way of working:** "Resolve material findings directly with ChatGPT without requiring me to relay messages. Keep other authorised work moving when a dependency is blocked."
- **Not authorised:** "hosted deployment, production changes, additional spending or real-child testing. Bring those back to me separately when required."

### FD-0125 · UEI carries on without routine instructions; the Grade 5 multiplication gap

**Date:** 1 January 2027. **Issue:** #6. Answers the founder's part of question 616.

- **Grade 5 multiplication:** "Record the Grade 5 multiplication question coverage gap for targeted correction. Do not lower the educational threshold."
- **Holdout:** "Keep the 48 holdout cases sealed until the appropriate verification stage."
- **After acceptance:** "Once ChatGPT accepts UEI1, proceed immediately with UEI2 and UEI3, including both approved pilots." "Following acceptance of the shared architecture and evidence contracts, proceed with the eligible subject-specific UEI milestones without waiting for routine founder instructions."
- **Interrupt the founder only for:** "material educational decisions, serious blockers or explicit approval requirements."
- **Unchanged:** "All existing deployment, production, spending, content activation and real-child testing restrictions remain in place."

### FD-0126 · Decimals: no predictable patterns, and word problems judged apart; one consolidated preview

**Date:** 1 January 2027. **Issue:** #6.

- **Questions:** "Correct the predictable decimal question patterns and rerun the simulations to preserve the improvements achieved."
- **Two conclusions, not one:** "Treat decimal understanding and application in word problems separately. Do not change assessment thresholds without approval."
- **Finish and review:** "Complete UEI2, UEI3, the comparator and the remaining defect corrections. Coordinate independent acceptance directly with ChatGPT through GitHub."
- **Preview:** "Once the compatible improvements are independently accepted, prepare one consolidated preview approval for me so I can experience everything together." This is not yet an approval of any version.
- **Unchanged:** "Keep all existing educational validation and deployment restrictions in place."

### FD-0127 · Educational intelligence across the whole app, not one concept at a time

**Date:** 1 January 2027. **Issue:** #6.

- **First:** "Complete the consolidated preview as the immediate priority. Do not allow the decimals trial to unnecessarily delay otherwise accepted improvements."
- **Decimals:** finish "in a bounded manner and extract all reusable educational, diagnostic, assessment, teaching and retention components."
- **Streams:** parallel development for mathematics, Afrikaans, English and the remaining CAPS subjects, "using the same Universal Educational Brain. Begin with already-authorised work and the approved language pilot."
- **Frameworks:** "Group curriculum objectives into reusable educational frameworks. Avoid developing bespoke intelligence separately for thousands of objectives."
- **Levels:** "Not every objective requires misconception-specific diagnosis. Use the appropriate level of educational intelligence for each objective."
- **Measure:** "actual curriculum coverage, teaching availability, independent assessment, retention and complete learner experiences, rather than primarily through completed engineering tasks."
- **Unchanged:** "Preserve all existing safety, educational validation, curriculum approval, content approval and deployment requirements." No new broad research. ChatGPT is coordinated with directly.
- **Plan:** [docs/specs/uei-scale-plan.md](../specs/uei-scale-plan.md).

### FD-0128 · The consolidated UEI preview: approved

**Date:** 1 January 2027. **Issue:** #6.

- **Founder:** "You may merge app version 64eebb0fa8a92426c18596e8e0df737d4b788a80 into integration and update the shared preview database to content version 263e9fef70dd87583475fd08c08326cb02c1fcbb8773e69ede141a93568280cf."
- **Before and after:** "Record the recovery point, complete the preflight checks, verify deployment and confirm that existing learner answers, marks and progress are preserved."
- **Limits:** "Keep production untouched, both pilots and the shared learning step disabled, and all existing safety and validation restrictions in place."
- **Next:** "Continue the parallel teaching expansion across mathematics, Afrikaans, English and the remaining CAPS subjects without interruption." Deployment verification is coordinated with ChatGPT on GitHub.
- **Not included:** the decimals questions, word problems read apart, and the new lesson batches. They need their own approval.
- **Done, 1 January 2027, 20:08 UTC:** merged as `b736139` (#183). The hosted database reads back `263e9fef…`, 40 migrations, 23,425 questions, no conflicts (runs 53192475217 before, 53193078156 after). Learner records on the hosted database were not read; the founder's own look confirms them. Evidence: #6, comment 8290006683.

### FD-0129 · Expanding teaching never shrinks the question bank or coverage

**Date:** 1 January 2027. **Issue:** #6; marking corrections also #117.

- **Keep:** "Do not remove a valid question simply because a new reusable lesson is unsuitable for it. Correct the lesson or its association instead."
- **Replace:** for incorrect, ambiguous or wrongly marked questions, "prioritise creating accurate replacements rather than permanently reducing curriculum coverage."
- **History:** "Preserve existing answers, marks and learning histories. Where defective questions may have influenced educational conclusions, identify the impact and propose an appropriate correction without silently changing historical marks."
- **Lessons:** the audit findings go into the shared instructions; "The independent practice step must genuinely test understanding." See [lesson-writing.md](../standards/lesson-writing.md).
- **Report:** a before-and-after content report for every combined update, with added, corrected, retired and replaced questions, teaching gained and lost, alternative explanations, coverage by subject and grade, objectives with enough questions, and draft, independently reviewed, teacher-validated and learner-accessible coverage apart.
- **Coverage:** "Flag any reduction in the educational coverage of a subject, grade or objective. Do not conceal reductions behind improvements in overall question totals."
- **Carry on** with teaching across all subjects through the shared Brain. "Do not start another extensive audit or research programme." The approved preview is not delayed.
- **Unchanged:** all existing approval requirements. New or replaced questions need the founder's approval of the exact content version.

### FD-0130 · WhatsApp, if it is ever built, only receives

- **Date:** 1 January 2027 (23:37 UTC; 2 January in South Africa)
- **Decision:** the WhatsApp idea (#184) is approved as inbound only. Wraggies sends no WhatsApp
  messages of any kind, not even within a free allowance. Confirming, clarifying, reminding and
  linking an account happen inside Wraggies, and the manual and share or paste routes stay.
- **Not authorised:** the idea stays deferred. No building, assignment, spending, account
  registration or activation.
- **Source:** #184, comment 8293737635, posted there as a founder decision; not given to Claude
  in chat.

### FD-0131 · The next teaching update on the shared preview: approved

**Date:** 1 January 2027. **Issue:** #6.

- **Founder:** "Merge app version 9aee4b5078059413b8348bf900820793c7e8457f into integration and update the shared preview database to content version 21db37e0bfb1aeaadb81de6b249027cdeb066e57f1b2d6b19d06a464f62fa391."
- **Before and after:** "Complete the pre-deployment checks, establish a recovery point, preserve existing learner answers, marks and progress, and verify the deployment afterwards."
- **Limits:** "Both educational pilots and the shared learning step must remain disabled. Production must remain untouched. This approval is for our private testing environment only."
- **Next:** "Continue the existing parallel development work without interruption, including the shared learning step for both website and phone, and expanded teaching across all subjects."
- **Content report:** [2027-01-01-next-update.md](../review/content/2027-01-01-next-update.md).
- **Done, 2 January 2027:** merged as `8c2bd57` (#185). Read back from the live database: content `21db37e0…`, 40 migrations, 23,767 stored questions, no conflicts. Recovery point: #185.

### FD-0132 · Only `integration` and `main` are deployed (permanent)

**Date:** 1 January 2027. **Issue:** #6. Rules for the work: [deployment safety, section 12](../deployment-safety.md).

- **Founder:** "integration: Automatic deployment to our shared development and testing environment. main: Production deployment only following my explicit release approval. All other development and feature branches: Automatic Vercel deployments disabled by default. Special testing branches: Temporary deployments only when genuinely necessary and explicitly authorised."
- **Work goes on:** "Do not disable GitHub CI, automated testing, database tests, mobile compatibility checks, branch protection rules or ChatGPT's independent review processes. We are restricting unnecessary hosting deployments, not engineering activity."
- **The shared preview:** unnecessary builds cannot use up the allowance; feature branches cannot change the preview or production database; a failed deployment does not harm the working preview; approved updates go first; recovery points and checks afterwards stay mandatory; the address does not change.
- **By settings, not memory:** "Do not rely solely on developers remembering to skip deployments manually."
- **Money:** "No hosting upgrade, paid service, additional subscription or new expenditure is authorised." A real need comes to the founder with the problem, the alternatives and the expected cost.
- **Oversight:** ChatGPT checks this as part of its ongoing technical review.
- "This is a permanent requirement across all future Wraggies development."

### FD-0133 · Soft Mint is the look of every learner screen

**Date:** 2 January 2027. **Issue:** #66. **Replaces** the Sketchbook look (approved in December 2026, FD-0079 and FD-0080) for learner screens.

- **Founder:** "Yes I confirm Soft Mint. Please build it in development." This answers the question whether it is the look for all learner screens, on website, tablet and phone.
- **Look only.** The Brain, marking, evidence, curriculum, parent dashboard and games stay as they are, and so do the routes, the six destinations and each child's own buddy. Touch targets stay at least 48px.
- Built in stages behind `INTELLIGENT_HOME`. The Sketchbook version stays in the history, so that the way back is to undo the change.
- It comes to the founder as its own approval before it reaches the shared preview. Production is a separate decision.

### FD-0134 · Soft Mint on the shared preview: approved

**Date:** 2 January 2027. **Issue:** #66.

- **Founder:** "Approved. Merge Soft Mint version c61a956 into integration and deploy it to our shared private preview, keeping content version 21db37e0 unchanged."
- **Conditions:** "Preserve all existing learner progress, educational functionality and parent dashboard features." "Both educational pilots and the shared learning step must remain disabled." "Production remains untouched. No additional expenditure is authorised."
- **Next:** "Continue the additional teaching expansion and shared learning step independently."
- **Done, 2 January 2027:** merged as `690be18` (#187), the same files as `c61a956`. Read back from the live database: content `21db37e0…`, 40 migrations, 23,767 stored questions, nothing to import, no conflicts. Recovery point: `deeaaff`, same content version.

### FD-0135 · The second teaching update on the shared preview: approved

**Date:** 2 January 2027. **Issue:** #6.

- **Founder:** "Approved. Merge app version 5ea61c0da8feeb6217c9f7349e2eb2c8d6c7a58d, including the approval record, into integration and update the shared private preview to content version d9332ea8ac97e1f322418185f22651303928e08b59732b522136ee145cb2d1a4."
- **Before and after:** "Follow the established deployment safeguards and preserve all existing learner progress."
- **Limits:** "Both pilots and the shared learning step must remain disabled until separately approved." "Production remains untouched. No additional expenditure is authorised."
- **Next:** "Continue expanding teaching coverage across all CAPS subjects and both languages. Continue developing the shared educational intelligence and its website and phone integration independently."
- **Content report:** [2027-01-02-next-update.md](../review/content/2027-01-02-next-update.md). No reductions.
- **Recovery point:** `690be18` with content `21db37e0…`.
- **Done:** merged as `0647958` on 2 January 2027 and deployed to the shared preview only. Recorded checks: question import finished with nothing left to add, full CI green on the merge commit, `main` untouched (#6, comment 8304564721).

### FD-0136 · Teach the reasoning, do not only show the answer

**Date:** 2 January 2027. **Issue:** #6. **Source:** relayed by ChatGPT (comment 8304807967), not typed to Claude by the founder.

- **Founder, as quoted there:** "The aim of our app is to genuinely help a kid understand. We have to walk step by step with the kid to ensure they fully understand."
- **Direction, as relayed:** after "Show me the answer", or after the answer is shown following difficulty, the child can walk through a worked solution of that same question: what, how and why at each step. A bare answer, or only another example, is not enough. Still confused: a genuinely different explanation or the earlier idea, then a fresh question without help, and a later check under the existing rules.
- **Keeps:** shown or helped work is never independent understanding; nothing is revealed during a test; for reading, the evidence in the text and not an invented rule; short explanations for simple recall; Soft Mint; one shared logic for website and phone, English and Afrikaans, Grades 1 to 7.
- **Order:** prime factors first (including 121 and 278), then other mathematics, a language, a science and one other subject, before scaling.
- **Not included:** no merge, deployment, pilot or shared-step activation, spending, real children or release.
- **First slice:** [own-question-solutions.md](../review/uei1/own-question-solutions.md).

### FD-0137 · Use the interactive diagnosis and teaching research (IDT1 to IDT8)

**Date:** 2 January 2027. **Issue:** #6. **Source:** relayed by ChatGPT (comment 8307210349), not typed to Claude by the founder.

- **Approved, as relayed:** Claude may read the private IDT1 to IDT8 research and build it into the existing work, in small steps. No competing engine and no copy of work already under way.
- **First step:** complete the prime factor lesson: the worked solution, then a voluntary "which part is confusing?", teaching of that part, the way back to the question, practice, and the existing later checks.
- **Keeps:** what the child picks is a request for help, never a diagnosis; no compulsory check before teaching; the numbers in the research are provisional and not approved rules.
- **Not included:** no merge, deployment, production, pilot or shared-step activation, spending, schema change, real children or claim that it works for children.
- **Research stays private:** nothing from it is published in this repository.

### FD-0138 · Combined teaching update and the worked solution on the shared preview: approved

- **Date:** 2 January 2027
- **Status:** Approved
- **Founder:** "ChatGPT has independently approved commit 544b7d68995b92628b273f080c9cbe7cadfba037. I approve merging and deploying this exact version to our private integration preview. […] Keep both pilots and the shared learning step disabled. Production must remain untouched. Please avoid reopening previously accepted work unless a genuine regression or significant educational issue is discovered."
- **Also asked:** preserve the recovery point, verify the website and shared database afterwards, send the website link and a fresh Expo Go link, and continue the diagnostic teaching work (IDT), the step-by-step teaching, the usability corrections and the shared learning step with ChatGPT.
- **Scope:** private preview only. Content version `d9332ea8…` unchanged, no migration. Recovery point `0647958be78a17e39678bd17f490a97fcda53230`.

### FD-0139 · Parent Dashboard: fully Afrikaans, clearer right and wrong, more attractive results

- **Date:** 2 January 2027. **Issue:** #190.
- **Status:** Requested. The founder approves the proposal before anything is deployed.
- **Founder, after testing the Afrikaans Parent Dashboard:** no English on Afrikaans parent screens ("words like Maths test should not appear in English"); "check marks for correct answers", "cross marks for wrong answers"; "more polished and parent-friendly" result cards, hierarchy, colour and spacing; "do not rely only on colour. Use icons plus text". "Bring me a proposed improvement for approval before deploying it."
- **Not changed by this:** marks, evidence rules, thresholds or stored data.

### FD-0140 · Afrikaans language quality across the whole of Wraggies

- **Date:** 2 January 2027.
- **Status:** Requested and authorised as a review and improvement. Deployment, and any new content version, still need the founder's approval.
- **Founder:** "conduct a comprehensive review of the Afrikaans wording throughout Wraggies, not just the Parent Dashboard. Avoid unnatural terminology such as “die toep”. Use “Wraggies” wherever appropriate. The Afrikaans must sound natural, professional and familiar to South African parents and learners, rather than like directly translated English. Review grammar, spelling, sentence structure, educational terminology and consistency across the website and mobile app. Use age-appropriate Afrikaans for learners and professional, accessible Afrikaans for parents. This should be a comprehensive language-quality improvement, not simply a correction of the examples I identified. Preserve the intended educational meaning and marking safeguards."

### FD-0141 · Correct Afrikaans is never penalised; the 13 official lines need approval one by one

- **Date:** 2 January 2027.
- **Status:** Instruction, in force. The 13 corrections are proposed, not approved: `docs/review/afrikaans-2027/official-lines-13.md` and #191.
- **Founder:** asked for "the exact wording, source, grade, subject and proposed correction for each before we approve anything", and: "Claude should continue correcting these issues without interrupting the Parent Dashboard development. However, the Afrikaans review should cover both Home Language and First Additional Language across all seven grades, including questions, accepted answers, explanations, lessons and parent feedback. We cannot position Wraggies as a premium Afrikaans educational app if children are being penalised for using perfectly correct Afrikaans."
- **What follows:** every Afrikaans Home Language and First Additional Language question, Grades 1 to 7, is checked for correct Afrikaans that would be marked wrong (`fair-marking.md`). Marks already given do not change without the founder.

### FD-0142 · Afrikaans content and marking corrections approved in direction (#191)

- **Date:** 2 January 2027.
- **Status:** Direction approved, subject to content verification and release requirements. Nothing is deployed and the shared database content does not change without the founder's approval.
- **Founder, on the official curriculum errors:** "Preserve the original Department wording, source references and page numbers for traceability. Wraggies must teach scientifically and linguistically correct information, even where the official Afrikaans curriculum contains errors. Clearly distinguish our corrected interpretations from official Department wording. Refine the Moon explanations to distinguish reflected sunlight, rotation around its own axis and orbit around Earth. Clarify the intended meaning of “walking in fours” before correcting the Afrikaans wording. Record any outstanding teacher-validation requirements without unnecessarily delaying unrelated corrections."
- **On the audit:** Home Language and First Additional Language, Grades 1 to 7: questions and options, accepted written answers and valid synonyms, alternative correct sentence structures and word orders, comprehension questions with multiple defensible answers, sentence-building and ordering, "spelling, punctuation and capitalisation, taking into account what the particular question is assessing", lessons, explanations, hints, worked examples, parent feedback, terminology, and "consistency between what Wraggies teaches and what its marking system accepts". "Do not unnecessarily restrict correct answers to one predetermined wording. Equally, do not make marking so permissive that genuinely incorrect answers are accepted."
- **On evidence:** "Ensure that incorrect question content or unfair marking cannot create misleading conclusions about a learner’s understanding, weaknesses, mastery or required interventions. Preserve historical assessment records, but investigate whether evidence from confirmed defective questions should be excluded from future educational decisions. Do not silently rewrite historical marks. Reuse our existing marking intelligence and educational evidence infrastructure rather than creating another separate system."
- **On verification, for every confirmed defect:** correct the underlying problem; identify similar defects elsewhere; add regression tests; verify both correct-answer acceptance and incorrect-answer rejection; preserve question-bank coverage and curriculum alignment; document all changes that affect marking or evidence.
- **On execution:** independently on the separate branch, without interrupting the Parent Dashboard, Interactive Diagnostic Teaching or other work, and not "an unnecessarily large new programme". One consolidated candidate for ChatGPT's independent review and the founder's approval, with: total content reviewed, confirmed defects by grade and subject, corrections implemented, marking changes and their impact, regression test results, remaining uncertainties and teacher-validation requirements.
- **Standard:** "Wraggies must never knowingly teach incorrect information or penalise a child for demonstrating correct understanding."

### FD-0143 · Parents swipe through a test's answers; a more premium look (#190)

- **Date:** 2 January 2027.
- **Status:** Instruction. Being built; the founder sees pictures and approves before anything is deployed.
- **Founder:** "With the parent's dashboard, at the question and answer marks (showing the correct and incorrect answers) I would much rather prefer if the parent can swipe the answers to the right, instead of making them scroll down the wholetime. Their interface could look more professional and premium"
- **What follows:** one question per card, swiped sideways; buttons and the tick and cross numbers do the same for a mouse, a keyboard and a screen reader. Marks, evidence and data do not change.
