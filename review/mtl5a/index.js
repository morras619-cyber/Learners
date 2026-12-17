import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { registerRootComponent } from "expo";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  useFonts,
  NunitoSans_400Regular,
  NunitoSans_700Bold,
} from "@expo-google-fonts/nunito-sans";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka";
import { buddies } from "./mascotAssets";
import TeachingScene from "./TeachingScene";
const { frame, advance } = require("./synthetic.cjs");
export function Review() {
  const [locale, setLocale] = useState("en"),
    [step, setStep] = useState("look"),
    [animal, setAnimal] = useState("rhino");
  const list = Object.keys(buddies);
  const pick = (label, fn) => (
    <Pressable accessibilityRole="button" onPress={fn} style={s.tool}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFAF1" }}>
        <View style={s.bar}>
          <Text style={s.title}>{locale === "en" ? "Scissors · Demo" : "Skêr · Demo"}</Text>
          {step !== "alone" &&
            pick(locale === "en" ? "Mascot" : "Maatjie", () =>
              setAnimal(list[(list.indexOf(animal) + 1) % list.length]),
            )}
          {pick(locale === "en" ? "AF" : "EN", () => setLocale(locale === "en" ? "af" : "en"))}
          {pick(locale === "en" ? "Restart" : "Herbegin", () => setStep("look"))}
        </View>
        <TeachingScene
          frame={frame(step, locale)}
          buddy={buddies[animal]}
          onAction={(ref) => setStep((old) => advance(old, ref))}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function App() {
  const [loaded, error] = useFonts({
    NunitoSans_400Regular,
    NunitoSans_700Bold,
    Fredoka_600SemiBold,
    PatrickHand: require("./assets/practice-desk/PatrickHand.ttf"),
  });
  return loaded || error ? <Review /> : null;
}
const s = StyleSheet.create({
  bar: {
    backgroundColor: "#075353",
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  title: { flexGrow: 1, fontFamily: "Fredoka_600SemiBold", fontSize: 17, color: "#FFF5DA" },
  tool: {
    minHeight: 46,
    minWidth: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  label: { color: "white", fontFamily: "NunitoSans_700Bold", fontSize: 15 },
});
registerRootComponent(App);
