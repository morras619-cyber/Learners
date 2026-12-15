import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import React from "react";
import { Image, View, Text, StyleSheet, useWindowDimensions } from "react-native";
const artwork = require("./assets/practice-centre/practice-heading.webp");
const RATIO = 1100 / 608;

// PC1-A only: approved blank artwork; live text stays bilingual and grade-specific.
export default function PracticeCentreHeading({ lang, grade }) {
  const { width, fontScale } = useWindowDimensions();
  const t = (en, af) => (lang ? af : en);
  const [failed, setFailed] = React.useState(false);
  const boardWidth = Math.min(340, Math.max(160, width - 48));
  const boardHeight = boardWidth / RATIO;
  const source = Image.resolveAssetSource(artwork);
  const ready = !failed && source?.width > 1 && fontScale <= 1.25 && width >= 320;
  const title = t("Practice Centre", "Oefensentrum");
  const gradeLabel = t("Grade", "Graad") + " " + grade;
  if (!ready) {
    return (
      <View style={[s.board, s.fallback]}>
        <Text accessibilityRole="header" style={s.fallbackTitle}>{title}</Text>
        <Text style={s.fallbackGrade}>{gradeLabel}</Text>
      </View>
    );
  }
  return (
    <View style={[s.board, { width: boardWidth, height: boardHeight }]}>
      <Image source={artwork} accessible={false} resizeMode="contain"
        onError={() => setFailed(true)} style={StyleSheet.absoluteFillObject} />
      <View style={[s.titleSlot, { left: boardWidth * .13, width: boardWidth * .73, top: boardHeight * .30, height: boardHeight * .15 }]}>
        <Text accessibilityRole="header" style={[s.title, { fontSize: boardWidth * .071 }]}
          numberOfLines={1} adjustsFontSizeToFit>{title}</Text>
      </View>
      <View style={[s.gradeSlot, { left: boardWidth * .24, width: boardWidth * .43, top: boardHeight * .59, height: boardHeight * .17 }]}>
        <Text style={[s.grade, { fontSize: boardWidth * .061 }]}
          numberOfLines={1} adjustsFontSizeToFit>{gradeLabel}</Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  board: { alignSelf: "center", position: "relative" },
  fallback: { backgroundColor: "#8D5029", borderRadius: 16, padding: 14, maxWidth: "100%", marginTop: 8, alignItems: "center", gap: 4 },
  titleSlot: { position: "absolute", justifyContent: "center", alignItems: "center" },
  gradeSlot: { position: "absolute", justifyContent: "center", alignItems: "center" },
  title: { fontFamily: DISPLAY_BOLD, color: "#FFF7E6", textAlign: "center", textShadowColor: "#583319", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 2 },
  grade: { fontFamily: DISPLAY_SEMIBOLD, color: "#062C29", textAlign: "center" },
  fallbackTitle: { fontFamily: DISPLAY_BOLD, fontSize: 20, color: "#FFF7E6", textAlign: "center" },
  fallbackGrade: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 15, color: "#FFF7E6", textAlign: "center" },
});
