// R4.1: separate short-story presentation, with the original title and paragraph text.
// IPS4.3 revised: exact approved story banners in normal reading practice.
import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const SIGN = require("./assets/reading/reading-sign.webp");
const BANNERS = {
  "die-nuwe-tekkies-v01.webp": require("./assets/story-illustrations/die-nuwe-tekkies-v01.webp"),
  "the-party-v02.webp": require("./assets/story-illustrations/the-party-v02.webp"),
  "the-bike-v02.webp": require("./assets/story-illustrations/the-bike-v02.webp"),
  "kobus-se-hond-v02.webp": require("./assets/story-illustrations/kobus-se-hond-v02.webp"),
  "the-surprise-v02.webp": require("./assets/story-illustrations/the-surprise-v02.webp"),
  "die-koek-vir-oupa-v02.webp": require("./assets/story-illustrations/die-koek-vir-oupa-v02.webp"),
  "the-phone-v01.webp": require("./assets/story-illustrations/the-phone-v01.webp"),
  "the-old-bicycle-v02.webp": require("./assets/story-illustrations/the-old-bicycle-v02.webp"),
  "the-solo-v02.webp": require("./assets/story-illustrations/the-solo-v02.webp"),
  "two-seeds-v02.webp": require("./assets/story-illustrations/two-seeds-v02.webp"),
};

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

// A failed decorative image disappears without replacing or obscuring the reading text.
function StoryBanner({ filename, imageSize }) {
  const [failed, setFailed] = useState(false);
  const source = BANNERS[filename];
  if (!source || failed || !imageSize?.width) return null;
  return (
    <Image
      source={source}
      style={[s.banner, { width: imageSize.width, height: imageSize.height }]}
      resizeMode="contain"
      onError={() => setFailed(true)}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

export function StoryPassage({ layout, imageSize }) {
  const illustrated = !!layout.illustration;
  return (
    <View style={[s.page, illustrated && s.illustratedPage]}>
      {!!layout.title && (
        <Text accessibilityRole="header" style={[s.title, illustrated && s.illustratedTitle]}>
          {layout.title}
        </Text>
      )}
      {!!layout.illustration && (
        <StoryBanner
          key={layout.illustration}
          filename={layout.illustration}
          imageSize={imageSize}
        />
      )}
      <View style={[s.paragraphs, illustrated && s.illustratedParagraphs]}>
        {layout.paragraphs.map((paragraph, i) => (
          <Text key={i} style={[s.body, illustrated && s.illustratedBody]}>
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
  // Numeric width and height: native image intrinsic dimensions must never size the reader.
  banner: { alignSelf: "center", borderRadius: 14, flexGrow: 0, flexShrink: 0 },
  illustratedPage: { gap: 10 },
  illustratedTitle: { textAlign: "left", fontSize: 23, lineHeight: 29 },
  illustratedParagraphs: { gap: 10 },
  illustratedBody: { fontSize: 16, lineHeight: 23 },
  paragraphs: { gap: 12 },
  body: {
    color: "#193C38",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 18,
    lineHeight: 27,
  },
});
