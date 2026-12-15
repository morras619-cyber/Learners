# Information illustration standard — founder approved 2026-12-15

- Exact production image dimensions: **600 × 480 pixels**, width × height.
- Aspect ratio: **5:4 landscape**. WebP. No baked-in caption, title, cream frame, or UI; the app renders these separately. Render with contain, never stretch or crop on-device.
- Art direction: consistent polished 3D educational artwork; source-faithful, age-appropriate, no unintended clues to linked questions.
- Use the registered passage ID (lowercase) as the artwork key and default file stem; the approved Baobab exception retains `information-baobab.webp`.
- Existing approved asset: `information-baobab.webp`, 99464 bytes, Git blob e52e90d01795f647273eb8ef6fdfbcd906d01251.
- Missing art: fixed 5:4 frame with “Coming soon” (English) / “Binnekort” (Afrikaans); display any existing source picture description without inventing a caption.
- Native frame geometry: content width = paper width minus 28 dp; side-by-side frame = floor((content width − 12 dp) × 0.46), bitmap width = frame width − 12 dp, bitmap height = round(bitmap width × 480/600). Stacked frame maximum 400 dp. Stack on narrow screens, larger text, and diagram/table layouts. The fixed asset dimensions are not device layout dimensions.
- Before enabling any new artwork in assessed reading, review linked questions for visual answer cues. Q4/Q7 of the Baobab pilot remain on existing delivery.

See the RG3B.4 design standard and frozen Information collection for source mapping.
