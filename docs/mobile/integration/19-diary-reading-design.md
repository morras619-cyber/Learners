# Diary reading — approved visual direction (2026-12-15)

Status: native reader implemented; founder approved initial on-device notebook and wooden header. Portrait photo integration and final device review remain open.
Design references: Ayanda's Diary portrait notebook mockup (generation 51ec9aa6-6f58-4684-bc2a-c9d4381873e6) and landscape split mockup (6cff4efd-a53c-4834-86c6-beef52b91c6e). These are reference identifiers, not repository image assets.

## Approved design

- Keep existing teal progress/navigation shell and cream reading surface, with wooden genre sign, diary-and-pencil icon, DIARY / DAGBOEK live bilingual label.
- Cream ruled notebook, lavender cover, decorative spiral binding, deep teal title, distinct date and greeting, Nunito Sans for body. Date/greeting may use italic styling; no separate font dependency needed.
- Portrait: readable single-column notebook; small framed story-specific illustration beside text only when sufficient width, otherwise above/below paragraphs without obscuring text. Landscape/tablet: optional split notebook and illustration when sufficient usable width. Respect current app orientation policy; do not force landscape.
- Use actual source text, not text baked into generated images. Preserve original title, date, greeting, punctuation, line breaks and paragraph order, including excerpts. Mockup's shorter title and comma after greeting are design examples, not content changes.
- Decorative lines and binding must not obstruct text, reduce contrast or break under text scaling; support scroll, safe areas and accessible reading order.
- Preserve existing question tabs, return to reading, scroll memory, help, marking, XP and evidence rules.

## Implementation proposal

D1: audit exact diary passages across all language banks, record source/key/language, exact title/text and associated question IDs/prompts/formats. Initial two: Grade 4 ENGHL t1-diary (Sipho, three questions), ENGFAL t1-diary (Ayanda, three questions). Do not classify letters by Dear alone or guess genre from title. Use exact reviewed identities.
D2: create diaryPresentation.cjs, diaryReview.json, DiaryReading.js and bilingual diaryBoard chrome. Route diary before story and illustration-driven story fallback in readingPassage.cjs; preserve script/drama handling. Integrate in ReadingComprehension.js. Reuse illustration registry, and extract/export shared image component from StoryReading.js without disturbing importer-owned static BANNERS mapping. A diary image must not force the short-story layout. Keep missing-image fallback.
D3: create reusable diary sign/binding decorations (no baked passage text); keep previously approved Sipho art, generate and obtain separate approval for Ayanda standalone 2:1 image. Mockups are not delivery illustrations. Continue existing approved image importer with exact byte verification; diary rendering may use existing 2:1 images fitted without cropping.
D4: test exact round-trip, genre isolation, bilingual labels, all supported question formats, altered or unknown source fallback, illustration coexistence, small screens and text scale, image failures, navigation and no answer/XP/evidence changes. Run mobile tests, lint, iOS/Android exports and full CI; check actual phone preview before declaring visual acceptance.

No source/question changes, paid APIs, schema migration or production deployment are authorized by this design record. G4-03 visual approvals remain separate. Responsive adaptation and implementation sequence are proposed technical decisions, not separately approved screen variants.

## Founder-confirmed primary mockup (2026-12-15)

The portrait Ayanda's Diary notebook mockup is the canonical visual target for D3 and D4, confirmed again by the founder with an uploaded copy. The earlier landscape concept is secondary, not a replacement for the portrait target. Uploaded reference: 1199 × 1312 WebP, SHA-256 `9129840dcceb0add895c6325d140194d8939fdee1c97d33cf2dd9cc02f3aa674`. The reference bytes are not in the repository; this fingerprint identifies the supplied image.

Required visual hierarchy: teal progress bar; wooden diary-and-pencil sign with live bilingual label; foliage corners; centered deep-teal passage title above the notebook; purple notebook cover, layered cream paper, subtle rules, gold spiral rings down the left; distinct italic date and greeting; framed story artwork with paperclip where space permits. On narrow screens, adapt image placement and notebook decoration to avoid reducing text legibility or obscuring content. Preserve the exact source text and live navigation; do not render the mockup as a static screen. Decorative hearts are optional rather than a universal diary motif. D3 must use this portrait reference, with visual acceptance on device in D4.

## D4 portrait standard clarification

Founder confirmed the exact portrait reference again after seeing the live notebook. The textured illustrated wooden DIARY board establishes the quality standard for all wooden boards in future work, not an authorization to replace all current boards in this patch. The story-specific photograph belongs inside the notebook, beside the opening text on a normal-width phone, in a white portrait frame with pink clip. Use an approximately 4:5 viewport and a carefully reviewed crop of the existing source artwork; never alter passage wording or hide text. Remaining paragraphs use the full paper width. Narrow screens and larger text put the photograph inside the notebook below the text. The actual app and the local development preview share DiaryReading and the exact illustration registry. No preview-only asset substitution. Ayanda's standalone artwork approval and import remain separate; visual acceptance still requires a fresh device screenshot.
