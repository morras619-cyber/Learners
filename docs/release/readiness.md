# Release-readiness register

## Where we stand, 1 January 2027

On the shared preview (`integration` `be32204`, content version `c8bbe522`, 40 migrations). Checked against the code and
the issues. Nothing here is a release approval, and only made-up children have used any of it.

### Working on the preview, with made-up children

The new learner screens, the Parent Dashboard, exam preparation (scope, parts of a topic, prescribed books), Homework Helper
for typed questions, the Pizza Shop on the website, the joined line of the new Brain for Grade 6 fractions, and the phone
app through a test link. The preview asks for a private login. Every new switch is off and refused in production
([feature switches](feature-switches.md)).

### What still stops real families

| What                                                                                               | Who must do it                    | Where                                | Can more code solve it?     |
| -------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------ | --------------------------- |
| A lawyer checks consent, how long data is kept, children's privacy, and the prescribed-book titles | Lawyer, founder                   | #34, #176                            | No                          |
| South African hosting for the app and the database                                                 | Founder (a cost)                  | #33                                  | No                          |
| Teachers check questions, lessons and the Brain's numbers                                          | Teachers                          | #26, #29                             | No                          |
| A first-language reader checks the Afrikaans                                                       | Reader                            | question 393                         | No                          |
| The parent page must not give two statuses for one skill                                           | Claude, ChatGPT, then founder     | #167, branch `parent-waiting-status` | Candidate made              |
| Teaching sooner after practice that does not work                                                  | Claude, ChatGPT, teacher, founder | #168, branch `sooner-help`           | Candidate made              |
| The marking lock also covers written answers                                                       | Claude, ChatGPT, then founder     | #142, branch `written-marking-lock`  | Candidate made              |
| The safety checks that could not be observed                                                       | ChatGPT confirms                  | #170, branch `safety-evidence`       | Tests made                  |
| The present Brain (v4.3) lacks a correction, or the new Brain becomes the default                  | Founder                           | #166, #51                            | Decision first              |
| Reading aloud for Grades 1 to 3                                                                    | Founder (voice, cost)             | #63                                  | Player built, no recordings |
| Store accounts, and the app on real iPhones and Android phones                                     | Founder (a cost)                  | #35, #41                             | No                          |
| Payments                                                                                           | Founder (a cost)                  | private board                        | No                          |

### For Astra or a specialist

| Work                                                                                        | For                                        | Ready                                        | Needed                                       |
| ------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------- | -------------------------------------------- |
| The 512 × 512 picture for the Google store; a website home-screen icon to match the phone's | Astra                                      | The phone icons are in place (#31)           | Two files from the approved artwork          |
| Animated teachers on a real phone                                                           | Founder's phone check, Astra for changes   | Built, off in store builds (#16)             | One look on the phone                        |
| The phone's parent area and its sign-in                                                     | An independent security reviewer           | Built and tested, off (#83)                  | Review, a try on a real phone, founder's yes |
| A child who uses a screen reader, or cannot see or hear well                                | An accessibility tester with a real device | Automatic checks and 48 px checks pass (#32) | A session on a real phone                    |

## The register of 22 December 2026 (history)

Kept as it was written. Where it differs from the section above, the section above is right.

One table for everything that must be ready before Wraggies is released (directive, section 21).
Last checked against the candidate commit 1a27f1b on 22 December 2026. The task behind each row
is a GitHub issue; its labels are the live status (FD-0063).

**Statuses used, and only these:** Not started, In development, Implemented, Verified,
In candidate, Integrated, Founder-tested, Ready for release, Held, Blocked. No percentages.

- "In candidate" means the work is on `wraggies-unified-candidate`, on its way to
  `integration`. "Integrated" means it is on `integration` itself (as in `AGENTS.md`).
- `rc/brain`, `rc/mascot` and `rc/holds` are merged into the candidate; `rc/oneapp` (row 23) is on
  `integration` (31fa27a). Corrected 24 December 2026 (A-SAF-6).
- Nothing is "Founder-tested" yet: no founder test is recorded in the repository.
- A detailed list of production feature settings is planned with that work (row 23).
- Approvals are the founder's; their IDs are in the [decision register](../decisions/register.md).

### Register

| #   | Feature                         | Owner         | Implementation | Integration  | Verification   | Approval                                                                                                                                                                                                                             | Enabled or held                                                                                                             | Remaining                                                                                                |
| --- | ------------------------------- | ------------- | -------------- | ------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Permanent preview (integration) | Claude        | Implemented    | Integrated   | Verified       | FD-0041/0042                                                                                                                                                                                                                         | Live since #12: read-only preflight 51449440834; founder signed in with the test family                                     | S9 for any further hosted change                                                                         |
| 2   | One backend for web and phone   | Claude        | Implemented    | In candidate | Verified       | FD-0041                                                                                                                                                                                                                              | Enabled in the test environment                                                                                             | Same check on the permanent preview                                                                      |
| 3   | Learning Brain                  | Claude        | Implemented    | In candidate | Verified       | Live rule                                                                                                                                                                                                                            | Enabled                                                                                                                     | None for release; frozen                                                                                 |
| 4   | Day-one teaching (v4.5)         | Implemented   | In candidate   | Not verified | In development | FD-0067/FD-0069: off until #51; not complete or commercially ready                                                                                                                                                                   | Off by default, refused in production; synthetic testing only                                                               | #51 safeguards (P1), engine regression suite, review, founder approval                                   |
| 5   | D1-D3 teaching journeys         | Claude        | Implemented    | In candidate | Verified       | FD-0035                                                                                                                                                                                                                              | Partly: release-candidate start open                                                                                        | Engine still asks for drafts (see 5)                                                                     |
| 6   | Journeys Grades 1-7             | Claude        | In development | In candidate | In development | FD-0041                                                                                                                                                                                                                              | Drafts only                                                                                                                 | More batches; answer-in-picture safeguard                                                                |
| 7   | Master Teaching Library         | Claude, Astra | Implemented    | In candidate | Verified       | Not recorded                                                                                                                                                                                                                         | Enabled in teaching scenes                                                                                                  | Founder test                                                                                             |
| 8   | Early Help                      | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                                                                                                                                                                                         | On by default everywhere, production included (FD-0040, founder directive 22 Dec 2026); `EARLY_HELP=false` is a kill switch | Record the approval in the register (founder); #51 blockers                                              |
| 9   | Adaptive teaching engine        | Claude        | Implemented    | In candidate | Verified       | FD-0035/0040                                                                                                                                                                                                                         | On by default everywhere (FD-0040); engine v4.3 is the default (FD-0069); `TEACHING_ENGINE=false` is a kill switch          | The five #51 release blockers                                                                            |
| 10  | Independent, retention checks   | Claude        | Implemented    | In candidate | Verified       | OQ 270                                                                                                                                                                                                                               | With the teaching engine                                                                                                    | Real-learner evidence (later)                                                                            |
| 11  | Founder-approved content        | Claude        | Implemented    | In candidate | Verified       | FD-0034                                                                                                                                                                                                                              | Enabled in release candidate                                                                                                | Hosted database: not applied                                                                             |
| 12  | Life Skills release (7 items)   | Claude        | Implemented    | Integrated   | Verified       | Released in the candidate; originals retired                                                                                                                                                                                         | Afrikaans teacher review (#29); on integration since ed947de                                                                | Afrikaans teacher review recorded                                                                        |
| 13  | Grade 6 fractions held items    | Claude        | In development | In candidate | Not started    | FD-0037                                                                                                                                                                                                                              | Held: educational issues open                                                                                               | Fix, review, founder decision                                                                            |
| 14  | Animated mascots (Skia)         | Implemented   | In candidate   | Not started  | In development | Dev and private test only; store builds off (`RELEASED = false`)                                                                                                                                                                     | Founder phone check (#16)                                                                                                   | Device checks; merge                                                                                     |
| 15  | Graphics asset library          | Astra         | Not started    | Not started  | Not started    | Directive                                                                                                                                                                                                                            | Not applicable                                                                                                              | Registry with IDs and fingerprints                                                                       |
| 16  | 1024 px store icon              | Claude        | In review      | Not started  | Not started    | FD-0045                                                                                                                                                                                                                              | Not applicable                                                                                                              | Icon from approved artwork                                                                               |
| 17  | Reading (phone app genres)      | Claude, Astra | Implemented    | In candidate | Verified       | Founder approvals in the rg3 documents (15 Dec 2026): short story, drama, poetry, newspaper, Instructions pilot (39 passages await rollout), Information visual only (native not started); not yet in the decision register (ITM-32) | Enabled on the phone                                                                                                        | Founder test; record approvals in the register (founder); Information native build; Instructions rollout |
| 18  | Pizza Shop                      | Claude        | Implemented    | In candidate | Verified       | FD-0021                                                                                                                                                                                                                              | Store builds: packaging, game data, navigation, device check (#41)                                                          | Review items; founder approval                                                                           |
| 19  | Parent reporting                | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                                                                                                                                                                                         | Enabled for Brain reports; journey wording draft, only with the teaching engine (teaching engine on by default, FD-0040)    | Founder approval of every sentence (I4)                                                                  |
| 20  | Homework Helper                 | Claude        | Not started    | Not started  | Not started    | FD-0041 (6)                                                                                                                                                                                                                          | Not applicable                                                                                                              | Plan and approval                                                                                        |
| 21  | Commercial basics               | Claude        | Implemented    | In candidate | Verified       | Not recorded                                                                                                                                                                                                                         | Enabled                                                                                                                     | Lawyer review of legal drafts                                                                            |
| 22  | Brand Wraggies                  | Claude        | Implemented    | In candidate | Verified       | FD-0010                                                                                                                                                                                                                              | Enabled                                                                                                                     | Frozen text files keep old name                                                                          |
| 23  | Production feature settings     | Claude        | Implemented    | Integrated   | Not started    | FD-0040                                                                                                                                                                                                                              | On integration (31fa27a)                                                                                                    | Review of the production settings list                                                                   |
| 24  | Read-aloud (Foundation Phase)   | Claude        | Not started    | Not started  | Not started    | FD-0026                                                                                                                                                                                                                              | Not applicable                                                                                                              | Voice, storage and cost decision                                                                         |
| 25  | Phone app in the stores         | Founder       | Implemented    | In candidate | In development | FD-0044/0048                                                                                                                                                                                                                         | Blocked: no store accounts or spending                                                                                      | Founder decisions in release checklist                                                                   |
| 26  | South African hosting           | Founder       | Not started    | Not started  | Not started    | FD-0050                                                                                                                                                                                                                              | Blocked: before any real family                                                                                             | Hosting decision; lawyer                                                                                 |
| 27  | Public release (`main`)         | Founder       | Not started    | Not started  | Not started    | FD-0009                                                                                                                                                                                                                              | Blocked: needs release authorisation                                                                                        | Everything above                                                                                         |
| 28  | Preview isolation (SEC-24)      | Founder       | Not started    | Not started  | Not started    | None (related: FD-0071 synthetic-only rule)                                                                                                                                                                                          | Relies on Vercel Authentication, not verified                                                                               | Founder check; in-app controls (see 28)                                                                  |

### Evidence per row

1. Standing approval: `docs/deployment-safety.md` approval list item 8. Vercel settings verified
   by the founder (FD-0062); the database identity itself is
   "Not yet verified" (`docs/deployment-safety.md` section 6) at the time; since #12,
   `deploy/database-approval.json` `verified.preview` records read-only preflight 51449440834 and
   the founder's sign-in with the test family (corrected 24 December 2026, A-SAF-6).
2. Phone routes `src/app/api/mobile/v1/`; phone client `mobile/mobileApi.cjs`; the test
   environment self-check links a phone and signs learners in
   (`scripts/test-environment/self-check.ts`).
3. `src/learning/brain.ts`, `src/diagnosis/evidence.ts`; frozen DX check
   (`scripts/review/dx-freeze.ts`).
4. Branch `rc/brain` (two commits ahead of the candidate).
5. `src/curriculum/release-candidate-d1-d3.db.test.ts`. Still open in the archived status: the
   engine (`src/learning/engine/store.ts`) asks for draft content before it uses v4.4.
6. `data/journeys/` (fourteen journey files, drafts); checks in `src/learning/journeys/`.
7. `mobile/teaching/`; `scripts/review/mtl-boundary.test.ts`; workflow `candidate-mtl-library`.
8. `src/learning/early-help.ts` and its test; `src/lib/config.ts`: `EARLY_HELP` is on by default
   everywhere (FD-0040; corrected 24 December 2026, A-SAF-6).
9. `RETEACH_V44` and `TEACHING_V45` are refused in production (FD-0069, `src/lib/config.ts`): engine v4.3 is the default until #51 is resolved; neither newer engine is complete or commercially ready.
10. `src/learning/evidence-kinds.ts`; transfer checks in engine v4.4
    (`docs/specs/reteach-policy.md`).
11. `data/approval/hold-list.json`; `docs/specs/founder-approval.md`; commit b567026.
12. Commit 988ff51 on `rc/holds`, merged to integration in ed947de; independent review results kept
    with it.
13. Hold list entries for FR6-EQUIV and FR6-MIXED; `docs/review/holds-fractions-proposal.md`.
14. Branch `rc/mascot`; `LIVING_LAYER_ON = false` on the candidate
    (`docs/design/living-mascot-integration.md`).
15. Directive sections 15-17; no registry file exists yet.
16. The approved 1024 × 1024 icon is in both store settings on branch `wp10-app-icon` (#31); not yet
    reviewed, integrated or seen on a real phone (`docs/mobile/release-checklist.md` item 4).
17. Phone reading screens (`mobile/*Reading.js`) and their tests in `mobile/tests/`.
18. `src/lib/config.ts`: `PIZZA_SHOP` is on by default on the website and the phone API (FD-0040), not in store
    builds, with `PIZZA_SHOP=false`
    as a kill switch; its game tables must exist (`docs/release/production-readiness.md`);
    `docs/test-environment.md`. Corrected 24 December 2026 (A-SAF-6).
19. "What Learners knows" page (Brain); journey wording `src/learning/engine/parent-words.ts`; I4 "needs the
    founder's approval of every sentence" (archived project status). Journey reports exist only
    where the teaching engine runs: `TEACHING_ENGINE` is on by default everywhere (FD-0040;
    `src/lib/config.ts`). Corrected 24 December 2026 (A-SAF-6).
20. Specification only: `docs/product-strategy/05-homework-helper.md`.
21. Commit 54b0ba2; `docs/review/lawyer-checklist.md`.
22. Commit 1e5e352.
23. Branch `rc/oneapp`, merged to integration in 31fa27a.
24. `docs/standards/read-aloud-audio.md`; open question 214.
25. `mobile/app.json`, `mobile/eas.json`; `docs/mobile/release-checklist.md`.
26. `docs/decisions/hosting-and-email.md`; `AGENTS.md` "South Africa first".
27. Directive section 4: nothing goes to `main` without founder release authorisation.
28. `docs/release/preview-isolation-evidence.md` (A-SAF-4). No control in the app's code stops a real family; the demo login is public; Vercel Authentication is documented but not founder-verified. Evidence noted 24 December 2026.
