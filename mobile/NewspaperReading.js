// RG3B.3 approved illustrated newspaper. Artwork and original native text remain separate.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { newspaperArtwork } from "./assets/reading/newspaper";
import { PoetryHeader } from "./PoetryReading";

const NEWS_ICON = require("./assets/reading/category-news.webp");
const FOLIAGE_LEFT = require("./assets/reading/foliage-left.webp");
const FOLIAGE_RIGHT = require("./assets/reading/foliage-right.webp");
const { newspaperParts, newspaperGeometry, newspaperFlow } = require("./newspaperPresentation.cjs");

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
function Body({ text }) {
  return text.trim() ? <Text style={s.body}>{text.trim()}</Text> : null;
}
export function NewspaperPassage({ layout, width, fontScale }) {
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [measure, setMeasure] = useState(null);
  const [photo, setPhoto] = useState(null);
  const parts = newspaperParts(layout);
  if (!parts) return null;
  const paperWidth = Math.max(1, Math.min(width, measuredWidth || width));
  const { beside, frameWidth, bitmapWidth, bitmapHeight, textWidth } = newspaperGeometry(paperWidth, fontScale);
  const image = newspaperArtwork[layout.newspaper.art];
  const bodyText = parts.body.join("\n\n");
  const measurementKey = JSON.stringify([layout.title, bodyText, parts.captionText, textWidth, frameWidth, fontScale]);
  const pictureHeight = photo?.key === measurementKey ? photo.height : bitmapHeight + 64;
  const flow = beside ? newspaperFlow(parts.body, measure?.key === measurementKey ? measure.lines : [], pictureHeight) : { lead: "", rest: bodyText };
  return (
    <View style={s.paper} onLayout={(e) => { const next = Math.floor(e.nativeEvent.layout.width); if (next > 0) setMeasuredWidth(next); }}>
      <Text accessibilityRole="header" style={s.title}>{parts.heading || layout.title}</Text>
      {!!parts.heading && parts.heading.toLowerCase() !== layout.title.toLowerCase() && (
        <Text style={s.sourceTitle}>{layout.title}</Text>
      )}
      {!!(parts.byline || parts.location) && (
        <View style={s.meta}>
          {!!parts.byline && (
            <View style={s.metaItem}>
              <Ionicons name="person-outline" size={16} color="#105B56" />
              <Text style={s.byline}>{parts.byline}</Text>
            </View>
          )}
          {!!parts.location && (
            <>
              {!!parts.byline && <View style={s.metaDivider} />}
              <View style={s.metaItem}>
                <Ionicons name="location-outline" size={16} color="#105B56" />
                <Text style={s.byline}>{parts.location}</Text>
              </View>
            </>
          )}
        </View>
      )}
      <View style={s.rule} />
      {beside && (
        <View
          key={measurementKey}
          style={[s.measure, { width: textWidth }]}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text
            style={s.body}
            onTextLayout={(event) => {
              const lines = event.nativeEvent.lines.map(({ text, y, height }) => ({ text, y, height }));
              setMeasure((previous) =>
                previous?.key === measurementKey && JSON.stringify(previous.lines) === JSON.stringify(lines)
                  ? previous
                  : { key: measurementKey, lines },
              );
            }}
          >
            {bodyText}
          </Text>
        </View>
      )}
      <View style={beside ? s.row : s.stacked}>
        {beside && (
          <View style={[s.column, { width: textWidth }]}>
            <Body text={flow.lead} />
          </View>
        )}
        <View
          style={[s.picture, { width: frameWidth }]}
          onLayout={(event) => {
            const height = event.nativeEvent.layout.height;
            if (height > 0) setPhoto((previous) =>
              previous?.key === measurementKey && previous.height === height ? previous : { key: measurementKey, height },
            );
          }}
        >
          {image ? (
            <Image
              source={image}
              style={[s.image, { width: bitmapWidth, height: bitmapHeight }]}
              resizeMode="contain"
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          ) : (
            <View style={[s.image, s.placeholder, { width: bitmapWidth, height: bitmapHeight }]}>
              <Ionicons name="image-outline" size={24} color="#80958C" />
              <Text style={s.placeholderText}>{layout.newspaper.language === "af" ? "Binnekort" : "Coming soon"}</Text>
            </View>
          )}
          {!!parts.captionText && <Text style={s.caption}>{parts.captionText}</Text>}
        </View>
      </View>
      <Body text={flow.rest} />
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
  sourceTitle: { fontFamily: "NunitoSans_700Bold", color: "#526D67", textAlign: "center", fontSize: 14 },
  placeholder: { alignItems: "center", justifyContent: "center", backgroundColor: "#F0E9DA", borderWidth: 1, borderColor: "#E0D4BE", gap: 5 },
  placeholderText: { fontFamily: "NunitoSans_700Bold", color: "#526D67", fontSize: 12, textAlign: "center" },
  meta: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", columnGap: 9, rowGap: 5 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4, maxWidth: "100%", flexShrink: 1 },
  metaDivider: { width: 1, height: 17, backgroundColor: "#A79B83" },
  byline: { fontFamily: "NunitoSans_700Bold", color: "#193C38", fontSize: 13, flexShrink: 1 },
  rule: { height: 1, backgroundColor: "#E5D3B0" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, minWidth: 0, maxWidth: "100%" },
  column: { flexShrink: 0, minWidth: 0 },
  measure: { position: "absolute", top: 0, left: 0, opacity: 0 },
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
    alignSelf: "flex-start",
  },
  image: { flexGrow: 0, flexShrink: 0, borderRadius: 11 },
  caption: { fontFamily: "NunitoSans_400Regular", fontStyle: "italic", color: "#193C38", fontSize: 12, lineHeight: 16, padding: 5, textAlign: "center" },
});
