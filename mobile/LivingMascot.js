// A1 (founder, 21 December 2026): the one educational mascot presentation component, for every
// teaching activity (Intelligent Teaching, practice, homework help, reading, subject lessons,
// educational games), all ten teachers, Grades 1-7, English and Afrikaans. NOT for the home
// screen or other non-teaching screens, whose approved mascot artwork stays as it is.
//
// It shows Astra's approved still pose (or the neutral portrait) and, over it, her A1.15 living
// animation for the current authorised cue (livingMascot/cue.cjs): a browser canvas on the web,
// React Native Skia on iPhone and Android (livingMascot/LiveLayer.js), the same rig code on both. It is presentation only: it
// never decides correctness, understanding, progress or help; the host passes a cue only from
// an authored frame, and no cue at all in independent assessment, so nothing moves there.
//   art        { neutral, welcoming, pointing, thinking, explaining, encouraging, celebrating }
//   pose       the authored pose, or null for the neutral portrait
//   box        { w, h } of the teacher's slot
//   neutral    { left, w, h } fractions placing the neutral portrait in the slot
//   cue        from cueFor(), or null
//   reducedMotion, muted, narration (livingMascot/narration.cjs)
// Decorative: hidden from assistive technology (the speech bubble carries the words).
import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Image } from "react-native";
const { livingLayerOn } = require("./livingMascot/switch.cjs");

export const STILL_POSES = ["welcoming", "pointing", "thinking", "explaining", "encouraging", "celebrating"];

// Founder decision, 21 December 2026: still poses only, because Astra's A1.12 rigs painted a flat
// mouth over her artwork. Her A1.15 rigs (founder-approved motion, 22 December 2026) keep the
// painted mouth whenever no real voice is playing, and the founder made animated mascot teaching
// part of the real app (iPhone and Android with React Native Skia). One release switch
// (livingMascot/switch.cjs): on in development and in the private test environment, off in
// store builds until the founder has checked it on their own phone
// (docs/review/mascot-a115/device-checklist.md); then `RELEASED = true` there.
export const LIVING_LAYER_ON = livingLayerOn({
  flag: process.env.EXPO_PUBLIC_LIVING_MASCOT,
  dev: typeof __DEV__ !== "undefined" && __DEV__ === true,
});

/**
 * The phone's own "Reduce motion" setting (iOS Accessibility, Android "Remove animations",
 * a browser's prefers-reduced-motion). Reads as reduced until the phone has answered, so a
 * gesture never starts and then stops. Only asked while the living layer is allowed.
 */
export function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (!LIVING_LAYER_ON) return undefined;
    let live = true;
    let changed = false;
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v) => {
      changed = true;
      if (live) setReduced(v !== false);
    });
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => {
        if (live && !changed) setReduced(v !== false);
      })
      .catch(() => {});
    return () => {
      live = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}
const NEUTRAL = { left: 0.02, w: 0.96, h: 0.92 };

// The moving layer is loaded only when the switch is on. If it cannot load (for example a phone
// app without Skia), the still pose stays: the static fallback.
function loadLayer() {
  try {
    return require("./livingMascot/LiveLayer").default ?? null;
  } catch {
    return null;
  }
}
const LiveLayer = LIVING_LAYER_ON ? loadLayer() : null;

export default function LivingMascot({ art, pose, box, neutral = NEUTRAL, cue = null, reducedMotion = true, muted = true, narration = null }) {
  const [drawing, setDrawing] = useState(false);
  const systemReduced = useSystemReducedMotion();
  const still = STILL_POSES.includes(pose) ? pose : null;
  // A cue for another pose than the one shown is never drawn (the host passes both together).
  // The host's reduced motion and the phone's own setting both mean the still pose only.
  const calm = reducedMotion || systemReduced;
  const live = LiveLayer && cue && still && cue.pose === still && !calm ? cue : null;
  const hideStill = drawing && live != null;
  return (
    <>
      {STILL_POSES.map((p) => (
        <Image
          key={p}
          source={art[p]}
          resizeMode="contain"
          testID={p === still ? `pose-${p}` : undefined}
          style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h, opacity: p === still && !hideStill ? 1 : 0 }}
        />
      ))}
      <Image
        source={art.neutral}
        resizeMode="contain"
        testID={still ? undefined : "pose-neutral"}
        style={{ position: "absolute", left: box.w * neutral.left, width: box.w * neutral.w, bottom: 0, height: box.h * neutral.h, opacity: still ? 0 : 1 }}
      />
      {live && <LiveLayer cue={live} art={art} box={box} reducedMotion={calm} systemReduced={systemReduced} muted={muted} narration={narration} onDrawing={setDrawing} />}
    </>
  );
}
