# A1.11 · Approved Penguin motion study

G3.10 artwork and classroom from wraggies-v3-mobile at 511976d813aac53abef1ab46a85e1c7ac8ef65f2. Register Penguin alongside the other teachers with A1.2 timing during future integration. Keep the single-teacher controller, roster, still classroom and review timeline outside learner builds.

## Performance notes for Claude

Place the 400-square artwork at (20,12) on a transparent 440 × 420 layer rendered at double density. The desktop review positions the layer at (72,234) with dimensions 371.8 × 354.9. Preserve the aspect ratio and resting flipper contact near local y 392. Respect the tablet portrait placement in teachers/penguin/layouts.json. Allow room for the headphones and the full flipper arc.

- The greeting pivots at the blue cuff near (334,255). The opposite flipper stays planted.
- At 2.30 s the eyes follow the extended flipper. At 4.65 s the gaze drops toward the pointing tip. Check these fixed directions against each authorised target.
- The lower bill slides under the upper bill by up to 16 artwork units. Keep the head, headphones and eyes independent of voice amplitude.
- At 6.60 s the head pivots about the flipper tip at (142,214) for a thoughtful lean.
- At 9.35 s the flipper rests over the heart while two nods and a slight tilt pivot near (187,246). At 11.60 s the flippers open beside the cheeks around (89,242) and (294,242). Return to a still encouraging pose at 13.25 s.

The silent film uses simulated speech beats and 120 ms transitions. Interactive review switches gestures immediately. Follow only the current authorised cue and narration ticket. Clear motion and speech on permission or teacher changes. Suppress coaching in independent assessments and unrevealed predictions. Guided predictions require explicitly targeted static cues. Respect mute and both reduced motion settings.

## Review and reproduce

Open Penguin.html locally. Device voice defaults to muted. Mouth motion during read-aloud depends on browser word events. Browser checks compare the upper head and headphone outline at five heights at the start of the greeting and cheer. Desk contact is checked within each gesture at 0, 320, 720, 1010 and 1400 ms. The voice test holds the explaining pose fixed and compares silent, open and muted frames. Physical-device, screen-reader, native audio and five-layout reviews remain outstanding. Inspect beak edges, flipper cuffs and headphone clearance on each device.

From A1.11 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Penguin.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.11/SHA256SUMS to verify sources and artwork.

[Approved Penguin film](Penguin.mp4)
