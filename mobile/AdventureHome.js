import { WRAGGIES } from "./brandTheme";
import { mascotExpression } from "./mascotAssets";
import Mascot from "./Mascot";
import React, { useState, useEffect, useRef } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
const art = {
  practice: require("./assets/adventure/practice.webp"),
  exams: require("./assets/adventure/exams.webp"),
  homework: require("./assets/adventure/homework.webp"),
  world: require("./assets/adventure/world.webp"),
  plan: require("./assets/adventure/plan.webp"),
  club: require("./assets/adventure/club.webp"),
};
import AsyncStorage from "@react-native-async-storage/async-storage";
const { daily, dayKey } = require("./daily.cjs");
const { missionKey } = require("./previewProfile.cjs");
const pizza = require("./assets/adventure/pizza.webp");
export default function AdventureHome({
  lang,
  grade,
  name,
  profileId,
  buddy,
  centres,
  open,
  live = false,
}) {
  return live ? (
    <AdventureDashboard {...{ lang, grade, name, buddy, centres, open }} />
  ) : (
    <SampleAdventureHome {...{ lang, grade, name, profileId, buddy, centres, open }} />
  );
}
function SampleAdventureHome({ lang, grade, name, profileId, buddy, centres, open }) {
  const [date, SD] = useState(() => dayKey()),
    [active, A] = useState(null),
    [answer, B] = useState(null),
    [completed, SC] = useState(null),
    [saving, setSaving] = useState(false),
    [saveError, setSaveError] = useState(false);
  const mission = daily(new Date(...date.split("-").map((v, i) => Number(v) - (i === 1 ? 1 : 0))));
  const key = missionKey(profileId, date);
  useEffect(() => {
    const id = setInterval(() => SD(dayKey()), 1000);
    return () => clearInterval(id);
  }, []);
  // A new mission key (new day or child) starts with a clean mission card. Reset during render,
  // as React recommends, rather than in an effect.
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) {
    setShownKey(key);
    SC(null);
    A(null);
    B(null);
    setSaveError(false);
  }
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((v) => {
        if (live) SC(v === "done");
      })
      .catch(() => {
        if (live) SC(false);
      });
    return () => {
      live = false;
    };
  }, [key]);
  const currentKey = useRef(key);
  useEffect(() => {
    currentKey.current = key;
  }, [key]);
  const finish = async () => {
    if (answer === null || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      await AsyncStorage.setItem(key, "done");
      if (currentKey.current === key) {
        SC(true);
        A(null);
      }
    } catch {
      if (currentKey.current === key) setSaveError(true);
    } finally {
      setSaving(false);
    }
  };
  const { width, fontScale } = useWindowDimensions();
  const t = (a, b) => (lang ? b : a);
  const responsive = require("./responsive.cjs").homeLayout(width, fontScale);
  return (
    <AdventureDashboard {...{ lang, grade, name, buddy, centres, open }}>
      <View style={s.mission}>
        <View style={s.ribbon}>
          <Text style={s.ribbonText}>{t("TODAY’S MISSION", "VANDAG SE MISSIE")}</Text>
        </View>
        <View style={s.missionRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.missionTitle}>{mission[lang ? 1 : 0]}</Text>
            <Text style={s.missionBody}>
              {mission[8] === "world"
                ? t("Natural Sciences", "Natuurwetenskappe")
                : t("Mathematics", "Wiskunde")}{" "}
              · {t("~1 min", "~1 min")} ·{" "}
              {completed === null
                ? t("Loading", "Laai")
                : completed
                  ? t("Completed", "Voltooi")
                  : t("Ready", "Gereed")}
            </Text>
          </View>
          <Image
            source={
              completed
                ? mascotExpression(buddy, "excited")
                : mission[8] === "pizza"
                  ? pizza
                  : art[mission[8]]
            }
            style={[
              s.pizza,
              responsive.stacked && { width: 56, height: 56 },
              responsive.wide && !responsive.stacked && { width: 110, height: 100 },
            ]}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={completed === null || saving}
          onPress={() => {
            A(mission);
            B(null);
            setSaveError(false);
          }}
          style={s.start}
        >
          <Text style={s.startText}>
            {completed ? t("Review mission", "Hersien missie") : t("Start mission", "Begin missie")}{" "}
            ›
          </Text>
        </Pressable>
      </View>
      {active && (
        <View style={s.calendar}>
          <Mascot
            source={mascotExpression(
              buddy,
              answer !== null && answer === active[5] ? "excited" : "neutral",
            )}
            style={{ width: 80, height: 90, alignSelf: "center" }}
          />
          <Text style={s.label}>{active[lang ? 3 : 2]}</Text>
          {active[4].map((v, i) => (
            <Pressable
              key={i}
              disabled={answer !== null}
              onPress={() => B(i)}
              style={[
                s.start,
                {
                  backgroundColor:
                    answer === null
                      ? "#E4F1E8"
                      : i === active[5]
                        ? "#B9E5B9"
                        : answer === i
                          ? "#F5C4B5"
                          : "#E4F1E8",
                },
              ]}
            >
              <Text style={s.startText}>
                {lang && active[8] === "world" ? ["Vaste stof", "Vloeistof", "Gas"][i] : v}
              </Text>
            </Pressable>
          ))}
          {answer !== null && <Text style={s.note}>{active[lang ? 7 : 6]}</Text>}
          {saveError && (
            <Text accessibilityRole="alert" style={s.note}>
              {t("Could not save. Please try again.", "Kon nie stoor nie. Probeer weer.")}
            </Text>
          )}
          {answer !== null && (
            <Pressable disabled={saving} onPress={finish} style={s.start}>
              <Text style={s.startText}>{t("Finish mission", "Voltooi missie")}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => A(null)} style={s.start}>
            <Text style={s.startText}>{t("Close challenge", "Sluit uitdaging")}</Text>
          </Pressable>
        </View>
      )}
    </AdventureDashboard>
  );
}
function AdventureDashboard({ lang, grade, name, buddy, centres, open, children }) {
  const { width, fontScale } = useWindowDimensions();
  const t = (a, b) => (lang ? b : a);
  const responsive = require("./responsive.cjs").homeLayout(width, fontScale);
  return (
    <View style={[s.landscape, { width: "100%", maxWidth: 1100, alignSelf: "center" }]}>
      <View
        style={[
          s.greeting,
          responsive.stacked && {
            height: undefined,
            flexDirection: "column",
            alignItems: "center",
          },
          responsive.wide && !responsive.stacked && { height: 180 },
        ]}
      >
        <Mascot
          source={buddy}
          style={[
            s.buddy,
            responsive.stacked && { width: 120, height: 130, marginBottom: 0 },
            responsive.wide && !responsive.stacked && { height: 210 },
          ]}
        />
        <ImageBackground
          source={require("./assets/adventure/wood.webp")}
          imageStyle={{ borderRadius: 12 }}
          style={[s.sign, responsive.stacked && { flex: 0, width: "100%" }]}
        >
          <Text style={s.greetingText}>
            {t("Hi, ", "Hallo, ")}
            {name}!
          </Text>
          <Text style={s.grade}>
            {t("Grade", "Graad")} {grade}
          </Text>
        </ImageBackground>
      </View>
      {children || (
        <View style={s.mission}>
          <View style={s.ribbon}>
            <Text style={s.ribbonText}>{t("TODAY’S MISSION", "VANDAG SE MISSIE")}</Text>
          </View>
          <Text style={s.missionBody}>
            {t(
              "Daily missions are not connected yet.",
              "Daaglikse missies is nog nie gekoppel nie.",
            )}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => open("practice")} style={s.start}>
            <Text style={s.startText}>{t("Explore your subjects", "Verken jou vakke")}</Text>
          </Pressable>
        </View>
      )}
      <View style={s.grid}>
        {centres.map((c) => (
          <Pressable
            key={c[0]}
            accessibilityRole="button"
            accessibilityLabel={c[lang ? 3 : 2]}
            onPress={() => open(c[0])}
            style={[s.tile, { width: responsive.tileWidth + "%", backgroundColor: c[6] }]}
          >
            <Image
              source={art[c[0]]}
              style={[s.art, responsive.wide && { height: 120 }]}
              resizeMode="contain"
            />
            <Text style={s.label}>{c[lang ? 3 : 2]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.calendar}>
        <Text style={s.label}>{t("Upcoming school tests", "Komende skooltoetse")}</Text>
        <Text style={s.note}>
          {t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.")}
        </Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  landscape: { padding: 12, gap: 10 },
  greeting: { height: 142, flexDirection: "row", alignItems: "flex-end", gap: 4 },
  buddy: { width: "45%", height: 190, marginBottom: -38, zIndex: 0 },
  sign: {
    flex: 1,
    backgroundColor: "#8D5029",
    borderWidth: 2,
    borderColor: "#D9A364",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    alignSelf: "center",
  },
  greetingText: {
    fontSize: 23,
    fontFamily: "NunitoSans_800ExtraBold",
    color: "#FFF7E6",
    textAlign: "center",
  },
  grade: {
    backgroundColor: "#FFDC9C",
    color: WRAGGIES.ink,
    fontFamily: "NunitoSans_700Bold",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9,
    marginTop: 8,
  },
  mission: {
    zIndex: 1,
    backgroundColor: WRAGGIES.teal,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#58B6A5",
    padding: 12,
    gap: 9,
    elevation: 4,
    shadowColor: "#123D32",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  ribbon: {
    alignSelf: "flex-start",
    backgroundColor: WRAGGIES.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  ribbonText: { fontSize: 11, fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.ink },
  missionRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  missionTitle: { fontSize: 23, fontFamily: "NunitoSans_800ExtraBold", color: "white" },
  missionBody: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 13,
    color: "#E2F0EA",
    marginTop: 4,
  },
  pizza: { width: 84, height: 78, borderRadius: 12 },
  start: {
    backgroundColor: WRAGGIES.gold,
    borderRadius: 18,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  startText: { fontSize: 16, fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 7 },
  tile: {
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    padding: 6,
    minHeight: 124,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#183D30",
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  art: { width: "100%", height: 82, borderRadius: 10 },
  label: {
    fontSize: 14,
    fontFamily: "NunitoSans_800ExtraBold",
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  calendar: { backgroundColor: "#FFF7E6", borderRadius: 16, padding: 12, gap: 5 },
  note: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 13,
    color: "#526D67",
    textAlign: "center",
  },
});
