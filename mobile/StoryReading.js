// R4.1 — a reusable storybook page, using the previously approved reading art.
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const BOOK = require("./assets/reading/category-story.webp");
const DIVIDER = require("./assets/reading-drama/gold-divider.webp");

function Decoration({ source, style }) {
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

// Exact original title and paragraphs, without drop caps, summaries, or added illustrations.
export function StoryPassage({ layout, compact, fontScale }) {
  const roomy = !compact && fontScale <= 1.2;
  return (
    <View style={s.page}>
      <View style={s.heading}>
        {roomy && <Decoration source={BOOK} style={s.book} />}
        {!!layout.title && (
          <Text accessibilityRole="header" style={s.title}>
            {layout.title}
          </Text>
        )}
      </View>
      <Decoration source={DIVIDER} style={s.divider} />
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
  page: { gap: 14 },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  book: { width: 64, height: 64 },
  title: {
    flexShrink: 1,
    color: "#105B56",
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 26,
    lineHeight: 32,
  },
  divider: { width: "72%", height: 17, alignSelf: "center" },
  paragraphs: { gap: 16 },
  body: {
    color: "#193C38",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 19,
    lineHeight: 29,
  },
});
