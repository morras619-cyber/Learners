# IPS1 — Story catalogue and manual review checkpoint

Date: 14 December 2026.
Source application snapshot: a03816c2b6b6b5abb23e25e35db14cd7f1cba806 (learners-mobile-development).
Verified catalogue execution: 240360a7ac7745dbe12d9fa4c32d5f33ffdc16c1, GitHub Actions run 49335467518.
Status: IPS1 complete — final catalogue validation passed (run 49341587091). No runtime or illustration approval.

## Verified results

72 question-bank JSON files inspected; 37 contain passages. 847 source variants (446 English, 401 Afrikaans), 847 unique exact title+text pairs and 847 unique exact bodies. 54 title-collision groups. No bilingual variants under the same file-local passage key; this does not rule out translations or adapted stories in different files. 3,867 linked question references, including 240 valid written-question references inherited from the corresponding tap bank. Zero unresolved references, absent question-language payloads or unreferenced variants.

The initial scan (run 49334746479) found nine previously reviewed stories, 211 story candidates, 16 conflicting signals, 272 other-format candidates and 339 unclassified passages.

After reading all Grade 1–7 passages, review-decisions.json records 847 manual decisions:

- 268 confirmed stories or short everyday narrative/recounts (67 in Grade 1, 60 in Grade 2, 50 in Grade 3, 24 in Grade 4, 21 in Grade 5, 24 in Grade 6, 22 in Grade 7).
- Thirty-two confirmed narrative extracts, including named-novelette diary entries, tracked separately.
- 547 confirmed other-format texts (including nine descriptive or informational passages resolved in IPS1.8).
- Zero unresolved borderline descriptions.

Zero rows remain unreviewed or borderline. There are 300 confirmed narrative passage variants, of which 297 are eligible for prose story banner planning (268 standalone stories and 29 prose extracts). Three diary extracts and 547 other-format texts are deferred. Eligibility is not artwork approval or a unique artwork count.

## Grade 2 review checkpoint

All 128 Grade 2 variants were read individually: 60 confirmed narratives, 63 other-format texts and five borderline descriptions. Breakdown (story / other / borderline): Afrikaans HL 29 / 38 / 2; Afrikaans FAL 6 / 1 / 3; English HL 15 / 20 / 0; English FAL 10 / 4 / 0. The five borderline passages are Goeie maats, Ons klas se werkies, Ouma se kleipot, Ons dorpie and Tannie Rina se kombuis. Keep these out of the confirmed story production queue pending scope review. All 128 decisions use exact source keys and the previously verified passage text hashes; no duplicate or missing Grade 2 decision was found. Commit 7422f7af968f7bfa01dc860e43d4a2840a0513a8. Grade 1 and Grade 2 are now individually reviewed; remaining by grade: 3 (107), 4 (126), 5 (117), 6 (118), 7 (149). This checkpoint does not approve illustration briefs, scene safety, cross-language sharing or artwork. The catalogue workflow for the new decisions must be checked separately.

## Grade 3 review checkpoint

All 109 Grade 3 variants are individually reviewed (107 new decisions plus two existing decisions). Grade 3 totals: 50 confirmed stories and 59 confirmed other-format texts. Breakdown (story / other): Afrikaans HL 9 / 22; Afrikaans FAL 22 / 2; English HL 10 / 35; English FAL 9 / 0. Standalone dialogue and drama, diary entries, notices, poems, instructional and data formats remain outside the prose narrative queue. A first-person recount with deliberate language errors remains a narrative. Planned activities are not treated as events that have already happened. No new borderline descriptions. Every new decision was matched to its unique source identifier and catalogue text hash, and the two previously reviewed Grade 3 records were preserved. Commit 077f7332a12d5ce8265e0bb85c0fd9d087543157. Remaining by grade: 4 (126), 5 (117), 6 (118), 7 (149). Grade 2 catalogue workflow run 49336786647 completed successfully; Grade 3 workflow validation must be checked separately. No artwork briefs or cross-language matches approved.

## Grade 4 review checkpoint

All 129 Grade 4 variants are individually reviewed (126 new decisions and three preserved decisions), including one separate Afrikaans FAL written-bank news passage. Grade 4 totals: 24 confirmed standalone narratives, eight narrative extracts and 97 other-format texts. Breakdown (story / extract / other): Afrikaans HL 6 / 2 / 24; Afrikaans FAL 6 / 2 / 25; English HL 6 / 2 / 24; English FAL 6 / 2 / 24. Explicitly identified diary entries from named novelettes are tracked as extracts, without approving prose-story banners; standalone diaries remain outside the story queue. Myths, legends and fables written as prose are included. Scripted dramas, dialogues, poems, research notes, advertisements, reports, recipes and data formats remain outside the prose story queue. Similar owl myths, kite stories and school friendship narratives must not be assumed equivalent; source-specific details and questions require later review. No new borderline decisions. All 126 new decisions were matched to unique source IDs and existing catalogue content hashes. Commit efb9d1d6bb3d5cd7c966a1eb17e3a8efe3d1365e. Remaining by grade: 5 (117), 6 (118), 7 (149). Grade 3 catalogue workflow run 49337202697 passed; Grade 4 workflow validation must be checked separately. No artwork, briefs or sharing approvals.

## Grade 5 review checkpoint

All 118 Grade 5 variants are individually reviewed (117 new decisions and one preserved decision, Two Seeds), including two separate Afrikaans FAL written-bank passages. Grade 5 totals: 21 confirmed standalone narratives, five narrative extracts and 92 other-format texts. Breakdown (story / extract / other): Afrikaans HL 6 / 1 / 25; Afrikaans FAL 3 / 1 / 17; English HL 6 / 1 / 25; English FAL 6 / 2 / 25. Explicitly identified chapters of named diary works are tracked as extracts; standalone diary entries and formal school-visit reports remain other-format texts. Prose myths, legends and fables qualify as standalone narratives. Scripted drama, poetry, diagrams, maps, weather reports, advertisements and other non-narrative formats remain outside the prose story queue. Similar kite stories, owl myths, drought legends and animal folktales are not automatically equivalent; no sharing or artwork approval has been given. No new borderline decisions. All 117 new decisions were matched to unique source IDs and existing catalogue content hashes. Commit 5183205888eae4fd60a9717ea1b495e7ebb87fae. Remaining by grade: 6 (118), 7 (149). Grade 4 catalogue workflow run 49337757071 passed; Grade 5 workflow validation must be checked separately. No artwork, briefs or sharing approvals.

## Grade 6 review checkpoint

All 122 Grade 6 variants are individually reviewed (118 new decisions and four preserved decisions), including six separate written-bank passages. Grade 6 totals: 24 confirmed standalone narratives, seven narrative extracts and 91 other-format texts. Breakdown (story / extract / other): Afrikaans HL 3 / 1 / 19; Afrikaans FAL 5 / 2 / 24; English HL 8 / 2 / 24; English FAL 8 / 2 / 24. Comic strip panel descriptions, scripted dramas, reviews, poems, reports, instructions, persuasive texts and other non-prose-story formats remain outside the prose narrative banner queue. Prose myths, legends and fables qualify as stories. Similar weaver-bird fables, sunbird myths across grades and rain-bringing legends are not automatically equivalent; no sharing or artwork approval has been given. No new borderline decisions. All 118 new decisions were matched to unique source IDs and existing catalogue content hashes. Commit 72632ea904cb1f32416f58cca660b3d3a7965773. Grade 7 has 149 outstanding passages. Grade 5 catalogue workflow run 49338212583 passed; Grade 6 workflow validation must be checked separately. No artwork, briefs or sharing approvals.

## Grade 7 review checkpoint

All 156 Grade 7 variants are individually reviewed (149 new decisions and seven preserved decisions), including twelve separate written-bank passages across four language subjects. Grade 7 totals: 22 confirmed standalone narratives, 12 narrative extracts and 122 other-format texts. Breakdown (story / extract / other): Afrikaans HL 3 / 2 / 31; Afrikaans FAL 3 / 2 / 16; English HL 8 / 4 / 38; English FAL 8 / 4 / 37. Radio dramas, scripted plays, comic strips, poems, transactional and informational texts remain outside the prose narrative banner queue. No new borderline decisions. Commit 476dc85f3694056f786e3d7c72b28cd1e621622f. Grade 6 catalogue workflow run 49338658974 passed; Grade 7 workflow validation must be checked separately.

## Reconciled full catalogue (initial classification, before IPS1.8)

| Grade | Stories | Extracts | Other | Borderline | Total |
| ----- | ------: | -------: | ----: | ---------: | ----: |
| 1     |      67 |        0 |    14 |          4 |    85 |
| 2     |      60 |        0 |    63 |          5 |   128 |
| 3     |      50 |        0 |    59 |          0 |   109 |
| 4     |      24 |        8 |    97 |          0 |   129 |
| 5     |      21 |        5 |    92 |          0 |   118 |
| 6     |      24 |        7 |    91 |          0 |   122 |
| 7     |      22 |       12 |   122 |          0 |   156 |
| Total |     268 |       32 |   538 |          9 |   847 |

Before committing the last batch, all 847 decision IDs were compared with the existing verified catalogue: 847 unique IDs, zero missing or mismatched text fingerprints, no duplicate decisions. Final artwork counts remain provisional: resolve nine borderline cases, decide whether the narrative extract format should receive banners, assess sharing candidates (including similar narratives across grades), and verify relevant question content before scene approval. No artwork, briefs or sharing approvals.

## IPS1.8 — Resolved illustration scope

Decision: dedicated prose story banners are for standalone narratives (including short everyday recounts, prose myths, legends and fables) and prose novel extracts. A descriptive passage, habitual routine, observation, list, instructional or transactional text is not admitted merely because it has named characters or pictures would be attractive. This is a banner-scope decision, not a judgment on educational value. The nine former borderline rows are now confirmed-other: Grade 1 Afrikaans HL Max and Ben se vis; Grade 1 English FAL After the rain; Grade 1 English HL Max; Grade 2 Afrikaans FAL Ouma se kleipot, Ons dorpie and Tannie Rina se kombuis; Grade 2 Afrikaans HL Goeie maats and Ons klas se werkies. Their individual reasons and previous status are retained in review-decisions.json. After the rain has a temporal weather sequence, but no developed narrative; the picture choice and sequence are assessed. It remains eligible for separate early-reader visual design later.

All 32 narrative extracts retain their genre label. Twenty-nine prose extracts enter the banner candidate queue. Three named-work diary extracts (Grade 4 English FAL Ayanda's diary, Grade 4 English HL Sipho's diary, Grade 5 Afrikaans FAL Jabu se dagboek) are deferred because diary conventions are explicitly assessed and the diary format warrants its own design. Standalone diaries remain other-format. All 32 extracts have source-specific preliminary scene cautions informed by linked question prompts. These cautions are not full answer-key review or approval of a scene; the complete question payloads, choices, answers, rubrics and written items must be checked in IPS2 before any artwork is approved. If a safe story-specific scene cannot be found, defer it rather than reveal an answer, invent an outcome or force a picture.

| Scope                       | Passage variants |
| --------------------------- | ---------------: |
| Standalone story candidates |              268 |
| Prose extract candidates    |               29 |
| Deferred diary extracts     |                3 |
| Deferred other formats      |              547 |
| Total                       |              847 |

All 41 decisions were reconciled against the verified source IDs and hashes; the remaining 806 decision records were unchanged. The generator now emits explicit bannerScope for every row, validates complete manual genre coverage and extract scope, uses only the two candidate scopes in story-production-queue.json, and exports banner-deferred-catalogue.json. This is internal catalogue tooling only; no application files, runtime UI, question data or assets are changed. No artwork sharing approved. Decision commit dce292970fb40c3ff79302d8e3a0290646b6bb08; generator commit 80fdfd6fc22ba28252dc99a0596cedf3bab076c5. Grade 7 catalogue run 49339147917 passed. IPS1.8 generator validation must be checked separately.

Next: IPS1.10 settle the provisional production catalogue, prioritisation and remaining scene-approval gates.

## IPS1.9 — Illustration sharing assessment

IPS1.8 catalogue run 49339997332 completed successfully. All 297 eligible passage variants were screened: 43,956 pairwise comparisons using unique normalized word-set Jaccard similarity (body threshold 0.32 or identical normalized title word set), identifying 30 lexical/title pairs for text review. Supplementary review of all candidate titles, characters, settings, known translation pairs and related folktales identified cross-language similarities that lexical overlap alone would miss. This is a conservative discovery process, not proof that all cross-language semantic matches have been found. Similar themes alone do not establish equivalence. Seven in-scope pairs (14 distinct passage IDs, 65 linked questions) were shortlisted for detailed review of source text and question payloads including options, answer keys and written marking points where present. The eighth pair (Max in English/Afrikaans) is excluded by IPS1.8. No actual image has been generated or reviewed.

| Group | Passages                                           | Decision                                                                                          |
| ----- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| S01   | Grade 1 Afrikaans/English HL red ball              | Blocked pre-answer: object, colour, location, rescuer, order                                      |
| S02   | Grade 1 Afrikaans/English HL party                 | Blocked pre-answer: birthday theme, age, food, sequence                                           |
| S03   | Grade 1 Afrikaans/English HL Naledi lunch          | Blocked pre-answer: food differences, helper, cause, emotions                                     |
| S04   | Grade 6/7 English HL cracked tortoise shell        | Conditional: no feast outcome, feather transfer, trick or fall; genre questions constrain imagery |
| S05   | Grade 4 Afrikaans FAL / Grade 5 Afrikaans HL owl   | Conditional: no assessed setting, singing conflict, intervention or outcome                       |
| S06   | Grade 5 English HL / Grade 6 Afrikaans FAL sunbird | Conditional: no reward colours, wilted flowers, dew action or moral cue                           |
| S07   | Grade 1/2 Afrikaans HL cat rescue                  | Blocked pre-answer: tree, ladder, rescuer, emotions and order                                     |
| S08   | Grade 1 Afrikaans/English HL Max                   | Out of scope                                                                                      |

The 30 lexical/title pairs were checked for plot and scene equivalence. Rejected clusters include kite stories (different colours, characters, location, rescue and outcomes), new-girl stories (different children, activities and endings), school gardens (different crops, obstacles and recipients), birthday variants (different ages and characters), waiting journeys (different transport, companions and actions), seaside stories (shell versus sandcastle), spelling tests (different learners and practice outcomes), the Grade 4 red-ball story (different location and rescuer), road-crossing passages (animal versus child), park versus swings, rain-bringing legends (different cause and resolution), and the unrelated owl storm version. Other supplementary exclusions include the hare split-lip variants (different message, recipients and mechanism), the English owl myth (baobab instead of Sun), distinct tortoise shell-origin myths, weaver fables (different species and conflict resolution), bicycle, market and talent-competition narratives. Reuse of an isolated background, prop or character design is not equivalent to reusing a final story banner.

All seven in-scope pairs were reviewed against source bank question payloads; the 65 total reconciles with linked catalogue prompts, including four written questions for the Grade 6/7 tortoise pair. Three conditional pairs cover 27 linked questions. The shared compositions proposed in the records are preliminary constraints only; they may ultimately be too generic, or fail the full scene-specific assessment. No candidate receives approvedQuestionIds, and none may be used at runtime without a later exact artwork approval. Blocked sharing does not establish that separate literal artwork is safe. Separate post-answer visuals, generic decorative backgrounds or deferring artwork are options for future presentation design, not approved changes.

297 eligible passage variants remain. With zero approved sharing groups the provisional planning count remains 297 individual passage assignments; if all three disjoint conditional pairs are eventually approved for a single shared asset each, the illustrative scenario becomes 294 assets. This is not a final asset count; individual scene feasibility and question-specific restrictions may also change it. The generator now validates group IDs, membership, disjointness, scope, passage hashes, linked question counts and empty approval lists; the workflow triggers when sharing evidence changes. Decisions commit ee874a2de4990a25a363722ed915e97a931809fb; validation commit a8f88f9e19aaf45ead3091df0836278bdccf6aac; workflow trigger commit f70d4a71b175fff08c0e1142c054c40a30a0a5d8. IPS1.9 validation is pending verification. No application files or assets changed.

## IPS1.10 — Frozen production plan and handoff

IPS1.9 catalogue run 49340811667 passed. The production-plan.json file freezes 297 distinct passage assignments with exact source ID, title, text hash, exact title/text hash, linked question count, sharing status, priority, wave and batch. Every assignment remains brief-pending, assetId null, preAnswerArtApproved false and approvedQuestionIds empty. All 1,573 linked question references in the eligible scope are accounted for; this does not claim scene-level review of every answer. The generated production-catalogue.json adds full question-set SHA-256 fingerprints and file/id/language references, terms, extract cautions and sharing constraints. The generator rejects missing, duplicate, stale or misordered assignments, inconsistent sharing metadata, missing question payloads and premature approvals. Both tap and written items are covered. Changes to text, scope, priority or question content must be reconciled; a later scene approval must bind the exact text, question-set fingerprint and actual artwork, not a title or file name. A question count match alone does not prove unchanged question content.

| Wave  | Scope                                         | Assignments | Batches |
| ----- | --------------------------------------------- | ----------: | ------: |
| P1    | Preserved ten-story pilot                     |          10 |       1 |
| P2    | Remaining Foundation Phase standalone stories |         172 |      18 |
| P3    | Remaining Grade 4–7 standalone stories        |          86 |       9 |
| P4    | Prose novel extracts                          |          29 |       3 |
| Total |                                               |         297 |      31 |

Prioritisation decision: the existing pilot order is preserved. Younger learners' standalone stories are next, then older standalone stories, then extracts; within waves sort by grade and exact source ID. Batches of up to ten are planning units only, not authorization to generate assets. Reprioritisation requires updating the plan and validator intentionally. Eligible counts by grade: 67, 60, 50, 30, 25, 31, 34; by language: English 153, Afrikaans 144. Eligible subject counts: Afrikaans FAL 51, Afrikaans HL 93, English FAL 78, English HL 75. 550 other/diary passages remain deferred. Three conditional sharing pairs are not merged. Planning count remains 297 assignments; 294 assets is only a conditional scenario, and final asset feasibility can differ.

### Approval gates for IPS2–IPS4

1. Source and question review: read exact passage, all linked question prompts, distractors, correct answers, hints, explanations and written marking points; bind to content and question-set fingerprints.
2. Scene brief: select only source-supported scene details; record excluded clues, spoilers, sensitive or age-inappropriate content, contradictory variant details, and where artwork can safely appear. If no distinctive safe pre-answer scene exists, defer it or propose a separately approved post-answer treatment; never force it. The Party is retained in the pilot expressly as a high-risk design case, not cleared for a literal party banner. The surprise must not reveal the surprise ending; Two Seeds must not reveal the assessed setting, event sequence or meaning of shoot.
3. Visual standard and review: apply approved Learners 3D illustration identity, consistent crop and readable compositions, no baked-in text, no stereotyped appearance assumptions, and no alteration to the approved wooden reading board. Exact dimensions, crop/format and delivery budget are to be specified in IPS2 against the real mobile layout, not guessed here.
4. Asset review: compare rendered artwork with the exact brief, all associated questions and safe display timing. Sharing requires independent approval for both variants. Store the exact asset identifier and checksum, approved question IDs and display policy; invalidate approval on text, question-set, asset or relevant policy changes.
5. Integration and regression checks: only explicitly approved associations are eligible for runtime implementation. Verify English/Afrikaans, appropriate fallback, cropping, performance and no accidental leakage into assessment. Nothing is approved or wired into runtime in IPS1.

Committed plan 1010e2bbab01490fe2bae82826292169d62bba42; catalogue checks 1c0f902b828d96fe945347be6db00c311927bdcd; workflow triggers 72747b7ca0cd11aaa57a10ea0445730d4671ab2f. No app code, data, assets, backend or database changed. The source snapshot comparison before the plan showed only inventory documentation and its workflow changed. Final catalogue workflow 49341587091 passed (job 151838054945): 297 assignments, 31 batches, 1,573 linked questions including 73 written items, zero approved assets, zero unresolved references or missing language payloads. The final branch comparison confirmed only seven inventory/workflow files changed. Full repository CI is separate and not claimed. Next: IPS2 illustration standards and pilot scene briefs, not bulk image generation.

## Catalogue deliverables

Run locally from repository root: node docs/illustration/ips1/inventory.cjs /tmp/ips1

The successful job artifact ips1-story-catalogue contains master-catalogue.json, catalogue.csv, summary.json, story-production-queue.json (priority ordered with planning metadata), production-catalogue.json, banner-deferred-catalogue.json, confirmed-story-catalogue.json, review-queue.json and pilot-queue.json. Each passage record includes source path, key, language, title, exact original text, SHA-256 fingerprints, grade, terms derived from question IDs, genre evidence, complete linked question payloads (including answers and marking evidence where stored), manual decisions where available, and empty artwork approval status. Internal development data only, not a public app payload. Artifacts are subject to GitHub retention; the generator, review decisions and pilot selection are committed.

Eight assessed pairs are documented in sharing-candidates.json: three conditional in-scope pairs, four blocked pre-answer in-scope pairs, and one out-of-scope descriptive pair. No actual artwork or reuse is approved.

## First production cohort (briefs pending)

1. Die nuwe tekkies — Grade 6 Afrikaans FAL
2. The party — Grade 1 English HL
3. The bike — Grade 1 English HL
4. Kobus se hond — Grade 1 Afrikaans HL
5. The surprise — Grade 3 English HL
6. Die koek vir Oupa — Grade 3 Afrikaans HL
7. The Phone — Grade 6 English FAL
8. The Old Bicycle — Grade 7 English FAL
9. The Solo — Grade 7 English FAL
10. Two Seeds — Grade 5 English HL

These are a proposed first cohort for IPS2–IPS4, not approved artwork assignments. Grade-by-grade manual review, scope resolution, sharing assessment and frozen production planning are complete; pilot scene briefs and artwork approval remain pending. Review source text, characters, setting, candidate translations and all associated question content before artwork association. Keep the original wooden board; the missing story-specific banner is the founder's focus. Do not invent a scene, reveal an assessed fact or infer appearance from a character's name. No runtime image-generation API or additional paid dependency introduced.

No application source, curriculum data, approved assets, backend or database changed. This branch is an internal documentation/inventory checkpoint; no merge or preview requested. Catalogue workflows through IPS1.10 succeeded, including run 49341587091. Full repository CI is separate and not claimed.
