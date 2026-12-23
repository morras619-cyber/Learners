import HorizonHome from "./HorizonHome";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import CapeHome from "./CapeHome";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { GoldButton, WoodenSign, GradePlaque, premium, graphics, graphicsReady, GraphicBackdrop, MissionPanel, useGraphicSurface } from "./PremiumUI";
import { Ionicons } from "@expo/vector-icons";
import { mascotExpression } from "./mascotAssets";
import BuddyPortrait from "./BuddyPortrait";
import React, { useState, useEffect, useRef } from "react";
import {
  Image,
  ScrollView,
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
const { capeLayout } = require("./capeLayout.cjs");
const { daily, dayKey } = require("./daily.cjs");
const { missionKey } = require("./previewProfile.cjs");
const pizza = require("./assets/adventure/pizza.webp");
const calendarArtwork = require("./assets/premium/calendar.webp");
const { GOLD_BUTTON_RATIO, MISSION_BUTTON_MAX_WIDTH, dashboardTileMetrics, calendarBoardMetrics } = require("./premiumGeometry.cjs");
export default function AdventureHome({
  lang,
  grade,
  name,
  profileId,
  buddy,
  centres,
  open,
  tools,
  mission,
  live = false,
}) {
  return live ? (
    <AdventureDashboard {...{ lang, grade, name, buddy, centres, tools, open, mission }} />
  ) : (
    <SampleAdventureHome {...{ lang, grade, name, profileId, buddy, centres, tools, open }} />
  );
}
function SampleAdventureHome({ lang, grade, name, profileId, buddy, centres, tools, open }) {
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
  const start = () => {
    A(mission);
    B(null);
    setSaveError(false);
  };
  const challenge = active && (
    <View style={s.calendar}>
      <BuddyPortrait
        buddy={buddy}
        excited={answer !== null && answer === active[5]}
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
        <GoldButton disabled={saving} onPress={finish}>
          <Text style={s.startText}>{t("Finish mission", "Voltooi missie")}</Text>
        </GoldButton>
      )}
      <GoldButton variant="teal" onPress={() => A(null)}>
        <Text style={[s.startText, { color: "#FFF7E6" }]}>{t("Close challenge", "Sluit uitdaging")}</Text>
      </GoldButton>
    </View>
  );
  return (
    <AdventureDashboard
      {...{ lang, grade, name, buddy, centres, tools, open }}
      sample={{
        challenge,
        disabled: completed === null || saving,
        label: completed ? t("Review mission", "Hersien missie") : t("Start mission", "Begin missie"),
        status: mission[lang ? 1 : 0] + " · " + (completed ? t("Completed", "Voltooi") : t("~1 min", "~1 min")),
        start,
      }}
    >
      <MissionPanel style={s.mission}>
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
        <GoldButton
          disabled={completed === null || saving}
          onPress={start}
          style={s.start}
        >
          <Text style={s.startText}>
            {completed ? t("Review mission", "Hersien missie") : t("Start mission", "Begin missie")}{" "}
            ›
          </Text>
        </GoldButton>
      </MissionPanel>
      {challenge}
    </AdventureDashboard>
  );
}
function AdventureDashboard({ lang, grade, name, buddy, centres, tools, open, children, sample, mission }) {
  const { fontScale } = useWindowDimensions();
  const [failed, setFailed] = useState(false);
  const [bounds, setBounds] = useState(null);
  const insets = useSafeAreaInsets();
  // The scene owns the whole viewport. Only controls need safe-area offsets.
  if (sample?.challenge) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF7E6" }}>
        <ScrollView bounces={false} contentContainerStyle={{ padding: 12 }}>
          {sample.challenge}
        </ScrollView>
      </SafeAreaView>
    );
  }
  const layout = bounds && capeLayout(bounds.width, fontScale, centres, bounds.height);
  return (
    <View
      style={{ flex: 1, width: "100%", backgroundColor: "#FFF7E6", justifyContent: "center" }}
      onLayout={({ nativeEvent: { layout: frame } }) => setBounds(frame)}
    >
      {bounds &&
      tools &&
      !failed &&
      buddy &&
      fontScale <= 1.3 &&
      bounds.width - insets.left - insets.right >= 300 &&
      bounds.height - insets.top - insets.bottom >= (bounds.width >= 480 ? 285 : 470) &&
      centres.length === 6 ? (
        <HorizonHome
          {...{ bounds, insets, lang, grade, name, buddy, open, centres, sample, tools, art }}
          tutorMission={mission}
          onError={() => setFailed(true)}
        />
      ) : bounds && tools ? (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF7E6" }}>
          <ScrollView bounces={false} contentContainerStyle={{ padding: 16, gap: 12 }}>
            <GoldButton onPress={tools.action} disabled={tools.busy}>
              <Text>{sample ? (lang ? "AF ⇄" : "EN ⇄") : lang ? "Meld af" : "Sign out"}</Text>
            </GoldButton>
            <FlowingDashboard {...{ lang, grade, name, buddy, centres, open, children, mission }} />
            {sample && (
              <GoldButton onPress={() => open("space")}>
                <Text>{lang ? "My ruimte" : "My space"}</Text>
              </GoldButton>
            )}
          </ScrollView>
        </SafeAreaView>
      ) : (
        bounds &&
        (layout && (layout.compact || failed || !buddy) ? (
          <CompactHome {...{ bounds, lang, grade, name, buddy, centres, open, sample: sample ?? mission }} />
        ) : layout ? (
          <CapeHome
            {...{ layout, lang, grade, name, buddy, open, sample, mission }}
            onError={() => setFailed(true)}
          />
        ) : (
          <ScrollView bounces={false} overScrollMode="never">
            <FlowingDashboard {...{ lang, grade, name, buddy, centres, open, children, mission }} />
          </ScrollView>
        ))
      )}
    </View>
  );
}
// In short split-screen windows and at larger type sizes, give the controls
// real rows instead of shrinking text into the painted captions.
function CompactHome({ bounds, lang, grade, name, buddy, centres, open, sample }) {
  const columns = bounds.width >= 520 ? 4 : 2;
  const rows = 8 / columns;
  const showGreeting = bounds.height >= rows * 56 + 68;
  const showIcons = bounds.height >= rows * 100 + 68;
  const t = (en, af) => (lang ? af : en);
  const items = [
    [sample?.label ?? t("Explore your subjects", "Verken jou vakke"), sample?.start ?? (() => open("practice")), art.practice],
    ...centres.map(c => [c[lang ? 3 : 2], () => open(c[0]), art[c[0]]]),
    [t("My calendar", "My kalender"), () => open("calendar"), art.plan],
  ];
  return (
    <View style={{ flex: 1, padding: 4 }}>
      {showGreeting && (
        <View style={{ flexDirection: "row", alignItems: "center", height: 60 }}>
          {buddy && <BuddyPortrait buddy={buddy} style={{ width: 60, height: 60 }} />}
          <Text numberOfLines={2} adjustsFontSizeToFit style={{ flex: 1, color: "white", textAlign: "center", fontFamily: DISPLAY_BOLD, fontSize: 18 }}>
            {t("Hi, ", "Hallo, ")}{name}! · {t("Grade ", "Graad ")}{grade}
          </Text>
        </View>
      )}
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={{ flex: 1, flexDirection: "row" }}>
          {items.slice(row * columns, (row + 1) * columns).map(([label, press, icon], col) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
              disabled={row === 0 && col === 0 && !!sample?.disabled} onPress={press}
              style={({ pressed }) => ({
                flex: 1, margin: 3, padding: 3, justifyContent: "center", alignItems: "center",
                borderRadius: 14, backgroundColor: pressed || (!row && !col) ? WRAGGIES.gold : "#FFF7E6",
              })}>
              {showIcons && <Image accessible={false} source={icon} style={{ width: 42, height: 42, borderRadius: 9 }} />}
              <Text numberOfLines={2} adjustsFontSizeToFit style={{ flexShrink: 1, fontSize: 16, fontFamily: DISPLAY_SEMIBOLD, textAlign: "center", color: WRAGGIES.ink }}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
function FlowingDashboard({ lang, grade, name, buddy, centres, open, children, mission }) {
  const { width, fontScale } = useWindowDimensions();
  const t = (a, b) => (lang ? b : a);
  const responsive = require("./responsive.cjs").homeLayout(width, fontScale);
  const proportionalMission = width >= 350 && fontScale <= 1.25;
  const tileMetrics = dashboardTileMetrics(width, responsive.columns, fontScale);
  return (
    <View style={[s.landscape, { width: "100%", maxWidth: 1100, alignSelf: "center" }]}>
      <View
        style={[
          s.greeting,
          responsive.stacked && {
            height: undefined,
            flexDirection: "column-reverse",
            alignItems: "center",
          },
          responsive.wide && !responsive.stacked && { height: 180 },
        ]}
      >
        <BuddyPortrait
          buddy={buddy}
          style={[
            s.buddy,
            responsive.stacked && { width: 120, height: 130, marginBottom: 0 },
            responsive.wide && !responsive.stacked && { height: 190, marginBottom: -46 },
          ]}
        />
        <WoodenSign hanging style={[s.sign, responsive.wide && s.wideSign, responsive.stacked && s.stackedSign]}>
          <Text style={s.greetingText}>
            {t("Hi, ", "Hallo, ")}
            {name}!
          </Text>
          <GradePlaque>{t("Grade", "Graad")} {grade}</GradePlaque>
        </WoodenSign>
      </View>
      {children || (
        <MissionPanel style={s.mission}>
          <View style={s.ribbon}>
            <Text style={s.ribbonText}>{t("TODAY’S MISSION", "VANDAG SE MISSIE")}</Text>
          </View>
          <View style={[s.liveMissionRow, responsive.stacked && s.missionStack]}>
            <View style={s.missionArt}>
              <Image source={art.practice} style={s.missionArtImage} resizeMode="cover" accessible={false} />
            </View>
            <View style={s.missionCopy}>
              <Text style={s.missionBody}>
                {mission?.status ??
                  t(
                    "Daily missions are not connected yet.",
                    "Daaglikse missies is nog nie gekoppel nie.",
                  )}
              </Text>
              <GoldButton onPress={mission?.start ?? (() => open("practice"))}
                style={[s.missionAction, proportionalMission && s.proportionalMissionAction]}
                useGraphic={proportionalMission} artResizeMode="contain">
                <Text style={[s.startText, s.actionLabel]}>{mission?.label ?? t("Explore your subjects", "Verken jou vakke")}</Text>
                <Ionicons name="chevron-forward" size={18} color={WRAGGIES.ink} />
              </GoldButton>
            </View>
          </View>
        </MissionPanel>
      )}
      <View style={s.grid}>
        {centres.map((c) => (
          <DashboardTile key={c[0]} c={c} lang={lang} open={open} responsive={responsive} metrics={tileMetrics} />
        ))}
      </View>
      <CalendarBoard lang={lang} open={open} width={width} fontScale={fontScale} responsive={responsive} />
    </View>
  );
}
function CalendarBoard({ lang, open, width, fontScale, responsive }) {
  const t = (a, b) => (lang ? b : a);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const source = Image.resolveAssetSource(calendarArtwork);
  const metrics = calendarBoardMetrics(width, responsive.columns, fontScale);
  const title = t("My calendar", "My kalender");
  const status = t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.");
  // Use the approved artwork on the three-column grid. For larger text,
  // other column counts or an image failure, offer a single accessible
  // calendar entry without a second wooden board.
  if (!metrics || !(source?.width > 1) || failed) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={status}
        onPress={() => open("calendar")} style={premium.creamCard}>
        <View style={[s.calendarRow, responsive.stacked && s.missionStack]}>
          <Ionicons name="calendar-outline" size={30} color={WRAGGIES.ink} />
          <View style={s.calendarCopy}>
            <Text style={[s.label, s.calendarTitle]}>{title}</Text>
            <Text style={[s.note, s.calendarNote]}>{status}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={WRAGGIES.ink} />
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title}
      accessibilityHint={status} onPress={() => open("calendar")}
      style={[s.hangingCalendar, metrics.frame, !loaded && s.hangingCalendarLoading]}>
      <Image source={calendarArtwork} resizeMode="stretch" accessible={false}
        onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
        style={[s.hangingCalendarImage, metrics.image]} />
      <Text style={s.hangingCalendarTitle}>{title}</Text>
      <Text style={s.hangingCalendarStatus}>{status}</Text>
    </Pressable>
  );
}
function DashboardTile({ c, lang, open, responsive, metrics }) {
  const surface = useGraphicSurface();
  const useArtwork = graphicsReady && metrics != null;
  // Real numeric dimensions are present at first render. The two children stay in
  // normal layout flow, independent of the asynchronous backdrop measurement.
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={c[lang ? 3 : 2]}
      onPress={() => open(c[0])} onLayout={surface.onLayout}
      style={({ pressed }) => [premium.tile, { width: responsive.tileWidth + "%" },
        useArtwork && s.graphicTile, useArtwork && metrics.frame,
        useArtwork && surface.loaded && s.loadedTile, pressed && premium.pressed]}>
      {useArtwork && <GraphicBackdrop source={graphics.tile} surface={surface} />}
      <View style={[premium.tileWell, { backgroundColor: c[6] },
        useArtwork && s.graphicTileWell, useArtwork && metrics.well]}>
        <Image source={art[c[0]]} style={useArtwork ? metrics.image : [s.art, responsive.wide && { height: 120 }]}
          resizeMode={useArtwork ? "cover" : "contain"} accessible={false} />
      </View>
      <View style={[premium.tileCaption, useArtwork && s.graphicTileLabel, useArtwork && metrics.caption,
        useArtwork && surface.loaded && s.graphicTileCaption]}>
        <Text style={[s.label, useArtwork && s.graphicTileText]}>{c[lang ? 3 : 2]}</Text>
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  landscape: { paddingHorizontal: 12, paddingTop: 0, paddingBottom: 12, gap: 10 },
  greeting: { height: 142, flexDirection: "row", alignItems: "flex-end", gap: 4 },
  buddy: { width: "45%", height: 155, marginBottom: -46, zIndex: 0 },
  sign: { flex: 1, alignSelf: "flex-start", maxWidth: 360 },
  wideSign: { minHeight: 170 },
  stackedSign: { flex: 0, width: "100%", alignSelf: "center" },
  greetingText: {
    fontSize: 23,
    fontFamily: DISPLAY_BOLD,
    color: "#FFF7E6",
    textAlign: "center",
    textShadowColor: "#583319", textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 2,
  },
  mission: { ...premium.tealPanel, zIndex: 1 },
  ribbon: { ...premium.plaque },
  ribbonText: { fontSize: 11, fontFamily: DISPLAY_BOLD, color: WRAGGIES.ink },
  missionRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  missionTitle: { fontSize: 23, fontFamily: DISPLAY_BOLD, color: "white" },
  missionBody: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 13,
    color: "#E2F0EA",
    marginTop: 4,
  },
  pizza: { width: 84, height: 78, borderRadius: 12 },
  start: { ...premium.goldButton },
  startText: { fontSize: 16, fontFamily: DISPLAY_SEMIBOLD, color: WRAGGIES.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 7, position: "relative", zIndex: 2 },
  liveMissionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  missionStack: { flexDirection: "column", alignItems: "stretch" },
  missionArt: { width: 64, height: 64, alignSelf: "center", alignItems: "center", justifyContent: "center", borderRadius: 12, overflow: "hidden", flexShrink: 0 },
  // Slight overscan trims the pale outer edge; the 64pt clipped window is unchanged.
  missionArtImage: { width: 70, height: 70, flexShrink: 0 },
  missionCopy: { flex: 1, minWidth: 0, gap: 5 },
  missionAction: { flexDirection: "row", gap: 3, alignSelf: "center", width: "100%" },
  proportionalMissionAction: { maxWidth: MISSION_BUTTON_MAX_WIDTH, aspectRatio: GOLD_BUTTON_RATIO },
  actionLabel: { flexShrink: 1, textAlign: "center", fontSize: 14 },
  loadedTile: { backgroundColor: "transparent" },
  graphicTile: { borderWidth: 0, borderBottomWidth: 0, flexShrink: 0,
    shadowOpacity: 0, elevation: 0, justifyContent: "flex-start", alignItems: "center", gap: 0 },
  graphicTileWell: { flex: 0, flexShrink: 0, marginBottom: 0, overflow: "hidden" },
  graphicTileLabel: { flexShrink: 0, minHeight: 0, paddingVertical: 0, paddingHorizontal: 2 },
  graphicTileCaption: { backgroundColor: "transparent", borderColor: "transparent", borderTopColor: "transparent", borderLeftColor: "transparent", borderRightColor: "transparent", borderBottomColor: "transparent" },
  graphicTileText: { fontSize: 12, lineHeight: 13, textAlign: "center" },
  art: { width: "100%", height: 82, borderRadius: 10 },
  label: {
    fontSize: 14,
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  hangingCalendar: { alignSelf: "center", justifyContent: "center", position: "relative", zIndex: 0, flexShrink: 0, gap: 2 },
  hangingCalendarLoading: { backgroundColor: "#995628", borderRadius: 18 },
  hangingCalendarImage: { position: "absolute", top: 0, left: 0 },
  hangingCalendarTitle: { fontFamily: DISPLAY_BOLD, fontSize: 15, color: "#FFF7E6" },
  hangingCalendarStatus: { fontFamily: "NunitoSans_400Regular", fontSize: 11, color: "#FFF7E6" },
  calendar: { ...premium.creamCard },
  calendarRow: { flexDirection: "row", alignItems: "center", gap: 9, width: "100%" },
  calendarArt: { width: 47, height: 47, alignSelf: "center", borderRadius: 8 },
  calendarCopy: { flex: 1, minWidth: 0, gap: 2 },
  calendarTitle: { textAlign: "left", fontSize: 15 },
  calendarNote: { textAlign: "left", color: WRAGGIES.ink },
  note: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 13,
    color: "#526D67",
    textAlign: "center",
  },
});
