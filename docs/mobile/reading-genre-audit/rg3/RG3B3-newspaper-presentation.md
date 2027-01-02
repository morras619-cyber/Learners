# RG3B.3 — Newspaper presentation candidate

Status: original browser candidate rejected; founder reference governs redesign (see correction below). Baseline: RG2C-v1 and the fully approved diary/poetry visual standard; source commit 5536cf9a059d8ff74c2dea5c0a39fd3d7d180efa.

## Inventory

| Language subject                    | Passages |
| ----------------------------------- | -------: |
| English Home Language               |       11 |
| English First Additional Language   |        8 |
| Afrikaans Home Language             |        9 |
| Afrikaans First Additional Language |        7 |
| Total                               |       35 |

29 core-linked records and six written-only records; 120 core and 20 written question IDs (140 combined). Nine article_with_picture_description records and 26 unspecified subtypes. These counts do not change the frozen registry.

## Proposed presentation

Reuse the approved realistic open-book wooden board, ropes meeting the teal header, muted warm cream raised lettering, existing close/progress controls, diary-style teal/cream tabs and golden navigation CTA. Bilingual labels NEWSPAPER/KOERANT; fit the longer English label without distorting the board. Native interface and body remain Nunito Sans. Use neutral chrome when identifying the genre is assessed.

Only the reading surface changes: warm-white editorial paper, large left-aligned original headline, thin double teal rule, original byline only when supplied, consistent readable paragraphs. Use one column on phones rather than squeezing text into newspaper columns. No invented newspaper name, edition, date, byline, dateline, headline, summary, pull quote, photographs or facts. Preserve source punctuation, paragraph and inline newline structure. For an explicitly reviewed embedded headline/byline (e.g. Koerantberig), retain the original outer title and promote the existing embedded headline visually without duplicating or changing it. Do not bold individual answer-bearing body phrases. Source picture descriptions remain exact textual descriptions in a restrained caption panel, including brackets if present; do not generate an image as a substitute for assessed evidence. Review each visual cue and accessibility representation before activation, including byline/heading emphasis, source title prediction and photo questions.

## Representative examples inspected

| Passage ID                      | Source feature                                                            |
| ------------------------------- | ------------------------------------------------------------------------- |
| ENGHL-G3-CORE-NEWS-EN           | Short foundation-phase article; no invented byline                        |
| AFRHL-G4-CORE-T4-KOERANT2-AF    | Original byline, dateline and unbracketed Foto description                |
| ENGHL-G4-CORE-T4-BOTTLES-EN     | Bracketed picture description and image-purpose question                  |
| AFRFAL-G6-CORE-T1-KOERANT-AF    | Longer bilingual-subject example with byline and photo description        |
| ENGHL-G6-CORE-T1-NEWS-EN        | Longer report and fact/opinion questions                                  |
| AFRHL-G7-CORE-T1-BERIG-AF       | Embedded headline/byline and headline language question                   |
| AFRFAL-G4-WRITTEN-OPSOM-BOME-AF | Written-only summary; inspected separately, not included in tap prototype |

The standalone browser prototype reuses the prior textured board asset and shared CSS chrome, with muted lettering and six exact core source examples. Browser checks: all six reconstructed titles and text (including embedded newline and picture brackets), prompt and option counts, tab/selection/reread behavior and 320px width without horizontal overflow. Browser uses font fallback if Nunito Sans is unavailable; screenshots are full-page views, not native device captures. No account, grading or saved responses. Not deployed or integrated into the mobile app. The visual design is proposed, not approved.

## Next gates

Founder approval of the design, then native renderer pilot and real device verification. Review all 35 records and 140 linked questions before wider routing; keep written-only and separate exam paths explicit, not falsely counted as tap coverage. Maintain exact-source allowlist, lossless content reconstruction, existing marking and freeze verifier. No source/registry/asset/runtime changes in this phase. Full newspaper question-level review and visual inspection remain outstanding.

## Founder correction — authoritative newspaper visual reference (2026-12-15)

**The previous browser candidate is rejected. Do not implement it.** The founder re-supplied the original illustrated newspaper mockup (IMG_3740.jpeg, 1096 × 1290, conversation attachment) and explicitly requires that design, not a simplified editorial/text card. This correction supersedes the proposed presentation above, including the blanket single-column and text-only picture policies. The original reference is the visual acceptance target; the image itself has not been copied into this repository.

Required visual hierarchy from the supplied reference:

- Existing teal progress/close header; rich, dimensional green foliage immediately below it, framing the warm realistic wooden sign.
- Distinct raised newspaper icon (folded newspaper with NEWS masthead) on the left of the sign, brass studs, thick raised lettering matching the approved muted-cream diary/poetry finish; no generic open-book emblem.
- Large centered dark-teal Nunito Sans headline, generous but controlled spacing; beneath it a compact centered publication/date metadata row with calendar icon and separator where those fields actually exist in the source. No invented publication, date or facts in live curriculum.
- Thin understated divider, warm cream paper, softly rounded outer card, subtle dimensional shading. Article text in a readable left-aligned column beside a substantial right-hand, portrait-oriented, rounded and cream-framed illustration rendered in the polished 3D animated Learners style. The illustration is a primary design element, not a small icon or placeholder. The source reference shows roughly equal text/image widths and a prominent image of children cleaning a park.
- Preserve established functional reading/question navigation and CTA outside the article surface; the reference crop does not show these controls. They must not compete visually with the article.
- Responsive behavior: preserve the paired layout when width and text scale permit; if necessary, reflow at narrow widths/accessibility sizes rather than shrink text illegibly. The exact threshold needs device validation. No generic text-only design substituted for the intended visual experience.

Illustrations must be passage-specific, with review against the actual source and associated questions, including existing picture descriptions. Do not add facts, dates, headlines, or answer-revealing cues that are not justified by the source; when a picture is itself assessed, verify faithful representation and accessible original description. Hold any unapproved or unsafe image/question combination on its existing delivery until resolved; do not claim the design is complete with missing illustrations. The example article in the reference is a visual sample, not authorization to add its fictional copy to the frozen question bank. Preserve source order, title, byline and marking. All 35 passages and 140 question IDs remain in scope for review. Native implementation has not started. Next deliverable is a high-fidelity reference-matched mockup with real curriculum content and its matching illustration, followed by founder visual acceptance and native integration.

## Founder visual approval and native pilot — 2026-12-15

The founder approved the rendered real Grade 4 English Home Language article “Learners turn old bottles into a garden” with the reference-matched newspaper sign, foliage, centered headline and large framed garden illustration. The native pilot component, exact source allowlist (four questions), preview menu entry and tests are implemented. The native text retains the original byline and the full literal source caption including brackets. It omits the duplicate location metadata from the mockup (MTHATHA is already in the body and is assessed by Q5); no invented date or publication. On regular phone widths the first two paragraphs sit beside the photo and subsequent paragraphs flow full-width; wider displays keep all five alongside; narrow/large-text displays stack. Device visual acceptance of this responsive implementation remains outstanding.

Two exact image crops were prepared from the approved mockup locally. GitHub connector cannot directly upload local binary files in this session, so the checked-in asset manifest is intentionally disabled until those two files are uploaded and static requires are set. This prevents a degraded visual or a broken bundler. Live routing and preview are gated by both assets. Only the bottle-garden article is in the pilot, not the other 34. No production deployment or source/marking/freeze change.

## Founder shared-board correction and activation

Founder instructed that the diary visual standard governs all boards; no separate newspaper board upload. Founder uploaded `newspaper-bottle-garden.webp` (Git blob 68fda4e14ea80cbd90b57f886641f3b1e58fd5aa, 116164 bytes, 546×656); visually inspected against the approved mockup. Activated the pilot via the static artwork require. Native newspaper header reuses the approved poetry sign component (same dimensions, muted cream raised native lettering and lift), the diary foliage and the existing 3D newspaper category icon as a decorative overlay. The diary artwork has baked-in DIARY/DAGBOEK labels; this shared-sign composite avoids a second wood asset but is not pixel-identical to the baked diary sign or the generated newspaper mockup. The icon contains a small generic South African scene, is not part of the article and is hidden from accessibility. Device review must confirm overlay coverage and no confusing visual cues. The original newspaper design remains the quality benchmark. Registered the exact new asset in the inventory test and kept other restricted category graphics unused. Four pilot question routes now enabled in ordinary assisted practice, one no-login preview sample. No other newspaper passages or marking logic changed. The earlier full mobile validation failed only on the old inventory assertion, which now explicitly verifies the new folder and exact uploaded bytes. Final CI and device verification pending.

## Native iPhone feedback — image-fit correction

Founder approved the wooden board in the actual Expo preview screenshot (IMG_3742.webp). Do not alter the shared board, foliage, lettering or icon. Founder rejected the image fit: the photograph overflowed the right edge and was cropped/oversized, leaving excessive blank space alongside text. The previous percentage-width / aspect-ratio image with cover was replaced with explicit bounded frame, bitmap width and bitmap height in native points using the original 546:656 ratio and contain. Use measured paper width capped by available frame width; subtract paper padding/border, row gap and picture padding/border. No image cropping or replacement. At phone widths that can accommodate readable columns, only the opening paragraph sits beside the framed illustration and the remaining paragraphs flow full-width; wide screens can keep five alongside. Narrow or large-text screens stack the framed image before body paragraphs (byline remains first). Geometry tests cover 11 widths and three font scales. Actual native screenshot confirmation still required; no claim that numeric tests alone prove rendered fit. Source text, caption and marking unchanged. No other genre header changes.

## Founder second device feedback — editorial flow and metadata

Founder approved the improved full-image fit but identified excessive white space under the first paragraph, literal [Picture: ...] caption and missing location row. The approved board, artwork, navigation and full-image contain geometry remain unchanged. Native text now uses measured line heights and actual picture-frame height to fill the left column before continuing at full width; the source is split only at a word boundary, with exact source reconstruction and a two-paragraph fallback if native line strings are unavailable. The title remains in the reading scroll. Original author and source-derived dateline are displayed together with icons and a divider; MTHATHA remains in its original body location, as requested in the mockup. Caption renders only the existing description in italic, without the structural brackets/label, which remain in the source and round-trip model. These are presentation changes only. The location emphasis is now explicitly approved by founder request; no new location, date or answer invented. Native visual re-verification required.

## Founder acceptance and collection rollout — 2026-12-15

Founder approved actual iPhone newspaper screen (IMG_3747.webp) and explicitly approved placeholder rollout for all newspapers. The board, text flow, source-derived metadata, caption, image containment and shared chrome are the frozen visual standard. No new artwork was generated. All 35 source records are registered; 29 core-linked passages are enabled in ordinary supported mobile practice (110/120 core questions); 10 questions retain existing delivery because of explicit prediction/structural-assessment constraints. 20 written questions remain on their existing separate path; all six written-only records have a native visual preview with their real writing prompt, without pretending to implement marking. All 35 have no-login preview entries. Existing source captions (9) are displayed even when illustration is pending. Metadata may be absent; never invent it. Embedded original headline/byline and initial/end caption formats are handled; original raw parts reconstruct the exact stored passage. All other images display localized Coming soon/Binnekort in the same reserved 546 × 656 px portrait WebP aspect ratio. Native dimensions scale proportionally, not a fixed number of screen points. The manifest records 35 exact filenames and statuses. No source/marking/registry change or production deployment. Device verification of the expanded collection and full CI still pending.

## Final founder acceptance — 2026-12-15

Founder explicitly approved the complete expanded newspaper preview in Expo Go after the 35-passage rollout (preview run 49563553049, request commit 1b10f0b6f2decc69eb2633236cbfe2d4c7784efd). RG3B.3 visual template and placeholder rollout accepted. Mobile validation run 49563553073 and reading presentation verification run 49563552972 passed. Lock the approved shared wooden header, source-derived metadata, adaptive text flow, full-image frame and clean caption treatment. Artwork contract remains portrait WebP 546 × 656 px (273:328), with exact filenames and statuses in mobile/assets/reading/newspaper/illustration-manifest.json. One approved illustration and 34 placeholders; artwork completion remains outstanding, and six written-only passages have visual previews rather than newly implemented written-answer delivery. Ten core questions retain existing delivery for assessment safeguards. No production deployment, marking or frozen source changes. Founder acceptance is not a claim of independent device inspection of each passage. Further artwork must preserve the approved layout.
