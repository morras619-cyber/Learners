# R1 — Reading content inventory

Status: inventory executed successfully; genre candidates are not approved runtime mappings.
Date: 14 December 2026.
Application snapshot: e8c895430a0dd02930901f91eff4f48a5b806e37 (learners-mobile-development).
Audit execution: 6e31afec52e370350b63dea4182334f9a772e6a1.
Evidence: https://github.com/morras619-cyber/Learners/actions/runs/49278747962 (successful inventory job). The reading-r1-inventory artifact includes inventory.json (one row per passage/language, source path, key, title, content hash, structural evidence, question format counts, candidates), summary.json, and reference-resolution evidence. Reproduce with node docs/reading-r1/inventory.cjs /tmp/reading-r1 on this branch. No install, database, API, credentials or application changes required. Artifacts expire according to repository settings.

## Verified findings

- 72 JSON files inspected, 37 contain passages.
- 847 stored file-local passage keys/language variants; 446 English and 401 Afrikaans. Earlier report mentioned 858; the source of that discrepancy is not established. These are stored source rows, not an audit of live Neon data or a count of unique text strings.
- By subject: Afrikaans FAL 140, Afrikaans HL 261, English FAL 194, English HL 252.
- Grades 1–7: 85, 128, 109, 129, 118, 122, 156 respectively.
- Every passage object has exactly title and text; no explicit genre field in these objects.
- All 847 are accepted by the current mobile parser and round-trip exactly to the original text. This is a parser check, not a native-device rendering check.
- 3,867 questions contain a passage reference. 240 written questions inherit a passage from the same subject/grade tap file, as specified in src/questions/import-written.ts. After mirroring that import resolution, no unresolved references and no unreferenced variants were found.
- Longest passage: 281 words; maximum 1,472 characters (not necessarily the same passage).
- 20 passages have a detected photo/picture description marker; this is a structural signal only. Two contain detected multi-text A/B markers; other multi-text patterns may exist.

## Candidate groups (not approved genres)

| Group               | Count |
| ------------------- | ----: |
| Drama/dialogue      |    30 |
| Story/narrative     |    60 |
| Newspaper           |    18 |
| Poetry              |    48 |
| Information         |    23 |
| Correspondence      |    17 |
| Other               |    85 |
| Unknown             |   564 |
| Conflicting signals |     2 |
| Total               |   847 |

Candidates use a deliberately conservative key/title/structure rule. Some key-derived candidates are misleading: t3-volksverhaal in Afrikaans FAL grade 4 is research notes about folktales, not necessarily a story. A weather map and persuasive letter have conflicting signals. The 566 unknown/conflicting rows require review; all candidates also require content review before production mapping. Other formats include advertisements, posters, recipes, tables, graphs, notices and forms. Do not force them into the six approved mockups.

## Drama first

Current mobile parser recognizes 5 scripts; 14 passages meet the audit's explicit play/toneel title plus cast-list rule. This includes the English short plays such as The Missing Lunchbox. A further 10 have cast markers but not the audit's explicit title pattern. Candidate dialogue and drama are not interchangeable: a conversational dialogue need not be staged as a play. Some plays use "(a play)", "(Toneel 1)", radio drama or other explicit labels outside the first rule. Review each proposed script using actual content and question set. The screenshot title occurs in several grades, so title alone is not a stable ID. Use source file + passage key + language + text hash for review and provenance. Preserve character names, dialogue, punctuation, stage directions, cast ordering and all questions exactly. Avoid assigning portraits based on names or introducing clues.

## R2–R6 implementation recommendation

1. R2: create reusable language-neutral decoration for drama first (curtains, masks, neutral cast/stage graphics), then remaining templates. Reuse the approved sign, foliage, existing category icons and fonts. Artwork must not introduce facts or answer cues. No text baked into graphics. Preserve originals.
2. Before R3: review the 14 explicit script candidates and other potential scripts individually, record approved mapping with source identifiers and content fingerprints. No automatic runtime use of candidate inventory. Unknown types use the existing neutral renderer. The current app receives title and text rather than a verified genre; investigate the existing DTO and decide whether a reviewed static mapping or an explicit server metadata addition is appropriate. Do not alter database schema/import or API without separate authorization.
3. Implement drama as a presentation-only renderer on the mobile branch after approval. Preserve existing scrolling and footer behavior; test real device before changing any scroll structure. Use typography and neutral visual structure first. Keep original text available and retain all assessment semantics. Repeat for other verified genres.
4. R4–R6: validate each category and grade range; preserve all content, answer keys, help, marking, progress and XP. Include both languages, unsupported formats, small screens, long passages and accessibility text. Distinguish supported teaching from independent assessment. No art that supplies answers; no invented bylines, dates, facts or diagrams. Do not treat passing parser tests as educational effectiveness or visual acceptance.

## Scope and limitations

This is a source inventory and candidate classification, not a completed manual classification or live data audit. No source passage, question, app code, marking, Learning Brain, database or deployment changed. The inventory workflow runs on a dedicated branch; no merge was performed. Existing general repository CI is separate from the inventory run.
