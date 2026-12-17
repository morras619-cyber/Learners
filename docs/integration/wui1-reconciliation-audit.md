# WUI1 — Complete repository reconciliation audit

Date: 17 December 2026. Author: Claude (technical integration lead). Central issue: #2.

This audit is **read-only**. Nothing was merged, deployed, migrated, deleted or changed in
Vercel, Neon or GitHub settings. All comparisons use the remote refs at the pinned checkpoints
listed in issue #2. CRA was compared at its newer tip `d5a5ea1` (PG18 verification, A2 review,
CRA6 pilot), which was pushed after the issue was written.

## 1. Summary in plain language

- There are **13 branches**. Three are already fully inside `integration` and can be archived
  later. Three hold only documents and reports. That leaves **four real workstreams**: CRA
  (database safety and curriculum versions), the three mobile tips (V3 design, Astra's
  TeachingScene, the first-day diagnostic/MTL work), and the illustration archive.
- **`integration` (169afaf) is the right base.** It is the newest complete app, and it holds
  the authoritative question bank and reading content.
- **`main` is not the app.** It has only "Initial commit" and "Add files via upload" (six
  PNGs and a README). It is 524 commits behind `integration`. Anything that calls `main` "the
  production branch" is wrong today. This should stay as it is until WUI7.
- **The mobile branches do not conflict with each other.** Their three tips touch completely
  separate files. They also change almost no backend code; most differences come from being
  older than `integration` (forked 13 December, 51 integration commits behind).
- **Question banks:** the mobile branches are **missing 300+ question IDs** that integration
  added later. Merging them naively would delete questions. Integration's `data/questions`
  must win. There are **7 real wording conflicts**, all in Afrikaans answer options. These
  need an educational decision (ChatGPT/founder); integration's version is the default.
- **The MTL library** can be integrated without the experimental diagnostic engine. Its review
  script needs exactly two small EI3 helper files plus one JSON file (section 6).
- **Vercel risk found:** pushes to the CRA and diagnostic branches _do_ start Vercel builds.
  They are stopped only by a "rate limited" error, not by a rule. The candidate branch must
  switch its own deployments off in its very first commit (section 8).
- **No private keys or credential files** were found on any branch.

## 2. Branch inventory

The ahead/behind counts are against `integration` 169afaf.

| Branch                             | Tip     | Relationship                                     | What it holds                                                                                                         | Decision                                                                       |
| ---------------------------------- | ------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `integration`                      | 169afaf | base                                             | Full web app, authoritative content, M2 and reading reconciliations                                                   | **Base of the candidate**                                                      |
| `main`                             | 6ea343e | 1 ahead, 524 behind; unrelated content           | Initial commit, 6 PNGs, README                                                                                        | **Leave untouched**; flag that it is not the app                               |
| `claude/hopeful-planck-40qwru`     | e1a66ed | 0 ahead (contained)                              | Earlier work, already merged                                                                                          | **Retire** (archive at WUI8)                                                   |
| `learners-m2-reconciliation`       | 6a84c63 | 0 ahead (contained)                              | M2 mobile reconciliation                                                                                              | **Retire** (archive at WUI8)                                                   |
| `learners-reading-reconciliation`  | f654be0 | 0 ahead (contained)                              | Reading reconciliation                                                                                                | **Retire** (archive at WUI8)                                                   |
| `learners-cra5a-academic-calendar` | d5a5ea1 | 17 commits, 176 files                            | A2 database safety, school calendar, curriculum version registry, RC migrations, CRA6 pilot, PG18 evidence            | **Split and reconcile** (WUI4, section 5)                                      |
| `learners-2027-curriculum-audit`   | cb74526 | 3 commits on integration's tip, 50 files         | `reports/2027-curriculum-reconciliation`, `docs/sources`, `scripts/audit2027`                                         | **Retain** (documents/reports only)                                            |
| `learners-product-standards`       | b3752ce | forked at 628d0e5                                | 5 docs not in integration (product roadmap, decision log, learning-theatre plan, Afrikaans market, product standards) | **Retain the 5 docs**; the rest is already in integration                      |
| `learners-r1-reading-inventory`    | fbcce20 | 3 own files                                      | `docs/reading-r1/REPORT.md`, `inventory.cjs`, `reading-r1-inventory.yml`                                              | **Retain the docs**; the workflow is optional                                  |
| `learners-ips1-story-inventory`    | 6919136 | forked from mobile trunk a03816c, 75 own commits | IPS1–IPS4 illustration docs and the story-pilot design                                                                | **Retain the docs/design as an archive**; V3's IPS5 supersedes its mobile code |
| `learners-mobile-development`      | ea928d9 | mobile trunk + 2                                 | Astra's TeachingScene review harness rc.2; docs 26 and 27                                                             | **Reconcile and integrate**                                                    |
| `wraggies-v3-mobile`               | 1f2c37d | mobile trunk + 14                                | Cape Home, animated Sunbird, companions, Maths practice desk, private chalkboard, assets                              | **Reconcile and integrate**                                                    |
| `wraggies-first-day-diagnostic`    | cb2aa74 | mobile trunk + 143                               | MTL1–MTL5B.5 library and compiler, first-day engine, EI3 experiments, ~25 workflows, previews                         | **Select the MTL library**; retire the experiments (they stay in history)      |

Mobile family tree: `db4eaf0` (13 Dec, forked from integration) → trunk `ebb2a12` (16 Dec)
→ three tips. The tips change disjoint sets of files, so they combine without conflicts.

## 3. Mobile reconciliation (WUI3)

### 3.1 What each tip adds

- **V3** (14 commits): `mobile/assets` (44 new or changed files), `mobile/*.js` (29),
  `mobile/tests` (9).
  - Asset categories: mascots (63), story illustrations (31), practice centre (31),
    reading (23), workshop (21), worlds (11), cape (10), adventure (10), reading drama (9),
    subjects (8), games (2), plus animal webp files.
  - Design and illustration folders: `design/reading-drama`,
    `design/reading-graphics/{originals,references,web-render-screenshots}` and
    `docs/illustration/ips5`.
- **mobile-development** (2 commits, Astra): `review/mtl5a/{TeachingScene.js,index.js,
README.md,prepare.sh,review.test.cjs}` (TeachingScene harness rc.2), plus
  `docs/.../26-mtl-practice-desk-interface.md` and `27-mtl-native-compatibility-plan.md`.
  - The diagnostic branch has an **older** copy of `review/mtl5a`. That copy also has
    `contract.cjs`, `synthetic.cjs`, `compare-authoring.cjs`, `desk.patch` and screenshots.
    Take rc.2 from mobile-development. Bring the extra files only if rc.2's README needs them.
- **Astra's newer native work is not yet on GitHub.** Per the roles in issue #2, Astra should
  commit it to `learners-mobile-development` before WUI3 starts, so it is not lost.

### 3.2 Backend and shared files

- The mobile branches change **no backend `src/` files**, except the diagnostic branch's
  `src/learning/first-day/*` additions (section 6).
- Every other backend difference is "integration-only": the mobile branches are simply
  older. Integration's version wins.
- Only **5 files were changed on both sides** since the fork:
  - `.github/workflows/bmr7-content-compatibility.yml`
  - `CLAUDE.md`
  - `data/questions/afrfal/grade7-written.json`
  - `data/questions/afrfal/grade7.json`
  - `data/questions/afrhl/grade6-written.json`

### 3.3 Question-bank identity (content authority)

- V3 and the mobile trunk **lack 300+ question IDs** that integration has (the depth
  top-ups). Examples:

  | File            | Integration | V3  |
  | --------------- | ----------- | --- |
  | `afrfal/grade7` | 280         | 173 |
  | `ns/grade7`     | 1032        | 929 |
  | `nst/grade6`    | 624         | 554 |

- In `nst/grade5` and `nst/grade6`, 4 old IDs were replaced in integration with new IDs. Keep
  integration's. Do not reintroduce the old IDs.
- Questions with the same ID but different text:
  - 149 were changed only on integration. Take integration's.
  - 8 were changed on both sides. Integration already contains 10 of the mobile field
    edits in them.
  - **7 field edits differ.** All are Afrikaans answer options in **AFRFAL-G7-T1-02-01, Q2
    and Q3**, where the mobile branch shortened the options. **Decision needed from
    ChatGPT/founder.** Default: integration.
- **Rule for the candidate:** `data/questions/**` is taken **only** from integration. No
  question is removed, and question IDs and templates are preserved.

### 3.4 Bundled reading content (second copy)

The app bundles reading-presentation JSON: `drama-*.json`, `information-*.json`,
`bmr3ReadingVariants.json` and `bmr6StoredStoryVariants.json`. This is a **second copy of
content**, so it must be checked against integration's reading data. The existing BMR7
content-compatibility workflow does this. It must pass on the candidate. V3 uses integration's
approved reading names (BMR "reconcile approved reading names", 15 December). The IPS5 story
illustrations in V3 replace IPS1's mobile code.

### 3.5 Illustration archive (`learners-ips1-story-inventory`)

- 11 files are identical in V3. In 10 files changed on both sides, V3 (IPS5) is newer.
- 42 files exist only on this branch: `design/reading-graphics/story-pilot` (11),
  `docs/illustration/ips1–ips4` (29), and the workflows `ips1-catalogue.yml` and
  `ips4-pilot-assets.yml`.
- Decision: bring the docs and the design files into the candidate as an archive. Do not bring
  the older mobile code or the two workflows.

## 4. Assets, mascots, games and rewards

- Integration already has 108 files in `mobile/assets`, and the web mascot (`Buddy.tsx`,
  `mascot.test.ts`). V3 adds the categories listed in 3.1.
- **Preserve all of them.** Nothing in V3 removes an integration asset.
- WUI3 should list asset filenames whose content differs between the two sides, and keep both
  where the names differ.
- Rewards stay XP-only and cosmetic, as CLAUDE.md requires. No reward changes were found on
  any branch.

## 5. CRA split (WUI4)

The CRA branch has 17 commits touching 176 files. It splits into separate packages:

| Package                              | Files                                                                                                                                                                                                                                   | Notes                                                                                                                                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A2-only** (database-change safety) | `.env.example`, `.github/workflows/database-changes.yml`, `scripts/build/{check-database-approval,check-database-ready,database-readiness,database-readiness.test}.ts`, `scripts/vercel-build.ts`                                       | Already shown to apply cleanly onto integration: typecheck, lint and 24 unit tests pass. Rehearsed end-to-end on PG18 (`evidence/a2-rehearsal-integration-plus-a2-pg18.txt`). **No schema change and no migration directory.** |
| School calendar (CRA5A)              | `src/lib/school-calendar{,-data,.test}.ts`, `src/lib/calendar.ts`, `src/missions/mission.ts`, `plan.test.ts`, `e2e/daily-missions.spec.ts`                                                                                              | No schema change, but it **changes mission behaviour** (holiday gating). Hold it with the postponed holiday decisions.                                                                                                         |
| Registry code (CRA5B–D)              | `src/curriculum/{version-registry,numeric-registry,evidence-path,version-record-hash}*`, `scripts/curriculum/version-record-hash.ts`, `cra5e1-proposal.test.ts`                                                                         | Pure code and tests. Activates nothing.                                                                                                                                                                                        |
| **RC** (release candidate)           | `prisma/migrations/20270601090000_curriculum_verification`, `20270601090100_curriculum_activation_guard`, `prisma/schema.prisma`, `migration-order.txt`, `src/db/seed.ts`, `src/learning/engine/store.ts`, and the db tests and helpers | **Excluded** from A2. Runs only through its own approved A3–A5 path, never the generic A2 workflow.                                                                                                                            |
| CRA6 pilot                           | `data/curriculum/learning-skills/fractions-pilot.json`, `src/curriculum/learning-skills-pilot{,.test}.ts`                                                                                                                               | Proposed keys only: **not certified, not active**. The data file is under `data/`, so it changes the content fingerprint. Consider moving it to `docs/` or a review folder until certification.                                |
| Learner-schema guard                 | `src/db/learner-schema-review*`, `docs/recovery`                                                                                                                                                                                        | Protects learner data. Integrate with the registry code.                                                                                                                                                                       |
| Docs                                 | `docs/specs` (79 files), `docs/sources` (15 files)                                                                                                                                                                                      | Documents and evidence only.                                                                                                                                                                                                   |

Gate check: the generic `database-changes.yml` workflow refuses any migration not listed in
the approval file. The two RC migrations are not in that file on the A2-only package, so the
generic path cannot apply them.

## 6. MTL library and compiler (WUI5)

**Take:**

- `docs/specs/master-teaching-library/**` (33 files): the MTL1–MTL5B.5 library,
  `mtl5b/consolidate.cjs` (the unified authoring compiler), `MTL5B5.md` and the node tests.
- `scripts/review/master-teaching-library.ts` and its test
  `src/learning/first-day/master-teaching-library.test.ts`.
- The review script's dependency chain was traced. It needs exactly:
  - `scripts/review/ei3-investigative-marking.ts` (46 lines, provides `parseDraftFraction`);
  - `scripts/review/ei3-investigative-draft.ts`;
  - `docs/specs/ei3-investigative-draft/cases.json`.

  Everything else it uses (`src/diagnosis/generators.ts`, `src/diagnosis/fractions.ts`,
  `data/diagnostics/grade6_fractions_ideas.json`) is already identical in integration.

- Preferred: move `parseDraftFraction` into an MTL-owned helper, so no EI3 file is needed.
  Otherwise, bring the three files as review-only.

**Exclude** (stays in branch history, not deleted):

- The first-day diagnostic engine `src/learning/first-day/{diagnostic,teaching,teaching-core,
parent-report}.ts`. It is a **second evidence and marking path**, which conflicts with "one
  authoritative learner-evidence and marking system".
- The other EI3 experiments: `src/learning/first-day/ei3-*.ts` and about 25 other
  `scripts/review/ei*` files.
- About 25 workflows (`ei*`, `mtl*`, `first-day*`, `pizza*`).
- `scripts/first-day-preview`, `mobile/FirstDayPreview.js` and its payload,
  `scripts/pizza-curriculum`, `scripts/pizza-preview` and `scripts/illustrations`.

Two notes in the MTL documents support this split:

- MTL1's README says the EI3 experiments are archived, and recommends shipping teaching rather
  than more diagnostic infrastructure.
- MTL5B5.md says the private library is "not an app asset", and only the isolated review harness
  may load it. Every `stableKey` stays `null` until a certified CRA mapping exists.

**TeachingScene:** take Astra's rc.2 harness under `review/mtl5a`, as a review harness first.
It may become an app screen only once its evidence goes through the existing learner-evidence
store (`src/learning/engine`). It must not use a separate MTL evidence system (founder decision
of 17 December).

**Skill mapping:** the CRA6 proposed keys link MTL lesson IDs to permanent skill keys. MTL IDs
are preserved unchanged. Certification is a later, founder-approved step.

## 7. Workflows and secrets

- No private keys and no `.env`, `.pem`, `.p8` or keystore files exist on any branch. Only
  `.env.example` was found.
- Workflows that use secrets:

  | Workflow                                              | Trigger                                          | Secret                                    |
  | ----------------------------------------------------- | ------------------------------------------------ | ----------------------------------------- |
  | `mobile-ci.yml`                                       | push to `learners-mobile-development`            | `secrets.Expo`, for `eas-cli whoami` only |
  | `question-preflight.yml`, `bmr4-hosted-preflight.yml` | push to `integration`                            | `PREFLIGHT_*`                             |
  | `database-changes.yml`                                | manual dispatch only                             | —                                         |
  | `mobile-preview.yml`                                  | push to V3, only when `.preview-request` changes | —                                         |

- `ci.yml` runs on every push and pull request. That is safe: it uses only a local database.
- Rule for the candidate: **no workflow may run a hosted step on push to the candidate
  branch.** WUI2 checks every workflow's trigger list before the first push.

## 8. Vercel finding

GitHub commit statuses show:

| Commit                  | Vercel status                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `d5a5ea1` (CRA)         | **failure — "Deployment rate limited — retry in 24 hours"**                                           |
| `cb2aa74` (diagnostic)  | **failure**, same message                                                                             |
| `1f2c37d` (V3)          | success — "Canceled by Ignored Build Step"                                                            |
| `169afaf` (integration) | success — "Canceled by Ignored Build Step". A deployment to environment `preflight` is also recorded. |

So feature-branch pushes **do** start Vercel builds. Only the rate limit stopped them.

`vercel.json` on integration switches deployments off only for `learners-mobile-development`,
`learners-m2-reconciliation` and `learners-reading-reconciliation`. `scripts/build/
vercel-ignore.mjs` never builds only `learners-mobile-development`.

Vercel reads `vercel.json` from the commit being deployed. So **without any Vercel settings
change**, the candidate branch can switch itself off in its first commit:

- add `"<candidate-branch>": false` under `git.deploymentEnabled`;
- add the branch to `NEVER_BUILD_BRANCHES`.

The same two-line change is recommended for the CRA and diagnostic branches. It needs your
approval, and the diagnostic branch belongs to another author.

## 9. Retain / reconcile / retire

**Retain:**

- PG18 verification and all its evidence.
- Integration's questions, curriculum and reading content.
- All mascots, illustrations, reading graphics, games and rewards.
- The documents from product-standards, the 2027 audit, R1 and IPS1–IPS4.
- CRA6 proposed mappings (inactive).
- The MTL library and compiler.

**Reconcile:**

- V3 plus mobile-development onto integration.
- The 7 Afrikaans option wordings.
- The bundled reading JSON, checked with BMR7.
- The TeachingScene evidence route.
- The MTL review script's two EI3 helpers.
- The CRA split.
- The school calendar, together with the holiday decisions.

**Retire** (history kept; no deletion):

- The three contained branches.
- The first-day diagnostic engine, the EI3 experiments, their workflows and previews.
- IPS1's older mobile code.
- The mobile branches' stale copies of backend files.
- The 4 replaced NST question IDs.

## 10. Ordered reconciliation sequence

Each step is a separate commit on one isolated candidate branch. `npm run ci` must pass
before the next step starts. No step merges into `integration` or `main`.

1. **WUI2: create the candidate** from `integration` 169afaf. Its first commit switches its
   own Vercel deployments off (section 8). Before the first push, check that no workflow runs a
   hosted step on push. _Needs approval._
2. **A2-only package** (section 5). Rehearse it on PG18 against the candidate. This is the
   priority item.
3. **Documents-only imports:** product standards, 2027 audit, R1, and the IPS1–IPS4 docs and
   design.
4. **Mobile:** the V3 tip, plus mobile-development's rc.2 harness and docs 26/27, plus Astra's
   newly committed native work.
   - `data/questions` comes from integration only.
   - Resolve the 7 Afrikaans options with ChatGPT.
   - BMR7 must pass.
   - Report asset differences.
5. **MTL library, compiler and review script**, with the minimal EI3 helper or a rewrite of it.
   Exclude the experiments.
6. **CRA registry code, learner-schema guard and the CRA6 pilot** (inactive; consider moving
   it out of `data/`). Wire TeachingScene evidence into the one evidence store.
7. **School calendar.** Only after the postponed holiday decisions. Until then it stays parked
   on the CRA branch.
8. **RC migrations last**, and only through their own approved A3–A5 run. They never go
   through the generic A2 path.
9. **WUI6:**
   - combined CI;
   - content-integrity checks: question IDs and counts against integration, and fingerprint;
   - learner-data preservation;
   - migration and recovery rehearsal on PG18;
   - bilingual native tests;
   - accessibility and device checks.
10. **WUI7:** founder approval. **WUI8:** archive the contained branches after proof (no
    deletion).

Holiday missions and January reminders are **not started** (postponed by the founder).

## 11. Open decisions for the founder

1. Approve WUI2: create the candidate branch, with deployments switched off in its first commit.
2. Approve the same Vercel switch-off for the CRA branch (and ask the diagnostic branch's
   author to do it on theirs).
3. Draft PR integration→main for preview retention: recommended in
   `docs/specs/cra5e3/preview-backend-retention.md`. Still awaiting your go-ahead.
4. Ask ChatGPT to decide the 7 Afrikaans answer-option wordings (AFRFAL-G7-T1-02-01, Q2 and
   Q3).
5. Ask Astra to commit the unpublished native work to `learners-mobile-development`.
6. Note that `main` is not the app. Decide at WUI7 what `main` should become.
