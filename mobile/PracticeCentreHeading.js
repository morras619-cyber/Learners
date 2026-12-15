import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import React from "react";
import { Image, View, Text, StyleSheet, useWindowDimensions } from "react-native";
import { graphics } from "./PremiumUI";

// Reuse the founder-approved hanging-board artwork, at its native ratio.
// The live Practice Centre has no top padding, so the rope ends meet its header.
export default function PracticeCentreHeading({ lang, grade }) {
  const { width, fontScale } = useWindowDimensions();
  const t = (en, af) => (lang ? af : en);
  const wideText = fontScale > 1.25;
  const boardWidth = Math.min(290, Math.max(220, width - 48));
  const boardHeight = Math.round(boardWidth * 385 / 760);
  const [failed, setFailed] = React.useState(false);
  return (
    <View style={[s.board, wideText || failed ? s.fallback : { width: boardWidth, height: boardHeight, paddingTop: Math.round(boardHeight * .25), paddingHorizontal: 20, paddingBottom: 8 }]}>
      {!wideText && !failed && <Image source={graphics.hanging} accessible={false} resizeMode="contain" onError={() => setFailed(true)} style={[s.art, { width: boardWidth, height: boardHeight }]} />}
      <Text accessibilityRole="header" style={s.title}>{t("Practice Centre", "Oefensentrum")}</Text>
      <Text style={s.grade}>{t("Grade", "Graad")} {grade}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  board: { alignSelf: "center", position: "relative", justifyContent: "center", alignItems: "center", gap: 2 },
  fallback: { backgroundColor: "#8D5029", borderRadius: 16, padding: 14, maxWidth: "100%", marginTop: 8 },
  art: { position: "absolute", top: 0, left: 0 },
  title: { fontFamily: DISPLAY_BOLD, fontSize: 20, color: "#FFF7E6", textAlign: "center", textShadowColor: "#583319", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  grade: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 15, color: "#FFF7E6", textAlign: "center" },
});
