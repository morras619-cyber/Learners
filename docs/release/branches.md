# Branch register

Every open branch: purpose, writer, where it goes (FD-0090, section 13). Checked 25 December 2026
against the candidate. "Contained" means every commit is already in `night-2-candidate`. Nothing is
deleted without the founder's approval; when the candidate is merged, contained branches can be
tagged and archived.

## Permanent

| Branch        | Purpose                                                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `integration` | The one development app and permanent founder preview                                                                                          |
| `main`        | Production; only on the founder's written release decision. Also holds six loose picture files uploaded there in December, not used by the app |

Only these two are deployed by Vercel (FD-0132). Every other branch gets GitHub's checks and no
deployment: [deployment safety, section 12](../deployment-safety.md).

## Going into `integration` now

| Branch                                                  | Purpose                                                                                                                       | Writer  | Route                                                                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `feature/uei-founder-safeguards`                        | FD-0124: no label about the person is kept or read; the readiness card says when a parent marked (#6)                         | Claude  | Merged into `integration` (#183)                                                                                 |
| `uei1-coverage`                                         | UEI1: accepted by ChatGPT on `0c4de45` (#6, 1 January 2027). Carried by `feature/uei2-brain`                                  | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei2-safety`                                   | Three reproduced gaps (S2, S3, S4) corrected (#6)                                                                             | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei2-comparator`                               | Frozen baseline, comparator and sealed holdout (#6). Simulation only                                                          | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei2-brain`                                    | UEI2: the shared topic reader, off switch and the decimals pilot (#6). Made-up children only                                  | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei3-evidence`                                 | UEI3: one evidence contract, and the Afrikaans plurals pilot in simulation (#6)                                               | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei-grade5-multiply`                           | Draft second kind of question for Grade 5 multiplying (#6, question 616)                                                      | Claude  | Merged into `integration` (#183)                                                                                 |
| `feature/uei-decimals-questions`                        | Draft decimals questions that need real comparing (#6, FD-0126)                                                               | Claude  | `feature/uei-next`, after its audit                                                                              |
| `feature/uei-joined`                                    | The joined UEI version: safeguards, UEI2, UEI3, comparator, three defect fixes, Grade 5 drafts (#6, FD-0126, FD-0127)         | Claude  | Merged into `integration` (#183, FD-0128)                                                                        |
| `feature/uei-stories-apart` | Word problems read apart from the skill itself (#6, FD-0126) | Claude | `feature/uei-next` |
| `feature/vercel-deploy-rules` | Only `integration` and `main` are deployed (FD-0132) | Claude | One pull request to `integration`, after the approved teaching update |
| `feature/uei-teach-afrikaans`                           | UEI5: lessons by kind of question, Afrikaans (#6, FD-0127). Drafts                                                            | Claude  | `feature/uei-next`, after review                                                                                 |
| `feature/uei-teach-english`                             | UEI6: the same for English                                                                                                    | Claude  | The same                                                                                                         |
| `feature/uei-teach-subjects`                            | UEI7 and UEI8: the same for the other subjects, English and Afrikaans                                                         | Claude  | The same                                                                                                         |
| `feature/uei-content-safeguards`                        | FD-0129: lesson-writing standard, before-and-after content report, replacements for defective questions (#6)                  | Claude  | `feature/uei-next`                                                                                               |
| `feature/uei-next-afrikaans`                            | More Afrikaans questions so that whole groups can be checked alone (#6, FD-0129). Drafts                                      | Claude  | `feature/uei-next`; its second batch goes to the update after it                                                 |
| `feature/uei-next-subjects`                             | Backup questions for 13 objectives that leaned on doubted ones (#6, FD-0129). Drafts                                          | Claude  | `feature/uei-next`                                                                                               |
| `feature/uei-skill-step`                                | One shared check alone, again later, for topics without a check-up (#6, FD-0127). Off switch                                  | Claude  | `feature/uei-next`                                                                                               |
| `feature/soft-mint`                                     | Soft Mint on every learner screen, website and phone (#66, FD-0133)                                                           | Claude  | Merged into `integration` (#187, FD-0134)                                                                        |
| `feature/uei-next`                                      | The next joined version: lessons in all subjects, replaced questions, then decimals and the skill step (#6, FD-0127, FD-0129) | Claude  | One pull request to `integration` after ChatGPT's review and the founder's approval of the exact content version |
| `feature/uei-next-4`                                    | The combined update after FD-0135: later lessons, science, society, finished tests for parents (#6, #176)                     | Claude  |
| `feature/teach-own-question` | Worked solution of the child's own question, prime factors first (#6, FD-0136) | Claude | One pull request to `integration`; approved version `544b7d6` |
| `feature/teach-own-question-2` | The same for 60 more kinds of maths question, by the lesson of each kind (#6, FD-0136). Drafts | Claude | `integration`, after review; holds `feature/teach-own-question` |
| `feature/which-part` | After a wrong answer the child chooses which part was hard: five choices, prime factors only (#6) | Claude | `feature/teach-own-question-2`, later |
| `night-2-candidate`                                     | The one consolidated candidate                                                                                                | Claude  | One pull request (FD-0091)                                                                                       |
| `wraggies-unified-candidate`                            | Store-build safety, three held Afrikaans questions, January grade question (pull request #65)                                 | Claude  | Contained; #65 closes with the consolidated merge                                                                |
| `a-pln-1-planner`                                       | One planner and the Sketchbook look (#38, #66)                                                                                | Claude  | Contained                                                                                                        |
| `a-b51-2-regression`, `a-b51-3-slice1`, `a-b51-4-fixes` | The improved Brain (#51)                                                                                                      | Claude  | Contained                                                                                                        |
| `a-b51-6-transfer`                                      | The transfer check (#51, question 357)                                                                                        | Claude  | Contained                                                                                                        |
| `oq316-closeout`                                        | Checker corrections (questions 316, 332 to 334)                                                                               | Claude  | Contained (its last commit was missing until 25 December)                                                        |
| `le-complete-1`, `le-web-3`, `le-phone-3`               | LE1 to LE9 web and phone (#67)                                                                                                | Claude  | First contained; the other two when reviewed                                                                     |
| `a-hw-1-homework-helper`                                | Typed homework help (LE6)                                                                                                     | Claude  | Contained                                                                                                        |
| `docs/learner-experience-le1`                           | The approved LE1 to LE9 and LEC1 documents (pull request #61)                                                                 | ChatGPT | Contained; #61 closes with the consolidated merge                                                                |

## Approved work not in the candidate yet

| Branch                               | What it holds                                                           | Writer | Next step                                                                |
| ------------------------------------ | ----------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------ |
| `astra/sketch-buddies`               | Cheering and thinking poses for ten buddies (originals)                 | Astra  | Fit small web copies into the Sketchbook screens, own small pull request |
| `astra/31-teaching-board-icon` (#49) | The approved app icon                                                   | Astra  | Wire into both store builds; needs a check on a real phone               |
| `astra/19-approved-library` (#50)    | List and checks of approved artwork; 131 files (58 MB) are missing here | Astra  | Decide where large originals are kept, outside the app                   |
| `learners-cra5a-academic-calendar`   | Two curriculum migrations with tests (#20)                              | Claude | Rehearse locally only (FD-0093); never through `integration`             |

## Reference and research (kept, not app code)

| Branch                                                                                                                            | What it holds                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `wraggies-v3-mobile`                                                                                                              | Phone design history; its approved parts were brought over. Its photo-homework trials stay held (FD-0092) |
| `wraggies-first-day-diagnostic`                                                                                                   | First-day diagnosis research, never activated                                                             |
| `learners-ips1-story-inventory`                                                                                                   | Story illustration records and pilot                                                                      |
| `learners-product-standards`                                                                                                      | Older roadmap and Learning Theatre documents, partly brought over                                         |
| `learners-r1-reading-inventory`                                                                                                   | Reading passage inventory                                                                                 |
| `learners-mobile-development`                                                                                                     | Old phone branch; its native lesson handover was rebuilt in the app                                       |
| `learners-2027-curriculum-audit`, `learners-m2-reconciliation`, `learners-reading-reconciliation`, `claude/hopeful-planck-40qwru` | Contained                                                                                                 |
