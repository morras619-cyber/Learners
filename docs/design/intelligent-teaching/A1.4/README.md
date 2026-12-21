# A1.4 · Approved Lion motion study

The G3.3 Lion uses the A1.2 timing model with an isolated Lion-only review controller. The source artwork and stage come from wraggies-v3-mobile at 40280690ac9ebf1e53af257b86074b045bed1ed5. Keep this package outside learner builds. In future, register Lion alongside Rhino and Elephant. Never replace the complete roster with this fixture.

## Performance notes for Claude

Use a 400 × 400 artwork space with origin (20,12) on a 440 × 420 transparent layer rendered at double density. The desktop capture positions the layer at (72,234) with size 371.8 × 354.9. Scale uniformly with the teacher slot. The resting paws sit on the desktop around local y 392. Recheck pointing alignment and desk contact at every breakpoint.

- At 0 s the greeting pivots the paw at the blue cuff (323,259). Keep the other paw planted.
- At 2.30 s the open palm introduces the explanation. The glasses, ears and mane follow the head pivot at (196,263). Eyelids use the closed-eye celebration artwork. Mouth movement follows simulated syllables in the silent film. Browser speech depends on device word events.
- At 4.65 s the gaze drops and the paw points. The drawing has a fixed direction. Only use it with a compatible authorised target.
- At 6.60 s the thinking pose leans from the desk, keeping paw and cheek together.
- At 9.35 s two small nods reinforce the thumbs-up. At 11.60 s a brief cheer ends in a still encouraging pose at 13.25 s.

The timeline and 120 ms dissolves belong to the film only. Interactive cues replace one another immediately. Cancel old drawing and speech on any change of teacher, permissions or frame. Suppress coaching during independent work and unrevealed predictions. Explicitly permitted guided predictions remain static. Respect mute and both reduced motion settings. No educational decisions belong in the renderer.

## Review and checks

Open Lion.html locally. Choose each pose and interrupt it by switching modes. The device voice is optional and muted by default. This desktop preview needs physical phone, screen reader, native audio timing and five-layout review. Inspect the cuff and muzzle masks at high magnification before integration.

From A1.4 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Lion.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.4/SHA256SUMS.

[Approved Lion film](Lion.mp4)
