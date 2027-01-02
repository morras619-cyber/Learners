import Sunbird from "./Sunbird";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PopPressable as Pressable } from "./PopPressable";
import { buddies, mascotExpression } from "./mascotAssets";
import BuddyPortrait from "./BuddyPortrait";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";

const balcony = require("./assets/cape/empty-balcony.webp");
const deck = require("./assets/cape/deck.webp");
const calendar = require("./assets/adventure/plan.webp");

function Greeting({ size, lang, buddy, greeting, grade, onError }) {
  const asset = Image.resolveAssetSource(mascotExpression(buddy, "neutral"));
  const width = size * 0.493;
  // The original rhino canvas has 31 extra transparent rows under the hoodie.
  const hem = buddy === buddies.rhino ? width * (31 / 1312) : 0;
  return (
    <View style={{ height: (size * 2) / 3 }}>
      <Image
        source={balcony}
        onError={onError}
        accessible={false}
        resizeMode="stretch"
        style={s.backdrop}
      />
      <Sunbird size={size} lang={lang} onError={onError} />
      {/* Keep the hem behind the railing throughout the breathing cycle. */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: size * 0.223 - width / 2,
          bottom: size * 0.072,
          width,
          height: (width * asset.height) / asset.width,
          overflow: "hidden",
        }}
      >
        <BuddyPortrait
          buddy={buddy}
          onError={onError}
          style={{ position: "absolute", bottom: -2 - hem, width, height: "100%" }}
        />
      </View>
      <View style={s.greeting}>
        <Text
          accessibilityRole="header"
          adjustsFontSizeToFit
          numberOfLines={greeting.length > 21 ? 2 : 1}
          style={[
            s.name,
            { fontSize: size * Math.max(0.034, Math.min(0.066, 0.77 / greeting.length)) },
          ]}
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

function Deck({ layout, lang, open, sample, mission, onError }) {
  const m = mission ?? sample;
  const { size, height, tiles, actionTop, actionHeight } = layout;
  const t = (en, af) => (lang ? af : en);
  const action = m?.label ?? t("Explore your subjects", "Verken jou vakke");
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
          {m?.status ??
            t("Daily missions are not connected yet.", "Missies is nog nie gekoppel nie.")}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action}
        accessibilityState={{ disabled: !!(m?.disabled || sample?.challenge) }}
        disabled={!!(m?.disabled || sample?.challenge)}
        onPress={m?.start ?? (() => open("practice"))}
        style={({ pressed }) => [
          s.action,
          { top: actionTop, height: actionHeight },
          pressed && s.pressed,
        ]}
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

export default function CapeHome({ layout, lang, name, grade, buddy, open, sample, mission, onError }) {
  const t = (en, af) => (lang ? af : en);
  const greeting = t("Hi, ", "Hallo, ") + name + "!";
  const title = t("Upcoming school tests", "Komende skooltoetse");
  const status = t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.");
  const { size, split, footer, heroHeight, deckHeight } = layout;
  const calendarLink = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("My calendar", "My kalender") + ", " + title}
      accessibilityHint={status}
      onPress={() => open("calendar")}
      style={({ pressed }) => [s.calendar, { height: footer }, pressed && { opacity: 0.75 }]}
    >
      <Image accessible={false} source={calendar} style={s.calendarImage} resizeMode="cover" />
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={s.calendarTitle}>
          {title}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={s.calendarStatus}>
          {status}
        </Text>
      </View>
    </Pressable>
  );
  return (
    <View style={[s.root, { flexDirection: split ? "row" : "column", alignItems: "center" }]}>
      <View style={{ width: size }}>
        <View style={{ height: heroHeight, overflow: "hidden" }}>
          <View style={{ position: "absolute", bottom: 0, width: size }}>
            <Greeting
              lang={lang}
              size={size}
              buddy={buddy}
              greeting={greeting}
              grade={t("Grade ", "Graad ") + grade}
              onError={onError}
            />
          </View>
        </View>
        {split && calendarLink}
      </View>
      <View style={{ width: size, height: deckHeight, overflow: "hidden" }}>
        <Deck {...{ layout, lang, open, sample, mission, onError }} />
      </View>
      {!split && calendarLink}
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
    width: "100%",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderTopWidth: 2,
    borderColor: "#22847b",
  },
  calendarImage: { height: 42, width: 47, borderRadius: 11 },
  calendarTitle: { color: "#ffda83", fontFamily: DISPLAY_SEMIBOLD, fontSize: 18 },
  calendarStatus: { color: "#fff9ed", fontFamily: "NunitoSans_700Bold", fontSize: 13 },
});
