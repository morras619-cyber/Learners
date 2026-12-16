import React, { useState } from "react";
import { Image, Text, View, StyleSheet, useWindowDimensions } from "react-native";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { premium, useGraphicSurface } from "./PremiumUI";
import SubjectCarousel from "./SubjectCarousel";
const { centres, subjectTiles, gridGeometry } = require("./practiceSubjectGrid.cjs");
const approvedArt = {
  board: require("./assets/practice-centre/subject-art/board.webp"),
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
const artworkReady = Object.values(approvedArt).every(source => {
  const info = Image.resolveAssetSource(source);
  return info?.width > 1 && info?.height > 1;
});

function SubjectTile({ tile, size, fontScale, onPress }) {
  const [failed, setFailed] = useState(false);
  const accessible = fontScale > 1.25 || size < 85;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={tile.fullLabel}
      onPress={onPress} style={{ width: size }}>
      {failed || accessible ? (
        <View style={[premium.creamCard, s.fallbackTile, { minHeight: size }]}>
          <Text style={s.fallbackLabel}>{tile.fullLabel}</Text>
        </View>
      ) : (
        <View style={{ width: size, height: size, overflow: "hidden" }}>
          <Image source={approvedArt[tile.art]} accessible={false} resizeMode="contain"
            onError={() => setFailed(true)}
            style={{ position: "absolute", top: 0, left: 0, width: size, height: size }} />
          <View style={{ position: "absolute", left: size*.085, width: size*.83,
            top: size*(centres[tile.art]-.095), height: size*.19,
            alignItems: "center", justifyContent: "center" }}>
            <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={.6}
              style={[s.tileText, { fontSize: Math.min(18, size*.138), lineHeight: Math.min(19,size*.14) }]}>{tile.label}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export default function PracticeSubjectGrid({ subjects, art, lang, onOpen }) {
  const [groupId, setGroupId] = useState(null);
  const surface = useGraphicSurface();
  const { fontScale } = useWindowDimensions();
  const t = (en, af) => lang ? af : en;
  const all = subjectTiles(subjects,lang);
  const active = all.find(x => x.id === groupId);
  const tiles = active?.children || all;
  // Until every approved graphic has been uploaded, retain the working subject carousel.
  if (!artworkReady) return <>
    <Text accessibilityRole="header" style={s.title}>{t("Choose your subject", "Kies jou vak")}</Text>
    {subjects.length ? <SubjectCarousel subjects={subjects} art={art} lang={lang} onOpen={onOpen} /> :
      <Text style={s.empty}>{t("No subjects available.", "Geen vakke beskikbaar nie.")}</Text>}
  </>;
  const { size, gap, padding } = gridGeometry(surface.frame?.width || 1, fontScale);
  return (
    <View onLayout={surface.onLayout} style={[s.panel, !surface.loaded && s.fallbackPanel]}>
      {surface.frame && <Image accessible={false} source={approvedArt.board} resizeMode="stretch"
        capInsets={{ top: 40, left: 40, bottom: 40, right: 40 }}
        onLoad={surface.onLoad} onError={surface.onError}
        style={{ position: "absolute", left: 0, top: 0, width: surface.frame.width, height: surface.frame.height }} />}
      {active && <Pressable accessibilityRole="button" onPress={() => setGroupId(null)} style={s.back}>
        <Text style={s.backText}>{t("‹ All subjects", "‹ Alle vakke")}</Text>
      </Pressable>}
      <Text accessibilityRole="header" style={s.title}>{active?.label || t("Choose your subject", "Kies jou vak")}</Text>
      {surface.frame && <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap, paddingHorizontal: padding }}>
        {tiles.map(tile => <SubjectTile key={tile.id} tile={tile} size={size} fontScale={fontScale}
          onPress={() => tile.children ? setGroupId(tile.id) : onOpen(tile.item)} />)}
      </View>}
      {!tiles.length && <Text style={s.empty}>{t("No subjects available.", "Geen vakke beskikbaar nie.")}</Text>}
    </View>
  );
}
const s=StyleSheet.create({
  panel:{position:"relative", paddingTop:18,paddingBottom:18,gap:12,overflow:"hidden",borderRadius:24},
  fallbackPanel:{backgroundColor:"#FFF7E6"},
  title:{fontFamily:DISPLAY_BOLD,fontSize:22,color:WRAGGIES.ink,textAlign:"center",paddingHorizontal:14},
  tileText:{fontFamily:DISPLAY_SEMIBOLD,color:WRAGGIES.ink,textAlign:"center",includeFontPadding:false},
  fallbackTile:{justifyContent:"center",alignItems:"center"},
  fallbackLabel:{fontFamily:DISPLAY_SEMIBOLD,color:WRAGGIES.ink,textAlign:"center",fontSize:15},
  empty:{fontFamily:"NunitoSans_400Regular",color:WRAGGIES.ink,textAlign:"center",padding:12},
  back:{alignSelf:"flex-start",padding:10,marginLeft:14},
  backText:{fontFamily:DISPLAY_SEMIBOLD,color:WRAGGIES.teal,fontSize:15},
});
