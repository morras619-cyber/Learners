import React, { useState } from "react";
import { Image, Text, View, StyleSheet, useWindowDimensions } from "react-native";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { premium } from "./PremiumUI";
import SubjectCarousel from "./SubjectCarousel";
const { centres, subjectTiles, gridGeometry } = require("./practiceSubjectGrid.cjs");
const approvedArt = {
  languages: require("./assets/practice-centre/subject-art/languages.webp"),
  math: require("./assets/practice-centre/subject-art/math.webp"),
  science: require("./assets/practice-centre/subject-art/science.webp"),
  social: require("./assets/practice-centre/subject-art/social.webp"),
  creative: require("./assets/practice-centre/subject-art/creative.webp"),
  life: require("./assets/practice-centre/subject-art/life.webp"),
  english: require("./assets/practice-centre/subject-art/english.webp"),
  afrikaans: require("./assets/practice-centre/subject-art/afrikaans.webp"),
  geography: require("./assets/practice-centre/subject-art/geography.webp"),
  ems: require("./assets/practice-centre/subject-art/ems.webp"),
  technology: require("./assets/practice-centre/subject-art/technology.webp"),
  history: require("./assets/practice-centre/subject-art/history.webp"),
};
const artworkReady = Object.values(approvedArt).every((source) => {
  const info = Image.resolveAssetSource(source);
  return info?.width > 1 && info?.height > 1;
});

function SubjectTile({ tile, size, fontScale, onPress }) {
  const [failed, setFailed] = useState(false);
  const long = tile.label.split("\n").some((line) => line.length > 18);
  const accessible = fontScale > 1.25 || size < 85;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tile.fullLabel}
      onPress={onPress}
      style={{ width: size }}
    >
      {failed || accessible ? (
        <View style={[premium.creamCard, s.fallbackTile, { minHeight: size }]}>
          <Text style={s.fallbackLabel}>{tile.fullLabel}</Text>
        </View>
      ) : (
        <View style={{ width: size, height: size, overflow: "hidden" }}>
          <Image
            source={approvedArt[tile.art]}
            accessible={false}
            resizeMode="contain"
            onError={() => setFailed(true)}
            style={{ position: "absolute", top: 0, left: 0, width: size, height: size }}
          />
          <View
            style={[
              {
                position: "absolute",
                left: size * 0.055,
                width: size * 0.89,
                top: size * (centres[tile.art] - (long ? 0.17 : 0.12)),
                height: size * (long ? 0.34 : 0.24),
                alignItems: "center",
                justifyContent: "center",
              },
              long && {
                backgroundColor: "#fff3de",
                borderRadius: 18,
                borderBottomWidth: 3,
                borderColor: "#d99853",
              },
            ]}
          >
            <Text
              numberOfLines={long ? 3 : 2}
              adjustsFontSizeToFit
              minimumFontScale={0.65}
              style={[
                s.tileText,
                {
                  fontSize: Math.min(
                    18,
                    size * (long ? 0.083 : tile.label.length > 21 ? 0.084 : 0.102),
                  ),
                },
              ]}
            >
              {tile.label}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default function PracticeSubjectGrid({ subjects, art, lang, onOpen }) {
  const [groupId, setGroupId] = useState(null);
  const [panelWidth, setPanelWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const t = (en, af) => (lang ? af : en);
  const all = subjectTiles(subjects, lang);
  const active = all.find((x) => x.id === groupId);
  const tiles = active?.children || all;
  // Until every approved graphic has been uploaded, retain the working subject carousel.
  if (!artworkReady)
    return (
      <>
        <Text accessibilityRole="header" style={s.title}>
          {t("Choose your subject", "Kies jou vak")}
        </Text>
        {subjects.length ? (
          <SubjectCarousel subjects={subjects} art={art} lang={lang} onOpen={onOpen} />
        ) : (
          <Text style={s.empty}>{t("No subjects available.", "Geen vakke beskikbaar nie.")}</Text>
        )}
      </>
    );
  const { size, gap, padding } = gridGeometry(panelWidth || 1, fontScale);
  return (
    <View onLayout={(e) => setPanelWidth(e.nativeEvent.layout.width)} style={s.panel}>
      {active && (
        <Pressable accessibilityRole="button" onPress={() => setGroupId(null)} style={s.back}>
          <Text style={s.backText}>{t("‹ All subjects", "‹ Alle vakke")}</Text>
        </Pressable>
      )}
      <Text accessibilityRole="header" style={s.title}>
        {active?.label || t("Choose your subject", "Kies jou vak")}
      </Text>
      {panelWidth > 0 && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap,
            paddingHorizontal: padding,
          }}
        >
          {tiles.map((tile) => (
            <SubjectTile
              key={tile.id}
              tile={tile}
              size={size}
              fontScale={fontScale}
              onPress={() => (tile.children ? setGroupId(tile.id) : onOpen(tile.item))}
            />
          ))}
        </View>
      )}
      {!tiles.length && (
        <Text style={s.empty}>{t("No subjects available.", "Geen vakke beskikbaar nie.")}</Text>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  panel: {
    position: "relative",
    paddingTop: 4,
    paddingBottom: 8,
    gap: 12,
    overflow: "hidden",
    borderRadius: 24,
  },

  title: {
    fontFamily: DISPLAY_BOLD,
    fontSize: 22,
    color: WRAGGIES.ink,
    textAlign: "center",
    backgroundColor: "#FFF7E6",
    borderRadius: 16,
    alignSelf: "center",
    paddingVertical: 5,
    paddingHorizontal: 14,
  },
  tileText: {
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    textAlign: "center",
    includeFontPadding: false,
  },
  fallbackTile: { justifyContent: "center", alignItems: "center" },
  fallbackLabel: {
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    textAlign: "center",
    fontSize: 15,
  },
  empty: {
    fontFamily: "NunitoSans_400Regular",
    color: WRAGGIES.ink,
    textAlign: "center",
    padding: 12,
  },
  back: { alignSelf: "flex-start", padding: 10, marginLeft: 14 },
  backText: { fontFamily: DISPLAY_SEMIBOLD, color: WRAGGIES.teal, fontSize: 15 },
});
