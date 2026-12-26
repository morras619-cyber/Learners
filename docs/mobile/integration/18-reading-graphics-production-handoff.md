# Reading graphics — production handoff

Founder-approved asset groups 01–05, 14 December 2026. The standalone package Learners-reading-assets.zip has been prepared and inspected by ChatGPT. Binary transfer to GitHub is outstanding; this document does not imply the images are already committed.

## Package inventory

| Runtime filename      | Dimensions | Bytes  | Alpha                  |
| --------------------- | ---------- | ------ | ---------------------- |
| reading-sign.webp     | 1280 × 427 | 107274 | Yes                    |
| foliage-left.webp     | 640 × 468  | 54476  | Yes                    |
| foliage-right.webp    | 640 × 449  | 53200  | Yes                    |
| hint-bulb.webp        | 256 × 234  | 21632  | Yes                    |
| category-news.webp    | 384 × 344  | 32376  | Yes                    |
| category-poetry.webp  | 384 × 313  | 33490  | Yes                    |
| category-weather.webp | 368 × 384  | 28990  | Yes                    |
| category-story.webp   | 384 × 373  | 39524  | Yes                    |
| heritage-general.webp | 1279 × 720 | 278832 | No (full illustration) |

Total runtime bytes: 649794. Package also includes five unchanged PNG masters, latest approved reference mockup, manifest and placement README. Split assets were separated by component proximity, isolated faint alpha farther than 24 source pixels removed, padded and resized with Lanczos; all WebPs quality 90, alpha retained. All nine decoded successfully and visual contact sheet inspected on brand cream. No native-device verification yet.

## Claude implementation

Read the existing technical handover, creative charter, and 17-reading-comprehension-redesign.md. Receive ZIP from founder, inspect actual current branch, then place runtime assets in mobile/assets/reading/ on the agreed development branch. Keep originals/reference outside runtime. Do not add placeholders or invent missing binaries.

- Reading sign: contain without distortion; overlay localized existing title in Nunito Sans 800 within blank board (approx x 32–85%, y 36–73% of image; refine on device). Compact header, safe area, visible close/progress and draft notice. Never bake text into art.
- Foliage: independently positioned optional decorative footer corners, pointerEvents none; hide on tight layouts, never cover text/CTA/mascot.
- Hint bulb: 24–28dp beside localized Hint, minimum touch target 44–48dp. Preserve same permitted hint state, handler and evidence.
- Genre icons: 24–32dp, localized live label only for verified genre; omit if metadata absent. Do not infer or reveal answers.
- Heritage-general: depicts Table Mountain, not Polokwane, and not the described food table. Do not map to Erfenisdag passage or present as source photo. Reserve for suitable non-assessment cultural context. Retain existing source description.
- Use existing selected companion, not fixed mockup lion. Keep artwork secondary to readability and accessible font scaling.

Preserve current ReadingComprehension implementation, parser, all original stored passage/question/answer wording and order, marking, help, replay, Learning Brain and evidence. No database or production changes. Test long/short passages, both tabs, English/Afrikaans, safe areas, selection/submit/hint/resume, other activities. Review screenshots against approved mockup. Report exact changed files/commit, tests, limitations. Do not claim visual acceptance until founder/ChatGPT review. This is a graphical refinement, not an educational content revision.
