// G5.1: Astra's approved G2 teaching scene in React Native, for the D1 review player. The boxes
// come from g2-scene.json, measured from the approved CSS by g2-geometry.cjs, for the five G2
// views; the scene is drawn on that view's artboard and scaled to fit the screen, as the G2
// review does. Layers, back to front: blurred treehouse, wooden desk and its lip, the teacher,
// the wordmark, the close button, the speech bubble with its read-aloud button, and the
// chalkboard (the mission frame drawn as a nine-part frame) holding the lesson.
//
// The teacher (G3 handover): a decorative, non-interactive layer, hidden from assistive
// technology, in one stable slot on the desk for every pose. The pose comes only from the
// authored lesson frame. `pose={null}` shows the neutral portrait: the player passes null for
// the later questions, so no expression or gesture can hint at an answer. Pose changes are
// immediate (no movement), so reduced motion needs nothing different.
//
// G5.1A: `event` is the authorised presentation event (presentation-events.cjs) and
// `motionAsset` an approved motion asset for it, if Astra's assets have been approved. The asset
// is drawn in the same slot over the still pose; without one (today, and always with reduced
// motion) the still pose shows. This file draws no animation of its own. The neutral portrait
// is now drawn at the same head size as the poses (founder decision), resting on the desk.
import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { POSES, teacherArt } from "./teacherAssets";

const G = require("./g2-scene.json");
const ART = {
  sky: require("./assets/workshop/treehouse.webp"),
  wood: require("./assets/adventure/wood.webp"),
  frame: require("./assets/premium/mission.png"),
  logo: require("./assets/brand/Wraggies-Wordmark.png"),
};
const FRAME_SIZE = { w: 760, h: 366 };
/** Where the neutral portrait sits in the teacher's slot (fractions of the slot). */
export const NEUTRAL = { left: 0.02, w: 0.96, h: 0.92 };
const CREAM = "#fff6e2";
const INK = "#093f3b";

/** The G2 view for a screen of this size (the five approved formats). */
export function viewFor(w, h) {
  if (w >= h) return h < 500 ? "phone-landscape" : w >= 1200 ? "desktop" : "tablet-landscape";
  return w < 600 ? "phone-portrait" : "tablet-portrait";
}

/** The boxes for one view and teacher: the G3 teacher layouts move the teacher and bubble. */
export function geometry(view, teacher) {
  const v = G.views[view];
  return { ...v, ...(G.teachers[teacher]?.[view] ?? {}) };
}

/** The mission frame as nine pieces (CSS border-image, "fill stretch"). */
function Frame({ w, h, b }) {
  const sl = G.frameSlice;
  const sx = [0, sl.l, FRAME_SIZE.w - sl.r, FRAME_SIZE.w];
  const sy = [0, sl.t, FRAME_SIZE.h - sl.b, FRAME_SIZE.h];
  const dx = [0, b.l, w - b.r, w];
  const dy = [0, b.t, h - b.b, h];
  const parts = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const sw = sx[i + 1] - sx[i];
      const sh = sy[j + 1] - sy[j];
      // Half a point of overlap hides hairline seams between pieces.
      const dw = dx[i + 1] - dx[i] + 0.5;
      const dh = dy[j + 1] - dy[j] + 0.5;
      parts.push(
        <View key={`${i}${j}`} style={{ position: "absolute", left: dx[i], top: dy[j], width: dw, height: dh, overflow: "hidden" }}>
          <Image
            source={ART.frame}
            resizeMode="stretch"
            style={{ position: "absolute", width: (FRAME_SIZE.w * dw) / sw, height: (FRAME_SIZE.h * dh) / sh, left: (-sx[i] * dw) / sw, top: (-sy[j] * dh) / sh }}
          />
        </View>,
      );
    }
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {parts}
    </View>
  );
}

/** Six poses stacked in one slot, only the current one visible, so changing pose never moves
 * the teacher or waits for a picture to load. */
function Teacher({ teacher, pose, box, event, motionAsset }) {
  const art = teacherArt[teacher] ?? teacherArt.lion;
  const neutral = !POSES.includes(pose);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      testID="teacher"
      style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h }}
    >
      {event && <View testID={`teacher-event-${event}`} />}
      {POSES.map((p) => (
        <Image key={p} source={art[p]} resizeMode="contain" testID={p === pose ? `pose-${p}` : undefined} style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h, opacity: p === pose ? 1 : 0 }} />
      ))}
      {/* The neutral model is a head-and-shoulders portrait. G5.1A (founder): drawn so the head
          is the same size as in the poses (measured on the lion: 0.96 of the slot's width), and
          resting on the desk like them. */}
      <Image
        source={art.neutral}
        resizeMode="contain"
        testID={neutral ? "pose-neutral" : undefined}
        style={{ position: "absolute", left: box.w * NEUTRAL.left, width: box.w * NEUTRAL.w, bottom: 0, height: box.h * NEUTRAL.h, opacity: neutral ? 1 : 0 }}
      />
      {motionAsset && (
        <Image key={String(event)} source={motionAsset.source} resizeMode="contain" testID={`motion-${event}`} style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h }} />
      )}
    </View>
  );
}

export default function G2Scene({ teacher = "lion", pose, event, motionAsset, say, onSound, onExit, locale, children }) {
  const [screen, setScreen] = useState(null);
  const view = screen ? viewFor(screen.w, screen.h) : "phone-portrait";
  const g = geometry(view, teacher);
  const k = screen ? Math.min(screen.w / g.w, screen.h / g.h) : 1;
  const tailBelow = g.bubble.y + g.bubble.h < g.hero.y + g.hero.h * 0.45 && g.bubble.x < g.hero.x + g.hero.w * 0.6;
  const t = g.bubbleText;
  const af = locale === "af";
  const f = g.frame;
  return (
    <View style={s.outer} onLayout={(e) => setScreen({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} testID={`g2-${view}`}>
      {screen && (
        <View
          style={{
            position: "absolute",
            width: g.w,
            height: g.h,
            left: (screen.w - g.w) / 2,
            top: (screen.h - g.h) / 2,
            transform: [{ scale: k }],
            overflow: "hidden",
            backgroundColor: "#995632",
          }}
        >
          <Image source={ART.sky} resizeMode="cover" blurRadius={2} style={[s.abs, box(g.sky)]} accessibilityIgnoresInvertColors />
          <Image source={ART.wood} resizeMode="cover" style={[s.abs, box(g.desk)]} />
          <View style={[s.abs, box(g.lip), s.lip]}>
            <Image source={ART.wood} resizeMode="cover" style={{ position: "absolute", left: 0, top: 0, width: g.lip.w, height: g.lip.h }} />
          </View>
          <Teacher teacher={teacher} pose={pose} box={g.hero} event={event} motionAsset={motionAsset} />
          <Image source={ART.logo} resizeMode="contain" style={[s.abs, box(g.logo)]} accessibilityLabel="Wraggies" />
          {onExit && (
            <Pressable onPress={onExit} accessibilityRole="button" accessibilityLabel={af ? "Maak toe" : "Close"} testID="exit" style={[s.abs, box(g.exit), s.round, s.cream]}>
              <Ionicons name="close" size={g.exit.w * 0.55} color={INK} />
            </Pressable>
          )}
          <View
            testID="say"
            style={[
              s.abs,
              s.bubble,
              {
                left: g.bubble.x,
                top: g.bubble.y,
                width: g.bubble.w,
                minHeight: g.bubble.h,
                borderRadius: t.radius,
                paddingTop: t.pad[0],
                paddingRight: t.pad[1],
                paddingBottom: t.pad[2],
                paddingLeft: t.pad[3],
              },
            ]}
          >
            <View
              style={[
                s.tail,
                tailBelow
                  ? { bottom: -9, left: Math.max(24, g.hero.x + g.hero.w * 0.5 - g.bubble.x), transform: [{ rotate: "45deg" }] }
                  : { left: -8, bottom: 30, transform: [{ rotate: "45deg" }] },
              ]}
            />
            <Text style={{ fontFamily: "Fredoka_600SemiBold", fontSize: t.size, lineHeight: t.line, color: INK, textAlign: "center" }}>{say}</Text>
            {onSound && (
              <Pressable
                testID="again"
                onPress={onSound}
                accessibilityRole="button"
                accessibilityLabel={af ? "Lees voor" : "Read aloud"}
                style={[s.round, s.sound, { width: g.sound.w, height: g.sound.h, right: g.bubble.x + g.bubble.w - g.sound.x - g.sound.w, bottom: -(g.sound.y + g.sound.h - g.bubble.y - g.bubble.h) }]}
              >
                <Ionicons name="volume-high" size={g.sound.w * 0.55} color="#ffffff" />
              </Pressable>
            )}
          </View>
          <View style={[s.abs, box(g.slate)]} testID="slate">
            <Frame w={g.slate.w} h={g.slate.h} b={f} />
            <View style={{ position: "absolute", left: f.l, top: f.t, right: f.r, bottom: f.b }}>{children({ view, w: g.slate.w - f.l - f.r, h: g.slate.h - f.t - f.b })}</View>
          </View>
        </View>
      )}
    </View>
  );
}

const box = (b) => ({ left: b.x, top: b.y, width: b.w, height: b.h });

const s = StyleSheet.create({
  outer: { flex: 1, backgroundColor: "#163e39", overflow: "hidden" },
  abs: { position: "absolute" },
  lip: { overflow: "hidden", borderTopWidth: 2, borderTopColor: "#ffc975", borderBottomWidth: 3, borderBottomColor: "#54250b99" },
  round: { borderRadius: 100, alignItems: "center", justifyContent: "center" },
  cream: { backgroundColor: "#fffbe9", borderBottomWidth: 3, borderBottomColor: "#d39d58" },
  bubble: { backgroundColor: CREAM, borderBottomWidth: 4, borderBottomColor: "#e6b576", justifyContent: "center" },
  tail: { position: "absolute", width: 22, height: 22, backgroundColor: CREAM },
  sound: { position: "absolute", backgroundColor: "#0a8f86", borderWidth: 2, borderColor: "#fff4db", borderBottomWidth: 4, borderBottomColor: "#074a41" },
});
