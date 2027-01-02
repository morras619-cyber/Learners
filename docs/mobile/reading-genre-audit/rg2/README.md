# RG2A — Source verification and targeted genre decisions

Source commit: `8375f411d88026d97202217cf67f4137a64e2d54`. This is a checkpoint in RG2, not completion of the corpus-wide semantic review. No production or mobile runtime files modified.

## Completed

- Reopened all 38 language banks and reconciled all 847 passage records with RG1 source blob SHA, title, source key, language and exact linked question ID sets. All 3,867 question rows resolved; all 847 passage IDs and 3,867 question IDs are unique. No integrity errors.
- Computed SHA-256 of compact UTF-8 JSON `[title,text]` and compact UTF-8 JSON of the ordered array of `{source,question}` wrappers containing the complete linked question objects. The latter includes written-bank links and is deliberately distinct from the existing illustration importer question fingerprint. Each record stores the ordered question source paths and IDs. Do not sort/reformat source objects before hashing. All 31 registered artwork passage fingerprints matched. This checks source association, not visual appropriateness or image bytes.
- Scanned full source text for seven explicit structural cue types and linked prompts for a limited genre-question regex. 111 records have one or more structural cues; 18 have matching question cues. No incompatibilities were detected by these limited rules. Absence of a cue is not evidence of genre correctness. The five RG1 boundary cases were all examined again.
- Reviewed complete passages and linked prompt/answer representations for 19 targeted records (84 questions): the eight diaries, six original mixed records and five previously flagged cases. These are genre decisions only, not independent answer-marking or visual safety certification.

## Targeted changes

| Passage                             | Old proposed genre | Revised proposed genre | Reason                                                                                                                                                                        |
| ----------------------------------- | ------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The library that comes to you       | magazine           | information            | The written task calls it an article and separates main ideas from the writer's opinion. Publication medium is unspecified; do not invent a magazine, reporter or issue date. |
| From kitchen scraps to rich compost | instructions       | mixed                  | The written summary expects environmental context, compost benefits and the procedural steps. Preserve both functions.                                                        |
| Ná die reën                         | story              | description            | Description of conditions and consequences following rain; the questions test causes and effects, not a developed plot. A descriptive layout is preferable.                   |

## Mixed-text contract

The six original mixed records and compost text retain their full original text and linked question sets. Component metadata documents intended substructures, not rewritten content or separate IDs. Where paragraph ranges are supplied, indices are zero-based, inclusive, over the original `text.split("\\n\\n")`. Where labels are supplied, match exact source markers, preserving trailing signatures and all original text. Agenda is a component type, not a new primary genre. Do not render a comparison as only one of its components. Do not publish component visuals before the per-question answer-leak review.

## Diary contract

Seven personal diaries and one weather observation log. Confirmed personal vs observation format from source and question prompts. Do not invent greetings or dates. Preserve every entry; fix notebook ruling alignment before broad deployment. Portrait assets are optional and must not reveal answers. No change to existing diary runtime.

## Remaining work / release gate

828 records (3783 linked question rows) still need complete semantic classification review. Prior existing template approvals remain as they were; this audit does not grant new runtime eligibility. Some additional passages were read during cue extraction, but without a complete question review they remain pending. All records have `runtimeEligible: false` for this proposed metadata. This does not disable existing live templates. Before RG3, review remaining source passages and linked question sets (including choices, models and marking criteria as relevant), check subtypes, identify further composites, verify that genre labels and proposed visual features do not reveal answers, and freeze the ID/genre schema. Separate exam and lesson content remains out of scope.

## Reproduction contract

`node docs/mobile/reading-genre-audit/rg2/verify.cjs` verifies the source snapshot, coverage, identity uniqueness, exact question linkage and fingerprints using Node's standard crypto module. It is an independent reproducibility helper, not a semantic classifier. It was added after the connector-side audit and has not been executed in the repository runtime; the recorded counts come from the executed connector-side checks. No npm/Expo/CI success is claimed.

## Question sets refreshed on 1 January 2027 (#181)

Two `questionSetSha256` values follow accepted question changes; no passage, genre, subtype or question link changed, and the RG2C classification freeze is the same.

- `ENGFAL-G7-CORE-T4-GRAPH-EN`: question W2 lost its `closed` mark (#144).
- `AFRHL-G6-CORE-T3-FABEL-AF`: one wrong option now reads "Oumas" instead of "Ouma's".

## Content added after the freeze (1 January 2027, FD-0127 and FD-0129)

`later-additions.json` seals 21 new Afrikaans passages (56 questions) and 40 new questions on passages that were already registered. The frozen records were not edited. Claude classified the new passages; an independent genre review is still open, so they keep the existing reading renderer and are in no rollout. After adding language content, run `register-later-additions.cjs`, check the difference, and update the two counts in `verify.cjs`.
