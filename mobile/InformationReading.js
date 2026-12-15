// RG3B.4 native information text. Source text stays separate from artwork.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PoetryHeader } from "./PoetryReading";
import { informationArtwork } from "./assets/reading/information";
const { informationParts, informationGeometry, informationLeadCount, informationReviewFacts } = require("./informationPresentation.cjs");
const FOLIAGE_LEFT = require("./assets/reading/foliage-left.webp");
const FOLIAGE_RIGHT = require("./assets/reading/foliage-right.webp");

export function InformationHeader({ width, compact, label }) {
  return (
    <View style={s.header}>
      {!compact && (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.foliage}>
          <Image source={FOLIAGE_LEFT} style={s.leafLeft} resizeMode="contain" accessible={false} />
          <Image source={FOLIAGE_RIGHT} style={s.leafRight} resizeMode="contain" accessible={false} />
        </View>
      )}
      <PoetryHeader width={width} compact={compact} label={label} genreBadge={
        <View style={s.infoBadge}>
          <Text style={s.infoLetter}>i</Text>
        </View>
      } />
    </View>
  );
}

function Section({ section }) {
  return (
    <View style={s.section}>
      {!!section.heading && <View style={s.headingBand}>
        <Text accessibilityRole="header" style={s.heading}>{section.heading}</Text>
      </View>}
      <Text style={s.body}>{section.body}</Text>
    </View>
  );
}

function KeyFacts({ facts, af }) {
  return (
    <View style={s.facts}>
      <View style={s.factsHeader}>
        <Ionicons name="pin" size={19} color="#B84037" />
        <Text style={s.factsTitle}>{af ? "Kernfeite" : "Key facts"}</Text>
      </View>
      <View style={s.factsBody}>
        {facts.map((fact, i) => (
          <View key={i} style={[s.factRow, i > 0 && s.factDivider]}>
            <View style={s.bullet} />
            <Text style={s.factText}>{fact}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function InformationPassage({ layout, width, fontScale, designReview = false }) {
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [sectionSizes, setSectionSizes] = useState({});
  const [photoSize, setPhotoSize] = useState(null);
  const parts = informationParts(layout);
  const paperWidth = Math.max(1, Math.min(width, measuredWidth || width));
  const { beside, frameWidth, bitmapWidth, bitmapHeight, textWidth } = informationGeometry(paperWidth, fontScale);
  const af = layout.information.language === "af";
  const art = informationArtwork[layout.information.art];
  const measureKey = JSON.stringify([layout.title, parts.sections.map((p) => p.raw), textWidth, frameWidth, fontScale, designReview]);
  const bottoms = parts.sections.map((_, i) => sectionSizes[measureKey]?.[i]);
  const pictureHeight = photoSize?.key === measureKey ? photoSize.height : bitmapHeight + 70;
  const leadCount = beside ? informationLeadCount(bottoms, pictureHeight, parts.sections.length) : 0;
  return (
    <View style={s.paper} onLayout={(e) => {
      const next = Math.floor(e.nativeEvent.layout.width);
      if (next > 0) setMeasuredWidth(next);
    }}>
      <Text accessibilityRole="header" style={s.title}>{layout.title}</Text>
      {beside && (
        <View key={measureKey} style={[s.measure, { width: textWidth }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {parts.sections.map((section, i) => (
            <View key={i} onLayout={(e) => {
              const { y, height } = e.nativeEvent.layout;
              const bottom = y + height;
              setSectionSizes((old) => old[measureKey]?.[i] === bottom ? old : {
                [measureKey]: { ...old[measureKey], [i]: bottom },
              });
            }}><Section section={section} /></View>
          ))}
        </View>
      )}
      <View style={beside ? s.row : s.stacked}>
        {beside && <View style={[s.column, { width: textWidth }]}>
          {parts.sections.slice(0, leadCount).map((section, i) => <Section key={i} section={section} />)}
        </View>}
        <View style={[s.mediaColumn, { width: frameWidth }]} onLayout={(e) => {
          const height = e.nativeEvent.layout.height;
          if (height > 0) setPhotoSize((old) => old?.key === measureKey && old.height === height ? old : { key: measureKey, height });
        }}>
          <View style={s.picture}>
            {art ? <Image source={art} style={[s.image, { width: bitmapWidth, height: bitmapHeight }]} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" /> :
              <View style={[s.image, s.placeholder, { width: bitmapWidth, height: bitmapHeight }]}>
                <Ionicons name="image-outline" size={25} color="#80958C" />
                <Text style={s.placeholderText}>{af ? "Binnekort" : "Coming soon"}</Text>
              </View>}
            {!!parts.picture && <Text style={s.caption}>{parts.picture.text}</Text>}
          </View>
          {designReview && <KeyFacts facts={informationReviewFacts(parts)} af={af} />}
        </View>
      </View>
      {parts.sections.slice(leadCount).map((section, i) => <Section key={i} section={section} />)}
    </View>
  );
}

const s = StyleSheet.create({
  header: { width: "100%", overflow: "visible" },
  foliage: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  leafLeft: { position: "absolute", top: 0, left: 0, width: 58, height: 58 },
  leafRight: { position: "absolute", top: 0, right: 0, width: 58, height: 58 },
  infoBadge: { width: "64%", aspectRatio: 1, borderRadius: 99, backgroundColor: "#8B80E8", borderWidth: 2, borderColor: "#BAAFFA", alignItems: "center", justifyContent: "center", shadowColor: "#432A85", shadowOpacity: 0.5, shadowRadius: 3, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  infoLetter: { fontFamily: "NunitoSans_800ExtraBold", color: "#FFF7E6", fontSize: 28, lineHeight: 33 },
  paper: { alignSelf: "stretch", minWidth: 0, maxWidth: "100%", borderRadius: 20, backgroundColor: "#FFF9ED", borderColor: "#E6D5B6", borderWidth: 1, padding: 13, gap: 12 },
  title: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 25, lineHeight: 30 },
  section: { gap: 6, minWidth: 0 },
  headingBand: { alignSelf: "flex-start", maxWidth: "100%", borderRadius: 13, backgroundColor: "#E9DFF9", paddingHorizontal: 9, paddingVertical: 5 },
  heading: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 17, lineHeight: 21 },
  body: { fontFamily: "NunitoSans_400Regular", fontSize: 16, lineHeight: 23, color: "#193C38" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, minWidth: 0, maxWidth: "100%" },
  column: { flexShrink: 0, minWidth: 0, gap: 12 },
  stacked: { gap: 12, alignItems: "center" },
  measure: { position: "absolute", top: 0, left: 0, opacity: 0, gap: 12 },
  mediaColumn: { flexGrow: 0, flexShrink: 0, gap: 10, maxWidth: "100%" },
  picture: { borderRadius: 16, padding: 5, borderWidth: 1, borderColor: "#FFFDF4", backgroundColor: "#FFFDF4", shadowColor: "#7C5D34", shadowOpacity: 0.15, shadowRadius: 5, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  image: { flexGrow: 0, flexShrink: 0, borderRadius: 11 },
  placeholder: { alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#F0E9DA", borderWidth: 1, borderColor: "#E0D4BE" },
  placeholderText: { color: "#526D67", fontFamily: "NunitoSans_700Bold", fontSize: 12, textAlign: "center" },
  caption: { fontFamily: "NunitoSans_400Regular", fontStyle: "italic", color: "#193C38", fontSize: 12, lineHeight: 16, padding: 5, textAlign: "center" },
  facts: { borderWidth: 1, borderColor: "#E2C68F", borderRadius: 15, backgroundColor: "#FFF7E6", overflow: "hidden" },
  factsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#FFB84D", padding: 8 },
  factsTitle: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 17, flexShrink: 1 },
  factsBody: { paddingHorizontal: 8 },
  factRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, paddingVertical: 8 },
  factDivider: { borderTopWidth: 1, borderTopColor: "#E6D5B6" },
  bullet: { width: 7, height: 7, borderRadius: 4, marginTop: 6, backgroundColor: "#105B56" },
  factText: { flex: 1, color: "#193C38", fontFamily: "NunitoSans_400Regular", fontSize: 14, lineHeight: 19 },
});
