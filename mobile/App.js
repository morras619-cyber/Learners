import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { premium } from "./PremiumUI";
// M22_LAYOUT
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  NunitoSans_400Regular,
  NunitoSans_700Bold,
  NunitoSans_800ExtraBold,
} from "@expo-google-fonts/nunito-sans";
import { Fredoka_600SemiBold, Fredoka_700Bold } from "@expo-google-fonts/fredoka";
// M21_LAYOUT
import AdventureHome from "./AdventureHome";
import LearningCentre from "./LearningCentre";
import QuestionScreen from "./QuestionScreen";
import MobileAccess from "./MobileAccess";
import { BrandWordmark } from "./BrandLogo";
const AccountAccess =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"
    ? require("./DiaryPreviewLauncher").default
    : MobileAccess;
const PizzaShopPreview =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"
    ? require("./PizzaShopPreview").default
    : null;
import AsyncStorage from "@react-native-async-storage/async-storage";
import { buddies } from "./mascotAssets";
const { ids, labels, af, mascotId } = require("./previewProfile.cjs");
const profileId = "demo-learner-1";
const preferenceKey = "learners-preview:mascot:" + profileId;
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  StyleSheet,
  Image,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
const { centres, questions } = require("./model.cjs");
const C = {
  teal: WRAGGIES.teal,
  cream: "#FFF7E6",
  yellow: WRAGGIES.gold,
  ink: WRAGGIES.ink,
  muted: "#526D67",
};
export default function App() {
  const [loaded, error] = useFonts({
    NunitoSans_400Regular,
    NunitoSans_700Bold,
    NunitoSans_800ExtraBold,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <Learner />
    </SafeAreaProvider>
  );
}
function Learner() {
  const [access, setAccess] = useState(process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1");

  const [lang, L] = useState(0),
    [page, P] = useState("home"),
    [grade, G] = useState(6),
    [q, Q] = useState(0),
    [answer, A] = useState(null),
    [done, D] = useState(false),
    [score, S] = useState(0);
  const [buddyId, setBuddyId] = useState("rhino"),
    [ready, setReady] = useState(false),
    [saveError, setSaveError] = useState(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(preferenceKey)
      .then((v) => {
        if (live) setBuddyId(mascotId(v));
      })
      .catch(() => {
        if (live) setSaveError(true);
      })
      .finally(() => {
        if (live) setReady(true);
      });
    return () => {
      live = false;
    };
  }, []);
  const chooseBuddy = async (id) => {
    setBuddyId(id);
    try {
      await AsyncStorage.setItem(preferenceKey, id);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  };
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const responsive = require("./responsive.cjs").layout(
    width - insets.left - insets.right,
    fontScale,
  );
  const t = (a, b) => (lang ? b : a);
  const open = (p) => {
    P(p === "practice" ? "learn" : p);
    if (p === "sample-practice") {
      Q(0);
      A(null);
      D(false);
      S(0);
    }
  };
  const button = (label, fn, secondary = false) => (
    <Pressable accessibilityRole="button" onPress={fn} style={[s.button, secondary && s.secondary]}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
  const card = (title, body) => (
    <View style={s.card}>
      <Text style={s.h2}>{title}</Text>
      <Text style={s.body}>{body}</Text>
    </View>
  );
  const tile = (c) => (
    <Pressable
      key={c[0]}
      accessibilityRole="button"
      onPress={() => open(c[0])}
      style={[s.tile, { backgroundColor: c[6], width: width > 700 ? "31%" : "48%" }]}
    >
      <Text style={s.emoji}>{c[1]}</Text>
      <Text style={s.tileTitle}>{c[lang ? 3 : 2]}</Text>
      <Text style={s.small}>{c[lang ? 5 : 4]}</Text>
    </Pressable>
  );
  const selected = centres.find((c) => c[0] === page);
  const nav = [
    ["home", "⌂", "Home", "Tuis"],
    ["learn", "▤", "Learn", "Leer"],
    ["homework", "▣", "Homework", "Huiswerk"],
    ["world", "◎", "World", "Wêreld"],
    ["space", "☆", "My space", "My ruimte"],
  ];
  if (access) return <AccountAccess onClose={() => setAccess(false)} />;
  if (page === "pizza-preview" && PizzaShopPreview)
    return <PizzaShopPreview onClose={() => P("world")} />;
  if (page === "sample-practice")
    return <QuestionScreen lang={lang} buddy={buddies[buddyId]} onClose={() => P("learn")} />;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.teal} />
      <View style={s.header}>
        <BrandWordmark />
        <Pressable accessibilityRole="button" onPress={() => L(1 - lang)} style={s.language}>
          <Text style={s.white}>{lang ? "AF" : "EN"} ⇄</Text>
        </Pressable>
      </View>
      <ImageBackground
        source={
          page === "home"
            ? require("./assets/adventure/landscape.webp")
            : page === "learn"
              ? require("./assets/adventure/academy.webp")
              : undefined
        }
        style={{ flex: 1, backgroundColor: C.cream }}
        resizeMode="cover"
      >
        <ScrollView
          key={page}
          contentContainerStyle={[
            s.content,
            { width: "100%", maxWidth: 1100, alignSelf: "center" },
            page === "home" && { padding: 0, gap: 0, backgroundColor: "transparent" },
            page === "learn" && {
              padding: responsive.padding,
              backgroundColor: "transparent",
              width: "100%",
              maxWidth: 1100,
              alignSelf: "center",
            },
          ]}
        >
          <Text
            style={[
              s.preview,
              (page === "home" || page === "learn") && {
                backgroundColor: C.teal,
                color: "white",
                paddingHorizontal: 12,
                paddingVertical: 4,
              },
            ]}
          >
            {t("DEVELOPMENT PREVIEW • sample learner", "ONTWIKKELINGSVOORSKOU • voorbeeldleerder")}
          </Text>
          {page === "home" ? (
            <AdventureHome
              lang={lang}
              grade={grade}
              name="Thabo"
              profileId={profileId}
              buddy={buddies[buddyId]}
              centres={centres}
              open={open}
            />
          ) : page === "sample-practice" ? (
            <>
              <Text style={s.h1}>{t("Practice Centre", "Oefensentrum")}</Text>
              <Text style={s.body}>
                {t(
                  "Grade 6 sample activity • not recorded as mastery",
                  "Graad 6-voorbeeldaktiwiteit • nie as bemeestering aangeteken nie",
                )}
              </Text>
              {done ? (
                <>
                  {card(
                    t("Activity complete!", "Aktiwiteit voltooi!"),
                    t("First attempts correct: ", "Eerste pogings korrek: ") +
                      score +
                      " / " +
                      questions.length,
                  )}
                  {button(t("Try again", "Probeer weer"), () => open("sample-practice"))}
                </>
              ) : (
                <View style={s.card}>
                  <Text style={s.kicker}>
                    {q + 1} / {questions.length}
                  </Text>
                  <Text style={s.h2}>{questions[q][lang ? "b" : "a"]}</Text>
                  {questions[q].choices.map((choice, i) => (
                    <Pressable
                      key={choice}
                      accessibilityRole="button"
                      disabled={answer !== null}
                      onPress={() => {
                        A(i);
                        if (i === questions[q].correct) S(score + 1);
                      }}
                      style={[
                        s.choice,
                        answer !== null &&
                          i === questions[q].correct && { backgroundColor: "#D5EDDA" },
                        answer === i &&
                          i !== questions[q].correct && { backgroundColor: "#FBE0D9" },
                      ]}
                    >
                      <Text style={s.h2}>{choice}</Text>
                    </Pressable>
                  ))}
                  {answer !== null && (
                    <>
                      <Text style={s.body}>{questions[q].explain[lang]}</Text>
                      {button(t("Continue", "Gaan voort"), () => {
                        if (q + 1 === questions.length) D(true);
                        else {
                          Q(q + 1);
                          A(null);
                        }
                      })}
                    </>
                  )}
                </View>
              )}
            </>
          ) : page === "learn" ? (
            <LearningCentre
              lang={lang}
              grade={grade}
              buddy={buddies[buddyId]}
              onSample={() => open("sample-practice")}
            />
          ) : page === "space" ? (
            <>
              {button(t("Connect a learner account", "Koppel ’n leerderrekening"), () =>
                setAccess(true),
              )}
              <Text style={s.h1}>{t("My space", "My ruimte")}</Text>
              <Image source={buddies[buddyId]} style={s.largeBuddy} />
              <Text style={s.h2}>{t("Choose your companion", "Kies jou maatjie")}</Text>
              <View style={s.grid}>
                {ids.map((id, i) => (
                  <Pressable
                    key={id}
                    disabled={!ready}
                    accessibilityRole="button"
                    accessibilityState={{ selected: id === buddyId, disabled: !ready }}
                    onPress={() => chooseBuddy(id)}
                    style={[
                      s.choice,
                      {
                        width: fontScale > 1.35 ? "100%" : width < 350 ? "48%" : "30%",
                        alignItems: "center",
                        backgroundColor: id === buddyId ? C.yellow : "white",
                      },
                    ]}
                  >
                    <Image
                      source={buddies[id]}
                      style={{ width: 65, height: 80 }}
                      resizeMode="contain"
                    />
                    <Text style={s.small}>{(lang ? af : labels)[i]}</Text>
                  </Pressable>
                ))}
              </View>
              {saveError && (
                <Text style={s.body}>
                  {t(
                    "Companion preference could not be saved or loaded.",
                    "Maatjievoorkeur kon nie gestoor of gelaai word nie.",
                  )}
                </Text>
              )}
              {card(
                t("Choose a preview grade", "Kies ’n voorbeeldgraad"),
                t(
                  "Changes the displayed grade only. The practice sample remains Grade 6.",
                  "Verander net die vertoonde graad. Die oefenvoorbeeld bly Graad 6.",
                ),
              )}
              <View style={s.grid}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => G(n)}
                    style={[s.choice, { backgroundColor: n === grade ? C.yellow : "white" }]}
                  >
                    <Text style={s.h2}>{n}</Text>
                  </Pressable>
                ))}
              </View>
              {tile(centres[5])}
            </>
          ) : page === "calendar" ? (
            <>
              {card(t("My calendar", "My kalender"), t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie."))}
              {button(t("Back home", "Terug huis toe"), () => P("home"))}
            </>
          ) : selected ? (
            <>
              <Text style={s.h1}>{selected[lang ? 3 : 2]}</Text>
              <View style={[s.card, { backgroundColor: selected[6] }]}>
                <Text style={s.bigEmoji}>{selected[1]}</Text>
                <Text style={s.h2}>{selected[lang ? 5 : 4]}</Text>
                <Text style={s.body}>
                  {t(
                    "This centre is a preview. Its full functionality is not connected yet.",
                    "Hierdie sentrum is ’n voorskou. Die volle funksies is nog nie gekoppel nie.",
                  )}
                </Text>
              </View>
              {page === "homework" &&
                card(
                  t("Photo → Check text → Learn", "Foto → Kontroleer teks → Leer"),
                  t(
                    "Camera and local text recognition are not enabled in this build. No photos are collected.",
                    "Kamera en plaaslike teksherkenning is nie in hierdie weergawe geaktiveer nie. Geen foto’s word versamel nie.",
                  ),
                )}
              {page === "world" &&
                (PizzaShopPreview ? (
                  <>
                    {card(t("Pizza Shop", "Pizzawinkel"), t("Development playtest only. Curriculum and rewards are not approved.", "Slegs ontwikkelingstoets. Kurrikulum en belonings is nie goedgekeur nie."))}
                    {button(t("Play Pizza Shop", "Speel Pizzawinkel"), () => P("pizza-preview"))}
                  </>
                ) : card(
                  t("Pizza Shop", "Pizzawinkel"),
                  t("Planned fraction adventure. Not playable yet.", "Beplande breukavontuur. Nog nie speelbaar nie."),
                ))}
              {button(t("Back home", "Terug huis toe"), () => P("home"))}
            </>
          ) : null}
        </ScrollView>
        <View
          style={[
            s.nav,
            {
              paddingBottom: Math.max(5, insets.bottom),
              width: "100%",
              maxWidth: 1100,
              alignSelf: "center",
            },
            page === "home" && {
              width: undefined,
              alignSelf: "stretch",
              margin: 8,
              marginBottom: Math.max(24, insets.bottom),
              paddingBottom: 5,
              borderRadius: 24,
            },
          ]}
        >
          {nav.map((n) => (
            <Pressable
              key={n[0]}
              accessibilityRole="tab"
              accessibilityState={{
                selected: page === n[0] || (n[0] === "learn" && page === "sample-practice"),
              }}
              onPress={() => open(n[0])}
              style={[s.navItem, { minWidth: 0 }, page === n[0] && s.active]}
            >
              <Ionicons
                name={
                  {
                    home: "home-outline",
                    learn: "book-outline",
                    homework: "camera-outline",
                    world: "game-controller-outline",
                    space: "star-outline",
                  }[n[0]]
                }
                size={23}
                color={C.teal}
              />
              <Text style={s.navText}>{n[lang ? 3 : 2]}</Text>
            </Pressable>
          ))}
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.teal },
  header: {
    ...premium.header,
    backgroundColor: C.teal,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 8,
    gap: 10,
  },
  language: { ...premium.goldButton },
  white: { color: WRAGGIES.ink, fontFamily: DISPLAY_SEMIBOLD },
  content: { padding: 18, gap: 16, backgroundColor: C.cream, flexGrow: 1 },
  preview: { fontSize: 10, color: C.muted, fontFamily: "NunitoSans_700Bold", letterSpacing: 0.6 },
  welcome: { flexDirection: "row", alignItems: "center" },
  buddy: { width: 115, height: 132, resizeMode: "contain" },
  largeBuddy: { width: 180, height: 210, alignSelf: "center", resizeMode: "contain" },
  kicker: { fontSize: 11, fontFamily: "NunitoSans_800ExtraBold", color: C.muted, letterSpacing: 1 },
  h1: { fontSize: 30, fontFamily: DISPLAY_BOLD, color: C.ink },
  h2: { fontSize: 19, fontFamily: "NunitoSans_800ExtraBold", color: C.ink },
  body: { fontSize: 15, lineHeight: 22, color: C.muted },
  hero: { backgroundColor: C.teal, borderRadius: 24, padding: 20, gap: 10 },
  heroLabel: {
    color: C.yellow,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 12,
    letterSpacing: 1,
  },
  heroTitle: { fontSize: 27, fontFamily: DISPLAY_BOLD, color: "white" },
  heroBody: { color: "#E2F0EA", fontSize: 15, lineHeight: 22 },
  button: {
    backgroundColor: C.yellow,
    borderRadius: 15,
    padding: 15,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: { backgroundColor: "#E4F1E8" },
  buttonText: { fontSize: 16, fontFamily: DISPLAY_SEMIBOLD, color: C.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  tile: { borderRadius: 20, padding: 14, minHeight: 140, gap: 7 },
  emoji: { fontSize: 28 },
  bigEmoji: { fontSize: 64, textAlign: "center" },
  tileTitle: { fontSize: 17, fontFamily: DISPLAY_SEMIBOLD, color: C.ink },
  small: { fontSize: 13, lineHeight: 18, color: C.muted },
  card: { backgroundColor: "white", borderRadius: 20, padding: 18, gap: 12 },
  choice: { backgroundColor: "#F2F4EF", padding: 16, borderRadius: 14, minHeight: 48 },
  nav: { flexDirection: "row", backgroundColor: "white", padding: 5, gap: 2 },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 58,
    borderRadius: 14,
    paddingVertical: 5,
  },
  active: { backgroundColor: "#E4F1E8" },
  navIcon: { fontSize: 24, color: C.teal, fontFamily: "NunitoSans_700Bold" },
  navText: { fontSize: 10, fontFamily: DISPLAY_SEMIBOLD, color: C.ink, textAlign: "center" },
});
