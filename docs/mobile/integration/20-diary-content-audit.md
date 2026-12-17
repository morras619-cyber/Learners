# D1 — Diary content audit

Date: 2026-12-15. Source snapshot: `8d3bf37f2efaab261ff01aa11f1cc155cb93c3c5`. Design: [19-diary-reading-design.md](19-diary-reading-design.md).

## Scope and method

Reviewed all 28 core Grade 1–7 language banks (Afrikaans HL/FAL and English HL/FAL) and all ten existing companion written banks, 38 JSON files in total. Scanned stored passage keys, titles, text, dated lines and linked question wording/options/explanations for diary/dagboek and related terms; examined candidate texts and remaining titles; separately checked all written-bank passage references. Counts refer to stored passage-language records, not unique literary works or exam snapshots.

| Subject | Core banks | Written banks | Stored passage-language records |
| ------- | ---------: | ------------: | ------------------------------: |
| AFR HL  |          7 |             2 |                             261 |
| AFR FAL |          7 |             4 |                             140 |
| ENG HL  |          7 |             2 |                             252 |
| ENG FAL |          7 |             2 |                             194 |
| Total   |         28 |            10 |                             847 |

## Results

Seven personal diary passages (25 linked supported tap questions), one weather observation diary (six tap questions), and one separately linked written question. No personal diary passages identified in Grades 1, 2 or 6. Two Grade 4 diaries are the initial design pilot; Grade 3, 5 and 7 entries require the same lossless handling.

| Source                              | Key                 | Kind            | Tap | Written |
| ----------------------------------- | ------------------- | --------------- | --: | ------: |
| `data/questions/afrfal/grade3.json` | `g3t4-dagboek`      | personal        |   5 |       0 |
| `data/questions/enghl/grade3.json`  | `diary`             | observation-log |   6 |       0 |
| `data/questions/enghl/grade4.json`  | `t1-diary`          | personal        |   3 |       0 |
| `data/questions/engfal/grade4.json` | `t1-diary`          | personal        |   3 |       0 |
| `data/questions/afrhl/grade5.json`  | `t1-dagboek`        | personal        |   4 |       0 |
| `data/questions/afrfal/grade5.json` | `t1-dagboek`        | personal        |   7 |       0 |
| `data/questions/enghl/grade7.json`  | `t4-diary`          | personal        |   1 |       1 |
| `data/questions/engfal/grade7.json` | `t4-diary-spelling` | personal        |   2 |       0 |

The data-only registry [mobile/diaryReview.json](../../../mobile/diaryReview.json) records exact source/key/language/title/text and linked question IDs, formats and prompts, with source blob SHA and structural notes. All identities and 31 tap question IDs are unique; all tap formats are supported by the existing reading frame. The separate Grade 7 ENG HL written question ENGHL-G7-T4-02-03-W2 refers to Nomsa's diary in the core bank; the existing mobile readingLayout currently accepts only tap questions. D2 must not silently change written-answer handling.

## Required layout variants

- **Uit Hannah se dagboek** (AFRFAL 3): Two weekday-headed entries without a greeting.
- **My weather diary** (ENGHL 3): Five weekday observations, one per line; not a conventional personal diary.
- **From 'Sipho and the Big Match': Sipho's diary** (ENGHL 4): One date, separate greeting and three body paragraphs.
- **From the novelette 'Ayanda's New School': Ayanda's diary** (ENGFAL 4): One date, separate greeting and three body paragraphs.
- **Mia se dagboek** (AFRHL 5): One date, separate greeting, body and final signature.
- **Uit 'Jabu se dagboek' - Hoofstuk 2** (AFRFAL 5): Two dated entries, each with greeting and body in the same paragraph block; preserve single line breaks.
- **Diary entry** (ENGHL 7): One date, greeting and body share a block; signature shares last block. Also linked to one separate written question.
- **Diary entry** (ENGFAL 7): One date, separate greeting, body and final signature.

Preserve raw punctuation, whitespace, dates, repeated greetings and signatures. Do not synthesize a greeting for Hannah, insert dates, or split/merge source paragraphs destructively. The weather diary is explicitly categorized as observation-log; its simpler notebook treatment is a proposed design decision and must not be silently routed to the personal diary design. No new illustration is required for the observation log unless separately approved.

## Exclusions and caveats

- A diary mentioned in a dialogue, instruction text, word bank or genre-matching question is not itself a diary passage. For example, AFR HL Grade 4 In die biblioteek is dialogue; ENG FAL Grade 6 Grow a bean in a jar is instructions, not a diary. ENG HL Grade 1 My week is a three-line activity schedule, not a personal diary.
- Dates alone do not identify diaries: dated flyers, adverts, agendas and letters retain their respective genres.
- Nomsa's Grade 7 tap question compares the diary's language to a flyer; this audit preserves the existing linkage and does not assess or change how the separate flyer is presented.
- Scope is the 38 language question bank files, not separate exam snapshots, lesson content, or newly authored material. Existing Grade 3 reading presentation and other genres remain unchanged in D1.

## Status and handoff

D1 registry prepared; no rendering logic, content, marking, XP, database, production deployment or illustration approval modified. D2: implement exact reviewed matching, diary priority over illustration-driven short-story classification, bilingual header, native text and responsive presentation; preserve unsupported or unknown cases. Test all reviewed entries, especially multiple-day entries, no-greeting cases, signatures, exact round-trip, false positives, and the separate written-answer path. Full mobile and CI validation belongs to D2/D4; no test run claimed for this data-only step.
