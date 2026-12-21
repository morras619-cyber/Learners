# A1.7 · Approved Owl motion study

G3.6 artwork and classroom from wraggies-v3-mobile at 6e10769008c0c8281eeb477e636aba984208ed0d. Register Owl with the A1.2 timing model alongside the other teachers during future integration. The included roster and controller are single-teacher fixtures. Keep these, the review controls, fixed classroom and timeline outside learner builds.

## Performance notes for Claude

Place the 400-square artwork at (20,12) on a transparent 440 × 420 layer at double density. The desktop preview places this layer at (72,234) with dimensions 371.8 × 354.9. Scale uniformly and keep the resting wing near local y 383 on the desk.

- At 0 s the raised wing pivots at (277,283). Keep the resting feathers planted.
- At 2.30 s the open wing and gaze direct attention to the board. At 4.65 s the wing tip points down. Check each direction against the authorised target at every breakpoint.
- At 6.60 s the thoughtful lean pivots near the desk, preserving wing and cheek contact.
- At 9.35 s a wing rests over the heart while the head tips gently and nods.
- At 11.60 s the wing pivots at (85,280) and (297,280) open outward with the short cheer. At 13.25 s the teacher returns to a still encouraging pose.

The greeting and cheer share the same head outline and pivot (193,241). Move the lower beak behind the upper bill. Keep the glasses and feather tufts together, with no head scaling. The browser check compares left and right edges at five heights at the start of both poses. Inspect movement separately, especially where the wings meet the sleeves.

Only the silent film uses simulated speech beats and 120 ms dissolves. Interactive cues replace one another immediately. Clear speech and motion on cancellation, teacher changes and restricted modes. Independent assessments and unrevealed predictions receive no coaching. Guided predictions require explicitly authorised static targets. Respect mute and both reduced motion settings.

## Review and reproduce

Open Owl.html and choose a gesture. Speech defaults to muted. Browser read-aloud depends on device voice and word event support. Native voice timing, screen readers, physical devices and the five responsive layouts still need review.

From A1.7 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Owl.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.7/SHA256SUMS to verify sources and artwork.

[Approved Owl film](Owl.mp4)
