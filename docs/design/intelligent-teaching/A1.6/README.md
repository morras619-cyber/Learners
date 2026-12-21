# A1.6 · Approved Panda motion study

G3.5 artwork and classroom from wraggies-v3-mobile at d727b43afb5c575ad0abf19bfcd574d5b04a11f1. Use the Panda adapter with the A1.2 timing model during future integration. The included controller and roster are single-teacher fixtures. Keep them, the static stage and film sequence outside learner builds.

## Motion notes for Claude

Use a transparent 440 × 420 layer at double density. Place the 400-square artwork at (20,12). The desktop preview places the layer at (72,234) with dimensions 371.8 × 354.9. Scale uniformly with the teacher slot, keeping the resting paw at the desk near local y 395.

- At 0 s the raised paw pivots around (325,269) at the teal cuff. The other paw stays on the desk.
- At 2.30 s the palm opens and gaze turns toward the board. At 4.65 s the gaze drops toward the pointing paw. Only use this fixed direction where it matches the authorised target.
- At 6.60 s the thoughtful lean rotates around the elbow, keeping cheek and paw together.
- At 9.35 s the thumb rises. A slight listening tilt, peaking near 2.2 degrees, accompanies two nods.
- At 11.60 s a short cheer uses the same outer head contour as the greeting. The eyes close and the smile opens independently. Keep the glasses, cheeks, ears and hair together around (196,268). Never scale the head or torso for emphasis. Return to a still encouraging pose at 13.25 s.

The film uses simulated word timings and 120 ms dissolves. The interactive page switches gestures immediately. Schedule from current authorised cues alone. Cancel graphics and speech on frame or mode changes. Keep coaching out of independent assessments and unrevealed predictions. Guided predictions permit only explicitly targeted static cues. Respect mute and both reduced motion settings.

## Run the review

Open Panda.html and select a gesture. Device speech is muted by default. Mouth movement during read-aloud depends on browser word events. Native audio timing, screen readers, physical devices and all five responsive layouts still need review. Inspect the wrist, glasses and collar at native scale.

From A1.6 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Panda.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.6/SHA256SUMS to verify the sources and artwork.

[Approved Panda film](Panda.mp4)
