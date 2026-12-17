# RG1 — Complete reading inventory and preliminary genre audit

Source commit: `711df9d939ee1f6f46b31a7a282c49f6ff1b0345` (mobile development). Date: 2026-12-15.

## Scope and limitations

All 28 core and 10 companion written language question banks for Grades 1–7: English HL/FAL and Afrikaans HL/FAL. Count passage-language records, not distinct literary works. Separate examination snapshots, lessons, non-language banks and any external content are excluded. Inventory and static linkage check are complete for this snapshot. Classification is preliminary: keys, titles, text openings, existing review registries and full text for flagged examples were inspected; not every full passage and question was semantically reviewed. Do not use the proposed registry as a production routing allowlist yet. No source content, question, marking, production runtime, database, or asset changes.

## Results

- 847 passage-language records, 847 unique proposed IDs, 4 subject inventories, 38 source files.
- 3867 question rows with passage references; 240 written-bank references resolved via corresponding core bank; 3867 distinct question IDs in resolved records; 0 unresolved; 0 unlinked passages. Static path/key resolution only, not runtime marking validation.
- 31 registered passage illustrations (30 narrative banners and Ayanda's diary portrait), not total decorative or character assets. Registration is not a blanket approval to use art on all question types.
- Existing reviewed template records: 32 (10 story, 14 drama, 8 diary). No conflicts with proposed broad genre for these records.
- 5 explicitly flagged boundary cases after reviewing 25 initially flagged passages; all new assignments still require full-text/question verification before routing.

| Subject | Files | Passages | Linked question rows |
| ------- | ----: | -------: | -------------------: |
| ENGHL   |     9 |      252 |                 1051 |
| ENGFAL  |     9 |      194 |                  860 |
| AFRFAL  |    11 |      140 |                  730 |
| AFRHL   |     9 |      261 |                 1226 |

| Grade | Records |
| ----- | ------: |
| 1     |      85 |
| 2     |     128 |
| 3     |     109 |
| 4     |     129 |
| 5     |     118 |
| 6     |     122 |
| 7     |     156 |

## Proposed genres (one primary genre per record)

| Genre         | Records | Registered passage artwork | Explicit boundary flags |
| ------------- | ------: | -------------------------: | ----------------------: |
| story         |     299 |                         30 |                       2 |
| poetry        |      82 |                          0 |                       0 |
| information   |      77 |                          0 |                       1 |
| instructions  |      42 |                          0 |                       1 |
| data          |      35 |                          0 |                       0 |
| newspaper     |      35 |                          0 |                       0 |
| advertisement |      34 |                          0 |                       0 |
| drama         |      31 |                          0 |                       0 |
| notice        |      25 |                          0 |                       0 |
| weather       |      24 |                          0 |                       0 |
| recipe        |      20 |                          0 |                       0 |
| comic         |      13 |                          0 |                       0 |
| dialogue      |      10 |                          0 |                       0 |
| directions    |       9 |                          0 |                       0 |
| email         |       9 |                          0 |                       0 |
| reference     |       9 |                          0 |                       0 |
| diary         |       8 |                          1 |                       0 |
| map           |       8 |                          0 |                       0 |
| report        |       8 |                          0 |                       0 |
| review        |       7 |                          0 |                       0 |
| schedule      |       7 |                          0 |                       0 |
| letter        |       6 |                          0 |                       0 |
| mixed         |       6 |                          0 |                       0 |
| form          |       5 |                          0 |                       0 |
| minutes       |       5 |                          0 |                       0 |
| recount       |       5 |                          0 |                       0 |
| message       |       4 |                          0 |                       0 |
| social_media  |       4 |                          0 |                       0 |
| cartoon       |       3 |                          0 |                       0 |
| description   |       3 |                          0 |                       0 |
| infographic   |       3 |                          0 |                       0 |
| magazine      |       3 |                          0 |                       1 |
| mindmap       |       2 |                          0 |                       0 |
| rules         |       2 |                          0 |                       0 |
| speech        |       2 |                          0 |                       0 |
| broadcast     |       1 |                          0 |                       0 |
| rubric        |       1 |                          0 |                       0 |

Narrative group includes novel extracts, myths, fables, legends, folktales and short narratives; subtypes are preliminary. Do not label a novel extract as an original short story in the interface. Retain genre-specific bilingual heading labels.

## Boundary cases requiring review

- `ENGFAL-G2-CORE-QUEEN-EN` — A strong queen: Narrative about Amina; factual status not independently established.
- `ENGFAL-G7-WRITTEN-T1-SUMMARY-EN` — The library that comes to you: Feature-style exposition ending with explicit opinion; publication format not specified.
- `ENGFAL-G7-WRITTEN-T2-SUMMARY-EN` — From kitchen scraps to rich compost: Explains compost benefits and how to make it; mixed exposition and procedure.
- `AFRFAL-G2-CORE-G2T3-KOS-AF` — Tannie Rina se kombuis: Nutrition information within classroom context; borderline narrative/exposition.
- `AFRHL-G2-CORE-REENDAG-AF` — Ná die reën: Rain followed by morning events; narrative/description borderline.

## Proposed ID contract

Use existing subject, grade, core/written bank, source key and language: e.g. `ENGFAL-G4-CORE-T1-DIARY-EN`. Genre is a separate editable metadata field, not part of permanent identity. Proposed IDs are not yet live; freeze after verifying canonical source identifiers and retain alias mappings if a source path/key changes. Source blob SHA, exact source key, title, language and linked question IDs are recorded per row. Preserve existing question IDs and content. Add per-passage/question fingerprints in the next phase; source file hash is not a substitute.

## Template and artwork plan

- Story/narrative: approved 2:1 landscape banner; subtype-aware headings. 299 proposed narrative records, 30 registered banners, 269 without a registered banner (upper bound on candidates, not a mandatory illustration count).
- Diary: approved notebook layout, 4:5 personal photograph where appropriate. Seven personal diaries, one weather observation diary; one portrait currently registered, six remaining personal diary candidates. Correct line alignment before broad rollout.
- Drama: approved theatre presentation; character assets and stage directions; radio variant must not depict unseen scenes as stage dialogue. Passage-level registry does not count character art.
- Poetry: approved quill/ink header, readable stanza structure, thematic illustration only if it does not imply answers.
- Newspaper: approved editorial layout; use original date/byline only where stored, no invented publication facts or photos masquerading as real events.
- Information: approved diagram/fact layout; diagrams derived from source, preserve original wording. Do not add key-fact answers or extra facts before review.
- Letter/email/message: distinct authentic formats, with stationery for letters. Preserve original sender, recipient, date, greeting and signature only where present.
- Additional template families: procedural (recipes/instructions/directions/rules), persuasive/public notices (adverts, posters, flyers), structured data/reference (charts, schedules, maps, weather, forms, dictionary, mindmaps, rubrics), meeting minutes/reports, comics/cartoon, social posts, speech, broadcast scripts and mixed texts. Reuse design primitives rather than forcing one illustration per passage. Mixed records must preserve component order and structure; no split that breaks linked questions.

## Next gate

RG2: verify every proposed assignment against full passage and all linked questions, identify mixed-text blocks and accurate subtypes, add per-record fingerprints and a tested classification contract. Audit written/exam paths separately before enabling them. Artwork must not reveal answers (including visual descriptions and inferential questions); existing exact-match safeguards and no-hint behavior remain. Approve one template at a time with real content, bilingual and large-text/device checks. Do not automatically commission all unillustrated records.
