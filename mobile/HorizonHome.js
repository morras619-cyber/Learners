import React from "react";
import { Image, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { buddies, mascotExpression } from "./mascotAssets";
import BuddyPortrait from "./BuddyPortrait";
import Sunbird from "./Sunbird";
const { horizon, destinations } = require("./horizon.cjs");
const at = (box) => ({ position: "absolute", ...box });
const fill = { position: "absolute", width: "100%", height: "100%", left: 0, top: 0 };
const ink = "#062C29";
const ivory = "#FFF7E6";
const posters = {
  portrait: require("./assets/horizon/portrait.webp"),
  landscape: require("./assets/horizon/landscape.webp"),
};
const navItems = [
  ["home", "home-outline", "Home", "Tuis"],
  ["practice", "book-outline", "Learn", "Leer"],
  ["homework", "camera-outline", "Homework", "Huiswerk"],
  ["world", "game-controller-outline", "World", "Wêreld"],
  ["space", "star-outline", "My space", "My ruimte"],
];
function Label({ children, size, color = ink, lines = 1 }) {
  return (
    <Text
      numberOfLines={lines}
      adjustsFontSizeToFit
      // Child text floor (WUI6R): shrink to fit, but never far below the size asked for.
      minimumFontScale={0.86}
      style={{ textAlign: "center", fontFamily: DISPLAY_SEMIBOLD, fontSize: size, color }}
    >
      {children}
    </Text>
  );
}
export default function HorizonHome({
  bounds,
  insets,
  lang,
  grade,
  name,
  buddy,
  open,
  centres,
  sample,
  tutorMission,
  tools,
  art,
  onError,
}) {
  const t = (a, b) => (lang ? b : a);
  const g = horizon(bounds.width, bounds.height, insets);
  const { wide, mission, calendar, nav, sign, rail } = g;
  const image = Image.resolveAssetSource(mascotExpression(buddy, "neutral"));
  const actorWidth = Math.min(g.buddy.width, (g.buddy.height * image.width) / image.height);
  const actorHeight = (actorWidth * image.height) / image.width;
  const birdSize = rail * 1.55;
  const short = mission.height < 92;
  const m = tutorMission ?? sample;
  const title =
    m?.label ??
    (short ? t("Subjects", "Vakke") : t("Explore your subjects", "Verken jou vakke"));
  const disconnected = t("Not connected yet", "Nog nie gekoppel nie");
  const status =
    m?.status ??
    t("Daily missions are not connected yet.", "Missies is nog nie gekoppel nie.");
  const disabled = !!m?.disabled;
  const heading = Math.max(14, mission.height * 0.14);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Image
        accessible={false}
        onError={onError}
        source={wide ? posters.landscape : posters.portrait}
        resizeMode="stretch"
        style={at(g.backdrop)}
      />
      <Image
        accessible
        accessibilityLabel="Wraggies — Nou verstaan ek!"
        source={require("./assets/brand/Wraggies-Wordmark.png")}
        resizeMode="contain"
        style={at(g.logo)}
      />
      <View
        style={[at(g.buddy), { overflow: "hidden", alignItems: "center" }]}
        pointerEvents="none"
      >
        <BuddyPortrait
          buddy={buddy}
          onError={onError}
          style={{
            position: "absolute",
            bottom: -3 - (buddy === buddies.rhino ? (actorHeight * 31) / 1312 : 0),
            width: actorWidth,
            height: actorHeight,
          }}
        />
      </View>
      {[0.28, 0.72].map((x) => (
        <View
          key={x}
          pointerEvents="none"
          style={at({
            top: 0,
            left: sign.left + sign.width * (x - 0.015),
            height: sign.top + 1,
            width: sign.width * 0.03,
            backgroundColor: "#ce7827",
            borderColor: "#854115",
            borderLeftWidth: 1,
            borderRightWidth: 1,
          })}
        />
      ))}
      <View pointerEvents="none" style={at(sign)}>
        <Image accessible={false} style={fill} source={require("./assets/horizon/sign.webp")} />
        <View style={[s.center, at({ left: "16%", top: "27%", width: "68%", height: "32%" })]}>
          <Text
            accessibilityRole="header"
            numberOfLines={name.length > 14 ? 2 : 1}
            adjustsFontSizeToFit
            style={{
              fontFamily: DISPLAY_BOLD,
              fontSize: sign.width * Math.min(0.105, 1.12 / (name.length + (lang ? 8 : 5))),
              color: ivory,
              textAlign: "center",
            }}
          >
            {t("Hi, ", "Hallo, ") + name + "!"}
          </Text>
        </View>
        <View style={[s.center, at({ left: "29%", top: "60%", width: "42%", height: "21%" })]}>
          <Label size={sign.width * 0.064}>{t("Grade ", "Graad ") + grade}</Label>
        </View>
      </View>
      <View
        pointerEvents="box-none"
        style={at({
          left: bounds.width * (wide ? 0.43 : 0.6) - birdSize * 0.597,
          top: rail - birdSize * 0.596,
          width: birdSize,
          height: birdSize * 0.67,
        })}
      >
        <Sunbird size={birdSize} lang={lang} onError={onError} />
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={tools.busy}
        onPress={tools.action}
        style={[at(g.control), s.center, s.control]}
      >
        <Label size={Math.min(21, g.control.width * 0.15)}>
          {sample ? (lang ? "AF ⇄" : "EN ⇄") : t("Sign out", "Meld af")}
        </Label>
      </Pressable>
      {sample && (
        <View style={[s.preview, { top: g.logo.top + g.logo.height, left: g.logo.left }]}>
          <Label size={12} color="white">
            {t("Sample learner", "Voorbeeldleerder")}
          </Label>
        </View>
      )}
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={status + ". " + title}
        disabled={disabled}
        onPress={m?.start ?? (() => open("practice"))}
        style={[at(mission), { opacity: disabled ? 0.8 : 1 }]}
      >
        <Image
          accessible={false}
          source={require("./assets/horizon/mission.webp")}
          style={fill}
          resizeMode="stretch"
        />
        <View style={at({ top: "11%", height: "77%", left: "33%", width: "61%" })}>
          <Label size={Math.max(14, Math.min(heading, mission.width * 0.045))} color="#ffda83">
            {t("TODAY’S MISSION", "VANDAG SE MISSIE")}
          </Label>
          <View style={[s.center, { flex: 1 }]}>
            <Text
              numberOfLines={short ? 1 : 2}
              adjustsFontSizeToFit
              minimumFontScale={0.86}
              style={{
                color: ivory,
                fontFamily: "NunitoSans_700Bold",
                textAlign: "center",
                fontSize: Math.max(14, Math.min(heading * 0.82, mission.width * 0.036)),
              }}
            >
              {short ? (m ? status.split(" · ")[0] : disconnected) : status}
            </Text>
          </View>
          <View style={[s.center, { height: "40%" }]}>
            <Image
              source={require("./assets/premium/gold.png")}
              style={fill}
              resizeMode="stretch"
              accessible={false}
            />
            <Label size={Math.max(14, Math.min(heading, mission.width * 0.04))}>
              {title + " →"}
            </Label>
          </View>
        </View>
      </Pressable>
      {g.tiles.map((box, i) => {
        const id = destinations[i],
          label = centres.find((c) => c[0] === id)[lang ? 3 : 2];
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => open(id)}
            style={({ pressed }) => [at(box), { opacity: pressed ? 0.8 : 1 }]}
          >
            <View style={[s.tile, { borderRadius: box.width * 0.18 }]}>
              <Image
                accessible={false}
                source={art[id]}
                resizeMode="cover"
                style={{ width: "100%", height: box.height < 82 ? "66%" : "73%" }}
              />
              <View style={[s.center, { flex: 1 }]}>
                <Label
                  lines={2}
                  size={Math.max(
                    14,
                    Math.min(box.height * 0.126, (box.width * 1.54) / label.length),
                  )}
                >
                  {label}
                </Label>
              </View>
            </View>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        onPress={() => open("calendar")}
        style={[at(calendar), s.row, { paddingHorizontal: calendar.width * 0.035 }]}
      >
        <Image
          accessible={false}
          source={art.plan}
          style={{
            width: calendar.height * 0.78,
            height: calendar.height * 0.68,
            borderRadius: 8,
            marginRight: 8,
          }}
        />
        <View style={{ flex: 1 }}>
          <Label size={Math.max(14, Math.min(calendar.height * 0.31, calendar.width * 0.055))}>
            {t("Upcoming school tests", "Komende skooltoetse")}
          </Label>
          <Label size={Math.max(14, Math.min(calendar.height * 0.25, calendar.width * 0.037))}>
            {calendar.width < 275
              ? disconnected
              : t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.")}
          </Label>
        </View>
      </Pressable>
      <View style={[at(nav), s.row]}>
        {navItems.map(([id, icon, en, af]) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: id === "home" }}
            key={id}
            onPress={() => {
              if (id !== "home") open(id === "space" && !sample ? "club" : id);
            }}
            style={[
              s.center,
              {
                flex: 1,
                height: "100%",
                borderRadius: 20,
                backgroundColor: id === "home" ? "#DCEFE9" : "transparent",
              },
            ]}
          >
            <Ionicons name={icon} size={nav.height * 0.41} color="#075353" />
            <Label size={Math.max(14, Math.min(nav.width * 0.029 + 1, nav.height * 0.24))}>
              {t(en, af)}
            </Label>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  control: { borderRadius: 18, backgroundColor: "#FDCB7E", borderWidth: 2, borderColor: ivory },
  preview: {
    position: "absolute",
    backgroundColor: "#062C29D9",
    borderRadius: 8,
    paddingHorizontal: 6,
  },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: ivory, borderRadius: 18 },
  tile: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: ivory,
    borderColor: "#ffedc4",
    borderWidth: 2,
    borderBottomColor: "#ca8843",
    borderBottomWidth: 4,
  },
});
