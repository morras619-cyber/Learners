// D3: approved diary graphics around native, lossless reading text.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { StoryBanner } from "./StoryReading";
const { diaryBlocks, diaryGeometry, diaryOpeningCount, diaryRuleOffsets } = require("./diaryPresentation.cjs");

const SIGN_EN = require("./assets/reading/diary/diary-sign-en.webp");
const SIGN_AF = require("./assets/reading/diary/diary-sign-af.webp");
const RING = require("./assets/reading/diary/diary-binding-ring.webp");
const CLIP = require("./assets/reading/diary/diary-paperclip.webp");
const FOLIAGE_LEFT = require("./assets/reading/foliage-left.webp");
const FOLIAGE_RIGHT = require("./assets/reading/foliage-right.webp");
const LINE_HEIGHT = 26;

export function DiaryHeader({ width, compact, label }) {
  const signWidth = Math.min(width * 0.88, compact ? 228 : 310);
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={label} style={s.header}>
      {!compact && (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.foliage}>
          <Image source={FOLIAGE_LEFT} style={s.leafLeft} resizeMode="contain" />
          <Image source={FOLIAGE_RIGHT} style={s.leafRight} resizeMode="contain" />
        </View>
      )}
      <Image
        source={label === "Dagboek" ? SIGN_AF : SIGN_EN}
        style={{ width: signWidth, height: (signWidth * 333) / 1000 }}
        resizeMode="contain"
        accessible={false}
        importantForAccessibility="no"
      />
    </View>
  );
}

function DiaryIllustration({ filename, imageSize, beside }) {
  if (!filename || !imageSize.width) return null;
  return (
    <StoryBanner
      key={filename}
      filename={filename}
      imageSize={imageSize}
      resizeMode="cover"
      renderFrame={(image) => (
        <View style={[s.picture, beside && s.pictureBeside]}>
          {image}
          <Image
            source={CLIP}
            style={s.clip}
            resizeMode="contain"
            accessible={false}
            importantForAccessibility="no"
            pointerEvents="none"
          />
        </View>
      )}
    />
  );
}

// Each paragraph has its own measured rules. No assumptions about wrapped lines,
// paragraph gaps, mixed font styles or the width beside a photograph.
function RuledParagraph({ lines }) {
  const [offsets, setOffsets] = useState([]);
  return (
    <View style={s.ruledParagraph}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={s.rules}
      >
        {offsets.map((top, i) => (
          <View key={i} style={[s.rule, { top }]} />
        ))}
      </View>
      <Text
        style={s.body}
        onTextLayout={(event) => {
          const next = diaryRuleOffsets(event.nativeEvent.lines);
          setOffsets((previous) =>
            previous.length === next.length && previous.every((value, i) => value === next[i])
              ? previous
              : next,
          );
        }}
      >
        {lines.map((line, j) => (
          <Text key={j} style={line.role === "body" ? undefined : s[line.role]}>
            {j ? "\n" : ""}
            {line.raw}
          </Text>
        ))}
      </Text>
    </View>
  );
}

function Notebook({ layout, split, imageSize }) {
  const [paperHeight, setPaperHeight] = useState(0);
  const blocks = diaryBlocks(layout.paragraphs, layout.diary);
  const observation = layout.diary === "observation-log";
  const beside = split && !observation && !!layout.illustration;
  const opening = beside ? diaryOpeningCount(blocks) : blocks.length;
  const renderBlocks = (parts, offset = 0) =>
    parts.map((lines, i) => <RuledParagraph key={i + offset} lines={lines} />);
  const ringCount = Math.max(0, Math.min(80, Math.floor((paperHeight - 38) / 40) + 1));
  return (
    <View style={[s.cover, observation && s.logCover]}>
      <View
        style={[s.paper, observation && s.logPaper]}
        onLayout={(event) => setPaperHeight(event.nativeEvent.layout.height)}
      >
        <View style={s.blocks}>
          <View style={beside ? s.openingRow : s.blocks}>
            <View style={[s.blocks, beside && s.openingText]}>
              {renderBlocks(blocks.slice(0, opening))}
            </View>
            {beside && (
              <DiaryIllustration filename={layout.illustration} imageSize={imageSize} beside />
            )}
          </View>
          {renderBlocks(blocks.slice(opening), opening)}
          {!!layout.illustration && !beside && (
            <DiaryIllustration filename={layout.illustration} imageSize={imageSize} />
          )}
        </View>
      </View>
      {!observation && (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={s.binding}
        >
          {Array.from({ length: ringCount }, (_, i) => (
            <Image key={i} source={RING} style={s.ring} resizeMode="contain" accessible={false} />
          ))}
        </View>
      )}
    </View>
  );
}

export function DiaryPassage({ layout, frameWidth, gutter, fontScale }) {
  const { split, imageSize } = diaryGeometry(frameWidth, gutter, fontScale, !!layout.illustration);
  return (
    <View style={s.page}>
      {!!layout.title && (
        <Text accessibilityRole="header" style={s.title}>
          {layout.title}
        </Text>
      )}
      <Notebook
        key={JSON.stringify([layout.title, layout.paragraphs.map((p) => p.raw), frameWidth, gutter, fontScale, split, layout.illustration])}
        layout={layout}
        split={split}
        imageSize={imageSize}
      />
    </View>
  );
}

const s = StyleSheet.create({
  header: { alignItems: "center", justifyContent: "center" },
  page: { gap: 12, minWidth: 0 },
  foliage: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  leafLeft: { position: "absolute", top: 0, left: 0, width: 58, height: 58 },
  leafRight: { position: "absolute", top: 0, right: 0, width: 58, height: 58 },
  openingRow: { flexDirection: "row", alignItems: "flex-start" },
  openingText: { flex: 1, minWidth: 0 },
  cover: {
    backgroundColor: "#9846BA",
    padding: 5,
    paddingLeft: 12,
    paddingBottom: 9,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#74328F",
    shadowColor: "#4D2360",
    shadowOpacity: 0.16,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  logCover: { paddingLeft: 4, backgroundColor: "#C4DCD5" },
  paper: {
    backgroundColor: "#FFF7E6",
    borderRadius: 12,
    padding: 16,
    paddingLeft: 24,
    borderBottomWidth: 3,
    borderBottomColor: "#E9CDA1",
    gap: 14,
    overflow: "hidden",
  },
  logPaper: { paddingLeft: 16 },
  ruledParagraph: { paddingBottom: 2, overflow: "hidden" },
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
    top: 16,
    left: -4,
    width: 32,
    gap: 18,
  },
  ring: { width: 32, height: 22 },
  title: {
    color: "#105B56",
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 23,
    lineHeight: 29,
    textAlign: "center",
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
    marginTop: 12,
    shadowColor: "#193C38",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pictureBeside: { alignSelf: "flex-start", marginLeft: 10, marginTop: 8 },
  clip: { position: "absolute", right: 12, top: -10, width: 20, height: 28 },
});
