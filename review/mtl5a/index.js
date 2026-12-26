import React, { useState } from "react";
import { View, ScrollView, Text, Pressable, StyleSheet } from "react-native";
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
const { advance } = require("./synthetic.cjs");
const walks = require("./walks.json");
export function Review() {
  const [locale, setLocale] = useState("en"),
    [scenario, choose] = useState(null),
    [index, setIndex] = useState(0),
    [animal, setAnimal] = useState("rhino");
  const t = (en, af) => (locale === "en" ? en : af);
  const [pilot, route] = scenario?.split(":") || [];
  const frames = walks[pilot]?.[locale][route];
  const current = frames?.[index];
  const options = {};
  for (const [name, title] of Object.entries({
    scissors: t("Scissors", "Skêr"),
    pizza: t("Pizza Cutter", "Pizzasnyer"),
    words: t("Word Problems", "Woordsomme"),
  })) {
    options[name + ":direct"] = title + t(" · direct", " · direk");
    options[name + ":coach"] = title + t(" · coaching", " · leiding");
  }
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
          <Text style={s.title}>{t("Review", "Hersiening")}</Text>
          {current &&
            current.mode !== "independent" &&
            pick(locale === "en" ? "Mascot" : "Maatjie", () =>
              setAnimal(list[(list.indexOf(animal) + 1) % list.length]),
            )}
          {pick(locale === "en" ? "AF" : "EN", () => setLocale(locale === "en" ? "af" : "en"))}
          {pick(t("Menu", "Kieslys"), () => choose(null))}
        </View>
        {!current ? (
          <ScrollView contentContainerStyle={{ padding: 22, gap: 14 }}>
            <Text style={{ color: "#075353", fontFamily: "Fredoka_600SemiBold", fontSize: 25 }}>
              {t("Teaching scene review", "Hersien die onderrigtoneel")}
            </Text>
            <Text style={{ fontSize: 17, color: "#075353" }}>
              {t(
                "Choose a scripted path. Any response advances the selected path. Nothing is graded or saved.",
                "Kies ’n voorafbepaalde roete. Enige antwoord gaan voort op dié roete. Niks word gemerk of gestoor nie.",
              )}
            </Text>
            {Object.entries(options).map(([id, title]) => (
              <View key={id} style={{ backgroundColor: "#075353", borderRadius: 16 }}>
                {pick(title, () => {
                  setIndex(0);
                  choose(id);
                })}
              </View>
            ))}
          </ScrollView>
        ) : (
          <>
            {current.mode !== "independent" && (
              <Text style={{ textAlign: "center", color: "#075353", padding: 4 }}>
                {options[scenario] + " · " + (index + 1) + "/" + frames.length}
              </Text>
            )}
            <TeachingScene
              frame={current}
              buddy={buddies[animal]}
              onAction={(ref) => setIndex((old) => advance(frames, old, ref))}
            />
          </>
        )}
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
