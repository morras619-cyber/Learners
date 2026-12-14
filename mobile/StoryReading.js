// R4.1: separate short-story presentation, with the original title and paragraph text.
// The dedicated tree canopy and passage illustrations are a separate artwork milestone.
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const SIGN = require("./assets/reading/reading-sign.webp");

export function StoryHeader({ width, compact, label }) {
  const signWidth = Math.min(width * 0.76, compact ? 224 : 294);
  const signHeight = (signWidth * 427) / 1280;
  const labelSize = Math.max(13, Math.min(19, (signWidth * 0.53) / (label.length * 0.72)));
  return (
    <View style={[s.header, { height: signHeight }]}>
      <View style={[s.sign, { width: signWidth, height: signHeight }]}>
        <Image
          source={SIGN}
          style={s.signArt}
          resizeMode="contain"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <View style={s.signLabel}>
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.65}
            style={[s.label, { fontSize: labelSize }]}
          >
            {label}
          </Text>
        </View>
      </View>
    </View>
  );
}

export function StoryPassage({ layout }) {
  return (
    <View style={s.page}>
      {!!layout.title && (
        <Text accessibilityRole="header" style={s.title}>
          {layout.title}
        </Text>
      )}
      <View style={s.paragraphs}>
        {layout.paragraphs.map((paragraph, i) => (
          <Text key={i} style={s.body}>
            {paragraph.raw}
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: { alignItems: "center", justifyContent: "flex-start" },
  sign: { alignSelf: "center" },
  signArt: { width: "100%", height: "100%" },
  signLabel: {
    position: "absolute",
    left: "32%",
    right: "15%",
    top: "36%",
    bottom: "27%",
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    color: "#FFF7E6",
    fontFamily: "NunitoSans_800ExtraBold",
    textTransform: "uppercase",
    textAlign: "center",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  page: { gap: 14 },
  title: {
    color: "#193C38",
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 26,
    lineHeight: 32,
    textAlign: "center",
  },
  paragraphs: { gap: 12 },
  body: {
    color: "#193C38",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 18,
    lineHeight: 27,
  },
});
