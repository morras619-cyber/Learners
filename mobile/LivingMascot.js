// A1 (founder, 21 December 2026): the one educational mascot presentation component, for every
// teaching activity (Intelligent Teaching, practice, homework help, reading, subject lessons,
// educational games), all ten teachers, Grades 1-7, English and Afrikaans. NOT for the home
// screen or other non-teaching screens, whose approved mascot artwork stays as it is.
//
// It shows Astra's approved still pose (or the neutral portrait) and, over it, her A1.12 living
// animation for the current authorised cue (livingMascot/cue.cjs). It is presentation only: it
// never decides correctness, understanding, progress or help; the host passes a cue only from
// an authored frame, and no cue at all in independent assessment, so nothing moves there.
//   art        { neutral, welcoming, pointing, thinking, explaining, encouraging, celebrating }
//   pose       the authored pose, or null for the neutral portrait
//   box        { w, h } of the teacher's slot
//   neutral    { left, w, h } fractions placing the neutral portrait in the slot
//   cue        from cueFor(), or null
//   reducedMotion, muted, narration (livingMascot/narration.cjs)
// Decorative: hidden from assistive technology (the speech bubble carries the words).
import React, { useState } from "react";
import { Image } from "react-native";
import LiveLayer from "./livingMascot/LiveLayer";

export const STILL_POSES = ["welcoming", "pointing", "thinking", "explaining", "encouraging", "celebrating"];

// Founder decision, 21 December 2026: STILL POSES ONLY for now. While a teacher moves, Astra's
// A1.12 rigs paint a flat, smooth mouth over her detailed open-smile artwork, even when the
// teacher is silent, which reads as a glitch on a phone (all ten teachers). Her files are not
// ours to redraw, so the moving layer stays off until she supplies revised mouths. Everything
// behind it (cues, narration timing, cancelling) stays in place and tested; turning this back
// on is this one line, with the founder's approval.
export const LIVING_LAYER_ON = false;
const NEUTRAL = { left: 0.02, w: 0.96, h: 0.92 };

export default function LivingMascot({ art, pose, box, neutral = NEUTRAL, cue = null, reducedMotion = true, muted = true, narration = null }) {
  const [drawing, setDrawing] = useState(false);
  const still = STILL_POSES.includes(pose) ? pose : null;
  // A cue for another pose than the one shown is never drawn (the host passes both together).
  const live = LIVING_LAYER_ON && cue && still && cue.pose === still && !reducedMotion ? cue : null;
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
      {live && <LiveLayer cue={live} art={art} box={box} reducedMotion={reducedMotion} muted={muted} narration={narration} onDrawing={setDrawing} />}
    </>
  );
}
