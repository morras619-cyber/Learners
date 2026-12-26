// RG3B.4 native information text. Source text stays separate from artwork.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PoetryHeader } from "./PoetryReading";
import { informationArtwork } from "./assets/reading/information";
const { informationParts, informationGeometry, informationCaption, informationFlow } = require("./informationPresentation.cjs");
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
      <PoetryHeader width={width} compact={compact} label={label} />
    </View>
  );
}

function Section({ section, onLayout, onBodyLayout, onLines }) {
  return (
    <View style={s.section} onLayout={onLayout}>
      {!!section.heading && <View style={s.headingBand}>
        <Text accessibilityRole="header" style={s.heading}>{section.heading}</Text>
      </View>}
      <Text style={s.body} onLayout={onBodyLayout} onTextLayout={onLines} textBreakStrategy="simple">{section.body.trimStart()}</Text>
    </View>
  );
}

export function InformationPassage({ layout, width, fontScale }) {
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [sectionSizes, setSectionSizes] = useState({});
  const [photoSize, setPhotoSize] = useState(null);
  const parts = informationParts(layout);
  const paperWidth = Math.max(1, Math.min(width, measuredWidth || width));
  // Preserve the full width of source diagrams and tables; use the same framed artwork.
  const structured = ["process_diagram", "system_diagram", "comparison_table"].includes(layout.information.subtype);
  const { beside, frameWidth, bitmapWidth, bitmapHeight, textWidth } = informationGeometry(paperWidth, structured ? Math.max(1.2, fontScale) : fontScale);
  const af = layout.information.language === "af";
  const art = informationArtwork[layout.information.art];
  const measureKey = JSON.stringify([layout.title, parts.sections.map((p) => p.raw), textWidth, frameWidth, fontScale]);
  const measurements = parts.sections.map((_, i) => sectionSizes[measureKey]?.[i]);
  const pictureHeight = photoSize?.key === measureKey ? photoSize.height : bitmapHeight + 70;
  const flow = beside ? informationFlow(parts.sections, measurements, pictureHeight) : { lead: [], rest: parts.sections };
  const record = (i, patch) => setSectionSizes((old) => {
    const before = old[measureKey]?.[i] || {};
    const next = { ...before, ...patch };
    if (JSON.stringify(before) === JSON.stringify(next)) return old;
    return { [measureKey]: { ...old[measureKey], [i]: next } };
  });
  return (
    <View style={s.paper} onLayout={(e) => {
      const next = Math.floor(e.nativeEvent.layout.width);
      if (next > 0) setMeasuredWidth(next);
    }}>
      <Text accessibilityRole="header" style={s.title}>{layout.title}</Text>
      {beside && (
        <View key={measureKey} style={[s.measure, { width: textWidth }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {parts.sections.map((section, i) => (
            <Section key={i} section={section}
              onLayout={(e) => {
                const { y, height } = e.nativeEvent.layout;
                record(i, { top: y, bottom: y + height });
              }}
              onBodyLayout={(e) => record(i, { bodyY: e.nativeEvent.layout.y })}
              onLines={(e) => record(i, { lines: e.nativeEvent.lines.map(({ text, y, height }) => ({ text, y, height })) })}
            />
          ))}
        </View>
      )}
      <View style={s.flowStart}>
      <View style={beside ? s.row : s.stacked}>
        {beside && <View style={[s.column, { width: textWidth }]}>
          {flow.lead.map((section, i) => <Section key={i} section={section} />)}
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
            {!!parts.picture && <Text style={s.caption}>{informationCaption(parts.picture.text)}</Text>}
          </View>
        </View>
      </View>
        {flow.rest[0]?.continuation && <Section section={flow.rest[0]} />}
      </View>
      {flow.rest.slice(flow.rest[0]?.continuation ? 1 : 0).map((section, i) => <Section key={i} section={section} />)}
    </View>
  );
}

const s = StyleSheet.create({
  header: { width: "100%", overflow: "visible" },
  foliage: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  leafLeft: { position: "absolute", top: 0, left: 0, width: 58, height: 58 },
  leafRight: { position: "absolute", top: 0, right: 0, width: 58, height: 58 },
  paper: { alignSelf: "stretch", minWidth: 0, maxWidth: "100%", borderRadius: 20, backgroundColor: "#FFF9ED", borderColor: "#E6D5B6", borderWidth: 1, padding: 13, gap: 8 },
  title: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 25, lineHeight: 30 },
  section: { gap: 4, minWidth: 0 },
  headingBand: { alignSelf: "flex-start", maxWidth: "100%", borderRadius: 13, backgroundColor: "#E9DFF9", paddingHorizontal: 9, paddingVertical: 5 },
  heading: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontSize: 17, lineHeight: 21 },
  body: { fontFamily: "NunitoSans_400Regular", fontSize: 16, lineHeight: 23, color: "#193C38" },
  // A split paragraph is one continuous block: no extra paper gap at the wrap.
  flowStart: { gap: 0, minWidth: 0 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, minWidth: 0, maxWidth: "100%" },
  column: { flexShrink: 0, minWidth: 0, gap: 8 },
  stacked: { gap: 8, alignItems: "center" },
  measure: { position: "absolute", top: 0, left: 0, opacity: 0, gap: 8 },
  mediaColumn: { flexGrow: 0, flexShrink: 0, gap: 10, maxWidth: "100%" },
  picture: { borderRadius: 16, padding: 5, borderWidth: 1, borderColor: "#FFFDF4", backgroundColor: "#FFFDF4", shadowColor: "#7C5D34", shadowOpacity: 0.15, shadowRadius: 5, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  image: { flexGrow: 0, flexShrink: 0, borderRadius: 11 },
  placeholder: { alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#F0E9DA", borderWidth: 1, borderColor: "#E0D4BE" },
  placeholderText: { color: "#526D67", fontFamily: "NunitoSans_700Bold", fontSize: 12, textAlign: "center" },
  caption: { fontFamily: "NunitoSans_400Regular", fontStyle: "italic", color: "#193C38", fontSize: 12, lineHeight: 16, padding: 5, textAlign: "center" },
});
