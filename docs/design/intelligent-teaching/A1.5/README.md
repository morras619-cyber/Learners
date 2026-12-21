# A1.5 · Approved Zebra motion study

The A1.2 timing model drives the approved G3.4 Zebra artwork. The classroom and source artwork come from wraggies-v3-mobile at fd7a7306de4201b51a85d5d9290ccd831a67fec1. This review uses a Zebra-only controller and roster. Register the adapter alongside the other teachers during future integration. Keep the review controls, fixed stage and demo timing outside learner builds.

## Animation notes for Claude

Draw the 400 × 400 artwork at (20,12) on a transparent 440 × 420 layer at double resolution. The desktop preview places this layer at (72,234) with dimensions 371.8 × 354.9. Scale uniformly from the resting hand and torso baseline near y 394. Check desk contact and target alignment in all five layouts.

- At 0 s the hand pivots around the cuff at (312,279). A single ear flick starts at 450 ms, peaks near 4.5 degrees and settles at 870 ms. It never loops.
- At 2.30 s the palm opens. At 4.65 s the eyes and pointing hand direct attention downward. Use these poses only where the authorised target matches the fixed gaze and gesture.
- At 6.60 s the thinking pose keeps the hand against the cheek. At 9.35 s two small nods accompany the thumbs-up.
- At 11.60 s the teacher cheers briefly, then settles at 13.25 s. The greeting and cheer use the same head silhouette and pivot (199,265). The eyes and mouth change independently. Never rescale the muzzle or stripes to convey excitement.

The silent film uses simulated speech beats and 120 ms transitions. Its timeline is for comparison only. The interactive page replaces cues immediately. Use the current authorised narration ticket for mouth movement. Clear pending speech and graphics on cancellation or mode changes. Suppress coaching in independent assessments and unrevealed predictions. Guided predictions allow only explicitly permitted static cues. Preserve mute, system and app reduced motion. Leave mathematical decisions to the shared system.

## Review

Open Zebra.html locally and select a gesture. Device speech is muted by default. Mouth motion depends on word timing support. Physical-device, screen reader, device speech and five-layout checks remain outstanding. Check the ear root, cuff and collar at native resolution before integration.

With Node, Python Playwright, Chromium at /usr/bin/chromium and FFmpeg with libx264 installed, run these commands from A1.5.

    node pack.cjs ../Zebra.html
    python3 check.py
    python3 movie.py export

From intelligent-teaching run sha256sum -c A1.5/SHA256SUMS.

[Approved Zebra film](Zebra.mp4)
