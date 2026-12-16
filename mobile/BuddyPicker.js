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
const { ids, labels, af } = require("./previewProfile.cjs");
export function buddyName(id, lang) {
  return (lang ? af : labels)[ids.indexOf(id)];
}
export default function BuddyPicker({ initialId, lang, onChoose, savedId }) {
  const [id, setId] = useState(initialId);
  const { width } = useWindowDimensions();
  const size = Math.max(48, Math.min(76, Math.floor((width - 100) / 5)));
  const name = buddyName(id, lang);
  return (
    <View style={s.card}>
      <ImageBackground
        source={require("./assets/adventure/landscape.webp")}
        style={s.scene}
        imageStyle={{ width: "100%", height: "100%" }}
      >
        <WoodenSign hanging style={{ width: "84%", maxWidth: 305, alignSelf: "center" }}>
          <Text accessibilityRole="header" style={[s.name, { color: "white" }]}>
            {lang ? "Kies jou maatjie" : "Choose your buddy"}
          </Text>
        </WoodenSign>
        <Image
          accessible={false}
          source={buddies[id]}
          style={{ width: "90%", height: Math.min(290, width * 0.66) }}
          resizeMode="contain"
        />
      </ImageBackground>
      <View style={s.sheet}>
        <Text accessibilityLiveRegion="polite" style={s.name}>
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
              style={[s.choice, { width: size, height: size }, key === id && s.active]}
            >
              <Image
                source={mascotExpression(buddies[key], "neutral")}
                accessible={false}
                style={{ width: "100%", height: "100%", borderRadius: size / 2 }}
              />
              {key === id && <Text style={s.tick}>✓</Text>}
            </Pressable>
          ))}
        </View>
        <PrimaryAction
          label={
            id === savedId
              ? (lang ? "Jou maatjie • " : "Your buddy • ") + name
              : (lang ? "Kies " : "Choose ") + name
          }
          disabled={id === savedId}
          onPress={() => onChoose(id)}
        />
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
