// A1.15 (founder, 22 December 2026: "Continue integrating the mascot animation and conduct
// appropriate device testing"). The one switch for Astra's living mascot layer, and the cheap
// guards that put the still pose back when the phone cannot keep up. Pure: no React, no timers.
//
// The switch is PREVIEW ONLY:
//   - ON in development (Expo's __DEV__: `expo start`, the review player, a development build),
//     and in the founder's private test environment, which sets EXPO_PUBLIC_LIVING_MASCOT=1
//     (.github/workflows/test-environment.yml).
//   - OFF everywhere else, including every store/production and preview build (eas.json sets
//     EXPO_PUBLIC_LIVING_MASCOT=0 there, and "0" always wins, even in development).
// Turning it on for real families is a founder decision after the device checklist
// (docs/review/mascot-a115/device-checklist.md).

/** Is the living layer allowed in this build? `flag` is EXPO_PUBLIC_LIVING_MASCOT, `dev` is __DEV__. */
function livingLayerOn({ flag, dev } = {}) {
  if (flag === "0") return false;
  if (flag === "1") return true;
  return dev === true;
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

module.exports = { livingLayerOn, createPaceGuard, PACE_FRAMES, PACE_WINDOW_MS, SLOW_MEDIAN_MS };
