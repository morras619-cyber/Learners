# IPS1 — Story catalogue and manual review checkpoint

Date: 14 December 2026.
Source application snapshot: a03816c2b6b6b5abb23e25e35db14cd7f1cba806 (learners-mobile-development).
Verified catalogue execution: 240360a7ac7745dbe12d9fa4c32d5f33ffdc16c1, GitHub Actions run 49335467518.
Status: complete automated source inventory; partial manual genre and scene review. IPS1 is not yet closed.

## Verified results

72 question-bank JSON files inspected; 37 contain passages. 847 source variants (446 English, 401 Afrikaans), 847 unique exact title+text pairs and 847 unique exact bodies. 54 title-collision groups. No bilingual variants under the same file-local passage key; this does not rule out translations or adapted stories in different files. 3,867 linked question references, including 240 valid written-question references inherited from the corresponding tap bank. Zero unresolved references, absent question-language payloads or unreferenced variants.

The initial scan (run 49334746479) found nine previously reviewed stories, 211 story candidates, 16 conflicting signals, 272 other-format candidates and 339 unclassified passages.

After reading the full Grade 1 and Grade 2 corpora and selected higher-grade passages, review-decisions.json records 230 manual decisions:
- 141 confirmed stories or short everyday narrative/recounts (67 in Grade 1, 60 in Grade 2).
- Three confirmed chapter extracts, tracked separately.
- 77 confirmed other-format texts.
- Nine borderline descriptive texts, requiring a scope decision.

The remaining 617 rows are not manually reviewed. Nine borderline rows require follow-up too. Candidates, including other-format candidates, are not final genre assignments. Do not treat the current confirmed count as the final artwork workload.

## Grade 2 review checkpoint

All 128 Grade 2 variants were read individually: 60 confirmed narratives, 63 other-format texts and five borderline descriptions. Breakdown (story / other / borderline): Afrikaans HL 29 / 38 / 2; Afrikaans FAL 6 / 1 / 3; English HL 15 / 20 / 0; English FAL 10 / 4 / 0. The five borderline passages are Goeie maats, Ons klas se werkies, Ouma se kleipot, Ons dorpie and Tannie Rina se kombuis. Keep these out of the confirmed story production queue pending scope review. All 128 decisions use exact source keys and the previously verified passage text hashes; no duplicate or missing Grade 2 decision was found. Commit 7422f7af968f7bfa01dc860e43d4a2840a0513a8. Grade 1 and Grade 2 are now individually reviewed; remaining by grade: 3 (107), 4 (126), 5 (117), 6 (118), 7 (149). This checkpoint does not approve illustration briefs, scene safety, cross-language sharing or artwork. The catalogue workflow for the new decisions must be checked separately.

## Catalogue deliverables

Run locally from repository root: node docs/illustration/ips1/inventory.cjs /tmp/ips1

The successful job artifact ips1-story-catalogue contains master-catalogue.json, catalogue.csv, summary.json, story-production-queue.json, confirmed-story-catalogue.json, review-queue.json and pilot-queue.json. Each passage record includes source path, key, language, title, exact original text, SHA-256 fingerprints, grade, terms derived from question IDs, genre evidence, complete linked question payloads (including answers and marking evidence where stored), manual decisions where available, and empty artwork approval status. Internal development data only, not a public app payload. Artifacts are subject to GitHub retention; the generator, review decisions and pilot selection are committed.

Four potential cross-language sharing pairs are documented in sharing-candidates.json. None is approved for shared illustration; even equivalent scenes require review of all associated questions, including written items. Do not match by title or name alone.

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

These are a proposed first cohort for IPS2–IPS4, not approved artwork assignments. Complete the remaining grade-by-grade manual review to settle the overall workload. Review source text, characters, setting, candidate translations and all associated question content before artwork association. Keep the original wooden board; the missing story-specific banner is the founder's focus. Do not invent a scene, reveal an assessed fact or infer appearance from a character's name. No runtime image-generation API or additional paid dependency introduced.

No application source, curriculum data, approved assets, backend or database changed. This branch is an internal documentation/inventory checkpoint; no merge or preview requested. Both inventory workflows succeeded; full repository CI is separate and not claimed.
