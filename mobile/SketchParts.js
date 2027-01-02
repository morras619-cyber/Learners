// The one learner look on the phone: Soft Mint (founder approval, 2 January 2027), which replaced
// the squared Sketchbook paper. The colours are in softMint.cjs, the same as the website's
// (src/components/sketch/sketch.module.css); the pictures are its own files (sketchIcons.json and
// assets/sketch, kept identical by src/components/sketch/phone-art.test.ts).
import React, { createContext, useContext, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Pattern,
  Rect,
  Stop,
  SvgXml,
} from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLearningMotion } from "./LearningMotion";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
const { MINT, CURVES, CURVE_LINE } = require("./softMint.cjs");
const { notes: NOTE_PATHS, subjects: SUBJECT_ICONS } = require("./sketchIcons.json");
const { columnsFor, labelSize } = require("./sketchHome.cjs");

export const INK = MINT.ink;
export const TEXT = MINT.text;
export const INK_SOFT = MINT.inkSoft;
export const PAPER = MINT.paper;
const NOTE_COLOURS = [
  MINT.noteMint,
  MINT.noteAmber,
  MINT.noteLavender,
  MINT.noteCoral,
  MINT.noteSky,
  MINT.noteYellow,
];
const PINS = [MINT.coral, MINT.tealPin, MINT.amber];
const BLACK = "NunitoSans_800ExtraBold";

/** The child's grade group ("young", "middle", "senior") while the server's intelligent home is on:
 *  every page then has this one look, sized for the group (LE1.08). False with the switch off. */
export const SketchLook = createContext(false);
export const useSketch = () => useContext(SketchLook);

/** Dotted ivory paper, with the mint curves over its top. `curves`: how far down they reach.
 *  `flat`: the mint ends in one straight edge (behind the card of a wide home). Inside the usual
 *  page frame it also runs on behind the phone's own bars; `scrolls`: it is part of a page that
 *  fills the whole screen itself. */
export function Paper({ curves = 240, flat = false, scrolls = false }) {
  const insets = useSafeAreaInsets();
  const [back, ...front] = CURVES;
  const sheet = {
    width: "100%",
    height: curves,
    viewBox: "0 0 390 310",
    preserveAspectRatio: "none",
    style: s.sheet,
    accessible: false,
  };
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: PAPER },
        !scrolls && { top: -insets.top, bottom: -insets.bottom },
      ]}
    >
      <Svg width="100%" height="100%" accessible={false}>
        <Defs>
          <Pattern id="paperDots" width="16" height="16" patternUnits="userSpaceOnUse">
            <Circle cx="10" cy="10" r="0.85" fill={MINT.dot} />
          </Pattern>
        </Defs>
        <Rect y={curves} width="100%" height="100%" fill="url(#paperDots)" />
      </Svg>
      {flat && <View style={[s.sheet, { height: curves, backgroundColor: MINT.mint1 }]} />}
      <Svg {...sheet}>
        <Path fill={back.fill} d={back.d} />
      </Svg>
      <Svg width="100%" height={curves * 0.75} style={s.sheet} accessible={false}>
        <Defs>
          <Pattern id="mintGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <Path d="M20 0H0V20" fill="none" stroke={MINT.grid} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#mintGrid)" />
      </Svg>
      <Svg {...sheet}>
        {front.map((c) => (
          <Path key={c.d} fill={c.fill} d={c.d} />
        ))}
        <Path fill="none" stroke="white" opacity={0.78} d={CURVE_LINE} />
      </Svg>
    </View>
  );
}

/** The one main message: a white card with a gold edge and a strip of tape. */
export function Taped({ children, compact = false, style }) {
  const calm = useSketch() === "senior";
  return (
    <View style={[s.taped, compact && s.tapedCompact, style]}>
      {!calm && <View pointerEvents="none" style={s.tape} />}
      {children}
    </View>
  );
}

/** A main button that cannot be used yet, the same on every page: pale and flat, words still readable. */
export const OFF = { borderColor: MINT.mint2, backgroundColor: MINT.mint2 };
export const OFF_TEXT = { color: INK_SOFT };

/** The buttons: "go" is the one main action, "other" an equally clear plain choice. */
export function InkButton({
  label,
  name,
  onPress,
  disabled,
  other = false,
  arrow = false,
}) {
  const big = useSketch() === "young";
  const { fontScale } = useWindowDimensions();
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
        // Very large text: two buttons go under each other, so no word leaves its button.
        fontScale > 1.3 && { flexBasis: 116 * fontScale },
        other ? s.other : s.go,
        pressed && s.sunk,
        disabled && (other ? { opacity: 0.5 } : OFF),
      ]}
    >
      <Text
        style={[
          s.buttonText,
          big && { fontSize: 22 },
          !other && { color: "#fff" },
          !other && disabled && OFF_TEXT,
        ]}
      >
        {label}
        {arrow ? "\u00a0→" : ""}
      </Text>
    </Pressable>
  );
}

/** The quiet button at the top of a page (its name is from the earlier, dashed look: LiveLearner.js,
 *  which is pinned, imports it). `plain`: only its words (Log out). */
export function DashedButton({ label, name, onPress, disabled, plain = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.topButton, plain && s.topPlain, pressed && s.sunk]}
    >
      <Text style={s.topText}>{label}</Text>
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
/** A section heading, with a fine line running to the edge of the page. */
export const Heading = ({ children, style }) => (
  <View style={[s.headingRow, style]}>
    <Text accessibilityRole="header" style={s.heading}>
      {children}
    </Text>
    <View style={s.rule} />
  </View>
);

/** The short "Prototype" word; the whole notice is its name and stands at the foot of the page. */
export const PrototypeWord = ({ word, notice }) => (
  <View accessible accessibilityLabel={notice}>
    <Text style={s.prototypeText}>{word}</Text>
  </View>
);
export const PrototypeNotice = ({ children }) => (
  <Text style={s.noticeText}>{children}</Text>
);

export function SubjectPicture({ code, size = 44 }) {
  const xml = Object.hasOwn(SUBJECT_ICONS, code) ? SUBJECT_ICONS[code] : SUBJECT_ICONS.ENGHL;
  return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
}
export const DestinationPicture = ({ index, size = 36 }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
    <Path
      d={NOTE_PATHS[index]}
      fill="none"
      stroke={INK}
      strokeWidth="2.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Pinned notes: two to a row on a phone, three where there is room. `centre`: a row that is not
 *  full stands in the middle ("Who is learning?"). */
export function NoteGrid({ children, centre = false }) {
  const { width, fontScale } = useWindowDimensions();
  const columns = columnsFor(width, fontScale);
  return (
    <View style={[s.grid, centre && { justifyContent: "center" }]}>
      {React.Children.toArray(children).map((child, i) => (
        <View
          key={child.key ?? i}
          style={{
            width: `${100 / columns}%`,
            paddingHorizontal: 8,
            paddingVertical: 10.5,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

/** The folded corner of a note. */
const Fold = () => (
  <View pointerEvents="none" style={s.fold}>
    <Svg width={16} height={16} viewBox="0 0 16 16" accessible={false}>
      <Defs>
        <LinearGradient id="fold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0.05" stopColor="#000" stopOpacity="0.13" />
          <Stop offset="0.48" stopColor="#fff" stopOpacity="0.6" />
          <Stop offset="0.63" stopColor="#fff" stopOpacity="0.27" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.07" />
        </LinearGradient>
      </Defs>
      <Path d="M16 0A16 16 0 0 0 0 16A16 16 0 0 0 16 0Z" fill="url(#fold)" />
    </Svg>
  </View>
);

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
  centre = false,
}) {
  const motion = useLearningMotion();
  const wide = useWindowDimensions().width >= 730;
  const [turn] = useState(() => new Animated.Value(0));
  const [room, setRoom] = useState(0);
  const grades = useSketch();
  const big = grades === "young";
  const flat = grades === "senior";
  const tilt = flat ? 0 : index % 2 ? 0.95 : -1.1;
  const size = labelSize(label, room, big || wide ? 20 : flat ? 16 : 17);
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
            minHeight: short ? (big ? 104 : 92) : big ? 140 : flat ? 96 : wide ? 150 : 119,
          },
          wide && s.wideNote,
          flat && s.flat,
          centre && { alignItems: "center", justifyContent: "center" },
          pressed && s.sunk,
        ]}
      >
        {!flat && (
          <View style={[s.pin, { backgroundColor: PINS[index % 3] }]}>
            <View style={s.shine} />
          </View>
        )}
        <Fold />
        {picture}
        <Text
          onLayout={(e) => setRoom(e.nativeEvent.layout.width)}
          style={[
            s.noteLabel,
            { fontSize: size, lineHeight: Math.round(size * 1.18) },
            centre && { marginTop: 6, textAlign: "center" },
          ]}
        >
          {label}
        </Text>
        {!!note && <Text style={[s.noteLine, (big || wide) && { fontSize: 16 }]}>{note}</Text>}
        {!!badge && <Text style={s.badge}>{badge}</Text>}
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  sheet: { position: "absolute", top: 0, left: 0, right: 0 },
  taped: {
    borderLeftWidth: 5,
    borderLeftColor: MINT.gold,
    borderRadius: 3,
    borderBottomRightRadius: 15,
    backgroundColor: "#fff",
    paddingVertical: 18,
    paddingRight: 18,
    paddingLeft: 18,
    shadowColor: "#453320",
    shadowOpacity: 0.08,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  tapedCompact: { paddingVertical: 14, paddingLeft: 15, paddingRight: 15 },
  tape: {
    position: "absolute",
    top: -8,
    left: 22,
    width: 64,
    height: 15,
    backgroundColor: MINT.tape,
    transform: [{ rotate: "-3deg" }],
  },
  button: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 116,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: INK,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    maxWidth: 420,
  },
  go: { backgroundColor: INK },
  other: { backgroundColor: "#fff", borderColor: MINT.edge },
  sunk: { transform: [{ scale: 0.97 }] },
  buttonText: {
    fontFamily: BLACK,
    fontSize: 16,
    color: INK,
    textAlign: "center",
  },
  topButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: MINT.edge,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.72)",
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  topPlain: {
    borderWidth: 0,
    backgroundColor: "transparent",
    paddingLeft: 12,
    paddingRight: 0,
  },
  topText: { fontFamily: BLACK, fontSize: 16, color: TEXT },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: {
    flex: 1,
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 30,
    lineHeight: 35,
    color: TEXT,
  },
  headingRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 8 },
  heading: { flexShrink: 1, fontFamily: DISPLAY_SEMIBOLD, fontSize: 20, color: TEXT },
  rule: { flexGrow: 1, minWidth: 24, height: 1, backgroundColor: MINT.line },
  prototypeText: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: INK_SOFT },
  noticeText: {
    fontFamily: "NunitoSans_700Bold",
    fontSize: 14,
    color: INK_SOFT,
    textAlign: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -8 },
  noteHolder: { flexGrow: 1 },
  note: {
    flexGrow: 1,
    alignItems: "flex-start",
    gap: 3,
    borderRadius: 2,
    borderBottomRightRadius: 16,
    paddingTop: 16,
    paddingRight: 11,
    paddingBottom: 14,
    paddingLeft: 14,
    shadowColor: "#3d392a",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  wideNote: { padding: 20 },
  pin: {
    position: "absolute",
    top: -6,
    left: "50%",
    marginLeft: -6.5,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    shadowColor: "#543716",
    shadowOpacity: 0.3,
    shadowRadius: 1.5,
    shadowOffset: { width: 1, height: 2 },
    elevation: 2,
  },
  shine: {
    position: "absolute",
    top: 2,
    left: 2.5,
    width: 5,
    height: 4,
    borderRadius: 2.5,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  fold: { position: "absolute", right: 0, bottom: 0 },
  flat: {
    paddingTop: 16,
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  noteLabel: {
    alignSelf: "stretch",
    marginTop: "auto",
    fontFamily: DISPLAY_SEMIBOLD,
    color: TEXT,
  },
  noteLine: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: INK_SOFT },
  badge: { position: "absolute", top: 8, right: 10, fontSize: 22, color: INK },
});
