# Release-readiness register

One table for everything that must be ready before Wraggies is released (directive, section 21).
Last checked against the candidate commit 1a27f1b on 22 December 2026. The task behind each row
is a GitHub issue; its labels are the live status (FD-0063).

**Statuses used, and only these:** Not started, In development, Implemented, Verified,
In candidate, Integrated, Founder-tested, Ready for release, Held, Blocked. No percentages.

- "In candidate" means the work is on `wraggies-unified-candidate`, on its way to
  `integration`. "Integrated" means it is on `integration` itself (as in `AGENTS.md`); nothing
  is yet.
- `rc/brain`, `rc/mascot` and `rc/holds` are merged into the candidate; `rc/oneapp` (row 23) is not
  yet.
- Nothing is "Founder-tested" yet: no founder test is recorded in the repository.
- A detailed list of production feature settings is planned with that work (row 23).
- Approvals are the founder's; their IDs are in the [decision register](../decisions/register.md).

## Register

| #   | Feature                         | Owner         | Implementation | Integration  | Verification   | Approval                                                           | Enabled or held                                                                                      | Remaining                                                              |
| --- | ------------------------------- | ------------- | -------------- | ------------ | -------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | Permanent preview (integration) | Claude        | In development | Not started  | Not started    | FD-0041/0042                                                       | Held: database checks not done                                                                       | Database identity preflight; S9                                        |
| 2   | One backend for web and phone   | Claude        | Implemented    | In candidate | Verified       | FD-0041                                                            | Enabled in the test environment                                                                      | Same check on the permanent preview                                    |
| 3   | Learning Brain                  | Claude        | Implemented    | In candidate | Verified       | Live rule                                                          | Enabled                                                                                              | None for release; frozen                                               |
| 4   | Day-one teaching (v4.5)         | Implemented   | In candidate   | Not verified | In development | FD-0067/FD-0069: off until #51; not complete or commercially ready | Off by default, refused in production; synthetic testing only                                        | #51 safeguards (P1), engine regression suite, review, founder approval |
| 5   | D1-D3 teaching journeys         | Claude        | Implemented    | In candidate | Verified       | FD-0035                                                            | Partly: release-candidate start open                                                                 | Engine still asks for drafts (see 5)                                   |
| 6   | Journeys Grades 1-7             | Claude        | In development | In candidate | In development | FD-0041                                                            | Drafts only                                                                                          | More batches; answer-in-picture safeguard                              |
| 7   | Master Teaching Library         | Claude, Astra | Implemented    | In candidate | Verified       | Not recorded                                                       | Enabled in teaching scenes                                                                           | Founder test                                                           |
| 8   | Early Help                      | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                       | Held in production: under evaluation                                                                 | Production setting (FD-0040)                                           |
| 9   | Adaptive teaching engine        | Claude        | Implemented    | In candidate | Verified       | FD-0035/0040                                                       | Held in production by config                                                                         | Production feature settings                                            |
| 10  | Independent, retention checks   | Claude        | Implemented    | In candidate | Verified       | OQ 270                                                             | With the teaching engine                                                                             | Real-learner evidence (later)                                          |
| 11  | Founder-approved content        | Claude        | Implemented    | In candidate | Verified       | FD-0034                                                            | Enabled in release candidate                                                                         | Hosted database: not applied                                           |
| 12  | Life Skills release (7 items)   | Claude        | In candidate   | Not started  | Verified       | Released in the candidate; originals retired                       | Integration (#11); Afrikaans teacher review (#29)                                                    | Merge; Afrikaans teacher review recorded                               |
| 13  | Grade 6 fractions held items    | Claude        | In development | In candidate | Not started    | FD-0037                                                            | Held: educational issues open                                                                        | Fix, review, founder decision                                          |
| 14  | Animated mascots (Skia)         | Implemented   | In candidate   | Not started  | In development | Dev and private test only; store builds off (`RELEASED = false`)   | Founder phone check (#16)                                                                            | Device checks; merge                                                   |
| 15  | Graphics asset library          | Astra         | Not started    | Not started  | Not started    | Directive                                                          | Not applicable                                                                                       | Registry with IDs and fingerprints                                     |
| 16  | 1024 px store icon              | Astra         | Not started    | Not started  | Not started    | FD-0045                                                            | Not applicable                                                                                       | Icon from approved artwork                                             |
| 17  | Reading (phone app genres)      | Claude, Astra | Implemented    | In candidate | Verified       | Not recorded                                                       | Enabled on the phone                                                                                 | Founder test; genre approvals                                          |
| 18  | Pizza Shop                      | Claude        | Implemented    | In candidate | Verified       | FD-0021                                                            | Store builds: packaging, game data, navigation, device check (#41)                                   | Review items; founder approval                                         |
| 19  | Parent reporting                | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                       | Enabled for Brain reports; journey wording draft, only with the teaching engine (held in production) | Founder approval of every sentence (I4)                                |
| 20  | Homework Helper                 | Claude        | Not started    | Not started  | Not started    | FD-0041 (6)                                                        | Not applicable                                                                                       | Plan and approval                                                      |
| 21  | Commercial basics               | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                       | Enabled                                                                                              | Lawyer review of legal drafts                                          |
| 22  | Brand Wraggies                  | Claude        | Implemented    | In candidate | Verified       | FD-0010                                                            | Enabled                                                                                              | Frozen text files keep old name                                        |
| 23  | Production feature settings     | Claude        | In development | Not started  | Not started    | FD-0040                                                            | Held: not merged (`rc/oneapp`)                                                                       | Build, review, merge                                                   |
| 24  | Read-aloud (Foundation Phase)   | Claude        | Not started    | Not started  | Not started    | FD-0026                                                            | Not applicable                                                                                       | Voice, storage and cost decision                                       |
| 25  | Phone app in the stores         | Founder       | Implemented    | In candidate | In development | FD-0044/0048                                                       | Blocked: no store accounts or spending                                                               | Founder decisions in release checklist                                 |
| 26  | South African hosting           | Founder       | Not started    | Not started  | Not started    | FD-0050                                                            | Blocked: before any real family                                                                      | Hosting decision; lawyer                                               |
| 27  | Public release (`main`)         | Founder       | Not started    | Not started  | Not started    | FD-0009                                                            | Blocked: needs release authorisation                                                                 | Everything above                                                       |
| 28  | Preview isolation (SEC-24)      | Founder       | Not started    | Not started  | Not started    | None (related: FD-0071 synthetic-only rule)                        | Relies on Vercel Authentication, not verified                                                        | Founder check; in-app controls (see 28)                                |

## Evidence per row

1. Standing approval: `docs/deployment-safety.md` approval list item 8. Vercel settings verified
   by the founder (FD-0062); the database identity itself is
   "Not yet verified" (`docs/deployment-safety.md` section 6).
2. Phone routes `src/app/api/mobile/v1/`; phone client `mobile/mobileApi.cjs`; the test
   environment self-check links a phone and signs learners in
   (`scripts/test-environment/self-check.ts`).
3. `src/learning/brain.ts`, `src/diagnosis/evidence.ts`; frozen DX check
   (`scripts/review/dx-freeze.ts`).
4. Branch `rc/brain` (two commits ahead of the candidate).
5. `src/curriculum/release-candidate-d1-d3.db.test.ts`. Still open in the archived status: the
   engine (`src/learning/engine/store.ts`) asks for draft content before it uses v4.4.
6. `data/journeys/` (ten journey files, drafts); checks in `src/learning/journeys/`.
7. `mobile/teaching/`; `scripts/review/mtl-boundary.test.ts`; workflow `candidate-mtl-library`.
8. `src/learning/early-help.ts` and its test; `src/lib/config.ts` refuses `EARLY_HELP` in
   production.
9. `RETEACH_V44` and `TEACHING_V45` are refused in production (FD-0069, `src/lib/config.ts`): engine v4.3 is the default until #51 is resolved; neither newer engine is complete or commercially ready.
10. `src/learning/evidence-kinds.ts`; transfer checks in engine v4.4
    (`docs/specs/reteach-policy.md`).
11. `data/approval/hold-list.json`; `docs/specs/founder-approval.md`; commit b567026.
12. Commit 988ff51 on `rc/holds`; independent review results kept with it.
13. Hold list entries for FR6-EQUIV and FR6-MIXED; `docs/review/holds-fractions-proposal.md`.
14. Branch `rc/mascot`; `LIVING_LAYER_ON = false` on the candidate
    (`docs/design/living-mascot-integration.md`).
15. Directive sections 15-17; no registry file exists yet.
16. `mobile/assets/app/icon.png` is 512 × 512 (`docs/mobile/release-checklist.md` item 4).
17. Phone reading screens (`mobile/*Reading.js`) and their tests in `mobile/tests/`.
18. `src/lib/config.ts` refuses `PIZZA_SHOP` in production; `docs/test-environment.md`.
19. "What Learners knows" page (Brain); journey wording `src/learning/engine/parent-words.ts`; I4 "needs the
    founder's approval of every sentence" (archived project status). Journey reports exist only
    where the teaching engine runs: `TEACHING_ENGINE` is off and refused in production
    (`src/lib/config.ts`).
20. Specification only: `docs/product-strategy/05-homework-helper.md`.
21. Commit 54b0ba2; `docs/review/lawyer-checklist.md`.
22. Commit 1e5e352.
23. Branch `rc/oneapp` (nothing committed beyond the candidate yet).
24. `docs/standards/read-aloud-audio.md`; open question 214.
25. `mobile/app.json`, `mobile/eas.json`; `docs/mobile/release-checklist.md`.
26. `docs/decisions/hosting-and-email.md`; `AGENTS.md` "South Africa first".
27. Directive section 4: nothing goes to `main` without founder release authorisation.
28. `docs/release/preview-isolation-evidence.md` (A-SAF-4). No control in the app's code stops a real family; the demo login is public; Vercel Authentication is documented but not founder-verified. Evidence noted 24 December 2026.
