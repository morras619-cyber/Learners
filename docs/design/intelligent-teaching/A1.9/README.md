# A1.9 · Approved Fox motion study

G3.8 artwork and teaching environment from wraggies-v3-mobile at 1a47d90779d4dca6f37abfb4c7ef40089bc59cc7. Register Fox alongside the other motion adapters with A1.2 timing during future integration. Keep the single-teacher fixture, review controls, film timeline and static classroom outside learner builds.

## Performance notes for Claude

Place the 400-square artwork at (20,12) on a transparent 440 × 420 layer at double density. The desktop preview places the layer at (72,234) with dimensions 371.8 × 354.9. Preserve aspect ratio and resting paw contact near local y 395. Respect the Fox-specific tablet portrait offset in teachers/fox/layouts.json.

- The greeting pivots at the teal cuff (315,281). A single ear flick around (107,104) runs from 450 to 830 ms with a peak rotation of 3.7 degrees. Keep the ear root covered and allow the ear to settle before explanation.
- At 2.30 s the open palm directs attention toward the board. At 4.65 s the eyes and paw point down. Check the fixed direction against the authorised target for each layout.
- At 6.60 s the head pivots about (130,216) to preserve fingertip contact during thought.
- At 9.35 s the thumbs-up accompanies two small nods. The head pivots near (196,253). At 11.60 s both paws lift in a short cheer. Hold the same outer head contour throughout the greeting and cheer. Return to a still encouraging pose at 13.25 s.

The silent film uses simulated speech beats and 120 ms pose transitions. Interactive review switches immediately. Use only the current authorised cue and narration ticket. Cancel queued speech and motion on teacher or permission changes. Keep independent assessments and unrevealed predictions free of coaching. Guided predictions require explicitly targeted static cues. Respect device and app reduced motion and mute.

## Review and reproduce

Open Fox.html and select a gesture. Voice defaults to muted. Mouth movement during read-aloud depends on browser word events. Browser tests compare head edges at five heights at the start of the greeting and cheer. The contact strip at the desk is checked within each gesture at 0, 320, 720, 1010 and 1400 ms. Review the ear base, cuff and muzzle on physical devices. Native voice timing, screen readers and all five responsive layouts still need testing.

From A1.9 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Fox.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.9/SHA256SUMS to verify sources and artwork.

[Approved Fox film](Fox.mp4)
