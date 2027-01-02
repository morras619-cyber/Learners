# UEI1 architecture map (read-only)

Baseline read: a clean worktree at `71b1937fb65ef412e6d3d2c96686146e361378e8`, clean before and after.
Labels: **[R]** read by me in the file; **[C]** computed by a script; **[T]** a test or comment says so; **unknown** = not checked.
No test, build, browser or database run was made, so nothing here is a runtime observation.
Checks run [C]: content fingerprint = `5425d6abe9292d611281937da2011861b69e930d2aba34ef59d05531b7b2718f` (equals the approved preview value in `deploy/database-approval.json`; production there is null); `scripts/review/dx-freeze.ts` in check mode = "Frozen system intact: 51 files match 2026-12-22".

## 0. Findings, ranked by value to a child

1. **The guards protect more than their comments say.** Lifting `BRAIN_GRADES` and `G6-T2-05` alone would do harm. Each generic pack has one target skill, and the readers let a topic's Brain replace its ordinary evidence:
   - `child-progress.ts` (loop from :145) shows skill items _instead of_ the topic's practice and lesson item (`continue`);
   - `planner/difficulty.ts` (Brain block, :157-180) can delete a difficulty that practice established (`out.delete(topicId)`);
   - `brain-states.ts:73-81` can call a whole exam topic "strong" from that one skill.
     A child with a real difficulty on an uncovered objective would stop being helped. An explicit coverage rule is needed first.
2. **0 of the 14 generic journeys can start** with default, recorded-preview or production settings. They need `RETEACH_V44`, which is off by default and refused in production (section 5). The same topics' check-ups, lessons, guided practice and re-checks _are_ reachable. So a child can be found to have a gap and be given the lessons, but not the adaptive journey.
3. **Mix-ups are tied to fractions in five further places** the programme does not name, one of them frozen (section 1B). If mix-ups were added to another topic today, tap questions would silently lose the "a tap may be a guess" protection.
4. **Ordinary practice and journeys never reach the Brain.** The Brain reads only answers with a `diagnosticItemId` (`fractions-brain.ts:118`). Most questions in the app, and every language question, are ordinary practice. This is the main limit on coverage, and it is policy (OQ609) as well as code.
5. **The same child fact is computed in several places** (section 2C). One classification exists (`src/evidence`), but "difficulty", "alone" and "earlier skill" each have more than one verdict.
6. **Generic packs carry no B51 rules**, so they have no protection against repeating a failed explanation, no "earlier idea first" and no practice stop (section 4).

## 1. Guard register

"Keep" = leave. "Param" = make it read a scope record. Nothing is recommended for plain removal.

### 1A. Explicit Brain guards

| #   | Where                                                                                                | Restricts                                                       | Protects                                                     | On refusal            | Callers                                                                                                                                                                                         | Advice                                                            |
| --- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| G1  | `src/learning/fractions-brain.ts:346` `BRAIN_GRADES=[6]`                                             | grade                                                           | founder scope "the only grade connected" (:345)              | n/a                   | G2, G3, G4                                                                                                                                                                                      | Param                                                             |
| G2  | same file, `fractionsBrain` first line (:372)                                                        | grade only. **No topic check**: any topic id passed is analysed | as G1                                                        | `null`                | `brain-states.ts:108`; same file :425; `learning/stickers.ts:141`; `engine-regression/standard.ts:467`                                                                                          | Param: require a scope, which also closes the missing topic check |
| G3  | same file, `parentFractionsBrain` (:416, :420)                                                       | grade + `code: "G6-T2-05"`                                      | "other check-up topics ... have no Brain wording yet" (:417) | `{child, topics: []}` | `account/children/[childId]/learning/learning-data.ts:57`; `lib/mobile-parent-insights.ts:50` (no app route calls that one; tests/regression only)                                              | Param, last: needs parent wording in both languages               |
| G4  | `src/practice/brain-states.ts:98`, `:102` `brainsOf`                                                 | grade + `G6-T2-05`                                              | same                                                         | empty Map             | `brainStudyNeed` (:38-84) from `lib/study.ts:234` (only with INTELLIGENT_HOME) and `planner/test-answers-shadow.ts` (test-only importers); `child-progress.ts:132`; `planner/difficulty.ts:163` | Param, only with the coverage rule                                |
| G5  | `account/children/[childId]/checkup/page.tsx`, two `child.gradeNumber === 6 \|\| inJourney.size > 0` | grade                                                           | no link to an empty learning page                            | link hidden           | the page                                                                                                                                                                                        | Param with G3                                                     |
| G6  | `account/children/[childId]/progress/overview-words.ts:15-18`                                        | wording: "for Grade 6 fractions so far"                         | honest parent wording                                        | n/a                   | overview                                                                                                                                                                                        | Change only when G3 changes                                       |

Tests that pin G1-G6 (by reading): `fractions-brain.db.test.ts:189-211`, `fractions-brain-after-teaching.db.test.ts`, `corrected-answers.db.test.ts`, `parent-progress.db.test.ts:111,782`, `evidence/child.db.test.ts:82,862,1065`, `home/open-invitation.db.test.ts:96`, `lib/study-brain.db.test.ts:79`, `practice/child-progress.db.test.ts:598`, `checkup.db.test.ts:898`, `approval.db.test.ts:248`, `release-candidate-d1-d3.db.test.ts`.

### 1B. Hidden fraction-only assumptions (not named in the programme)

| #   | Where                                                                                                            | What it assumes                                                                | Effect outside fractions                                                                                                                                              | Advice                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| H1  | `src/diagnosis/could-show.ts:27,36`                                                                              | frozen `GENERATORS` only                                                       | returns `[]`: "grown out of" can never be shown                                                                                                                       | Param: use `registry.ts:47-52` `revealsOf`                  |
| H2  | `fractions-brain.ts:194,218`, `diagnosis/report.ts:135,158`                                                      | `multipleChoice` from frozen `GENERATORS`                                      | every other tap question counts as typed; the stricter tap rule (`timesIfOnlyTapped: 3`, `evidence.ts:60,160-163`) is lost. Harmless while no other topic has mix-ups | Param before any mix-up is added                            |
| H3  | `diagnosis/checkup.ts:1041-1042`, `:1615-1616`                                                                   | follow-up chosen by frozen `reveals`                                           | no targeted follow-up                                                                                                                                                 | Param                                                       |
| H4  | `engine/b51/purpose.ts:21,32`                                                                                    | imports `mixUpKinds` from the fractions pack directly                          | "same-mix-up" participation is never recognised for another pack                                                                                                      | Param: ask the pack's `checkKinds`                          |
| H5  | `diagnosis/import.ts:190` `z.enum(MISCONCEPTIONS)` from **frozen** `diagnosis/generators.ts:32`                  | only fraction codes may be imported                                            | a file with any new mix-up code is **rejected**                                                                                                                       | Needs a second, unfrozen code list joined to the frozen one |
| H6  | `journeys/forms.ts:354,365,405`; `generators-d.ts` (`reveals: NONE`); `journeys/load.ts:33` `misconceptions: []` | "no mix-up is ever credited ... skill-gap journeys only (268)" (`forms.ts:12`) | no mix-up evidence                                                                                                                                                    | Keep until a reviewed contract exists                       |
| H7  | `learning/fractions-ideas.ts:42,98-99`, `why.ts:121,188`, `checkup-reasons.ts`, `idea-content.ts:15`             | fraction ideas and reasons                                                     | no reason question, no idea-based lesson                                                                                                                              | Keep; optional per pack                                     |
| H8  | `checkup.ts:837` `mixUpText` reads frozen `dx.mixUp`                                                             | fraction codes only                                                            | returns null: child sees no mix-up sentence                                                                                                                           | New words must live in a new file (section 6)               |
| H9  | `engine/parent-content-af.ts` skill and mix-up words                                                             | keyed by code. Names exist for journey skills; mix-up words only for fractions | no Afrikaans mix-up wording                                                                                                                                           | Extend per approved mix-up                                  |
| H10 | `teaching/scene-library.json`                                                                                    | 11 scenes, all `draft`, all FR5/FR6 skills [C]                                 | no "another way" scene outside fractions                                                                                                                              | Keep                                                        |
| H11 | `learning-data.ts` Afrikaans fallback title "Breuke"                                                             | fractions topic                                                                | a different topic without an Afrikaans title would be called "Breuke"                                                                                                 | Must be fixed in the same change as G3                      |

### 1C. Engine and pack gates (all in `src/learning/engine/store.ts` unless named)

| #   | Where                                       | Restricts                                        | On refusal                   | Advice                                   |
| --- | ------------------------------------------- | ------------------------------------------------ | ---------------------------- | ---------------------------------------- |
| E1  | `journeyStartCheck` :679                    | `TEACHING_ENGINE` switch                         | `EngineOffError`             | Keep                                     |
| E2  | :681 `packFor(skillCode)`                   | skill must be in a pack (`packs/index.ts:13-22`) | `EngineOffError`             | Keep                                     |
| E3  | :684-689 `mixUp === null && !rules.reteach` | **a gap without a named mix-up needs v4.4+**     | `EngineOffError`             | Keep for UEI2. Its change belongs to #51 |
| E4  | :690 `pack.blocked`                         | pack's own block list                            | `EngineOffError` with reason | Keep                                     |
| E5  | :694 active curriculum version              | version                                          | `EngineOffError`             | Keep                                     |
| E6  | :706-712 B51 start review                   | no strategy left                                 | `NotAvailableError`          | Keep                                     |
| E7  | :746-779                                    | evidence not "likely" or gap not shown           | refused                      | Keep (threshold, #166/#168)              |
| E8  | `contentMissing`                            | lessons A and B and questions visible            | refused                      | Keep                                     |
| E9  | `newJourneyRules` :248-262                  | which rules by switch and pack                   | falls back to v4.3           | Keep                                     |
| E10 | :281, :326-345                              | pool/rules version known                         | journey closed as outdated   | Keep: replay                             |
| E11 | `engine/b51/guard.ts:23-24` `guarded`       | pack has `b51Rules`                              | no B51 protection            | Keep; see section 4                      |
| E12 | `skill-gap-pack.ts:205-210`                 | every mix-up code                                | blocked; `choose` throws     | Keep until a contract                    |

Production refusals: `src/lib/config.ts` :302 (v4.4), :308 (v4.5), :335-376 (B51 family); conflicts :377-382 (v4.4 with B51). Callers of `journeyStartCheck`/`startSkillSitting`: web `app/kids/journey/actions.ts:48`, phone `lib/mobile-journeys.ts:179`, cards via `journeyCards`. Pinned by `approved-journey.db.test.ts`, `v43-drafts-off.db.test.ts:86-140`, `config.reteach.test.ts`, `config.b51.test.ts`, `mobile-skill-gap.db.test.ts`.

### 1D. Content status and other grade guards (keep all)

- `visibleStatuses` in `checkup.ts:147-206` (topicContent), `:750-791` (lessonFor), `:1711-1721` (checkupTopicIds): draft content needs `ALLOW_DRAFT_CONTENT`.
- `curriculum/held-content.ts`, `data/approval/hold-list.json` (8 holds), `diagnosis/retired-forms.ts`, `evidence/corrections.ts:144-175`.
- Home-language/FAL and art choices through `topicFilter` (`planner/facts.ts` uses it for every offered topic).
- Product grade limits unrelated to the Brain: `exams/practice-test.ts:227,345` (`WRITTEN_MIN_GRADE`), `learning/welcome.ts:47` (`WELCOME.minGrade`), `planner/home.ts:133,148`.

## 2. Caller and consumer map

### 2A. Answer to report, by activity

| Activity                   | Written by                                                                                                                                             | Evidence                                                                                         | Brain                                                            | Recommendation                                                          | Teaching                                       | Parent                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| Ordinary practice          | `practice/session.ts` (`Attempt`, mix-up at :1067, :1312) + `Mastery`                                                                                  | `evidence/child.ts:126` `evidenceOf`                                                             | **No**                                                           | `planner/difficulty.ts`, missions, `topicState`                         | help and "show me first"; no journey           | `parent-progress.ts` through `evidenceOf`; `dashboard/parent-parts.ts` |
| Check-up (all 15 topics)   | `diagnosis/checkup.ts` (:1158, :1570)                                                                                                                  | `report.ts:84` and `fractions-brain.ts:105`, both with `answerUses`                              | fractions only                                                   | `tutor.ts:126,176`, **works for any check-up topic**                    | lessons for all; journeys only as in section 5 | `parentDiagnosis` for all; learning page for fractions                 |
| Journeys                   | `engine/sitting.ts` (:1596, :1810), `LearningDecision`                                                                                                 | journey events; `evidenceOf` through `ownWork`. Not in the diagnostic report (`report.ts:91-93`) | only as "teaching happened" (:159, :277)                         | `journeyCards`                                                          | itself                                         | `engine/parent-boxes.ts`                                               |
| Practice tests / exam prep | `PracticeTestAnswer` (separate table)                                                                                                                  | `evidenceOf`; waiting marks stay unknown (:343)                                                  | **No**; comparison only in the unrouted `test-answers-shadow.ts` | `exams/ready.ts`, `help-tonight.ts`, `lib/study.ts`                     | none direct                                    | readiness card, test page                                              |
| Homework                   | no homework-answer table in `schema.prisma`; only `practice/session`, `engine/sitting`, `diagnosis/checkup` create `Attempt` [C]                       | whatever practice is done                                                                        | No                                                               | `homework/child.ts:372-375`, `open-check.ts:103` read Brain/tutor state | points to practice/tutor                       | `/account` homework views                                              |
| Games                      | `GameSession`, `XpLedger`; the fresh, no-hints check after the Pizza Shop is a practice session with activity `game_check` (`games/pizza/game.ts:626`) | the game itself: no reader found. The check: as ordinary practice                                | No                                                               | the check: as practice                                                  | No                                             | the check is listed as practice                                        |

### 2B. Web and phone

No second copy of Brain logic was found in `mobile/` (search, not a full read). The phone asks the same server code:

| Need      | Web                                     | Phone                                                                      |
| --------- | --------------------------------------- | -------------------------------------------------------------------------- |
| Next step | `/kids/home`, tutor                     | `lib/mobile-tutor.ts:50` → `tutorNextStep`; `/api/mobile/v1/next`, `/home` |
| Check-up  | `app/kids/checkup/actions.ts:54,77,129` | `lib/mobile-checkups.ts:164-170,284,625`                                   |
| Journey   | `app/kids/journey/actions.ts:48`        | `lib/mobile-journeys.ts:179`                                               |
| Progress  | `/kids/progress` → `childProgress`      | `lib/mobile-progress.ts:25` → same                                         |
| Parent    | `parentProgress`, `learningPageData`    | `lib/mobile-parent.ts:263,333` → `parentProgress`; no Brain page           |

Gap: the phone parent area has no equivalent of the parent's Brain learning page. `parentLearningInsights` exists but has no route.

### 2C. The same child fact computed by different code

| Fact                         | Computed in                                                                                                                                                                                    | Risk                                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Difficulty**               | Brain `pattern`; `difficultyIn` (`evidence/child.ts`) giving established / cannot_tell / not_established; stored `Mastery.needsPractice`; `report.ts` `needs_help`; early help; planner rounds | `missions/mission.ts`, `exams/ready.ts` and `practice-test.ts` read different ones depending on INTELLIGENT_HOME |
| **Alone**                    | Brain level; `practice/taught-skills.ts:213-215` from journeys; `topicState` (`child-progress.ts:72-90`); `evidence/parts.ts`; `report.ts` strong/retest                                       | journey evidence is patched onto the Brain by `aloneByTeaching`/`waitingByTeaching` separately in three readers  |
| **Diagnostic history**       | `report.ts:84-163` and `fractions-brain.ts:105-237`                                                                                                                                            | two loaders each rebuild `couldShow` and `multipleChoice` (H1, H2)                                               |
| **Earlier skill is the gap** | `report.ts:327-334` (pooled), `:211-233` (per skill), `engine/b51/earlier-first.ts`                                                                                                            | may name different causes                                                                                        |
| **Seen before**              | `fractions-brain.ts:58` `questionKey`; `exams/own-work` `sameQuestionKey`; pack `seenKey` (prompt + answer)                                                                                    | same question could be "new" on one surface. Effect in real data: unknown                                        |
| **Mix-up seen**              | check-up rule (2 times, 2 days, 2 kinds); planner over practice (`difficulty.ts:132-141`); `help-tonight.ts:165`; `dashboard/parent-parts.ts:115-117`                                          | four thresholds for one idea                                                                                     |
| **Ready for exam**           | `exams/ready.ts` (Brain first, `withBrain` :54-62) with `progressFromOwnWork` or old mastery by switch                                                                                         | two answers by switch, recorded in question 361                                                                  |
| **Child progress**           | `practice/child-progress.ts` and `dashboard.ts`, both named `childProgress`                                                                                                                    | naming trap only                                                                                                 |

UEI3 should name one owner per row, not add another reader.

## 3. Versions register

| Version            | Defined                                             | Switch                  | Default                              | Production |
| ------------------ | --------------------------------------------------- | ----------------------- | ------------------------------------ | ---------- |
| **v4.3**           | `engine/rules.ts:42-43`                             | none                    | **Yes. Must not change**             | allowed    |
| v4.4               | `rules.ts:140`                                      | `RETEACH_V44`           | off                                  | refused    |
| v4.5               | `same-day-rules.ts:95`                              | `TEACHING_V45` (+ v4.4) | off                                  | refused    |
| v4.3-b51           | `b51/rules.ts:70-72`                                | `B51_SLICE1`            | off                                  | refused    |
| v4.3-b51-transfer  | `b51/rules.ts:85`                                   | `B51_TRANSFER`          | off                                  | refused    |
| v4.3-b51-kind      | `b51/rules.ts:103` (proposed numbers, not approved) | `B51_REPEATED_KIND`     | off                                  | refused    |
| v4.3-b51-joined    | `b51/joined.ts:26-32`                               | `B51_JOINED`            | off                                  | refused    |
| v4                 | `rules.ts:152`                                      | simulation only         | n/a                                  | n/a        |
| Next-engine shadow | `learning/next/shadow.ts`                           | `NEXT_ENGINE_SHADOW`    | on outside production; compares only | off        |

- v4.1/v4.2 are older labels described in `rules.ts:17-29`. Dated Brain rule changes: 2026-12-08 and 2026-12-20 (`brain.ts:44-54`).
- FD-0112 records the preview as: on INTELLIGENT_HOME, PARENT_DASHBOARD, B51_SLICE1, B51_JOINED; off RETEACH_V44, TEACHING_V45, B51_TRANSFER, B51_REPEATED_KIND, MOBILE_PARENT_AREA. The live hosted values are **unknown** from the repository.
- Pools: fractions `g6-pool-3` (`grade6-fractions.ts:60`); generic pools in section 5.

**Replay depends on** (`store.ts` :281-435): `packKey` still in `PACKS`; `rulesVersion` in the pack's `ruleVersions`; the stored events, `mixUp`, `observed.skill`, `stepBackSkill`, start method and start review; **and live pack values** `grades[0]` (band, :387) and `transferKinds` (:412-417). Continuing (not only reading) also needs the same `poolVersion`; otherwise the open journey is closed (:326-345). So editing grades, transfer tags or questions of an existing pack changes or closes old journeys. Use a new pool version, and never edit `grades` or the transfer tags in place.

## 4. SubjectPack contract (`engine/pack.ts:50-122`)

| Field                            | Fractions supplies                              | Generic journey supplies                                                              | Behaviour lost when empty                                                                                                  |
| -------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| key, label, grades               | yes                                             | yes                                                                                   | n/a                                                                                                                        |
| poolVersion                      | `g6-pool-3`                                     | own pool                                                                              | n/a                                                                                                                        |
| rules (v4.3)                     | yes                                             | yes, **but cannot start with it** (E3)                                                | journeys                                                                                                                   |
| draftRules, sameDayRules         | v4.4, v4.5                                      | v4.4, v4.5                                                                            | n/a                                                                                                                        |
| b51Rules, Transfer, Kind, Joined | all four                                        | **none**                                                                              | failed-strategy protection, voluntary-stop handling, earlier-first (`earlier-first.ts:253`), practice stop, whole-day rule |
| ruleVersions                     | 7                                               | 3                                                                                     | n/a                                                                                                                        |
| transferKinds                    | `TRANSFER_TAGS` :196                            | tagged in 6 of 14 [C]                                                                 | transfer "not available yet"                                                                                               |
| earlierSkill                     | map                                             | one skill; none for Grade 7 operations                                                | no step back                                                                                                               |
| covers                           | skills                                          | skills                                                                                | n/a                                                                                                                        |
| checkKinds (mix-up)              | `data/engine/grade6-fractions-check-kinds.json` | `weakOnly: false`, every kind `good: 1`, no mix-up kinds (`skill-gap-pack.ts:96-129`) | mix-up checks, strength ranking                                                                                            |
| blocked                          | real list, 200-question minimum (:98-120)       | every mix-up code                                                                     | start from a "likely" mix-up, the only v4.3 route                                                                          |
| choose                           | mix-up aware, `showsMixUp`                      | throws for a code                                                                     | a question that can show the mix-up                                                                                        |
| answer                           | returns misconception                           | misconception always null                                                             | "after teaching, is the mix-up gone?"                                                                                      |
| seenKey                          | yes                                             | yes                                                                                   | n/a                                                                                                                        |

Also lost outside the contract: reason question and ideas (H7), scene "another way" (H10), the child's and parent's mix-up sentence (H8, H9).
Kept by generic packs: correct marking, two different explanations for the target skill, step back (v4.4) where both earlier lessons exist, memory checks, a typed question in each check (:218-228), two languages.

## 5. What a child can reach of the 14 generic packs

All 14 files have `"status": "draft"`, are mathematics, and have one target skill each [C].

| Pack                         | Topic    | Target skill | Pool       | Transfer tag                     |
| ---------------------------- | -------- | ------------ | ---------- | -------------------------------- |
| grade1-add-subtract-to-5     | G1-T1-08 | ADD1-TO5     | j1-pool-1  | no                               |
| grade2-add-subtract-to-20    | G2-T1-08 | ADD2-TO20    | j2-pool-1  | yes                              |
| grade2-place-value           | G2-T2-06 | PV2-TENS     | d1-pool-1  | no; earlier skill has one lesson |
| grade3-add-subtract-to-400   | G3-T2-08 | ADD3-TO400   | j3b-pool-1 | yes                              |
| grade3-multiply-2-3-4-5      | G3-T1-08 | MUL3-TABLES  | j3-pool-1  | no                               |
| grade4-add-subtract-4-digit  | G4-T1-03 | ADD4-4DIGIT  | j4-pool-1  | no                               |
| grade4-divide-2-by-1-digit   | G4-T2-02 | DIV4-2BY1    | j4b-pool-1 | yes                              |
| grade5-fractions-of-numbers  | G5-T2-03 | FRA5-OFNUM   | j5b-pool-1 | yes                              |
| grade5-multiply-3-by-2-digit | G5-T1-05 | MUL5-3BY2    | j5-pool-1  | no                               |
| grade6-add-subtract-6-digit  | G6-T1-02 | ADD6-6DIGIT  | j6-pool-2  | yes                              |
| grade6-decimals              | G6-T2-06 | DEC6-COMPARE | d2-pool-1  | no; earlier skill has one lesson |
| grade7-input-output-rules    | G7-T2-05 | FUN7-RULE    | j7b-pool-1 | no                               |
| grade7-operations            | G7-T1-01 | OPS7-ORDER   | d3-pool-1  | no; no earlier skill             |
| grade7-percentages           | G7-T1-03 | PCT7-CHANGE  | j7-pool-2  | yes                              |

| Environment                                                                                                       | Adaptive journey                                      | Check-up, lessons, guided, "on my own", re-check                                                                                              |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Local, defaults (v4.3)                                                                                            | **0 of 14** (E3)                                      | yes, drafts are allowed                                                                                                                       |
| Hosted preview as recorded in FD-0112 (B51 joined)                                                                | **0 of 14**: no `b51Rules`, falls to v4.3, E3 refuses | where statuses or the draft switch allow; live values **unknown**                                                                             |
| Local or temporary GitHub test environment with engine v4.4/v4.5 (`.github/workflows/test-environment.yml:58-59`) | startable once a gap is shown                         | yes                                                                                                                                           |
| Production                                                                                                        | 0 of 14                                               | only if approved. D1-D3 have founder approval for the private release candidate; none is teacher-reviewed. No production database is recorded |

Routes for the right-hand column: web `/kids/home`, `/kids/topics/[topicId]`, `/kids/checkup`, `/kids/lesson/[skillId]`; phone `/checkups`, `/topics/[id]/steps`, `/lessons/[skillId]`, `/next`.

## 6. Frozen and protected files

**Do not touch (DX freeze v2.3, `src/simulation/frozen/manifest.ts:13-36`)**: `learning/{brain,independence}.ts`, `diagnosis/{evidence,fractions,generators,progression}.ts`, `i18n/{en,af,dx-en,dx-af,maths-en,maths-af,index,languages}.ts`, `practice/{numbers,visuals}.ts`, `data/diagnostics/grade6_fractions.json`, `package-lock.json`, `tsconfig.json`, simulation files.
Consequences:

- No change is needed in `brain.ts`; it is already subject-neutral (`brain.ts:5-7`).
- No new key may go in `en.ts`/`af.ts`. New words go in a new, unfrozen file with an English/Afrikaans parity test.
- New mix-up codes cannot be added to `MISCONCEPTIONS`. Add a separate list and join them in the importer.

**Content fingerprint**: 183 source files + `data/` (not simulation) + `prisma/` [C]. A change to any of them makes a new content version, which needs the founder's approval of that exact version before a hosted preview deploy.

| In the cover (new version)                                                                                                                                                                                                        | Outside the cover                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fractions-brain.ts`, `brain-states.ts`, `diagnosis/{could-show,report,checkup,registry,import}.ts`, `config.ts`, `evidence/{child,classes,corrections}.ts`, packs, journeys, nearly all of `engine/`, `lib/study.ts`, `tutor.ts` | `practice/child-progress.ts`, `planner/{difficulty,facts,plan,home}.ts`, `dashboard/*`, `exams/ready.ts`, `evidence/{parts,as-worded}.ts`, `lib/mobile-*.ts`, `stickers.ts`, `homework/*`, `app/*` |

UEI2 cannot avoid a new content version: `fractions-brain.ts`, `brain-states.ts` and a new switch in `config.ts` are all covered. Plan **one** batch and one approval. No data, schema or migration change is needed.

**Locks the work must not disturb**: `questions/marking-lock`, `memo-lock`; `diagnosis/quality.lock.test.ts`; `learning/next/outcomes.lock.test.ts`; `simulation/teach/engine-v3` and `v4.lock.test.ts`; `teaching/difficulty/freeze.test.ts` and `r2/freeze-r2.test.ts`; `engine/policy.equivalence.test.ts`; `journeys.equivalence.test.ts` with `journeys/fingerprint.ts`; `engine/boundary.test.ts`; `scripts/review/mtl-boundary.test.ts`; `oneapp-content-compatibility.db.test.ts`. Exact-list tests that fail if a pack is added: `grade6-fractions.test.ts:127,148-151`, `grade6-decimals.test.ts:85`.

## 7. Proposal (not built)

### Options

| Option                                                                                    | For                                | Against                                      | Verdict       |
| ----------------------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------- | ------------- |
| A. Delete the guards                                                                      | smallest diff                      | harm in finding 1; no wording; no off switch | Reject        |
| B. A copy of `fractionsBrain` per topic                                                   | isolated                           | parallel Brain, forbidden                    | Reject        |
| C. One scope register + coverage rule, fractions always on, others behind one test switch | same Brain, same rules, reversible | touches four readers; new content version    | **Recommend** |

### The interfaces

**P1. Scope register** (new, e.g. `src/learning/brain-scope.ts`)

- Input: grade, topic code, active curriculum version.
- Output: `{ state: "supported", topicCode, skills, coverage: "whole_topic" | "named_objectives", mixUps: boolean, needsSwitch: boolean }` or `{ state: "unsupported", reason }`.
- Fractions is the one entry with `whole_topic` and no switch. Covered objectives come from `DiagnosticSkillObjective`, not a hand list.
- Fallback: `unsupported` gives exactly today's `null`, empty Map or `topics: []`.

**P2. Generic entry**: `topicBrain(db, learner, topicId, opts)` = the body of `fractionsBrain` behind P1. `fractionsBrain`, `brainsOf` and `parentFractionsBrain` stay as thin wrappers with unchanged output.

**P3. Question traits**: `questionTraits(generatorKey) → { multipleChoice, reveals }` over `diagnosis/registry.ts`, used by H1, H2 and H3. Unknown key: not multiple choice, reveals nothing (today's result). Frozen keys must return identical values.

**P4. Coverage rule for readers**: the Brain speaks only for covered objectives. For `named_objectives` scope it must never
(a) replace the topic's practice item, (b) delete a practice difficulty, (c) make a topic "strong" or "ready".
It may add a skill item, or a difficulty. For `whole_topic` all behaviour is as now. No new threshold.
Places: `child-progress.ts`, `planner/difficulty.ts`, `brain-states.ts` `brainStudyNeed`, `exams/ready.ts` `withBrain`.

**P5. Switch**: one new switch, off by default, refused in production, made-up children only, listed in `docs/release/feature-switches.md` and tested on and off. Parent screens (G3, G5, G6, H11) stay fractions-only until wording is reviewed.

**P6. Mix-up contract** (specify in UEI2, build later): optional per pack: code, version, source, which question kinds can show it, what it must be told apart from, words in both languages, review status. Absent = "gap, cause not known". Needs H4 and H5 as well. Codes and wording need a teacher; a founder approval must not be described as one.

**P7. Journeys for generic packs** (not UEI2):

1. turn on v4.4: not recommended, its defects are part of #51;
2. give skill-gap packs B51 rules and let that line teach a gap without a mix-up: the right direction, but `joined.ts:14-16` holds it back explicitly, so it is a #51 decision;
3. pilot without journeys: check-up → lesson → guided → alone → re-check already works. **Recommended for UEI2.**

**UEI3 evidence contract, starting facts**

- Identity fields already stored with an answer: attempt id, question id or diagnostic item id, objective, skill, session kind, what was shown, help used, misconception code. Objective and skill are linked only through `DiagnosticSkillObjective`.
- Classes exist already (`evidence/classes.ts:17-35`); "transfer" is listed there as not observed. Extend this file, do not replace it.
- Double counting: one answer row = one piece of evidence; a journey's answers belong to the journey (`report.ts:91-93`).
- Proposed eligibility, to be decided: check-up alone and re-check = eligible; guided = supported only; journey alone = own work, owned by the journey; ordinary practice and tests = own work if new, unhelped and not corrected, but **not** Brain input until OQ609 is settled; waiting marks = unknown; the game itself and homework completion = none (the `game_check` round counts as practice).

### Risks

- "No difficulty" read from thin one-skill evidence (P4 and its tests answer this).
- Cost: each extra scope adds one `topicContent` and history read per page; not measured.
- Two Brain vocabularies on one parent page if P5's parent hold is skipped.
- Words reused from fractions (H11, `overview-words.ts` "Fractions are counted skill by skill").

### Tests that must stay unchanged and green

`brain*.test`, `fractions-brain*.db.test`, `corrected-answers.db.test`, `child-progress*.test`, `parent-progress*.test`, `study-brain.db.test`, could-show and `checkup.db` tests, `packs/*`, `journeys.*`, `engine/*` and `engine/b51/*`, `v43-drafts-off`, `approved-journey`, `mobile-skill-gap`, the web/phone equality tests, and every lock in section 6.

### New tests

1. P3 equals the old values for every frozen generator key.
2. Every unsupported scope: output deep-equal to baseline with the switch on and off.
3. Fractions: deep-equal before and after, switch on and off.
4. Partial coverage: a practice difficulty on an uncovered objective survives a good Brain view; the topic is never "strong" or "ready" from it; the practice item still shows.
5. Another family's child is refused on each new path.
6. Held, draft (drafts off), retired and corrected items do not count.
7. Tap-only mix-up evidence needs three sightings for a non-frozen key (made-up fixture).
8. Production refuses the switch.
9. Web and phone return the same state.
10. Journeys stored under each rules version replay unchanged.

## 8. Pilot candidates (architecture view only; content quality belongs to the subject reports)

| Rank | Candidate                                        | For                                                                                                                                                          | Against                                                                                   |
| ---- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| 1    | **Grade 6 decimals, DEC6-COMPARE** (G6-T2-06)    | same grade as the connected Brain, so planner, pages and exams are already exercised there; D2 has founder approval; code-computed answers; an earlier skill | earlier skill has one lesson; no transfer tag; mix-ups not authored; not teacher-reviewed |
| 2    | **Grade 6 add/subtract, ADD6-6DIGIT** (G6-T1-02) | same grade; both lessons for both skills; transfer tag                                                                                                       | file is draft, its database approval is unknown; regrouping mix-ups need authoring        |
| 3    | **Grade 7 operations, OPS7-ORDER** (G7-T1-01)    | D3 has founder approval; proves another grade                                                                                                                | no earlier skill, so no check where the gap starts                                        |

**A language pilot cannot use this path yet.** There is no language diagnostic skill, question generator or skill lesson. `DiagnosticItem.generatorKey` is required (`schema.prisma:570`), so authored language questions have no place in a check-up without a generator-style adapter. What does exist is valuable: every authored question file can label wrong options with mix-up codes (`questions/formats.ts:97`), and practice stores the code. So the honest first language step is UEI3's evidence contract over ordinary practice, which depends on OQ609.

## 9. Dependency matrix

| Item                                              | UEI2                                     | UEI3                                                                          |
| ------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| UEI2                                              | n/a                                      | UEI3 can be _written_ in parallel. _Wiring_ practice evidence needs P1 and P4 |
| #51 / #170 improved Brain and its open safeguards | not needed for option C; **blocks** P7   | reuse its strategy and participation records                                  |
| #166 default timing, #168 earlier re-teaching     | change no timing                         | must not pre-empt                                                             |
| #167 parent consistency                           | **needed before** parent screens widen   | UEI3 should settle section 2C                                                 |
| OQ609 ordinary-practice policy                    | not needed for a check-up pilot          | **blocks** practice as Brain input                                            |
| #117 corrections                                  | keep `answerUses` on every path          | part of the contract                                                          |
| #81 / #91 / #106 evidence rules                   | unchanged                                | inputs; no new thresholds                                                     |
| #94 readiness                                     | P4(c) touches it                         | one owner for "ready"                                                         |
| #38 planner                                       | P4(b) touches it                         | consumer                                                                      |
| #39 skill map / prerequisites                     | needed for more than one skill per topic | objective-to-skill links                                                      |
| #125 research                                     | private research, reconciled under #125  | same                                                                          |
| #130-#140 WMI                                     | no overlap found; not checked in depth   | possible shared identity fields: unknown                                      |
| FD-0123                                           | UEI2 onward needs acceptance of UEI1     | same                                                                          |

Suggested order: P3, then P1 + P2 with fractions only (no behaviour change), then P4, then P5 with one pilot. UEI3 on paper alongside.

## 10. Conflicts with other records

1. Programme section 2 names the two scope guards. True, but incomplete: see H1-H11 and the coverage harm.
2. `misconceptions: []` is confirmed (`journeys/load.ts:33`), but filling it would not be enough: the importer rejects new codes (H5) and the generators declare none (H6).
3. The programme's baseline commit (`be322041...`) differs from the one read here (`71b1937`).
4. `docs/release/feature-switches.md` says the draft journeys "can start wherever drafts are allowed, because the teaching engine is on by default there". Under v4.3 they cannot (`store.ts:684-689`, and `v43-drafts-off.db.test.ts:99-103` asserts the refusal).
5. Stale comments: `skill-gap-pack.ts:9-10` and `sitting.ts:346-349` and `approved-journey.db.test.ts` ("v4.4 (the default)"); `tutor.ts:45`; `pack.ts:6-9`. They could mislead the next builder.
6. Duplicate to retire or route: `lib/mobile-parent-insights.ts` (no route).

## 11. Not established

- Live hosted switch values and content statuses.
- Runtime behaviour: nothing was executed beyond the two checks at the top.
- How often the duplicate computations in 2C really disagree for a child.
- Extra page cost of more scopes.
- Whether `GameSession` rows themselves reach any learning reader (a name search found only export, dashboard, XP and the game).
- Full detail of WMI #130-#140 overlap.
- Quality or CAPS fit of any candidate's content; not this report's task.
