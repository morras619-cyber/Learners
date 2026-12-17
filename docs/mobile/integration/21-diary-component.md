# D2 — Native diary reading component

Implemented on mobile development only. D1 reviewed registry is unchanged. No source text, questions, answer handling, storage, XP, or evidence rules changed.

- Exact reviewed title/text/question prompt/format matching, with unique match required.
- Personal and observation-log variants use native text, existing Nunito Sans, cream paper and lavender binding (simpler green binding for observation logs). All original lines, dates, greetings and signatures retained; no synthetic content.
- Existing bilingual reading/question tabs, progress, scrolling, submit, and illustration registry retained. Diary genre has priority over story fallback when diary presentation is enabled. Normal practice (including help) uses the same gate as normal illustrations; no-hints modes remain unchanged.
- Narrow screens keep a single column and place an optional illustration below text. Wider screens may split at 620dp usable width with ordinary font scaling. Large text forces one column. Image failures keep text visible.
- Existing wooden board is reused until D3 provides dedicated graphic assets. All decorative elements in this pass are native prototype styles, not final art.
- Grade 7 written diary question remains on the existing written path; no new written renderer or marking behavior in D2.
- Added source, round-trip, variant, false-positive, illustration-priority, geometry, bilingual and answer-contract tests. CI and on-device visual acceptance must be verified separately.
- D3: create dedicated sign/icon/binding assets, obtain standalone Ayanda art approval, and integrate G4-03. D4: complete device/CI visual validation.

The portrait illustration placement below the notebook rather than beside the text on narrow screens is a responsive design decision to protect legibility, not an exact replication of the mockup.
