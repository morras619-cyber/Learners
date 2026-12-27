// The Sketchbook look on the phone (founder, 24 December 2026: "It needs to look like 1 solid
// platform"; docs/design/visual-direction.md). The colours, sizes and tilts are the website's
// (src/components/sketch/sketch.module.css); the pictures are its own files (sketchIcons.json and
// assets/sketch, kept identical by src/components/sketch/phone-art.test.ts).
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Defs, Line, Path, Pattern, Rect, SvgXml } from "react-native-svg";
import { useLearningMotion } from "./LearningMotion";
const { notes: NOTE_PATHS, subjects: SUBJECT_ICONS } = require("./sketchIcons.json");
const { columnsFor, labelSize } = require("./sketchHome.cjs");

export const INK = "#105b56";
export const INK_SOFT = "#2f5f5b";
export const PAPER = "#fffdf6";
const NOTE_COLOURS = ["#bfe6df", "#ffe2b0", "#ddd8fb", "#f8d0c8", "#ffffff", "#fff1bf"];
const PINS = ["#e98270", INK, "#ffb84d"];
const BLACK = "NunitoSans_800ExtraBold";

/** The child's grade group ("young", "middle", "senior") while the server's intelligent home is on:
 *  every page then has this one look, sized for the group (LE1.08). False with the switch off. */
export const SketchLook = createContext(false);
export const useSketch = () => useContext(SketchLook);

/** Squared paper behind a page. */
export function Paper() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" accessible={false}>
        <Defs>
          <Pattern id="squares" width="28" height="28" patternUnits="userSpaceOnUse">
            <Path d="M28 0H0V28" fill="none" stroke={INK} strokeOpacity="0.07" strokeWidth="2" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={PAPER} />
        <Rect width="100%" height="100%" fill="url(#squares)" />
      </Svg>
    </View>
  );
}

/** The one main message: a lined note with a red margin line and a strip of tape. */
export function Taped({ children, compact = false }) {
  const calm = useSketch() === "senior";
  return (
    <View
      style={[s.taped, compact && s.tapedCompact, !calm && { transform: [{ rotate: "-0.6deg" }] }]}
    >
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { overflow: "hidden", borderRadius: 4 }]}
      >
        <Svg width="100%" height="100%" accessible={false}>
          <Defs>
            <Pattern id="lines" width="32" height="32" patternUnits="userSpaceOnUse">
              <Line x1="0" y1="31.5" x2="32" y2="31.5" stroke={INK} strokeOpacity="0.1" />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#lines)" />
          <Rect x="22" width="2" height="100%" fill="#e98270" fillOpacity="0.7" />
        </Svg>
      </View>
      {!calm && <View pointerEvents="none" style={s.tape} />}
      {children}
    </View>
  );
}

/** The ink buttons: "go" is the one main action, "other" an equally clear plain choice. */
export function InkButton({
  label,
  name,
  onPress,
  disabled,
  other = false,
  arrow = false,
}) {
  const big = useSketch() === "young";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        big && { minHeight: 64 },
        other ? s.other : s.go,
        pressed && (other ? s.sunk : s.pushed),
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[s.buttonText, big && { fontSize: 22 }, !other && { color: "#fff" }]}>
        {label}
        {arrow ? " →" : ""}
      </Text>
    </Pressable>
  );
}

/** The dashed button at the top of a page. */
export function DashedButton({ label, name, onPress, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.dashed, pressed && s.sunk]}
    >
      <Text style={s.dashedText}>{label}</Text>
    </Pressable>
  );
}

export function PageTitle({ children, picture }) {
  const senior = useSketch() === "senior";
  return (
    <View style={s.titleRow}>
      {picture}
      <Text
        accessibilityRole="header"
        style={[s.title, senior && { fontSize: 26, lineHeight: 30 }]}
      >
        {children}
      </Text>
    </View>
  );
}
export const Heading = ({ children }) => (
  <Text accessibilityRole="header" style={s.heading}>
    {children}
  </Text>
);

/** The short "Prototype" word; the whole notice is its name and stands at the foot of the page. */
export const PrototypeWord = ({ word, notice }) => (
  <View accessible accessibilityLabel={notice} style={s.prototype}>
    <Text style={s.prototypeText}>{word}</Text>
  </View>
);
export const PrototypeNotice = ({ children }) => (
  <View style={s.notice}>
    <Text style={s.noticeText}>{children}</Text>
  </View>
);

export function SubjectPicture({ code, size = 44 }) {
  const xml = Object.hasOwn(SUBJECT_ICONS, code) ? SUBJECT_ICONS[code] : SUBJECT_ICONS.ENGHL;
  return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
}
export const DestinationPicture = ({ index, size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path
      d={NOTE_PATHS[index]}
      fill="none"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Pinned sticky notes, two to a row on a phone. */
export function NoteGrid({ children, six = false }) {
  const { width, fontScale } = useWindowDimensions();
  const columns = columnsFor(width, fontScale, six);
  return (
    <View style={s.grid}>
      {React.Children.toArray(children).map((child, i) => (
        <View
          key={child.key ?? i}
          style={{
            width: `${100 / columns}%`,
            paddingHorizontal: 7,
            paddingVertical: 11,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

/** One note. Tapped, it wiggles on its pin and then does its job; with less movement, at once. */
export function StickyNote({
  index,
  label,
  name,
  note,
  badge,
  picture,
  onPress,
  disabled,
  short = false,
}) {
  const motion = useLearningMotion();
  const [turn] = useState(() => new Animated.Value(0));
  const [room, setRoom] = useState(0);
  const grades = useSketch();
  const big = grades === "young";
  const flat = grades === "senior";
  const tilt = flat ? 0 : index % 2 ? 1.5 : -1.5;
  const size = labelSize(label, room, big ? 20 : flat ? 16 : 17);
  const press = () => {
    if (!motion) return onPress();
    turn.setValue(0);
    Animated.timing(turn, {
      toValue: 1,
      duration: 280,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => finished && onPress());
  };
  const rotate = turn.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [tilt, tilt - 5, tilt + 4, tilt - 2, tilt].map((d) => `${d}deg`),
  });
  return (
    <Animated.View
      style={[s.noteHolder, { transform: [{ rotate: motion ? rotate : `${tilt}deg` }] }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name ?? label}
        disabled={disabled}
        onPress={press}
        style={({ pressed }) => [
          s.note,
          {
            backgroundColor: NOTE_COLOURS[index % NOTE_COLOURS.length],
            minHeight: short ? (big ? 104 : 92) : big ? 140 : flat ? 96 : 124,
          },
          flat && s.flat,
          pressed && s.sunk,
        ]}
      >
        {!flat && <View style={[s.pin, { backgroundColor: PINS[index % 3] }]} />}
        {picture}
        <Text
          onLayout={(e) => setRoom(e.nativeEvent.layout.width)}
          style={[s.noteLabel, { fontSize: size, lineHeight: Math.round(size * 1.18) }]}
        >
          {label}
        </Text>
        {!!note && <Text style={[s.noteLine, big && { fontSize: 16 }]}>{note}</Text>}
        {!!badge && <Text style={s.badge}>{badge}</Text>}
      </Pressable>
    </Animated.View>
  );
}

/** A picture that breathes slowly; still when the phone asks for less movement. */
export function Breathing({ children, style, still = false }) {
  const motion = useLearningMotion() && !still;
  const [breath] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!motion) return;
    const half = (toValue) =>
      Animated.timing(breath, {
        toValue,
        duration: 1600,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
        isInteraction: false,
      });
    const loop = Animated.loop(Animated.sequence([half(1), half(0)]));
    loop.start();
    return () => {
      loop.stop();
      breath.setValue(0);
    };
  }, [motion, breath]);
  return (
    <Animated.View
      style={[
        style,
        {
          transform: [
            {
              translateY: breath.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -2],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  taped: {
    borderRadius: 4,
    backgroundColor: "#fff",
    paddingTop: 28,
    paddingRight: 18,
    paddingBottom: 20,
    paddingLeft: 36,
    shadowColor: INK,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  tapedCompact: {
    paddingTop: 16,
    paddingRight: 14,
    paddingBottom: 12,
    paddingLeft: 32,
  },
  tape: {
    position: "absolute",
    top: -12,
    alignSelf: "center",
    left: "38%",
    width: 96,
    height: 24,
    backgroundColor: "rgba(139,128,232,0.45)",
    transform: [{ rotate: "2deg" }],
  },
  button: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 140,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: INK,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 14,
    borderBottomLeftRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    maxWidth: 420,
  },
  go: {
    backgroundColor: INK,
    borderBottomWidth: 6,
    borderBottomColor: "#0b3f3b",
  },
  other: { backgroundColor: "#fff" },
  pushed: { transform: [{ translateY: 3 }] },
  sunk: { transform: [{ scale: 0.96 }] },
  buttonText: {
    fontFamily: BLACK,
    fontSize: 18,
    color: INK,
    textAlign: "center",
  },
  dashed: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: INK,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  dashedText: { fontFamily: BLACK, fontSize: 16, color: INK },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: {
    flex: 1,
    fontFamily: BLACK,
    fontSize: 30,
    lineHeight: 35,
    color: INK,
  },
  heading: { fontFamily: BLACK, fontSize: 22, color: INK, marginTop: 8 },
  prototype: {
    borderRadius: 999,
    backgroundColor: "#ffd99a",
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  prototypeText: { fontFamily: BLACK, fontSize: 14, color: INK },
  notice: {
    borderRadius: 12,
    backgroundColor: "#ffd99a",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  noticeText: {
    fontFamily: BLACK,
    fontSize: 14,
    color: INK,
    textAlign: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -7 },
  noteHolder: { flexGrow: 1 },
  note: {
    flexGrow: 1,
    alignItems: "flex-start",
    gap: 4,
    borderRadius: 2,
    paddingTop: 22,
    paddingHorizontal: 14,
    paddingBottom: 14,
    shadowColor: INK,
    shadowOpacity: 0.13,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  pin: {
    position: "absolute",
    top: -7,
    left: "50%",
    marginLeft: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  flat: { paddingTop: 16, shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } },
  noteLabel: {
    alignSelf: "stretch",
    marginTop: "auto",
    fontFamily: BLACK,
    color: INK,
  },
  noteLine: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: INK_SOFT },
  badge: { position: "absolute", top: 8, right: 10, fontSize: 22, color: INK },
});
