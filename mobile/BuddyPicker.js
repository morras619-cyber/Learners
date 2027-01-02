import { usePageLayout } from "./PageScene";
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { buddies, mascotExpression } from "./mascotAssets";
import { PrimaryAction } from "./FractionsUI";
import { WoodenSign } from "./PremiumUI";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { INK, InkButton, TEXT, useSketch } from "./SketchParts";
const { MINT } = require("./softMint.cjs");
const { ids, labels, af } = require("./previewProfile.cjs");
export function buddyName(id, lang) {
  return (lang ? af : labels)[ids.indexOf(id)];
}
export default function BuddyPicker({ initialId, lang, onChoose, savedId }) {
  const [id, setId] = useState(initialId);
  const { width } = useWindowDimensions();
  const { split, short, usable } = usePageLayout();
  const panel = split ? Math.min(900, usable - 40) * 0.62 : usable;
  const size = Math.max(48, Math.min(short ? 54 : 76, Math.floor((panel - 80) / 5)));
  const name = buddyName(id, lang);
  // The one learner look with the intelligent home; the choice itself is the same.
  const sketch = useSketch();
  const title = lang ? "Kies jou maatjie" : "Choose your buddy";
  const choose =
    id === savedId
      ? (lang ? "Jou maatjie • " : "Your buddy • ") + name
      : (lang ? "Kies " : "Choose ") + name;
  const sceneStyle = [s.scene, split && { width: "38%", paddingBottom: 0, justifyContent: "center" }];
  const portrait = (
    <Image
      accessible={false}
      source={buddies[id]}
      style={{ width: "90%", height: split ? (short ? 96 : 190) : Math.min(290, width * 0.66) }}
      resizeMode="contain"
    />
  );
  return (
    <View style={[s.card, sketch && s.mintCard, split && { maxWidth: 900, flexDirection: "row" }]}>
      {sketch ? (
        <View style={[sceneStyle, s.mintScene]}>
          <Text accessibilityRole="header" style={[s.name, { color: TEXT }]}>
            {title}
          </Text>
          {portrait}
        </View>
      ) : (
      <ImageBackground
        source={require("./assets/adventure/landscape.webp")}
        style={sceneStyle}
        imageStyle={{ width: "100%", height: "100%" }}
      >
        <WoodenSign hanging style={{ width: "84%", maxWidth: 305, alignSelf: "center" }}>
          <Text accessibilityRole="header" style={[s.name, { color: "white" }]}>
            {title}
          </Text>
        </WoodenSign>
        {portrait}
      </ImageBackground>
      )}
      <View style={[s.sheet, sketch && s.mintSheet, split && { flex: 1, marginTop: 0, paddingVertical: 6, gap: 6 }]}>
        <Text accessibilityLiveRegion="polite" style={[s.name, sketch && { color: TEXT }]}>
          {name}
        </Text>
        <View style={[s.row, { maxWidth: 5 * size + 32 }]}>
          {ids.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={buddyName(key, lang)}
              accessibilityState={{ selected: key === id }}
              onPress={() => setId(key)}
              style={[
                s.choice,
                sketch && s.mintChoice,
                { width: size, height: size },
                key === id && (sketch ? s.mintActive : s.active),
              ]}
            >
              <Image
                source={mascotExpression(buddies[key], "neutral")}
                accessible={false}
                style={{ width: "100%", height: "100%", borderRadius: size / 2 }}
              />
              {key === id && <Text style={[s.tick, sketch && { backgroundColor: INK }]}>✓</Text>}
            </Pressable>
          ))}
        </View>
        {sketch ? (
          <View style={s.mintChoose}>
            <InkButton label={choose} disabled={id === savedId} onPress={() => onChoose(id)} />
          </View>
        ) : (
          <PrimaryAction
            label={choose}
            disabled={id === savedId}
            onPress={() => onChoose(id)}
          />
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#fff7e6",
  },
  scene: { alignItems: "center", paddingBottom: 30 },
  mintCard: { borderRadius: 4, borderBottomRightRadius: 18, backgroundColor: "#fff" },
  mintScene: { paddingTop: 18, backgroundColor: MINT.mint1 },
  mintSheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, marginTop: 0, backgroundColor: "#fff" },
  mintChoice: { backgroundColor: MINT.paper, borderColor: MINT.edge },
  mintActive: { borderColor: INK, backgroundColor: MINT.mint1 },
  mintChoose: { width: "100%", flexDirection: "row", justifyContent: "center", paddingHorizontal: 14 },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -26,
    backgroundColor: "#fff7e6",
    alignItems: "center",
    gap: 16,
    paddingVertical: 16,
    paddingHorizontal: 6,
  },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  choice: { backgroundColor: "#ffe5af", borderWidth: 3, borderColor: "#ebc68c", borderRadius: 48 },
  active: { borderColor: WRAGGIES.teal },
  tick: {
    position: "absolute",
    right: -4,
    bottom: -4,
    color: "white",
    backgroundColor: WRAGGIES.teal,
    borderRadius: 14,
    width: 24,
    lineHeight: 24,
    textAlign: "center",
  },
  name: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 24, textAlign: "center", color: WRAGGIES.ink },
});
