// RG3B.2: native reading content, with the founder-approved shared wooden sign.
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
const { poetryStanzas } = require("./poetryPresentation.cjs");

const SIGN = require("./assets/reading/reading-sign.webp");

export function PoetryHeader({ width, compact, label, newspaperIcon, genreBadge }) {
  const signWidth = Math.min(width * 0.88, compact ? 228 : 310);
  const signHeight = (signWidth * 427) / 1280;
  const lift = Math.ceil(signHeight * 0.06);
  return (
    <View style={[s.header, { height: signHeight - lift }]}>
      <View style={[s.sign, { width: signWidth, height: signHeight, top: -lift }]}>
        <Image
          source={SIGN}
          style={s.signArt}
          resizeMode="contain"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        {!!newspaperIcon && (
          <Image
            source={newspaperIcon}
            style={s.genreIcon}
            resizeMode="contain"
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        )}
        {!!genreBadge && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.genreIcon, s.genreBadge]}>{genreBadge}</View>}
        <View style={s.labelSlot}>
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.65}
            style={[s.label, { fontSize: Math.min(24, Math.max(16, signWidth * 0.077)) }]}
          >
            {label}
          </Text>
        </View>
      </View>
    </View>
  );
}

export function PoetryPassage({ layout }) {
  return (
    <View style={s.sheet}>
      {!!layout.title && (
        <Text accessibilityRole="header" style={s.title}>
          {layout.title}
        </Text>
      )}
      <View
        style={s.divider}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={s.dividerLine} />
        <View style={s.diamond} />
        <View style={s.dividerLine} />
      </View>
      <View style={s.stanzas}>
        {poetryStanzas(layout.paragraphs).map((raw, i) => (
          <Text key={i} style={s.verse} textBreakStrategy="simple">
            {raw}
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: { alignItems: "center", overflow: "visible" },
  sign: { position: "absolute" },
  signArt: { width: "100%", height: "100%" },
  genreIcon: { position: "absolute", left: "3%", top: "17%", width: "32%", height: "74%" },
  genreBadge: { alignItems: "center", justifyContent: "center" },
  labelSlot: {
    position: "absolute",
    left: "32%",
    right: "15%",
    top: "36%",
    bottom: "27%",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: "#E8CCA1",
    fontFamily: "NunitoSans_800ExtraBold",
    textTransform: "uppercase",
    textAlign: "center",
    textShadowColor: "#603317",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  sheet: {
    backgroundColor: "#FFFCF5",
    borderWidth: 1,
    borderTopWidth: 3,
    borderColor: "#E0CDA6",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 18,
  },
  title: {
    color: "#105B56",
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 23,
    lineHeight: 29,
    textAlign: "center",
  },
  divider: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: 9 },
  dividerLine: { width: 34, height: 1, backgroundColor: "#B8904E" },
  diamond: { width: 8, height: 8, backgroundColor: "#B8904E", transform: [{ rotate: "45deg" }] },
  stanzas: { gap: 18, minWidth: 0 },
  verse: {
    color: "#193C38",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 17,
    lineHeight: 26,
    textAlign: "left",
    flexShrink: 1,
  },
});
