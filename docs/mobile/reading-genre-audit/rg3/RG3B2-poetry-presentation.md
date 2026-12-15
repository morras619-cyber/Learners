# RG3B.2 — Poetry presentation candidate

Baseline: RG2C-v1; RG3A and RG3B.1 on learners-mobile-development. Design candidate only, awaiting founder approval.

## Inventory

82 poetry records, 343 core linked question IDs and 25 companion written question IDs (368 combined); English HL 26, English FAL 17, Afrikaans HL 24, Afrikaans FAL 15. Frozen subtypes: 73 unspecified, 3 song, 2 limerick, 2 typographic_poem, 1 verse_riddle, 1 incomplete_poem. Unspecified is not a new classification. No Grade 1 records in this frozen poetry subset.

## Candidate design

Use the established cream/teal/gold brand, Nunito Sans, a premium wooden poetry sign with quill and ink, an uncluttered warm-white poem sheet and restrained gold ornament. Preserve native text and original title. Left-align source lines, keep original stanza separation and intentional spaces, punctuation, capitalisation, indentation and ellipses. No added line numbers, rhyme colours, syllable splits, rhythm marks, thematic scene art or artificial indentation. Wrap long lines naturally rather than shrinking or clipping; maintain source line boundaries and distinguish soft wrapping where necessary. Preserve original question/reading tabs, help and marking behaviour when eventually implemented. Use a neutral reading header where the genre or subtype is assessed; omit category icon as well when it would supply the answer. No audio or music until separately reviewed. A riddle must never show the solution in imagery, accessibility labels or decoration.

Existing artwork located: mobile/assets/reading/category-poetry.webp and mobile/assets/reading/reading-sign.webp. Existing ReadingComprehension.js uses generic reading for poetry; no approved dedicated poetry renderer found. The standalone browser mockup uses provisional vector quill, CSS wood and fallback typography, not actual native assets; the eventual native preview must reuse approved production artwork and Nunito Sans. Mockup is not an Expo build or a runtime approval.

## Representative real-content examples inspected

| Passage ID | Title | Key design check |
| --- | --- | --- |
| ENGHL-G4-CORE-T3-POEM-EN | My Gogo's Garden | Two stanzas; no picture or highlighted rhyming words; no inferred mood |
| AFRHL-G4-CORE-T2-GEDIG-AF | Reën op die sinkdak | Three stanzas, refrain and original punctuation/diacritics; source has a possible typo `nek lê` which remains untouched pending content review |
| ENGHL-G7-CORE-T1-WIND-EN | Poem: Wind in the Karoo | Preserve literal `s l o w l y` and isolated lines; no metaphor imagery |
| ENGHL-G3-CORE-RIDDLE-EN | What am I? | Neutral treatment; no answer image |
| ENGFAL-G5-CORE-T2-RAIN-EN | Rain on the Tin Roof (the last line is missing) | Preserve literal ellipsis and never supply the missing line |
| ENGHL-G4-CORE-T2-LIMERICK-EN | A Limerick | Preserve actual five lines; do not invent short-line indentation |
| AFRFAL-G4-CORE-T2-LIED-AF | Die reën kom | Preserve refrain, original verse lines and language; no music or highlighted repetition |

Core source question prompts and options were inspected for these seven records. This does not constitute review of all 368 linked questions or companion written answers. Existing City Night and Ma se stem flags remain open. No original source, grading, registry, art, or runtime files modified.

## Approval and implementation gates

1. Founder approves visual candidate, then native preview with actual artwork, bilingual headings and real source text.
2. Validate exact round-trip preservation, typography, narrow width, font scaling, stanza separation, original source line/word spacing and question-level answer leakage. Inspect all 82 passages and 368 linked IDs before expanded routing; written and exam paths remain separate.
3. Integrate approved renderer into actual mobile app using conservative identity and per-question approval, not title inference. Verify registry freeze, regression tests and device screenshots. General repository CI formatting issue remains open. No merge or deployment.

Standalone local HTML design prototype includes the seven samples and read/question tabs; browser smoke checks completed (sample selection, stanza counts, meaningful spaces, incomplete ending, option selection, tab switching and 320px overflow). No marking, account or persistence. Native visual testing not performed.

## Founder correction — shared diary visual standard

The founder rejected the first poetry candidate's inconsistent board and buttons. The approved Ayanda diary is the mandatory baseline for common reading UI across genres, not an optional inspiration. Reuse the shared native ReadingComprehension chrome (teal selected tabs, cream inactive tabs, 40dp tab height, 14dp tab corners, 18dp tab surround; golden CTA with 56dp minimum height, 18dp corners, no added bottom bevel; shared confirmation and reread behavior; original progress and close controls). Retain Nunito Sans and established palette. Genre-specific content surfaces may differ, but common controls must not be redesigned per genre. Use authentic 3D wood-grain artwork with warm orange-brown beveled wood, gold fasteners and the diary's visual proportions, not a CSS imitation. The existing shared reading sign artwork is used in the revised standalone browser preview with a live bilingual label; it is not the identical baked diary sign, which contains a diary-specific label and emblem. A dedicated poetry board, if needed, must match the approved diary material and shape before native visual approval. The revised prototype remains unapproved and non-production; no runtime changes. Browser tests passed for the revised controls, bilingual sample switching, poem whitespace, incomplete ending and 320px width.

## Founder refinement — header attachment and lettering

Founder approved the revised shared diary-standard layout, with two corrections: raise the wooden sign until its suspension ropes meet the teal progress header (no cream gap), and match the diary sign's bold raised cream display lettering with dimensional brown shadow. This applies to future reading genre signs as well. Body and control typography remains Nunito Sans. The refined HTML preview uses a 7px upward shift at 390px width (5px on narrow screens) and a heavy display-font approximation of the baked diary lettering; the exact original font is not established. Preserve the rest of the approved interface. Native integration and exact asset typography remain pending. Browser check at 390px verified header contact visually, original typographic poem spacing and question navigation. No runtime or source changes.
