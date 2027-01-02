// A1.15 (founder, 22 December 2026): animated mascot teaching is part of the real app ("make
// animated mascot teaching the standard experience on supported devices"). This is its ONE
// release switch, and the cheap guards that decide "unsupported device" automatically (a drawing
// error or under 20 frames a second puts the still pose back). Pure: no React, no timers.
//
// Until the founder has verified the animation on their own phone, RELEASED stays false:
//   - ON in development (Expo's __DEV__) and in the private test environment, which runs the
//     same app with EXPO_PUBLIC_LIVING_MASCOT=1 (.github/workflows/test-environment.yml).
//   - OFF in store builds.
// After verification the release change is this one line: RELEASED = true
// (docs/mobile/release-checklist.md, "After founder verification"). EXPO_PUBLIC_LIVING_MASCOT=0
// still turns it off in any build, if ever needed.
const RELEASED = false;

/** Is the living layer on in this build? `flag` is EXPO_PUBLIC_LIVING_MASCOT, `dev` is __DEV__. */
function livingLayerOn({ flag, dev, released = RELEASED } = {}) {
  if (flag === "0") return false;
  if (flag === "1") return true;
  return released === true || dev === true;
}

/** Frames measured before judging the pace (about half a second at 60 fps). */
const PACE_FRAMES = 30;
/** ...or this much time, whichever comes first, so a very slow phone is judged within a gesture. */
const PACE_WINDOW_MS = 500;
/** A median gap above this (under 20 frames a second) reads as stutter on a phone: still pose. */
const SLOW_MEDIAN_MS = 50;

/**
 * Watches one gesture's frame times. `frame(now)` returns "slow" once, when the median gap is
 * over SLOW_MEDIAN_MS after PACE_FRAMES gaps or PACE_WINDOW_MS (at least 3 gaps), whichever
 * comes first; otherwise "ok". The first gap (image decode, first paint) is ignored, as a single
 * start-up hitch is not stutter.
 */
function createPaceGuard({ frames = PACE_FRAMES, windowMs = PACE_WINDOW_MS, slowMs = SLOW_MEDIAN_MS } = {}) {
  let last = null;
  let skipped = false;
  let judged = false;
  let spent = 0;
  const gaps = [];
  return {
    frame(now) {
      if (judged || !Number.isFinite(now)) return "ok";
      if (last != null) {
        if (!skipped) skipped = true;
        else {
          gaps.push(now - last);
          spent += now - last;
        }
      }
      last = now;
      if (gaps.length < frames && !(spent >= windowMs && gaps.length >= 3)) return "ok";
      judged = true;
      const sorted = [...gaps].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      return median > slowMs ? "slow" : "ok";
    },
  };
}

module.exports = { RELEASED, livingLayerOn, createPaceGuard, PACE_FRAMES, PACE_WINDOW_MS, SLOW_MEDIAN_MS };
