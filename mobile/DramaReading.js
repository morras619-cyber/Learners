// R3: presentation only. No answer data, interaction, or new instructional text.
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
const { dramaRows, dramaSegments } = require("./dramaPresentation.cjs");

const TOP = require("./assets/reading-drama/curtain-top.webp");
const LEFT = require("./assets/reading-drama/curtain-left.webp");
const RIGHT = require("./assets/reading-drama/curtain-right.webp");
const SIGN = require("./assets/reading-drama/drama-sign.webp");
const CAST = require("./assets/reading-drama/cast-icon.webp");
const STAGE = require("./assets/reading-drama/stage-clapperboard.webp");
const DIVIDER = require("./assets/reading-drama/gold-divider.webp");

const C = { teal: "#105B56", cream: "#FFF7E6", ink: "#193C38", muted: "#526D67" };
const accents = [
  ["#E2F3EE", "#B2DCD3", "#105B56"],
  ["#F0EAFB", "#D6C9F0", "#4B3FB0"],
  ["#FFF1D8", "#F2D39E", "#76501F"],
  ["#FCECE8", "#F1C9C1", "#854A42"],
];

function Art({ source, style }) {
  return (
    <Image
      source={source}
      style={style}
      resizeMode="contain"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

// Bounded decorations are behind the title; no curtain overlays reading text or taps.
export function DramaHeader({ width, compact }) {
  const signWidth = Math.min(width * 0.78, compact ? 224 : 302);
  const signHeight = (signWidth * 308) / 883;
  const curtainHeight = (width * 190) / 1200;
  const sideHeight = compact ? 0 : Math.min(104, width * 0.27);
  return (
    <View style={[s.header, { height: Math.max(signHeight + 12, sideHeight) }]}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={s.decor}
      >
        <Art source={TOP} style={[s.top, { height: curtainHeight }]} />
        {!compact && (
          <>
            <Art source={LEFT} style={[s.left, { height: sideHeight, width: sideHeight * 0.46 }]} />
            <Art
              source={RIGHT}
              style={[s.right, { height: sideHeight, width: sideHeight * 0.45 }]}
            />
          </>
        )}
      </View>
      <View style={[s.sign, { width: signWidth, height: signHeight }]}>
        <Art source={SIGN} style={s.fill} />
        <View style={s.signLabel}>
          <Text accessibilityRole="header" style={s.signText}>
            DRAMA
          </Text>
        </View>
      </View>
    </View>
  );
}

function SpeechText({ text }) {
  return dramaSegments(text).map((part, i) => (
    <Text key={i} style={part.direction ? s.inlineDirection : undefined}>
      {part.text}
    </Text>
  ));
}

// Title and dialogue come exclusively from the server's existing layout, never from the review
// snapshot. The same speaker gets a stable colour for this passage, independent of answers.
export function DramaPassage({ layout }) {
  const speakers = new Map();
  const colourFor = (speaker) => {
    if (!speakers.has(speaker)) speakers.set(speaker, speakers.size);
    return accents[speakers.get(speaker) % accents.length];
  };
  return (
    <View style={s.passage}>
      {!!layout.title && (
        <Text accessibilityRole="header" style={s.title}>
          {layout.title}
        </Text>
      )}
      <Art source={DIVIDER} style={s.divider} />
      {layout.paragraphs.map((paragraph, i) => (
        <View key={i} style={s.group}>
          {dramaRows(paragraph.raw).map((row, j) => {
            if (row.kind === "cast" || row.kind === "stage" || row.kind === "sound") {
              const cast = row.kind === "cast";
              return (
                <View key={j} style={[s.info, cast ? s.cast : s.stage]}>
                  {row.kind === "sound" ? <Ionicons name="volume-high-outline" size={27} color={C.muted} style={s.icon} accessible={false} /> : <Art source={cast ? CAST : STAGE} style={s.icon} />}
                  <Text style={[s.body, s.infoText, !cast && s.direction]}>
                    {row.speaker ? <Text style={s.bold}>{row.speaker}</Text> : null}
                    {row.rest}
                  </Text>
                </View>
              );
            }
            if (row.kind === "speech") {
              const [backgroundColor, borderColor, color] = colourFor(row.speaker);
              return (
                <View key={j} style={[s.dialogue, { borderColor, borderLeftColor: color }]}>
                  <Text style={s.body}>
                    <Text style={[s.speaker, { backgroundColor, color }]}>{row.speaker}</Text>
                    <SpeechText text={row.rest} />
                  </Text>
                </View>
              );
            }
            return (
              <Text key={j} style={s.body}>
                {row.raw}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  header: { backgroundColor: C.cream, alignItems: "center", justifyContent: "flex-start" },
  decor: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" },
  // Lift all three curtain pieces together so their visible edges meet the teal header.
  // The clipped decoration layer keeps them out of the progress controls.
  top: { position: "absolute", top: -6, width: "100%" },
  left: { position: "absolute", top: -6, left: 0 },
  right: { position: "absolute", top: -6, right: 0 },
  sign: { marginTop: 4 },
  fill: { width: "100%", height: "100%" },
  signLabel: {
    position: "absolute",
    left: "43%",
    right: "9%",
    top: "15%",
    bottom: "15%",
    alignItems: "center",
    justifyContent: "center",
  },
  signText: {
    color: C.cream,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 23,
    textAlign: "center",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  passage: { gap: 12 },
  title: {
    color: C.ink,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 26,
    lineHeight: 32,
    textAlign: "center",
  },
  divider: { width: "64%", height: 18, alignSelf: "center" },
  group: { gap: 8 },
  body: { color: C.ink, fontFamily: "NunitoSans_400Regular", fontSize: 18, lineHeight: 27 },
  bold: { fontFamily: "NunitoSans_800ExtraBold" },
  info: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  cast: { backgroundColor: "#F0EAFB", borderColor: "#D6C9F0" },
  stage: { backgroundColor: "#FFF1D8", borderColor: "#F2D39E" },
  icon: { width: 30, height: 30, marginTop: 2 },
  infoText: { flex: 1, minWidth: 0 },
  direction: { fontStyle: "italic", color: C.muted },
  inlineDirection: { fontStyle: "italic", color: C.muted },
  dialogue: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  speaker: { fontFamily: "NunitoSans_800ExtraBold" },
});
