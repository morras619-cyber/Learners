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
//
// A1: the teacher is the shared LivingMascot (mobile/LivingMascot.js). `live` is the cue for
// Astra's A1.12 living animation (mobile/livingMascot/cue.cjs), null in independent assessment
// and whenever nothing may move; `reducedMotion`, `muted` and `narration` come from the player.
// The animation itself lives in LivingMascot and its layer, never in this file.
import React, { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { POSES, teacherArt } from "./teacherAssets";
import LivingMascot from "./LivingMascot";

const G = require("./g2-scene.json");
const { fillScreen } = require("./g2-fill.cjs");
const ART = {
  sky: require("./assets/workshop/treehouse.webp"),
  wood: require("./assets/adventure/wood.webp"),
  frame: require("./assets/premium/mission.png"),
  logo: require("./assets/brand/Wraggies-Wordmark.png"),
};
const FRAME_SIZE = { w: 760, h: 366 };
/** Where the neutral portrait sits in the teacher's slot (fractions of the slot). */
export const NEUTRAL = { left: 0.02, w: 0.96, h: 0.92 };
/** Founder, 21 December 2026: "the mascots should be taken a bit back", not cut off by the table.
 * The teacher is drawn a little smaller (bottom kept on the desk) and behind the desk lip, so the
 * pose's flat lower edge is hidden by the desk instead of sitting on top of it. The living layer
 * is inside the same box, so it stays exactly over the still. */
export const SET_BACK = 0.9;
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
function Teacher({ teacher, pose, box, event, motionAsset, live, reducedMotion, muted, narration }) {
  const art = teacherArt[teacher] ?? teacherArt.lion;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      testID="teacher"
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        transform: [{ translateY: (box.h * (1 - SET_BACK)) / 2 }, { scale: SET_BACK }],
      }}
    >
      {event && <View testID={`teacher-event-${event}`} />}
      {/* A1: the shared educational mascot (mobile/LivingMascot.js): the approved still pose or
          neutral portrait (head the same size as the poses, resting on the desk; G5.1A), and
          Astra's A1.12 living animation over it for the current authorised cue. */}
      <LivingMascot art={art} pose={POSES.includes(pose) ? pose : null} box={box} neutral={NEUTRAL} cue={live} reducedMotion={reducedMotion} muted={muted} narration={narration} />
      {motionAsset && (
        <Image key={String(event)} source={motionAsset.source} resizeMode="contain" testID={`motion-${event}`} style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h }} />
      )}
    </View>
  );
}

export default function G2Scene({ teacher = "lion", pose, event, motionAsset, live = null, reducedMotion = true, muted = true, narration = null, say, onSound, onExit, locale, children }) {
  const [screen, setScreen] = useState(null);
  const view = screen ? viewFor(screen.w, screen.h) : "phone-portrait";
  // The scene grows to the screen's shape (g2-fill.cjs), so there are no empty bands.
  const fit = screen ? fillScreen(geometry(view, teacher), screen.w, screen.h) : { g: geometry(view, teacher), k: 1 };
  const { g, k } = fit;
  const tailBelow = g.bubble.y + g.bubble.h < g.hero.y + g.hero.h * 0.45 && g.bubble.x < g.hero.x + g.hero.w * 0.6;
  const t = g.bubbleText;
  const af = locale === "af";
  const f = g.frame;
  return (
    <View style={s.outer} onLayout={(e) => setScreen({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} testID={`g2-${view}`}>
      {screen && (
        <Stage screen={screen} g={g} k={k}>
          <Image source={ART.sky} resizeMode="cover" blurRadius={2} style={[s.abs, box(g.sky)]} accessibilityIgnoresInvertColors />
          <Image source={ART.wood} resizeMode="cover" style={[s.abs, box(g.desk)]} />
          {/* The teacher stands behind the desk: the desk lip is drawn over the bottom of the pose. */}
          <Teacher teacher={teacher} pose={pose} box={g.hero} event={event} motionAsset={motionAsset} live={live} reducedMotion={reducedMotion} muted={muted} narration={narration} />
          <View style={[s.abs, box(g.lip), s.lip]}>
            <Image source={ART.wood} resizeMode="cover" style={{ position: "absolute", left: 0, top: 0, width: g.lip.w, height: g.lip.h }} />
          </View>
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
        </Stage>
      )}
    </View>
  );
}

/**
 * The scene, drawn at its design size (g.w x g.h) and fitted to the screen by k.
 *
 * Web (founder, 21 December 2026: "a constant brown line on the green board"): a scene shrunk
 * with a CSS transform is drawn by iPhone Safari in tiles that are then scaled, and the joins
 * between tiles can show as hairlines of whatever lies behind. CSS zoom lays the scene out at
 * the screen's own size instead, so there is nothing to join. Sizes measured inside the scene
 * (offsetWidth, which React Native Web's onLayout reads) stay in design units, as before.
 * Native keeps the transform; it does not draw in tiles.
 */
function Stage({ screen, g, k, children }) {
  const look = { overflow: "hidden", backgroundColor: "#995632" };
  if (Platform.OS === "web")
    return (
      <View style={{ position: "absolute", left: (screen.w - g.w * k) / 2, top: (screen.h - g.h * k) / 2, width: g.w * k, height: g.h * k, overflow: "hidden" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: g.w, height: g.h, zoom: k, ...look }}>{children}</View>
      </View>
    );
  return (
    <View style={{ position: "absolute", width: g.w, height: g.h, left: (screen.w - g.w) / 2, top: (screen.h - g.h) / 2, transform: [{ scale: k }], ...look }}>
      {children}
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
