# RG3B.3 — Newspaper presentation candidate

Status: design candidate awaiting founder approval. Baseline: RG2C-v1 and the fully approved diary/poetry visual standard; source commit 5536cf9a059d8ff74c2dea5c0a39fd3d7d180efa.

## Inventory

| Language subject | Passages |
| --- | ---: |
| English Home Language | 11 |
| English First Additional Language | 8 |
| Afrikaans Home Language | 9 |
| Afrikaans First Additional Language | 7 |
| Total | 35 |

29 core-linked records and six written-only records; 120 core and 20 written question IDs (140 combined). Nine article_with_picture_description records and 26 unspecified subtypes. These counts do not change the frozen registry.

## Proposed presentation

Reuse the approved realistic open-book wooden board, ropes meeting the teal header, muted warm cream raised lettering, existing close/progress controls, diary-style teal/cream tabs and golden navigation CTA. Bilingual labels NEWSPAPER/KOERANT; fit the longer English label without distorting the board. Native interface and body remain Nunito Sans. Use neutral chrome when identifying the genre is assessed.

Only the reading surface changes: warm-white editorial paper, large left-aligned original headline, thin double teal rule, original byline only when supplied, consistent readable paragraphs. Use one column on phones rather than squeezing text into newspaper columns. No invented newspaper name, edition, date, byline, dateline, headline, summary, pull quote, photographs or facts. Preserve source punctuation, paragraph and inline newline structure. For an explicitly reviewed embedded headline/byline (e.g. Koerantberig), retain the original outer title and promote the existing embedded headline visually without duplicating or changing it. Do not bold individual answer-bearing body phrases. Source picture descriptions remain exact textual descriptions in a restrained caption panel, including brackets if present; do not generate an image as a substitute for assessed evidence. Review each visual cue and accessibility representation before activation, including byline/heading emphasis, source title prediction and photo questions.

## Representative examples inspected

| Passage ID | Source feature |
| --- | --- |
| ENGHL-G3-CORE-NEWS-EN | Short foundation-phase article; no invented byline |
| AFRHL-G4-CORE-T4-KOERANT2-AF | Original byline, dateline and unbracketed Foto description |
| ENGHL-G4-CORE-T4-BOTTLES-EN | Bracketed picture description and image-purpose question |
| AFRFAL-G6-CORE-T1-KOERANT-AF | Longer bilingual-subject example with byline and photo description |
| ENGHL-G6-CORE-T1-NEWS-EN | Longer report and fact/opinion questions |
| AFRHL-G7-CORE-T1-BERIG-AF | Embedded headline/byline and headline language question |
| AFRFAL-G4-WRITTEN-OPSOM-BOME-AF | Written-only summary; inspected separately, not included in tap prototype |

The standalone browser prototype reuses the prior textured board asset and shared CSS chrome, with muted lettering and six exact core source examples. Browser checks: all six reconstructed titles and text (including embedded newline and picture brackets), prompt and option counts, tab/selection/reread behavior and 320px width without horizontal overflow. Browser uses font fallback if Nunito Sans is unavailable; screenshots are full-page views, not native device captures. No account, grading or saved responses. Not deployed or integrated into the mobile app. The visual design is proposed, not approved.

## Next gates

Founder approval of the design, then native renderer pilot and real device verification. Review all 35 records and 140 linked questions before wider routing; keep written-only and separate exam paths explicit, not falsely counted as tap coverage. Maintain exact-source allowlist, lossless content reconstruction, existing marking and freeze verifier. No source/registry/asset/runtime changes in this phase. Full newspaper question-level review and visual inspection remain outstanding.
