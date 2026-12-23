import React from "react";
import { Image, StyleSheet, View } from "react-native";

const wordmark = require("./assets/brand/Wraggies-Wordmark.png");
const hero = require("./assets/brand/Wraggies-Hero-Logo.png");
const label = "Wraggies — Nou verstaan ek!";

export function BrandWordmark() {
  return (
    <View style={s.headerSlot}>
      <Image source={wordmark} style={s.wordmark} accessible accessibilityLabel={label} />
    </View>
  );
}

export function BrandHero() {
  return (
    <View style={s.heroFrame}>
      <Image source={hero} style={s.hero} accessible accessibilityLabel={label} />
    </View>
  );
}

const s = StyleSheet.create({
  headerSlot: { flex: 1, minWidth: 0, justifyContent: "center" },
  wordmark: { width: "100%", maxWidth: 200, height: 56, resizeMode: "contain" },
  heroFrame: { width: "100%", maxWidth: 440, aspectRatio: 2, alignSelf: "center", flexShrink: 0 },
  hero: { width: "100%", height: "100%", resizeMode: "contain" },
});
