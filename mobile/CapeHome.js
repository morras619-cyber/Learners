import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PopPressable as Pressable } from "./PopPressable";
import { buddies, mascotExpression } from "./mascotAssets";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";

const balcony = require("./assets/cape/balcony.webp");
const deck = require("./assets/cape/deck.webp");
const rhino = require("./assets/cape/rhino.webp");
const calendar = require("./assets/adventure/plan.webp");

function Greeting({ size, buddy, greeting, grade, onError }) {
  const isRhino = buddy === buddies.rhino;
  const portrait = isRhino ? rhino : mascotExpression(buddy, "neutral");
  const asset = Image.resolveAssetSource(portrait);
  const width = Math.min(size * 0.493, (size * 0.545 * asset.width) / asset.height);
  return (
    <View style={{ height: (size * 2) / 3 }}>
      <Image
        source={balcony}
        onError={onError}
        accessible={false}
        resizeMode="stretch"
        style={s.backdrop}
      />
      <Image
        source={portrait}
        onError={onError}
        accessible={false}
        resizeMode="contain"
        style={{
          position: "absolute",
          left: size * 0.223 - width / 2,
          width,
          height: (width * asset.height) / asset.width,
          bottom: size * (isRhino ? 0.033 : 0.072),
        }}
      />
      <View style={s.greeting}>
        <Text
          accessibilityRole="header"
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[s.name, { fontSize: size * Math.min(0.066, 0.77 / greeting.length) }]}
        >
          {greeting}
        </Text>
      </View>
      <View style={s.grade}>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[s.gradeText, { fontSize: size * 0.04 }]}
        >
          {grade}
        </Text>
      </View>
    </View>
  );
}

function Deck({ layout, lang, open, sample, onError }) {
  const { size, height, tiles } = layout;
  const t = (en, af) => (lang ? af : en);
  const action = sample?.label ?? t("Explore your subjects", "Verken jou vakke");
  return (
    <View style={{ height }}>
      <Image
        source={deck}
        onError={onError}
        accessible={false}
        resizeMode="stretch"
        style={s.backdrop}
      />
      <View style={s.mission}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[s.heading, { fontSize: size * 0.04 }]}>
          {t("TODAY’S MISSION", "VANDAG SE MISSIE")}
        </Text>
        <Text numberOfLines={2} adjustsFontSizeToFit style={[s.status, { fontSize: size * 0.033 }]}>
          {sample?.status ??
            t("Daily missions are not connected yet.", "Missies is nog nie gekoppel nie.")}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action}
        accessibilityState={{ disabled: !!(sample?.disabled || sample?.challenge) }}
        disabled={!!(sample?.disabled || sample?.challenge)}
        onPress={sample?.start ?? (() => open("practice"))}
        style={({ pressed }) => [s.action, pressed && s.pressed]}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[s.label, { fontSize: size * 0.042, flexShrink: 1 }]}
        >
          {action}
        </Text>
        <Ionicons name="arrow-forward" color={WRAGGIES.ink} size={size * 0.047} />
      </Pressable>
      {tiles.map(({ centre, ...frame }) => {
        const label = centre[lang ? 3 : 2];
        return (
          <Pressable
            key={centre[0]}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => open(centre[0])}
            style={({ pressed }) => [s.tile, frame, pressed && s.pressed]}
          >
            <View style={s.caption}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[s.label, { fontSize: size * (label.length >= 14 ? 0.0305 : 0.034) }]}
              >
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function CapeHome({ layout, lang, name, grade, buddy, open, sample, onError }) {
  const t = (en, af) => (lang ? af : en);
  const greeting = t("Hi, ", "Hallo, ") + name + "!";
  const title = t("Upcoming school tests", "Komende skooltoetse");
  const status = t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.");
  return (
    <View style={[s.root, { width: layout.size }]}>
      <Greeting
        size={layout.size}
        buddy={buddy}
        greeting={greeting}
        grade={t("Grade ", "Graad ") + grade}
        onError={onError}
      />
      {sample?.challenge && <View style={{ padding: 12 }}>{sample.challenge}</View>}
      <Deck {...{ layout, lang, open, sample, onError }} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("My calendar", "My kalender") + ", " + title}
        accessibilityHint={status}
        onPress={() => open("calendar")}
        style={({ pressed }) => [s.calendar, pressed && { opacity: 0.75 }]}
      >
        <Image accessible={false} source={calendar} style={s.calendarImage} resizeMode="cover" />
        <View style={{ flex: 1 }}>
          <Text style={s.calendarTitle}>{title}</Text>
          <Text style={s.calendarStatus}>{status}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  root: { alignSelf: "center", backgroundColor: WRAGGIES.teal, overflow: "hidden" },
  backdrop: { position: "absolute", width: "100%", height: "100%", top: 0, left: 0 },
  greeting: {
    position: "absolute",
    left: "47.5%",
    width: "45%",
    top: "22%",
    height: "15%",
    justifyContent: "center",
  },
  name: {
    color: "#fff5d9",
    fontFamily: DISPLAY_BOLD,
    textAlign: "center",
    textShadowColor: "#001919",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  grade: {
    position: "absolute",
    left: "58%",
    width: "24%",
    top: "38%",
    height: "8.2%",
    justifyContent: "center",
  },
  gradeText: { color: WRAGGIES.ink, fontFamily: DISPLAY_SEMIBOLD, textAlign: "center" },
  mission: {
    position: "absolute",
    left: "34%",
    width: "59%",
    top: "3.2%",
    height: "11.5%",
    justifyContent: "center",
    gap: 2,
  },
  heading: { fontFamily: DISPLAY_BOLD, color: "#ffcf66", letterSpacing: 0.9 },
  status: { fontFamily: "NunitoSans_700Bold", color: "#fff9e9" },
  action: {
    position: "absolute",
    left: "33.7%",
    width: "56.6%",
    top: "13.7%",
    height: "12%",
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    gap: 4,
    borderRadius: 24,
  },
  label: {
    color: WRAGGIES.ink,
    fontFamily: DISPLAY_SEMIBOLD,
    textAlign: "center",
    includeFontPadding: false,
  },
  tile: { position: "absolute", borderRadius: 20 },
  pressed: { backgroundColor: "#50240020" },
  caption: {
    position: "absolute",
    width: "100%",
    height: "25%",
    bottom: "5%",
    paddingHorizontal: 3,
    justifyContent: "center",
  },
  calendar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderTopWidth: 2,
    borderColor: "#22847b",
  },
  calendarImage: { height: 42, width: 47, borderRadius: 11 },
  calendarTitle: { color: "#ffda83", fontFamily: DISPLAY_SEMIBOLD, fontSize: 18 },
  calendarStatus: { color: "#fff9ed", fontFamily: "NunitoSans_700Bold", fontSize: 14 },
});
