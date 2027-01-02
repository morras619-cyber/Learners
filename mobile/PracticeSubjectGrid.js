import { usePageLayout } from "./PageScene";
import React, { useState } from "react";
import { Image, Text, View, StyleSheet, useWindowDimensions } from "react-native";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { icons, isRealArtwork } from "./PracticePolishArt";
import SubjectCarousel from "./SubjectCarousel";
const { captionParts, subjectTiles, gridGeometry } = require("./practiceSubjectGrid.cjs");
const artworkReady = Object.values(icons).every(isRealArtwork);

function SubjectTile({ tile, size, iconWidth, compact, onPress }) {
  const [failed, setFailed] = useState(false);
  const { title, detail } = captionParts(tile.label);
  const source = icons[tile.art];
  const info = Image.resolveAssetSource(source);
  // The illustrations have different aspect ratios. Align their bases along the caption.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={tile.fullLabel}
      onPress={onPress}
      style={({ pressed }) => [s.tile, { width: size }, pressed && s.pressed]}
    >
      {!failed && (
        <View style={[s.art, { height: Math.ceil(iconWidth * 0.625) }]}>
          <Image
            source={source}
            accessible={false}
            resizeMode="contain"
            onError={() => setFailed(true)}
            style={{ width: iconWidth, height: (iconWidth * info.height) / info.width }}
          />
        </View>
      )}
      <View
        style={[s.caption, compact && { minHeight: 44, paddingHorizontal: 3, paddingVertical: 3 }]}
      >
        <Text style={[s.tileText, { fontSize: compact ? 14 : title.length > 14 ? 15 : 17 }]}>
          {title}
        </Text>
        {detail !== "" && <Text style={[s.detail, compact && { fontSize: 12 }]}>{detail}</Text>}
      </View>
    </Pressable>
  );
}

export default function PracticeSubjectGrid({ subjects, art, lang, onOpen }) {
  const [groupId, setGroupId] = useState(null);
  const [panelWidth, setPanelWidth] = useState(0);
  const { short, split, compact: narrow } = usePageLayout();
  const compact = short && split;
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
          <Text style={s.empty}>{t("No subjects available.", "Hier is nog geen vakke nie.")}</Text>
        )}
      </>
    );
  const { size, gap, padding, iconWidth } = gridGeometry(panelWidth || 1, fontScale, compact);
  return (
    <View
      onLayout={(e) => setPanelWidth(e.nativeEvent.layout.width)}
      style={[s.panel, (compact || narrow) && { gap: 6, paddingTop: 0, paddingBottom: 4 }]}
    >
      {active && (
        <Pressable accessibilityRole="button" onPress={() => setGroupId(null)} style={s.back}>
          <Text style={s.backText}>{t("‹ All subjects", "‹ Alle vakke")}</Text>
        </Pressable>
      )}
      <Text
        accessibilityRole="header"
        style={[s.title, compact && { fontSize: 17, paddingVertical: 2 }]}
      >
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
              compact={compact}
              key={tile.id}
              tile={tile}
              size={size}
              iconWidth={compact && size < 135 ? 49 : narrow ? Math.min(iconWidth, 92) : iconWidth}
              onPress={() => (tile.children ? setGroupId(tile.id) : onOpen(tile.item))}
            />
          ))}
        </View>
      )}
      {!tiles.length && (
        <Text style={s.empty}>{t("No subjects available.", "Hier is nog geen vakke nie.")}</Text>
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
  tile: { alignItems: "center" },
  pressed: { opacity: 0.85, transform: [{ translateY: 2 }] },
  art: { justifyContent: "flex-end", marginBottom: -5 },
  caption: {
    width: "100%",
    flexGrow: 1,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    backgroundColor: "#fff6e4",
    borderRadius: 18,
    borderWidth: 1,
    borderTopWidth: 2,
    borderBottomWidth: 3,
    borderColor: "#f0cd95",
    borderTopColor: "#fffef7",
    borderBottomColor: "#c88942",
    boxShadow: "0px 3px 5px rgba(50,32,8,0.22)",
  },
  detail: { fontFamily: "NunitoSans_700Bold", fontSize: 13, color: "#315755", textAlign: "center" },
  empty: {
    fontFamily: "NunitoSans_400Regular",
    color: WRAGGIES.ink,
    textAlign: "center",
    padding: 12,
  },
  back: { alignSelf: "flex-start", padding: 10, marginLeft: 14 },
  backText: { fontFamily: DISPLAY_SEMIBOLD, color: WRAGGIES.teal, fontSize: 15 },
});
