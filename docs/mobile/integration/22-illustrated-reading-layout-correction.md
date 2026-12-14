# Illustrated reading layout correction

Founder device feedback: oversized whitespace above and below the banner, progress/header and fixed footer offscreen, cream rather than inset white reading card. Reference: founder's third screenshot, with compact header, teal active tab, inset white article, left-aligned title, tightly spaced full-width banner and paragraphs, full-width gold footer. No genre badge. Actual images and text unchanged.

Fix: measure LiveLearner's outer ScrollView viewport and bound the live reading screen to it without remounting the learning centre. Keep the existing non-reading practice and checkup scroll behaviour; use the inner reading and question ScrollViews. Numeric banner width/height calculated from measured frame, gutters, card padding and border (390dp frame -> 332 x 166dp). Compact 16/23 Nunito Sans body, 23/29 title, 10dp spacing, white card and compact text header; all ten illustrated stories use the same style. Other genre visuals retained. No new API or marking/XP changes. First screenshot shows artwork mapping correct; layout fix requires fresh device acceptance, not claimed from code alone.

Preview requested using existing development workflow. Automated tests cover geometry and viewport wiring; actual iPhone acceptance remains necessary.
