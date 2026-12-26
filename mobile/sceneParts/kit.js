/**
 * Small things every lesson picture uses: words, fractions, the ring to tap, a thing that pops in.
 * The same colours as the website's lessons (src/components/kids/TutorPics.tsx).
 */
import React, { createContext, useContext, useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
const { fractionParts } = require("./lessonState.cjs");

export const INK = "#1b2540";
export const TEAL = "#105b56";
export const LAVENDER = "#8b80e8";
export const ORANGE = "#f59e2b";
/** What a step points at. */
export const POINT = "#c2410c";
export const BOLD = "NunitoSans_800ExtraBold";
const TONE = {
  thousands: "#6d28d9",
  hundreds: "#5b4fc4",
  tens: "#aa5003",
  units: "#006d70",
  muted: "#52525b",
};
export const toneOf = (tone) => TONE[tone] ?? "#09090b";
export const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);

/** False when the phone asks for less movement (and while the app is in the background). */
export const Moving = createContext(false);

/** Words in a picture. The picture is read out as a whole, so the parts are not read again. */
export function T({ size = 24, color = "#09090b", style, children }) {
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      maxFontSizeMultiplier={1}
      style={[{ fontFamily: BOLD, fontSize: size, lineHeight: size * 1.25, color }, style]}
    >
      {children}
    </Text>
  );
}

function Stacked({ top, bottom, size, color, scale }) {
  const small = size * 0.78;
  const words = (value, style) => (
    <Text
      accessible={false}
      importantForAccessibility="no"
      maxFontSizeMultiplier={scale}
      style={[
        { fontFamily: BOLD, fontSize: small, lineHeight: small * 1.15, color, textAlign: "center", paddingHorizontal: 3 },
        style,
      ]}
    >
      {value === "□" ? "?" : value}
    </Text>
  );
  return (
    <View style={{ alignItems: "stretch", marginHorizontal: 2 }}>
      {words(top)}
      {words(bottom, { borderTopWidth: Math.max(2, size / 11), borderTopColor: color })}
    </View>
  );
}

/**
 * Words with every fraction written as in a book. Without a fraction: ordinary text. With one, the
 * words stand in a row that wraps, because a phone cannot put a fraction inside a line of text.
 * `scale`: how much bigger the phone's own text size may make it (null: as big as the child asks).
 */
export function Words({ text = "", size = 24, color = INK, family = BOLD, align = "left", scale = null, style }) {
  const lines = text.split("\n");
  if (lines.length > 1 && fractionParts(text).length > 1)
    return (
      <View style={style}>
        {lines.map((line, i) => (
          <Words key={i} text={line} size={size} color={color} family={family} align={align} scale={scale} />
        ))}
      </View>
    );
  const parts = fractionParts(text);
  const font = { fontFamily: family, fontSize: size, lineHeight: size * 1.28, color };
  const common = { accessible: false, importantForAccessibility: "no", maxFontSizeMultiplier: scale };
  if (parts.every((p) => typeof p === "string"))
    return (
      <Text {...common} style={[font, { textAlign: align }, style]}>
        {text}
      </Text>
    );
  const gap = { marginRight: size * 0.24 };
  return (
    <View
      style={[
        { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: align === "center" ? "center" : "flex-start" },
        style,
      ]}
    >
      {parts.flatMap((p, i) =>
        typeof p === "string"
          ? p
              .split(/ +/)
              .filter(Boolean)
              .map((word, k, all) => (
                // A full stop straight after a fraction stays with it.
                <Text key={`${i}-${k}`} {...common} style={[font, (k < all.length - 1 || p.endsWith(" ")) && gap]}>
                  {word}
                </Text>
              ))
          : [
              <View
                key={i}
                style={[
                  { flexDirection: "row", alignItems: "center" },
                  String(parts[i + 1] ?? "").startsWith(" ") && gap,
                ]}
              >
                {!!p.whole && (
                  <Text {...common} style={font}>
                    {p.whole}
                  </Text>
                )}
                <Stacked top={p.top} bottom={p.bottom} size={size} color={color} scale={scale} />
              </View>,
            ],
      )}
    </View>
  );
}

/** An empty box: the place for the answer. */
export const Box = ({ size = 28 }) => (
  <View
    style={{
      width: size * 1.15,
      height: size * 1.15,
      borderRadius: 8,
      borderWidth: 3,
      borderStyle: "dashed",
      borderColor: LAVENDER,
      backgroundColor: "white",
    }}
  />
);

/** Something new comes in with a small pop, or is simply there. */
export function Pop({ children, style, delay = 0 }) {
  const moving = useContext(Moving);
  const [size] = useState(() => new Animated.Value(moving ? 0.6 : 1));
  useEffect(() => {
    if (!moving) {
      size.setValue(1);
      return;
    }
    const pop = Animated.timing(size, {
      toValue: 1, duration: 260, delay, useNativeDriver: true, isInteraction: false,
    });
    pop.start();
    return () => {
      pop.stop();
      size.setValue(1);
    };
  }, [moving, size, delay]);
  return <Animated.View style={[style, { transform: [{ scale: size }] }]}>{children}</Animated.View>;
}

/** `under`: how far below the top of the ring the hand is, so it never hides a number. */
const Hand = ({ under }) => (
  <View
    pointerEvents="none"
    style={[{ position: "absolute" }, under ? { top: under, left: "40%" } : { right: -10, bottom: -14 }]}
  >
    <Svg width={34} height={34} viewBox="0 0 24 24">
      <Path
        d="M9 11V4.8a1.8 1.8 0 0 1 3.6 0V10l5.2 1.1c1.4.3 2.2 1.5 2 2.9l-.7 4.6A4 4 0 0 1 15.200 22H12a5 5 0 0 1-4.200-2.300L4.700 15a1.700 1.700 0 0 1 2.700-2z"
        fill="#ffe1b0"
        stroke={INK}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </Svg>
  </View>
);

/**
 * The one place to tap: a ring round the thing itself, at least 48 by 48. The hand comes at once
 * for Grades 1 to 3; an older child may look first (`wait`, in milliseconds).
 */
export function Tap({ hit, style, under = 0, round = 16 }) {
  const moving = useContext(Moving);
  const [glow] = useState(() => new Animated.Value(1));
  const [hand, setHand] = useState(hit.wait === 0);
  useEffect(() => {
    if (!hit.wait) return;
    const timer = setTimeout(() => setHand(true), hit.wait);
    return () => clearTimeout(timer);
  }, [hit.wait]);
  useEffect(() => {
    if (!moving) return;
    const to = (toValue) =>
      Animated.timing(glow, { toValue, duration: 900, useNativeDriver: true, isInteraction: false });
    const pulse = Animated.loop(Animated.sequence([to(0.45), to(1)]));
    pulse.start();
    return () => {
      pulse.stop();
      glow.setValue(1);
    };
  }, [moving, glow]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hit.label}
      onPress={hit.onTap}
      style={[s.tap, { borderRadius: round }, style]}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, s.ring, { borderRadius: round, opacity: glow }]}
      />
      {hand && <Hand under={under} />}
    </Pressable>
  );
}

/** A place in the picture that is an answer. */
export function Spot({ spots, i, children, style }) {
  const tried = spots.tried.includes(i);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spots.labels[i]}
      accessibilityState={{ disabled: tried }}
      disabled={tried}
      onPress={() => spots.onPick(i)}
      style={({ pressed }) => [s.spot, tried && { opacity: 0.35 }, pressed && { opacity: 0.7 }, style]}
    >
      {children}
    </Pressable>
  );
}

const s = StyleSheet.create({
  tap: { position: "absolute", minWidth: 48, minHeight: 48, zIndex: 10 },
  ring: { borderWidth: 4, borderColor: ORANGE },
  spot: {
    minWidth: 48, minHeight: 48, borderRadius: 16, borderWidth: 2, borderColor: LAVENDER,
    backgroundColor: "white", alignItems: "center", justifyContent: "center",
  },
});
