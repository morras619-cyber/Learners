// A1: the web renderer for Astra's living mascot, now her founder-approved A1.15 motion (task
// 365). It draws her rigs (adapters.js, copied unchanged) over the still pose, timed and
// permitted only by her controller (controller.js, unchanged since A1.12) through her A1.15
// createMotion, which adds the damped jaw: the painted mouth stays whenever no real voice is
// playing for the current cue. Native apps use LiveLayer.js (still poses). Mounted only while
// LIVING_LAYER_ON (mobile/LivingMascot.js) is on: preview only (livingMascot/switch.cjs).
//
// What it guarantees (A1.12 README and the A1 brief):
//   - It moves only for a current authorised cue. A new cue, a cleared cue, unmounting, the page
//     being hidden, reduced motion or a failed image load cancels the animation, its timer and
//     any image load still in flight (each await is checked against the current ticket).
//   - The still pose stays on screen until the first frame is drawn, and comes back when the
//     gesture ends, so the child never sees a gap or a jump. With reduced motion nothing is
//     drawn at all.
//   - The mouth moves only while the device is actually reading this cue's words (narration),
//     including numbers said aloud later in the same frame, which wake the resting teacher.
//   - Images: only the selected teacher's six poses, decoded once and cached for the session.
//   - Still fallback (A1.15 device testing, 22 December 2026): if the rig throws while drawing
//     (for example a lost graphics context) or the phone cannot keep up (switch.cjs: a median
//     under 20 frames a second over the first half second), the still pose comes back and stays
//     for the rest of the session. A failed image load cancels that cue (as before).
/* global document, window, Image */
import React, { useEffect, useRef } from "react";
import { getAssetByID } from "react-native-web/dist/modules/AssetRegistry";

const LivingTeacher = require("./controller.js");
const { adapters, names, createMotion } = require("./adapters.js");
const { cueKey } = require("./cue.cjs");
const { createPaceGuard } = require("./switch.cjs");

/** Why the layer stopped for this session ("slow" or "draw-error"), or null while it may draw. */
let stopped = null;
export function fallbackReason() {
  return stopped;
}

/** Longest a cue may keep drawing for its narration after the gesture ends (ms). */
const SPEECH_TAIL_MS = 8000;
/** The poses whose mouth Astra's controller moves with speech. */
const SPEAKS = new Set(["welcoming", "explaining", "pointing", "encouraging"]);

/** A bundled image (require() id, { uri } or a string) as a URL the browser can load. */
export function uriOf(source) {
  if (source == null) return null;
  if (typeof source === "string") return source;
  if (typeof source === "object" && typeof source.uri === "string") return source.uri;
  if (typeof source === "number") {
    const a = getAssetByID(source);
    if (!a) return null;
    const scale = a.scales?.includes(1) || !a.scales?.length ? "" : `@${a.scales[0]}x`;
    return `${a.httpServerLocation}/${a.name}${scale}.${a.type}`;
  }
  return null;
}

const cache = new Map(); // teacher -> Promise<HTMLImageElement[]> in library.poses order
function load(teacher, art) {
  if (!cache.has(teacher)) {
    const p = Promise.all(
      names.map(async (pose) => {
        const img = new Image();
        img.src = uriOf(art[pose]);
        await img.decode();
        return img;
      }),
    );
    p.catch(() => cache.delete(teacher));
    cache.set(teacher, p);
  }
  return cache.get(teacher);
}

/** The 880 x 840 rig layer over a still pose drawn "contain" in a w x h box. */
export function layerBox(w, h) {
  const d = Math.min(w, h);
  const s = d / 400;
  return { left: (w - d) / 2 - 20 * s, top: (h - d) / 2 - 12 * s, width: 440 * s, height: 420 * s };
}

export default function LiveLayer({ cue, art, box, reducedMotion, systemReduced = false, muted, narration, onDrawing }) {
  const canvas = useRef(null);
  const rig = useRef(null); // { teacher, el, draw }: bound once per teacher
  const wipe = useRef(0); // a pending clear of the layer, after the still pose is back
  const key = `${cueKey(cue)}|${reducedMotion ? 1 : 0}|${systemReduced ? 1 : 0}|${muted ? 1 : 0}`;

  useEffect(() => {
    let raf = 0;
    let alive = true;
    // One controller per cue: clearing cancels the frame timer and brings the still pose back.
    // The layer is wiped two frames later, once the still is on screen again, so there is never
    // a frame with no teacher. `onDrawing` is the host's state setter (stable).
    const E = createMotion(
      () => {
        cancelAnimationFrame(raf);
        onDrawing?.(false);
        cancelAnimationFrame(wipe.current);
        wipe.current = requestAnimationFrame(() => {
          wipe.current = requestAnimationFrame(() => {
            const el = canvas.current;
            el?.getContext("2d")?.clearRect(0, 0, el.width, el.height);
          });
        });
      },
    );
    // After a drawing error or a slow phone: the still pose for the rest of the session. The
    // reason is left on the canvas for testing.
    if (stopped) {
      canvas.current?.setAttribute("data-fallback", stopped);
      return undefined;
    }
    const stop = (reason) => {
      stopped = reason;
      canvas.current?.setAttribute("data-fallback", reason);
      E.cancel();
    };
    let ticket = E.begin(cue);
    if (!ticket) return undefined;
    const prefs = { reducedMotion: reducedMotion === true, systemReduced: systemReduced === true, muted: muted === true };
    const first = E.sample(ticket, 0, prefs);
    if (!first || first.static) return () => E.cancel();
    const limit = LivingTeacher.duration[ticket.pose];
    // Draws `t` from `from` ms into the gesture until the gesture is over and nothing of this
    // frame is being read; then the still pose comes back.
    const run = (t, from) => {
      let shown = false;
      load(t.teacher, art).then(
        (imgs) => {
          const el = canvas.current;
          if (!alive || !E.current(t) || !el) return;
          if (rig.current?.teacher !== t.teacher || rig.current.el !== el) rig.current = { teacher: t.teacher, el, draw: adapters[t.teacher](el, imgs) };
          const draw = rig.current.draw;
          const start = performance.now() - from;
          const pace = createPaceGuard();
          const tick = (now) => {
            if (!E.current(t)) return;
            const ms = Math.max(0, now - start);
            const audio = narration ? narration.audio(cue.id, now, t) : null;
            const state = E.sample(t, ms, prefs, audio);
            // The gesture is over (a cheer ends itself) and nothing is being read: the still pose.
            if (!state || (state.settled && !audio?.playing) || ms > limit + SPEECH_TAIL_MS) return E.cancel();
            if (!shown) cancelAnimationFrame(wipe.current); // a new cue draws over the old layer
            try {
              draw(state);
            } catch {
              return stop("draw-error");
            }
            if (pace.frame(now) === "slow") return stop("slow");
            if (!shown) {
              shown = true;
              onDrawing?.(true);
            }
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        },
        () => {
          if (E.current(t)) E.cancel();
        },
      );
    };
    run(ticket, 0);
    // A1.2 (founder, 21 December 2026: the mouth stopped while counting aloud). Later words of
    // the SAME authored frame (the numbers said as the child counts, a replayed digit) wake the
    // resting teacher for the mouth only: the body stays at the gesture's resting end, so a tap
    // never replays a gesture. Only poses that speak (Astra's controller) wake.
    const unlisten =
      narration?.listen && SPEAKS.has(ticket.pose)
        ? narration.listen((id) => {
            if (!alive || id !== cue.id || document.hidden || E.current(ticket)) return;
            const again = E.begin(cue);
            if (!again) return;
            ticket = again;
            run(again, limit);
          })
        : null;
    const hide = () => document.hidden && E.cancel();
    const leave = () => {
      alive = false;
      E.cancel();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      alive = false;
      unlisten?.();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      E.cancel();
    };
    // `key` covers the cue and the preferences; art and narration are fixed per teacher/player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const L = layerBox(box.w, box.h);
  return (
    <canvas
      ref={canvas}
      width={880}
      height={840}
      aria-hidden="true"
      data-testid="living-mascot"
      data-cue={cue ? `${cue.pose}:${cue.mode}` : "none"}
      style={{ position: "absolute", left: L.left, top: L.top, width: L.width, height: L.height, pointerEvents: "none" }}
    />
  );
}
