# A1.8 · Approved Giraffe motion study

G3.7 artwork and classroom from wraggies-v3-mobile at 0f3696766617afe505429873bbe5dbdf088e45da. For future integration, register Giraffe alongside the other teachers using A1.2 timing. Keep this single-teacher roster, controller, stage and film timeline confined to review.

## Motion notes for Claude

Place the 400-square artwork at (20,12) on a 440 × 420 transparent layer at double density. The desktop preview positions it at (72,234) with dimensions 371.8 × 354.9. Scale uniformly. Preserve clearance above the horns and desk contact near local y 395.

- At 0 s the greeting pivots around the cuff at (291,260). Keep the opposite hand planted.
- At 2.30 s the gaze moves to the board. At 4.65 s the hand points down. Use these fixed directions only with compatible authorised targets.
- At 6.60 s the head leans around the fingertip near (149,207). Keep the elbow and neck base still.
- At 9.35 s the thumbs-up accompanies a small listening tilt and two nods. Rotate the neck about (190,288) near the collar and the head about (196,222) near the jaw. Keep spots, glasses and hair registered. Never stretch the neck.
- At 11.60 s the fists lift briefly. Return to a still encouraging pose at 13.25 s.

The film uses simulated speech beats and 120 ms transitions. The interactive page replaces gestures immediately. Follow only current authorised narration and gestures. Cancel pending speech and drawing on teacher or permission changes. Suppress coaching during independent assessments and unrevealed predictions. Guided predictions allow explicitly targeted static cues only. Respect mute and both reduced motion settings.

## Review

Open Giraffe.html locally. Voice defaults to muted. Read-aloud animation depends on browser word events. The browser checks compare the head edges at five heights at the start of the greeting and cheer. They also compare the desk contact strip within each pose at 0, 320, 720, 1010 and 1400 ms. Inspect the collar, fingertip and wrist in motion. Physical devices, native speech, screen readers and all five responsive layouts still need review.

From A1.8 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Giraffe.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.8/SHA256SUMS to verify sources and artwork.

[Approved Giraffe film](Giraffe.mp4)
