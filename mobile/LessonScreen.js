import { usePageLayout } from "./PageScene";
import { Board, BoardLabel, Strip, PrimaryAction } from "./FractionsUI";
import { WRAGGIES } from "./brandTheme";
import BuddyPortrait from "./BuddyPortrait";
import React, { useState } from "react";
import {
  ImageBackground,
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import FractionExplorer from "./FractionExplorer";
const { getLesson, methods, visualSupported } = require("./lessonPreview.cjs");
export default function LessonScreen({ lang, buddy, onClose }) {
  // Start on the first explanation this build carries (a held one is not shipped; A-SAF-1).
  const [method, M] = useState(() => methods(lang)[0]),
    [index, I] = useState(0),
    [done, D] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const { split, usable } = usePageLayout();
  const paired = split && usable >= 700;
  const t = (en, af) => (lang ? af : en);
  const offered = methods(lang),
    other = offered.find((m) => m !== method);
  const lesson = getLesson(lang, offered.includes(method) ? method : offered[0]),
    step = lesson.steps[index];
  const change = (m) => {
    M(m);
    I(0);
    D(false);
  };
  const button = (label, fn, secondary = false) =>
    !secondary ? (
      <PrimaryAction label={label} onPress={fn} />
    ) : (
      <Pressable accessibilityRole="button" onPress={fn} style={[s.button, s.secondary]}>
        <Text style={s.label}>{label}</Text>
      </Pressable>
    );
  return (
    <View
      style={[
        s.root,
        paired && { maxWidth: 1050, flexDirection: "row", alignItems: "flex-start", gap: 10 },
      ]}
    >
      <View style={paired && { width: "43%", borderRadius: 20, overflow: "hidden" }}>
        <View style={s.board}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Back to topic", "Terug na die onderwerp")}
            onPress={onClose}
            style={s.back}
          >
            <Text style={s.heading}>←</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={s.white}>{t("Grade 6 • Mathematics", "Graad 6 • Wiskunde")}</Text>
            <Text style={s.heading}>{t("Fractions", "Breuke")}</Text>
          </View>
          {!done && (
            <Text style={s.white}>
              {t("Step", "Stap")} {index + 1} / {lesson.steps.length}
            </Text>
          )}
        </View>
        <ImageBackground
          source={require("./assets/adventure/academy.webp")}
          imageStyle={{ width: "100%", height: "100%" }}
          style={s.scene}
        >
          <BuddyPortrait
            buddy={buddy}
            excited={done}
            gesture={done ? "happy" : undefined}
            style={{ width: 102, height: 114 }}
          />
          <Text accessibilityRole="header" style={[s.bubble, s.label]}>
            {t("Fractions that are the same amount", "Breuke wat ewe veel is")}
          </Text>
        </ImageBackground>
      </View>
      <View style={[s.panel, paired && { flex: 1, minWidth: 0, marginTop: 0 }]}>
        <Text style={s.small}>
          {t(
            "Lesson preview • no progress is recorded",
            "Lesvoorskou • geen vordering word aangeteken nie",
          )}
        </Text>
        {offered.length > 1 && (
          <View style={{ flexDirection: width < 340 || fontScale > 1.3 ? "column" : "row", gap: 8 }}>
            {offered.map((m) => (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected: method === m }}
                onPress={() => change(m)}
                style={[s.method, method === m && { backgroundColor: WRAGGIES.teal }]}
              >
                <Text style={[s.label, method === m && s.white]}>
                  {m === 1
                    ? t("Fraction bars", "Breukstroke")
                    : t("Groups of dots", "Groepe kolletjies")}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        {done ? (
          <>
            <Text style={s.title}>{t("Lesson finished!", "Jy is klaar met die les!")}</Text>
            <Text style={s.body}>
              {t(
                "You have seen the explanation. This does not yet show that you can do it on your own.",
                "Jy het die verduideliking gesien. Dit wys nog nie dat jy dit self kan doen nie.",
              )}
            </Text>
            {button(t("Read again", "Lees weer"), () => change(method))}
            {other !== undefined &&
              button(
                t("Try another explanation", "Probeer ’n ander verduideliking"),
                () => change(other),
                true,
              )}
            {button(t("Back to topic", "Terug na die onderwerp"), onClose, true)}
          </>
        ) : (
          <>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: lesson.steps.length, now: index + 1 }}
              style={s.track}
            >
              <View style={[s.fill, { width: ((index + 1) / lesson.steps.length) * 100 + "%" }]} />
            </View>
            {step.visual && <Visual visual={step.visual} lang={lang} />}
            <Text style={s.body}>{step.text}</Text>
            {step.visual && (
              <FractionExplorer
                key={method + ":" + index + ":" + lang}
                visual={step.visual}
                lang={lang}
                method={method}
                index={index}
              />
            )}
            {button(
              index === lesson.steps.length - 1
                ? t("Finish lesson", "Maak die les klaar")
                : t("Next step", "Volgende stap"),
              () => (index === lesson.steps.length - 1 ? D(true) : I(index + 1)),
            )}
            {index > 0 && button(t("Previous step", "Vorige stap"), () => I(index - 1), true)}
          </>
        )}
      </View>
    </View>
  );
}
function Visual({ visual: v, lang }) {
  if (!visualSupported(v))
    return (
      <Text style={s.small}>
        {lang ? "Hierdie prent is nog nie beskikbaar nie." : "This diagram is not available yet."}
      </Text>
    );
  return (
    <View style={s.visual}>
      {v.kind === "fractionStrips" ? (
        <Board>
          {v.strips.map((f, i) => (
            <View key={i} style={{ gap: 5 }}>
              <Strip parts={f.d} filled={f.n} />
              <BoardLabel>{f.label || f.n + "/" + f.d}</BoardLabel>
            </View>
          ))}
        </Board>
      ) : (
        <View
          accessible
          accessibilityLabel={
            lang
              ? v.rows + " rye van " + v.cols + " kolletjies"
              : v.rows + " rows of " + v.cols + " dots"
          }
          style={{ gap: 10, alignItems: "center" }}
        >
          {Array.from({ length: v.rows }, (_, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 10 }}>
              {Array.from({ length: v.cols }, (_, j) => (
                <View key={j} style={s.dot} />
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  root: { borderRadius: 20, overflow: "hidden", width: "100%", maxWidth: 760, alignSelf: "center" },
  scene: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10, paddingBottom: 22 },
  back: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#28736d",
  },
  board: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: WRAGGIES.teal,
    padding: 12,
    flexWrap: "wrap",
    gap: 5,
  },
  heading: { fontSize: 21, fontFamily: "NunitoSans_800ExtraBold", color: "white" },
  white: { color: "white", fontSize: 14 },
  panel: { marginTop: -22, backgroundColor: "#FFF7E6", borderRadius: 24, padding: 14, gap: 14 },
  small: { fontSize: 13, color: "#526D67" },
  title: { fontSize: 23, fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.ink },
  body: { fontSize: 17, lineHeight: 25, color: WRAGGIES.ink, fontFamily: "NunitoSans_400Regular" },
  bubble: {
    flex: 1,
    backgroundColor: "#fffdf6",
    borderBottomWidth: 4,
    borderColor: "#dfc594",
    borderRadius: 18,
    padding: 14,
  },
  label: {
    fontSize: 16,
    fontFamily: "NunitoSans_800ExtraBold",
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  method: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: "#E4F1E8",
    padding: 10,
    borderRadius: 12,
  },
  button: {
    minHeight: 48,
    justifyContent: "center",
    padding: 14,
    borderRadius: 14,
    backgroundColor: WRAGGIES.gold,
  },
  secondary: { backgroundColor: "#E4F1E8" },
  track: { height: 9, backgroundColor: "#DCE7E0", borderRadius: 9, overflow: "hidden" },
  fill: { height: 9, backgroundColor: WRAGGIES.teal },
  visual: { gap: 14 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: WRAGGIES.teal },
});
