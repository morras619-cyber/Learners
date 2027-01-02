import { usePageLayout } from "./PageScene";
import React, { useReducer, useState } from "react";
import {
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WRAGGIES } from "./brandTheme";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { BrandWordmark } from "./BrandLogo";
import { buddies } from "./mascotAssets";
import BuddyPicker, { buddyName } from "./BuddyPicker";
import BuddyPortrait from "./BuddyPortrait";
import { Board, BoardLabel, Strip, PrimaryAction } from "./FractionsUI";
import { INK, INK_SOFT, InkButton, TEXT, useSketch } from "./SketchParts";
import { useLearningMotion } from "./LearningMotion";
const { start, update } = require("./workshop.cjs");
const { MINT } = require("./softMint.cjs");
const scene = require("./assets/workshop/treehouse.webp");

export default function WorkshopEntry({ lang, buddy }) {
  const s = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" style={s.entry} onPress={() => setOpen(true)}>
        <ImageBackground
          source={scene}
          style={{ width: 108, height: 98, justifyContent: "center" }}
        >
          <BuddyPortrait buddy={buddy} paused style={{ height: 72, marginBottom: 10 }} />
        </ImageBackground>
        <View style={{ flex: 1, padding: 10 }}>
          <Text style={s.light}>{lang ? "Boomhuiswerkswinkel" : "Treehouse workshop"}</Text>
          <Text style={s.caption}>
            {lang ? "Gelykwaardige breuke  ›" : "Equivalent fractions  ›"}
          </Text>
        </View>
      </Pressable>
      {open && <Workshop lang={lang} buddy={buddy} close={() => setOpen(false)} />}
    </>
  );
}
function Control({ label, onPress, disabled = false, children, style }) {
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.control, style, (pressed || disabled) && { opacity: 0.65 }]}
    >
      {children || <Text style={s.link}>{label}</Text>}
    </Pressable>
  );
}
function Workshop({ lang, buddy, close }) {
  const s = useStyles();
  const sketch = useSketch();
  const [af, setAf] = useState(!!lang);
  const [id, setId] = useState(
    () => Object.keys(buddies).find((k) => buddies[k] === buddy) || "lion",
  );
  const [picking, pick] = useState(false);
  const [hidden, hide] = useState(false);
  const [paused, pause] = useState(false);
  const motion = useLearningMotion();
  const [{ phase, half, eighths, tip }, send] = useReducer(update, start);
  const t = (en, a) => (af ? a : en);
  const back = () => (picking ? pick(false) : close());
  const done = phase === "complete",
    work = phase === "match" || done,
    happy = done || phase === "explain";
  let copy, result, action;
  if (done) {
    copy = t(
      "You matched the lengths! Each quarter contains two eighths. Three quarters contain six eighths.",
      "Die lengtes is gelyk! Elke kwart bevat twee agtstes. Drie kwarte bevat ses agtstes.",
    );
    result = "3/4 = 6/8";
    action = t("Explore again", "Verken weer");
  } else if (work) {
    copy =
      tip === "short"
        ? t(
            "Your gold strip ends a little early. Add eighths until the two gold ends line up.",
            "Jou goue strook is te kort. Voeg agtstes by tot die twee goue dele ewe lank is.",
          )
        : tip === "long"
          ? t(
              "Your gold strip goes past the top one. Take away eighths and compare again.",
              "Jou goue strook is te lank. Neem agtstes weg en vergelyk weer.",
            )
          : t(
              "The top strip shows 3/4. Use + and − to make the same length in eighths below.",
              "Die boonste strook wys 3/4. Gebruik + en − om dieselfde lengte in agtstes onder te maak.",
            );
    result = t("Target  3/4", "Teiken  3/4");
    action = t("Check my strips", "Vergelyk my stroke");
  } else if (happy) {
    copy = t(
      "You made four equal pieces. Two are gold. The gold still ends at the halfway mark.",
      "Jy het vier gelyke dele gemaak. Twee is goud. Die goue deel eindig steeds in die middel.",
    );
    result = "1/2 = 2/4";
    action = t("Try a new strip", "Probeer ’n nuwe strook");
  } else {
    copy = half
      ? t(
          "Now split the other half. Look at where the gold ends.",
          "Verdeel nou die ander helfte. Kyk waar die goud eindig.",
        )
      : t(
          "Half the strip is gold. Tap each half to split it in two. Will the gold length change?",
          "Die helfte van die strook is goud. Tik op elke helfte om dit te halveer. Sal die goue deel se lengte verander?",
        );
    result = half ? t("One half left to split", "Nog een helfte om te verdeel") : "1/2";
    action = half
      ? t("Split the other half", "Halveer die ander helfte")
      : t("Split both halves", "Halveer albei helftes");
  }
  const layout = usePageLayout();
  const split = layout.split && !picking && !hidden;
  const language = af ? "EN" : "AF";
  return (
    <Modal visible onRequestClose={back}>
      <SafeAreaProvider>
        <SafeAreaView style={s.screen}>
          <View style={s.header}>
            <Control label={t("Back", "Terug")} onPress={back}>
              <Text style={s.light}>←</Text>
            </Control>
            <View style={{ width: "48%", maxWidth: 155, height: 59 }}>
              <BrandWordmark />
            </View>
            <Control label={language} onPress={() => setAf(!af)}>
              <Text style={s.light}>{language}</Text>
            </Control>
          </View>
          <ScrollView
            key={String(picking)}
            style={s.paper}
            contentContainerStyle={[
              s.page,
              layout.split && picking && { maxWidth: 940 },
              split && { maxWidth: 1100, flexDirection: "row", alignItems: "flex-start" },
            ]}
          >
            {picking ? (
              <>
                <Text style={s.note}>
                  {t("For this workshop only", "Net vir hierdie werkswinkel")}
                </Text>
                <BuddyPicker
                  initialId={id}
                  lang={af}
                  onChoose={(key) => {
                    setId(key);
                    pick(false);
                  }}
                />
              </>
            ) : (
              <>
                {!hidden && (
                  <View style={split && { width: "42%" }}>
                    <ImageBackground
                      source={scene}
                      style={s.scene}
                      imageStyle={{ width: "100%", height: "100%" }}
                    >
                      <View style={{ height: "83.4%", overflow: "hidden" }}>
                        <BuddyPortrait
                          buddy={buddies[id]}
                          paused={paused}
                          excited={happy}
                          gesture={happy ? "happy" : work || half ? "think" : "welcome"}
                          style={{ height: "100%", top: "3%" }}
                        />
                      </View>
                    </ImageBackground>
                    <View style={s.nav}>
                      <Control
                        label={buddyName(id, af) + " · " + t("Change buddy", "Kies maatjie")}
                        onPress={() => pick(true)}
                      />
                      <Control
                        disabled={!motion}
                        label={
                          !motion
                            ? t("Reduced motion", "Minder beweging")
                            : paused
                              ? t("Motion off", "Beweging af")
                              : t("Motion on", "Beweging aan")
                        }
                        onPress={() => pause(!paused)}
                      />
                    </View>
                  </View>
                )}
                <View style={[s.content, split && { flex: 1, minWidth: 0 }]}>
                  <Text style={s.place}>
                    {work
                      ? t("02 / 02   •   YOUR TURN", "02 / 02   •   JOU BEURT")
                      : t("01 / 02   •   TREEHOUSE WORKSHOP", "01 / 02   •   BOOMHUISWERKSWINKEL")}
                  </Text>
                  <Text accessibilityRole="header" style={s.title}>
                    {work
                      ? t("Match the gold length", "Maak die lengtes gelyk")
                      : t("Equivalent fractions", "Gelykwaardige breuke")}
                  </Text>
                  <Text accessibilityLiveRegion="polite" style={s.copy}>
                    {copy}
                  </Text>
                  <Board>
                    {work ? (
                      <>
                        <Strip parts={4} filled={3} />
                        <Strip parts={8} filled={eighths} />
                        <View style={s.row}>
                          {["less", "more"].map((key, i) => (
                            <React.Fragment key={key}>
                              {i === 1 && <BoardLabel>{eighths}/8</BoardLabel>}
                              <Control
                                label={
                                  i
                                    ? t("Add one eighth", "Voeg een agtste by")
                                    : t("Remove one eighth", "Verwyder een agtste")
                                }
                                disabled={done || eighths === (i ? 8 : 0)}
                                style={s.step}
                                onPress={() => send(key)}
                              >
                                <Text style={s.title}>{i ? "+" : "−"}</Text>
                              </Control>
                            </React.Fragment>
                          ))}
                        </View>
                      </>
                    ) : happy ? (
                      <Strip parts={4} filled={2} height={56} />
                    ) : (
                      <View style={{ flexDirection: "row" }}>
                        {["gold", "cream"].map((key, i) => {
                          const cut = half === key;
                          return (
                            <Pressable
                              key={key}
                              accessibilityRole="button"
                              disabled={cut}
                              accessibilityState={{ disabled: cut }}
                              accessibilityLabel={t(
                                (cut ? "Already split the " : "Split the ") + key + " half",
                                (i ? "Roomkleurige helfte" : "Goue helfte") +
                                  (cut ? " reeds verdeel" : " in twee deel"),
                              )}
                              style={{ flex: 1 }}
                              onPress={() => send(key)}
                            >
                              <Strip parts={cut ? 2 : 1} filled={i ? 0 : cut ? 2 : 1} height={56} />
                              {!cut && <View style={s.seam} />}
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                    <BoardLabel>{result}</BoardLabel>
                  </Board>
                  {sketch ? (
                    <View style={s.row}>
                      <InkButton
                        label={action}
                        onPress={() => send(done ? "restart" : "next")}
                      />
                    </View>
                  ) : (
                    <PrimaryAction
                      label={action}
                      onPress={() => send(done ? "restart" : "next")}
                    />
                  )}
                  <View style={s.row}>
                    {(phase !== "split" || half) && (
                      <Control
                        label={t("Start over", "Begin oor")}
                        onPress={() => send("restart")}
                      />
                    )}
                    <Control
                      label={
                        hidden
                          ? t("Show workshop", "Wys werkswinkel")
                          : t("Hide illustration", "Versteek prent")
                      }
                      onPress={() => hide(!hidden)}
                    />
                  </View>
                  <Text style={s.note}>
                    {t(
                      "Grade 6 preview • No progress saved",
                      "Graad 6-voorskou • Geen vordering gestoor nie",
                    )}
                  </Text>
                  <Text style={s.note}>
                    {t(
                      "Prototype - content not yet teacher-reviewed",
                      "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
                    )}
                  </Text>
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
const bold = "NunitoSans_800ExtraBold";
const row = { flexDirection: "row", alignItems: "center", justifyContent: "space-between" };
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF7E6" },
  paper: { backgroundColor: "#fff7e6" },
  entry: {
    minHeight: 98,
    ...row,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: WRAGGIES.teal,
    borderBottomWidth: 4,
    borderColor: "#043938",
  },
  light: { color: "white", fontFamily: DISPLAY_SEMIBOLD, fontSize: 19 },
  caption: { color: WRAGGIES.softGold, fontFamily: bold, fontSize: 15 },
  header: {
    backgroundColor: WRAGGIES.teal,
    ...row,
    paddingHorizontal: 10,
    borderBottomWidth: 3,
    borderColor: "#043938",
  },
  page: { width: "100%", maxWidth: 520, alignSelf: "center", paddingBottom: 18 },
  scene: { width: "100%", aspectRatio: 1.5, backgroundColor: "#dbc893" },
  nav: { ...row, paddingHorizontal: 12, backgroundColor: "#fce6b9", flexWrap: "wrap" },
  control: {
    minWidth: 48,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  link: {
    fontFamily: bold,
    fontSize: 14,
    color: WRAGGIES.teal,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  content: { padding: 16, gap: 9 },
  place: {
    fontFamily: bold,
    fontSize: 13,
    letterSpacing: 1.2,
    textAlign: "center",
    color: WRAGGIES.teal,
  },
  title: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 26, color: WRAGGIES.ink, textAlign: "center" },
  copy: {
    fontFamily: "NunitoSans_700Bold",
    fontSize: 17,
    lineHeight: 23,
    color: WRAGGIES.ink,
    textAlign: "center",
    marginVertical: 8,
  },
  note: { fontFamily: "NunitoSans_700Bold", fontSize: 13, color: "#455e59", textAlign: "center" },
  row: { ...row, justifyContent: "center", gap: 18, flexWrap: "wrap" },
  step: {
    backgroundColor: "#fff1cb",
    borderBottomWidth: 4,
    borderColor: "#c88c37",
    borderRadius: 12,
    width: 54,
  },
  seam: {
    position: "absolute",
    left: "50%",
    height: "100%",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#735332",
  },
});
// The one look with the intelligent home on (Soft Mint): the page round the treehouse and the
// strips. The pictures and the strips themselves stay the same.
const words = { fontFamily: "NunitoSans_700Bold", color: INK_SOFT };
const mint = {
  ...s,
  ...StyleSheet.create({
    screen: { flex: 1, backgroundColor: MINT.mint1 },
    paper: { backgroundColor: "#fff" },
    entry: {
      minHeight: 98,
      ...row,
      overflow: "hidden",
      borderWidth: 1.5,
      borderColor: MINT.edge,
      borderRadius: 10,
      backgroundColor: "#fff",
    },
    light: { color: TEXT, fontFamily: DISPLAY_SEMIBOLD, fontSize: 19 },
    caption: { ...words, fontSize: 16 },
    header: { ...row, paddingHorizontal: 10, backgroundColor: MINT.mint1 },
    nav: { ...row, paddingHorizontal: 12, backgroundColor: MINT.mint1, flexWrap: "wrap" },
    link: { ...s.link, fontSize: 16, color: INK },
    place: { ...words, fontSize: 14, textAlign: "center" },
    title: { ...s.title, color: TEXT },
    copy: { ...s.copy, lineHeight: 24, color: TEXT },
    note: { ...words, fontSize: 14, textAlign: "center" },
    step: {
      borderWidth: 1.5,
      borderColor: MINT.edge,
      borderRadius: 10,
      backgroundColor: "#fff",
      width: 54,
    },
  }),
};
const useStyles = () => (useSketch() ? mint : s);
