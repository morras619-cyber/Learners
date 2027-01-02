# Learners — approved reading graphics package

The five founder-approved PNG masters are preserved in `originals/`. `runtime/` contains nine independently usable WebP files, about 650 KB total. `manifest.json` records exact dimensions, sizes and transparency. `references/` contains the latest approved visual mockup (not a runtime asset).

## Handoff to Claude

Place only the runtime WebP files under `mobile/assets/reading/` on the agreed development branch. Store masters and reference separately outside the runtime bundle. Use static local image imports; no new paid APIs. Preserve the existing ReadingComprehension screen, passage parser, content, option order, marking, help and evidence rules. Follow docs/mobile/integration/17-reading-comprehension-redesign.md and the creative charter.

- `reading-sign.webp`: 1280×427; contain, preserve aspect ratio. Overlay localized live Nunito Sans 800 text in the blank wooden area (approximately x=32–85%, y=36–73% of the image; tune on device). No text baked in. Keep compact header, visible progress/close controls and draft notice. Allow text scaling or wrapping without covering book.
- `foliage-left.webp`, `foliage-right.webp`: decorative bottom corners, independent contain sizing; place behind controls in optional footer, pointerEvents none, hide when space is constrained; never obscure passage, selected mascot or button.
- `hint-bulb.webp`: 24–28 logical dp beside existing localized Hint label, 44–48dp minimum touch area. Only render when help is permitted; same existing hint callback and evidence handling.
- `category-news.webp`, `category-poetry.webp`, `category-weather.webp`, `category-story.webp`: neutral genre icons, approximately 24–32dp alongside localized genre labels only when known from reliable existing metadata. No inference from title/length. If genre unknown omit label/icon. Review icons for contextual answer cues; omit where necessary.
- `heritage-general.webp`: **general Heritage illustration only**. It depicts Table Mountain, not Polokwane, and lacks the article's food table. Do not map it to the Erfenisdag passage, present it as an actual photograph, or use as assessed source evidence. Use only in a suitable non-assessment cultural context after review. Preserve the original passage description until accurate illustration is approved.

Use the approved child-selected mascot assets already in the app, not the fixed lion from the mockup. Keep decoration responsive and secondary to reading. No new content or generated answer options. Match mockup aesthetics but retain safe areas, accessible font scaling, complete passage, functional tab restoration and existing rules. Compare actual screenshots in EN/AF, both tabs, short/long passage and small/large screens; test existing submit, hint, replay and unaffected activities. Report exact commit and tests, outstanding differences and device evidence. No production deployment or database changes authorized.

Preparation: original bytes copied unchanged; composite sheets separated by opaque-component proximity, faint isolated alpha pixels farther than 24 source pixels removed for split assets only; 8px transparent padding before downsampling; resized with Lanczos and WebP quality 90, alpha retained. Visual contact sheet checked on cream. Device rendering and educational suitability not certified by file checks.
