# 12 How much has been checked, and how

Deliverable 12, CA-5, 10 December 2026.

## In plain language

**Nothing in Learners is teacher-reviewed. Zero items.** This audit was done by AI agents reading the official PDFs and the
app's files, plus scripts. That is useful for finding problems, but it is not proof of accuracy. Passing tests (`npm run ci`)
show the code works as written; they do not show the content matches the curriculum. Agreement between agents is not proof.

What we can honestly say:

- **Which document each objective rests on.** 3,066 of 6,625 objectives (46%) come from a plan confirmed for 2026 by circular
  S19/2025 (a 2026 plan, or a 2023/24 plan retained for 2026). 3,559 (54%) come from documents whose standing for 2026 is
  disputed (CONFLICT: Maths Gr 6-7, 2021 Foundation Phase language plans, FP Life Skills). These are source facts, not quality
  scores.
- **Objective wording and pages:** all 6,625 objectives were compared by script with the source PDFs: 0 wrong start pages found
  (AI-checked / Code-verified for the script part).
- **Questions read by an agent:** about 2,214 of 8,134 authored questions (about 27%), plus 299 in the terminology audit
  (overlap unknown). The other ~73% were only checked by structural scripts.
- **Maths templates:** every Gr 4-7 template link read; Gr 1-3 714 links scripted, 120 read; about 49,000 generated Gr 4-6
  questions and 15,800 Gr 7 questions swept by script, 8,378 answers recomputed; 5,155 English/Afrikaans pairs identical in
  structure (Code-verified).

## Objectives by source status

| Source status (02)                                 | Subjects / grades                                                                                                                                       | Objectives |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2026 plan (VERIFIED-OFFICIAL)                      | Maths G4 (77), G5 (77); NST G4-6 (213); NS G7 (140)                                                                                                     | 507        |
| 2023/24 plan retained for 2026 (VERIFIED-OFFICIAL) | Maths G1-3 (705); SS (243); LS G4-6 (248); languages G4-7 (1,123: ENGHL 276, ENGFAL 276, AFRHL 287, AFRFAL 284); EMS (35); LO (34); Tech (37); CA (134) | 2,559      |
| CONFLICT                                           | Maths G6-7 (178); 2021 FP language plans (2,785: ENGHL G1-3 500, ENGFAL G1-2 669, AFRHL G1-2 637, AFRFAL G1-3 979); FP Life Skills (596)                | 3,559      |
| Total                                              |                                                                                                                                                         | 6,625      |

"VERIFIED-OFFICIAL" here means only: the document is official and in force for 2026. It says nothing about whether Learners'
questions teach it well. Count note: AFRHL objectives 924 (CA-2, database) vs about 1,170 (CA-3f): open-question, main
session to recount.

## Questions read per subject (AI-checked)

| Subject                  | Questions read by an agent      | Notes                                            |
| ------------------------ | ------------------------------- | ------------------------------------------------ |
| English HL               | 300                             | CA-3d                                            |
| English FAL              | 260                             | CA-3e                                            |
| Afrikaans HL             | 260                             | CA-3f                                            |
| Afrikaans FAL            | 300                             | CA-3g                                            |
| NST / NS / Technology    | 230                             | CA-3h                                            |
| Social Sciences          | 360                             | CA-3i                                            |
| LS / LO / Creative Arts  | 397                             | CA-3j                                            |
| EMS                      | 107                             | CA-3c                                            |
| Terminology sample (all) | 299                             | CA-4b; overlap with above unknown                |
| Maths                    | templates, not items            | see above                                        |
| **Total read**           | **about 2,214 (+299)** of 8,134 | structural scripts ran on 100% of question files |

## Labels used, and limits

- **Teacher-reviewed:** 0.
- **AI-checked:** everything above unless marked otherwise.
- **Code-verified:** script results (page checks, template recomputation, EN/AF pairs). Code-verified means the script ran as
  described, not that the curriculum reading is right.
- **"Confirmed by direct file check":** 9 facts the main session re-read in the files (07, 09). Still not teacher-reviewed.
- **CROSS-CHECKED** is used only for CA-4c spot checks against a supporting resource. CA-3f used "CROSS-CHECKED" for script plus
  page-image checks with no supporting resource; read those as AI-checked.
- Not checked: Afrikaans spelling in full (AWS); every generated maths question; lessons in WIP commit ee1e67e (unreviewed,
  awaiting founder); audio, images and screen layout; whether children learn from any of it (needs real-use evidence).
