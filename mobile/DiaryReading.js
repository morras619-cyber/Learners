// D2: native, lossless notebook layout. D3 supplies the custom sign/binding art.
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { StoryBanner, StoryHeader } from "./StoryReading";
const { diaryBlocks, diaryGeometry } = require("./diaryPresentation.cjs");

const RINGS = Array.from({ length: 7 }, (_, i) => i);
const RULES = Array.from({ length: 160 }, (_, i) => i);
const LINE_HEIGHT = 26;

export function DiaryHeader({ width, compact, label }) {
  // Reuse the existing approved wooden board until the dedicated D3 asset is ready.
  return <StoryHeader width={width} compact={compact} label={label} />;
}

function DiaryIllustration({ filename, imageSize }) {
  if (!filename || !imageSize.width) return null;
  return (
    <View style={s.picture}>
      <StoryBanner key={filename} filename={filename} imageSize={imageSize} />
    </View>
  );
}

function Notebook({ layout, fontScale }) {
  const [paperHeight, setPaperHeight] = useState(0);
  const blocks = diaryBlocks(layout.paragraphs, layout.diary);
  const spacing = LINE_HEIGHT * Math.max(1, fontScale || 1);
  const observation = layout.diary === "observation-log";
  return (
    <View style={[s.cover, observation && s.logCover]}>
      <View
        style={[s.paper, observation && s.logPaper]}
        onLayout={(event) => setPaperHeight(event.nativeEvent.layout.height)}
      >
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={s.rules}
        >
          {RULES.filter((i) => (i + 1) * spacing < paperHeight).map((i) => (
            <View key={i} style={[s.rule, { top: (i + 1) * spacing }]} />
          ))}
        </View>
        {!observation && (
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={s.binding}
          >
            {RINGS.map((i) => (
              <View key={i} style={s.ring} />
            ))}
          </View>
        )}
        {!!layout.title && (
          <Text accessibilityRole="header" style={s.title}>
            {layout.title}
          </Text>
        )}
        <View style={s.blocks}>
          {blocks.map((lines, i) => (
            <Text key={i} style={s.body}>
              {lines.map((line, j) => (
                <Text key={j} style={s[line.role]}>
                  {j ? "\n" : ""}
                  {line.raw}
                </Text>
              ))}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

export function DiaryPassage({ layout, frameWidth, gutter, fontScale }) {
  const { split, imageSize } = diaryGeometry(
    frameWidth,
    gutter,
    fontScale,
    !!layout.illustration,
  );
  return (
    <View style={[s.page, split && s.split]}>
      <View style={split ? s.leftColumn : s.singleColumn}>
        <Notebook layout={layout} fontScale={fontScale} />
      </View>
      {!!layout.illustration && (
        <DiaryIllustration filename={layout.illustration} imageSize={imageSize} />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { gap: 12, minWidth: 0 },
  split: { flexDirection: "row", alignItems: "flex-start" },
  leftColumn: { flex: 1, minWidth: 0 },
  singleColumn: { minWidth: 0 },
  cover: {
    backgroundColor: "#8B80E8",
    padding: 4,
    paddingLeft: 10,
    borderRadius: 17,
  },
  logCover: { paddingLeft: 4, backgroundColor: "#C4DCD5" },
  paper: {
    backgroundColor: "#FFF7E6",
    borderRadius: 12,
    padding: 16,
    paddingLeft: 24,
    gap: 14,
    overflow: "hidden",
  },
  logPaper: { paddingLeft: 16 },
  rules: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  rule: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#D8D9E8",
  },
  binding: {
    position: "absolute",
    top: 20,
    left: 1,
    bottom: 20,
    width: 18,
    justifyContent: "space-between",
  },
  ring: {
    width: 14,
    height: 9,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#B27A24",
    backgroundColor: "#FFDC86",
  },
  title: {
    color: "#105B56",
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 23,
    lineHeight: 29,
  },
  blocks: { gap: 12 },
  body: {
    color: "#193C38",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 17,
    lineHeight: LINE_HEIGHT,
  },
  date: { color: "#105B56", fontFamily: "NunitoSans_800ExtraBold", fontStyle: "italic" },
  greeting: { color: "#105B56", fontStyle: "italic" },
  signature: { color: "#105B56", fontStyle: "italic", fontFamily: "NunitoSans_800ExtraBold" },
  picture: {
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 5,
    borderWidth: 1,
    borderColor: "#E4DCC8",
    maxWidth: "100%",
  },
});
