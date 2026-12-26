// A1.15 on phones (founder, 22 December 2026): Astra's living mascot on iPhone and Android, drawn
// with React Native Skia (founder-approved, no cost). Same props and the same guarantees as
// LiveLayer.web.js; only the drawing surface differs:
//   - Her rigs run UNCHANGED (adaptersNative.cjs is adapters.js wrapped, byte for byte) against
//     a Skia-backed canvas (skiaCanvas.cjs). Her controller and createMotion time everything,
//     including the damped jaw: with no real voice for the cue (the phone app reads nothing
//     aloud) the painted mouth stays, so there is no flapping.
//   - Each frame the rig is recorded as a Skia picture on the JavaScript thread and painted by
//     Skia on its own render thread at the phone's resolution. There is no Reanimated in the
//     app, so frames are timed by requestAnimationFrame, only while a gesture plays: nothing
//     runs between gestures, off screen (unmounted) or with the app in the background.
//   - It cancels on a new cue, unmount, the app going to the background, reduced motion or a
//     failed load. A drawing error, or a phone under 20 frames a second (switch.cjs), puts the
//     still pose back for the rest of the session. Nothing is stored.
//   - Images: only the selected teacher's six poses, decoded once; another teacher replaces them.
import React, { useEffect, useRef } from "react";
import { AppState, Image } from "react-native";
// Only the parts used (the Skia API and its picture view), not the whole library: about half the
// download. Same package and version as Expo Go (SDK 58: 2.14.0).
import "@shopify/react-native-skia/src/skia/NativeSetup";
import { Skia } from "@shopify/react-native-skia/src/skia/Skia";
import { SkiaPictureView } from "@shopify/react-native-skia/src/views/SkiaPictureView";

const LivingTeacher = require("./controller.js");
const { createSkiaDocument } = require("./skiaCanvas.cjs");
const bindAdapters = require("./adaptersNative.cjs");
const { cueKey } = require("./cue.cjs");
const { createPaceGuard } = require("./switch.cjs");
const { layerBox } = require("./geometry.cjs");

const SPEECH_TAIL_MS = 8000;
const SPEAKS = new Set(["welcoming", "explaining", "pointing", "encouraging"]);
const W = 704; // Astra's rig canvas (440 x 420 at 1.6)
const H = 672;

let rigLib = null;
const lib = () => (rigLib ??= bindAdapters(createSkiaDocument(Skia)));

/** Why the layer stopped for this session ("slow" or "draw-error"), or null while it may draw. */
let stopped = null;
export function fallbackReason() {
  return stopped;
}

let cached = null; // { teacher, promise }: the current teacher's six decoded poses
function load(teacher, art) {
  if (cached?.teacher !== teacher) {
    const promise = Promise.all(
      lib().names.map(async (pose) => {
        const src = Image.resolveAssetSource(art[pose]);
        const data = await Skia.Data.fromURI(src.uri);
        const img = Skia.Image.MakeImageFromEncoded(data);
        if (!img) throw Error("living mascot: picture failed to decode");
        return img;
      }),
    );
    promise.catch(() => {
      if (cached?.promise === promise) cached = null;
    });
    cached = { teacher, promise };
  }
  return cached.promise;
}

const empty = () => {
  const r = Skia.PictureRecorder();
  r.beginRecording(Skia.XYWHRect(0, 0, 1, 1));
  return r.finishRecordingAsPicture();
};

export default function LiveLayer({ cue, art, box, reducedMotion, systemReduced = false, muted, narration, onDrawing }) {
  const view = useRef(null);
  const rig = useRef(null); // { teacher, canvas, draw }
  const wipe = useRef(0);
  const L = layerBox(box.w, box.h);
  const size = useRef(L);
  useEffect(() => {
    size.current = L;
  });
  const key = `${cueKey(cue)}|${reducedMotion ? 1 : 0}|${systemReduced ? 1 : 0}|${muted ? 1 : 0}`;

  useEffect(() => {
    let raf = 0;
    let alive = true;
    const show = (picture) => {
      const v = view.current;
      if (!v) return;
      globalThis.SkiaViewApi?.setJsiProperty(v.nativeId, "picture", picture);
      v.redraw();
    };
    const { createMotion } = lib();
    const E = createMotion(() => {
      cancelAnimationFrame(raf);
      onDrawing?.(false);
      cancelAnimationFrame(wipe.current);
      // The still pose is back first; the layer is wiped two frames later (never a gap).
      wipe.current = requestAnimationFrame(() => {
        wipe.current = requestAnimationFrame(() => show(empty()));
      });
    });
    // After a drawing error or a slow phone: the still pose for the rest of the session.
    if (stopped) return undefined;
    const stop = (reason) => {
      stopped = reason;
      E.cancel();
    };
    let ticket = E.begin(cue);
    if (!ticket) return undefined;
    const prefs = { reducedMotion: reducedMotion === true, systemReduced: systemReduced === true, muted: muted === true };
    const first = E.sample(ticket, 0, prefs);
    if (!first || first.static) return () => E.cancel();
    const limit = LivingTeacher.duration[ticket.pose];
    const run = (t, from) => {
      let frames = 0;
      load(t.teacher, art).then(
        (imgs) => {
          if (!alive || !E.current(t)) return;
          if (rig.current?.teacher !== t.teacher) {
            const canvas = Object.assign(createSkiaDocument(Skia).createElement("canvas"), { width: W, height: H });
            rig.current = { teacher: t.teacher, canvas, draw: lib().adapters[t.teacher](canvas, imgs) };
          }
          const { canvas, draw } = rig.current;
          const start = performance.now() - from;
          const pace = createPaceGuard();
          const tick = (now) => {
            if (!E.current(t)) return;
            const ms = Math.max(0, now - start);
            const audio = narration ? narration.audio(cue.id, now, t) : null;
            const state = E.sample(t, ms, prefs, audio);
            // The gesture is over and nothing is being read: the still pose.
            if (!state || (state.settled && !audio?.playing) || ms > limit + SPEECH_TAIL_MS) return E.cancel();
            if (frames === 0) cancelAnimationFrame(wipe.current);
            try {
              draw(state);
              const { width, height } = size.current;
              const r = Skia.PictureRecorder();
              const c = r.beginRecording(Skia.XYWHRect(0, 0, width, height));
              c.scale(width / W, height / H);
              c.drawPicture(canvas.picture());
              show(r.finishRecordingAsPicture());
            } catch {
              return stop("draw-error");
            }
            if (pace.frame(now) === "slow") return stop("slow");
            // Hide the still only once Skia has had a frame to paint the first picture.
            if (++frames === 2) onDrawing?.(true);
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
    // Later words of the same frame wake the resting teacher for the mouth only (as on the web).
    const unlisten =
      narration?.listen && SPEAKS.has(ticket.pose)
        ? narration.listen((id) => {
            if (!alive || id !== cue.id || AppState.currentState !== "active" || E.current(ticket)) return;
            const again = E.begin(cue);
            if (!again) return;
            ticket = again;
            run(again, limit);
          })
        : null;
    const app = AppState.addEventListener("change", (s) => {
      if (s !== "active") E.cancel();
    });
    return () => {
      alive = false;
      unlisten?.();
      app.remove();
      E.cancel();
    };
    // `key` covers the cue and the preferences; art and narration are fixed per teacher/player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <SkiaPictureView
      ref={view}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      testID="living-mascot"
      style={{ position: "absolute", left: L.left, top: L.top, width: L.width, height: L.height }}
    />
  );
}
