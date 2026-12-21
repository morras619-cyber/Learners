# A1.10 · Approved Rabbit motion study

G3.9 artwork and classroom from wraggies-v3-mobile at b44ff1b88d2b3deb86db313a9296131cae965abf. Register Rabbit alongside the other teachers with A1.2 timing during future integration. Keep this single-teacher controller, roster, fixed stage and film timeline outside learner builds.

## Performance notes for Claude

Place the 400-square artwork at (20,12) on a transparent 440 × 420 layer at double density. The desktop review places this layer at (72,234) with size 371.8 × 354.9. Preserve aspect ratio and resting paw contact near local y 395. Respect the tablet portrait placement in teachers/rabbit/layouts.json and keep both ear tips clear of the speech bubble.

- At 0 s the paw waves about (315,285). Ear roots pivot near (149,103) and (253,103). Start the ear movements at 290 and 430 ms, each lasting 660 ms. Let them settle completely before explanation. Never loop this accent.
- At 2.30 s the gaze shifts to the open palm. At 4.65 s the eyes and paw point down. Check these directions against each authorised target. Keep the incisors still during speech.
- At 6.60 s the head tips around the fingertip near (144,238). Keep the desk contact fixed.
- At 9.35 s two nods accompany the thumbs-up. The head pivots near (200,268). At 11.60 s the eyes close and the paws rise briefly. Return to a still encouraging pose at 13.25 s.

The silent film uses simulated speech beats and 120 ms pose transitions. Interactive cues switch immediately. Follow only the current authorised gesture and narration ticket. Cancel speech and motion on teacher or permission changes. Suppress coaching for independent assessments and unrevealed predictions. Guided predictions require explicitly targeted static cues. Respect mute and system and app reduced motion settings.

## Review and reproduce

Open Rabbit.html locally. Speech defaults to muted and mouth animation during read-aloud depends on browser word events. Browser tests compare the head edges at five heights at the start of the greeting and cheer. They compare desk contact pixels within each gesture at 0, 320, 720, 1010 and 1400 ms. Ear timing is checked independently with the head held still. Physical-device, native audio, screen reader and five-layout reviews are outstanding. Check the ear roots, collar and sleeve seams closely.

From A1.10 with Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run

    node pack.cjs ../Rabbit.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.10/SHA256SUMS to verify the sources and artwork.

[Approved Rabbit film](Rabbit.mp4)
