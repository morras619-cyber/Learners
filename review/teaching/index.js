/* global window */
// Review app for the WUI5d TeachingScene: eleven lessons, two scripted routes, English and
// Afrikaans. A reviewer picks a storyboard; any response moves it on. Nothing is marked,
// stored or sent anywhere. Never part of the learner app.
import React, { useEffect, useState } from "react";
import { View, ScrollView, Text, Pressable, StyleSheet, Platform } from "react-native";
import { registerRootComponent } from "expo";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  useFonts,
  NunitoSans_400Regular,
  NunitoSans_700Bold,
} from "@expo-google-fonts/nunito-sans";
import { Fredoka_600SemiBold, Fredoka_700Bold } from "@expo-google-fonts/fredoka";
import { buddies } from "./mascotAssets";
import TeachingScene from "./TeachingScene";
import D1Review from "./D1Review";
const walks = require("./walks.json");

const query = () => {
  if (Platform.OS !== "web" || typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  return {
    lesson: q.get("lesson"),
    route: q.get("route") === "coach" ? "coach" : "direct",
    locale: q.get("locale") === "af" ? "af" : "en",
    index: Number(q.get("i") ?? 0) || 0,
    d1: q.get("d1") === "1",
    d2: q.get("d2") === "1",
    d3: q.get("d3") === "1",
    // G5.1A: a fixed answer-card order for screenshots and walks (otherwise shuffled per attempt).
    seed: q.get("seed") ?? undefined,
  };
};

export function Review() {
  const start = query();
  const [locale, setLocale] = useState(start.locale ?? "en");
  const [pick, setPick] = useState(start.lesson ? { key: start.lesson, route: start.route } : null);
  const [index, setIndex] = useState(start.index ?? 0);
  const [animal, setAnimal] = useState("lion");
  // MIF3.2: the D1 place-value demonstration, tried as a child would (D1Review.js).
  // MIF3.3: D2 (Grade 6 decimals) uses the same review screen; d1 holds "d1", "d2" or false.
  // MIF3.4: so does D3 (Grade 7 operations), "d3".
  const [d1, setD1] = useState(start.d3 ? "d3" : start.d2 ? "d2" : start.d1 ? "d1" : false);
  const [d1Run, setD1Run] = useState(0);
  // G5.1A: true while a child screen (a D1 lesson or the later questions) is showing.
  const [childScreen, setChildScreen] = useState(false);
  const t = (en, af) => (locale === "en" ? en : af);
  const lesson = walks.lessons.find((l) => l.key === pick?.key);
  const frames = lesson?.[locale][pick.route];
  const current = frames?.[Math.min(index, frames.length - 1)];
  const names = Object.keys(buddies);

  // Lets the screenshot sweep step through frames without reloading the page.
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    window.__review = {
      set: (next) => {
        setLocale(next.locale);
        setPick({ key: next.lesson, route: next.route });
        setIndex(next.index);
      },
      count: (key, route, loc) => walks.lessons.find((l) => l.key === key)?.[loc][route].length ?? 0,
      lessons: walks.lessons.map((l) => l.key),
    };
  }, []);

  const tool = (label, fn, id) => (
    <Pressable testID={id} accessibilityRole="button" onPress={fn} style={s.tool}>
      <Text style={s.toolText}>{label}</Text>
    </Pressable>
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF7E6" }}>
        {!(d1 && childScreen) && (
        <View style={s.bar}>
          <Text style={s.title} numberOfLines={1}>
            {d1 === "d3"
              ? t("D3 operations · draft", "D3 bewerkings · konsep")
              : d1 === "d2"
              ? t("D2 decimals · draft", "D2 desimale breuke · konsep")
              : d1
              ? t("D1 place value · draft", "D1 plekwaarde · konsep")
              : current
              ? `${lesson.key} · ${pick.route === "coach" ? t("coaching", "leiding") : t("direct", "direk")} · ${index + 1}/${frames.length}`
              : t("Teaching scene review", "Hersien die onderrigtoneel")}
          </Text>
          {current && tool("‹", () => setIndex(Math.max(0, index - 1)), "prev")}
          {current && tool("›", () => setIndex(Math.min(frames.length - 1, index + 1)), "next")}
          {(current || d1) &&
            tool(t("Mascot", "Maatjie"), () =>
              setAnimal(names[(names.indexOf(animal) + 1) % names.length]),
            )}
          {tool(locale === "en" ? "AF" : "EN", () => setLocale(locale === "en" ? "af" : "en"), "locale")}
          {(current || d1) &&
            tool(
              t("Menu", "Kieslys"),
              () => {
                setPick(null);
                setD1(false);
              },
              "menu",
            )}
        </View>
        )}
        {d1 ? (
          <D1Review
            key={`${d1}-${d1Run}`}
            demo={d1}
            locale={locale}
            t={t}
            buddy={buddies[animal]}
            seed={start.seed}
            // D1 only: D2 keeps the earlier look, and its review bar, while it is a draft.
            onChildScreen={d1 === "d1" ? setChildScreen : undefined}
          />
        ) : !current ? (
          <ScrollView contentContainerStyle={s.menu}>
            <Pressable
              testID="open-d1"
              accessibilityRole="button"
              style={s.d1}
              onPress={() => {
                setD1Run((n) => n + 1);
                setD1("d1");
              }}
            >
              <Text style={s.lessonName}>{t("New: D1 · What does the 4 in 46 mean?", "Nuut: D1 · Wat beteken die 4 in 46?")}</Text>
              <Text style={s.note}>
                {t(
                  "Grade 2. Child-centred redesign: one idea at a time. Draft for founder review.",
                  "Graad 2. Herontwerp vir die kind: een idee op ’n slag. Konsep vir die stigter.",
                )}
              </Text>
            </Pressable>
            <Pressable
              testID="open-d2"
              accessibilityRole="button"
              style={s.d1}
              onPress={() => {
                setD1Run((n) => n + 1);
                setD1("d2");
              }}
            >
              <Text style={s.lessonName}>{t("New: D2 · Which is bigger, 0,25 or 0,5?", "Nuut: D2 · Watter een is groter, 0,25 of 0,5?")}</Text>
              <Text style={s.note}>
                {t(
                  "Grade 6 decimal fractions. Same child-centred principles, for an eleven- or twelve-year-old. Draft for founder review.",
                  "Graad 6 desimale breuke. Dieselfde kindgesentreerde beginsels, vir ’n elf- of twaalfjarige. Konsep vir die stigter.",
                )}
              </Text>
            </Pressable>
            <Pressable
              testID="open-d3"
              accessibilityRole="button"
              style={s.d1}
              onPress={() => {
                setD1Run((n) => n + 1);
                setD1("d3");
              }}
            >
              <Text style={s.lessonName}>{t("D3 · draft · 18 + 6 × 4, 314 × 23 and 23 ÷ 4", "D3 · konsep · 18 + 6 × 4, 314 × 23 en 23 ÷ 4")}</Text>
              <Text style={s.note}>
                {t(
                  "Grade 7 calculations with whole numbers: three difficulties, nine lessons. Same child-centred principles, for a twelve- or thirteen-year-old. Draft for founder review.",
                  "Graad 7 berekeninge met heelgetalle: drie probleme, nege lesse. Dieselfde kindgesentreerde beginsels, vir ’n twaalf- of dertienjarige. Konsep vir die stigter.",
                )}
              </Text>
            </Pressable>
            <Text style={s.heading}>{t("Eleven teaching solutions", "Elf onderrigoplossings")}</Text>
            <Text style={s.note}>
              {t(
                "Review only. Choose a scripted route. Any response moves the route on. Nothing is marked or saved. Draft lessons: not teacher-reviewed.",
                "Slegs vir hersiening. Kies ’n voorafbepaalde roete. Enige antwoord gaan voort. Niks word gemerk of gestoor nie. Konseplesse: nog nie deur onderwysers hersien nie.",
              )}
            </Text>
            <View style={s.grid}>
              {walks.lessons.map((l) => (
                <View key={l.key} style={s.lessonCard}>
                  <Text style={s.lessonName}>{l.key}</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {["direct", "coach"].map((route) => (
                      <Pressable
                        key={route}
                        testID={`open-${l.key}-${route}`}
                        accessibilityRole="button"
                        style={s.open}
                        onPress={() => {
                          setIndex(0);
                          setPick({ key: l.key, route });
                        }}
                      >
                        <Text style={s.openText}>
                          {route === "coach" ? t("Coaching", "Leiding") : t("Direct", "Direk")}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        ) : (
          <TeachingScene
            frame={current}
            buddy={buddies[animal]}
            onAction={() => setIndex((old) => Math.min(frames.length - 1, old + 1))}
          />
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
    Fredoka_700Bold,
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
    minHeight: 52,
  },
  title: { flex: 1, fontFamily: "Fredoka_600SemiBold", fontSize: 17, color: "#FFF5DA" },
  tool: { minHeight: 48, minWidth: 48, justifyContent: "center", alignItems: "center", paddingHorizontal: 8 },
  toolText: { color: "white", fontFamily: "NunitoSans_700Bold", fontSize: 16 },
  menu: { padding: 20, gap: 14, maxWidth: 1200, width: "100%", alignSelf: "center" },
  heading: { color: "#075353", fontFamily: "Fredoka_600SemiBold", fontSize: 26 },
  note: { color: "#062C29", fontFamily: "NunitoSans_400Regular", fontSize: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  lessonCard: {
    flexGrow: 1,
    minWidth: 220,
    padding: 14,
    gap: 10,
    borderRadius: 20,
    backgroundColor: "#FFFDF7",
    borderWidth: 1,
    borderColor: "#E7DABF",
  },
  d1: {
    padding: 16,
    gap: 6,
    borderRadius: 20,
    backgroundColor: "#FFE7A8",
    borderWidth: 2,
    borderColor: "#FFCB57",
    minHeight: 48,
  },
  lessonName: { fontFamily: "Fredoka_600SemiBold", fontSize: 20, color: "#062C29" },
  open: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#FFCB57",
    alignItems: "center",
    justifyContent: "center",
  },
  openText: { fontFamily: "Fredoka_600SemiBold", fontSize: 17, color: "#062C29" },
});

registerRootComponent(App);
