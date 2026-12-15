// RG3B.3 approved illustrated newspaper. Artwork and original native text remain separate.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { newspaperArtwork } from "./assets/reading/newspaper";
import { PoetryHeader } from "./PoetryReading";

const NEWS_ICON = require("./assets/reading/category-news.webp");
const FOLIAGE_LEFT = require("./assets/reading/foliage-left.webp");
const FOLIAGE_RIGHT = require("./assets/reading/foliage-right.webp");
const { newspaperParts, newspaperGeometry } = require("./newspaperPresentation.cjs");

export function NewspaperHeader({ width, compact, label }) {
  // Reuse the already approved shared sign and muted raised text, not a second board.
  return (
    <View style={s.header}>
      {!compact && (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.foliage}>
          <Image source={FOLIAGE_LEFT} style={s.leafLeft} resizeMode="contain" accessible={false} />
          <Image source={FOLIAGE_RIGHT} style={s.leafRight} resizeMode="contain" accessible={false} />
        </View>
      )}
      <PoetryHeader width={width} compact={compact} label={label} newspaperIcon={NEWS_ICON} />
    </View>
  );
}
function Body({ paragraphs }) {
  return paragraphs.map((raw, i) => <Text key={i} style={s.body}>{raw}</Text>);
}
export function NewspaperPassage({ layout, width, fontScale }) {
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const parts = newspaperParts(layout);
  if (!parts) return null;
  const paperWidth = Math.max(1, Math.min(width, measuredWidth || width));
  const { beside, frameWidth, bitmapWidth, bitmapHeight, textWidth, leadCount } = newspaperGeometry(paperWidth, fontScale);
  const image = newspaperArtwork[layout.newspaper.art];
  return (
    <View style={s.paper} onLayout={(e) => { const next = Math.floor(e.nativeEvent.layout.width); if (next > 0) setMeasuredWidth(next); }}>
      <Text accessibilityRole="header" style={s.title}>{layout.title}</Text>
      <View style={s.meta}>
        <Ionicons name="person-outline" size={17} color="#105B56" />
        <Text style={s.byline}>{parts.byline}</Text>
      </View>
      <View style={s.rule} />
      <View style={beside ? s.row : s.stacked}>
        {beside && (
          <View style={[s.column, { width: textWidth }]}>
            <Body paragraphs={parts.body.slice(0, leadCount)} />
          </View>
        )}
        <View style={[s.picture, { width: frameWidth }]}>
          <Image
            source={image}
            style={[s.image, { width: bitmapWidth, height: bitmapHeight }]}
            resizeMode="contain"
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          <Text style={s.caption}>{parts.caption}</Text>
        </View>
      </View>
      <Body paragraphs={parts.body.slice(leadCount)} />
    </View>
  );
}

const s = StyleSheet.create({
  header: { width: "100%", overflow: "visible" },
  foliage: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  leafLeft: { position: "absolute", top: 0, left: 0, width: 58, height: 58 },
  leafRight: { position: "absolute", top: 0, right: 0, width: 58, height: 58 },
  paper: {
    alignSelf: "stretch",
    minWidth: 0,
    maxWidth: "100%",
    borderRadius: 20,
    backgroundColor: "#FFF9ED",
    borderColor: "#E6D5B6",
    borderWidth: 1,
    padding: 13,
    gap: 12,
  },
  title: {
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 25,
    lineHeight: 30,
    textAlign: "center",
    color: "#105B56",
  },
  meta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  byline: { fontFamily: "NunitoSans_700Bold", color: "#193C38", fontSize: 15, flexShrink: 1 },
  rule: { height: 1, backgroundColor: "#E5D3B0" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, minWidth: 0, maxWidth: "100%" },
  column: { flexShrink: 0, minWidth: 0, gap: 12 },
  stacked: { gap: 12 },
  body: { fontFamily: "NunitoSans_400Regular", fontSize: 16, lineHeight: 23, color: "#193C38" },
  picture: {
    borderRadius: 16,
    padding: 5,
    borderWidth: 1,
    borderColor: "#FFFDF4",
    flexGrow: 0,
    flexShrink: 0,
    maxWidth: "100%",
    backgroundColor: "#FFFDF4",
    shadowColor: "#7C5D34",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    alignSelf: "center",
  },
  image: { flexGrow: 0, flexShrink: 0, borderRadius: 11 },
  caption: { fontFamily: "NunitoSans_400Regular", color: "#193C38", fontSize: 12, lineHeight: 17, padding: 5, textAlign: "center" },
});
