import { WRAGGIES } from "./brandTheme";
import { mascotExpression } from "./mascotAssets";
import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import Mascot from "./Mascot";
import FractionExplorer from "./FractionExplorer";
const { getLesson, visualSupported } = require("./lessonPreview.cjs");
export default function LessonScreen({ lang, buddy, onClose }) {
  const [method, M] = useState(1),
    [index, I] = useState(0),
    [done, D] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const t = (en, af) => (lang ? af : en);
  const lesson = getLesson(lang, method),
    step = lesson.steps[index];
  const change = (m) => {
    M(m);
    I(0);
    D(false);
  };
  const button = (label, fn, secondary = false) => (
    <Pressable accessibilityRole="button" onPress={fn} style={[s.button, secondary && s.secondary]}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={s.root}>
      {button(t("Back to topic", "Terug na onderwerp"), onClose, true)}
      <View style={s.board}>
        <Text accessibilityRole="header" style={s.heading}>
          {t("Fractions that are the same amount", "Breuke wat ewe veel is")}
        </Text>
        <Text style={s.white}>{t("Grade 6 • Mathematics", "Graad 6 • Wiskunde")}</Text>
      </View>
      <View style={s.panel}>
        <Text style={s.small}>
          {t(
            "Lesson preview • no progress is recorded",
            "Lesvoorskou • geen vordering word aangeteken nie",
          )}
        </Text>
        <View style={{ flexDirection: width < 340 || fontScale > 1.3 ? "column" : "row", gap: 8 }}>
          {[1, 2].map((m) => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityState={{ selected: method === m }}
              onPress={() => change(m)}
              style={[s.method, method === m && { backgroundColor: WRAGGIES.gold }]}
            >
              <Text style={s.label}>
                {m === 1
                  ? t("Fraction bars", "Breukstroke")
                  : t("Groups of dots", "Groepe kolletjies")}
              </Text>
            </Pressable>
          ))}
        </View>
        {done ? (
          <>
            <Text style={s.title}>{t("Lesson finished!", "Les voltooi!")}</Text>
            <Text style={s.body}>
              {t(
                "You have seen the explanation. This does not yet show that you can do it on your own.",
                "Jy het die verduideliking gesien. Dit wys nog nie dat jy dit self kan doen nie.",
              )}
            </Text>
            {button(t("Read again", "Lees weer"), () => change(method))}
            {button(
              t("Try another explanation", "Probeer ’n ander verduideliking"),
              () => change(method === 1 ? 2 : 1),
              true,
            )}
            {button(t("Back to topic", "Terug na onderwerp"), onClose, true)}
          </>
        ) : (
          <>
            <Text style={s.small}>
              {t("Step", "Stap")} {index + 1} / {lesson.steps.length}
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: lesson.steps.length, now: index + 1 }}
              style={s.track}
            >
              <View style={[s.fill, { width: ((index + 1) / lesson.steps.length) * 100 + "%" }]} />
            </View>
            <View
              style={{
                flexDirection: width < 340 || fontScale > 1.3 ? "column" : "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Mascot
                source={mascotExpression(buddy, "neutral")}
                style={{ width: 82, height: 105 }}
              />
              <View
                style={[
                  s.bubble,
                  {
                    flex: width < 340 || fontScale > 1.3 ? 0 : 1,
                    width: width < 340 || fontScale > 1.3 ? "100%" : undefined,
                  },
                ]}
              >
                <Text style={s.body}>{step.text}</Text>
              </View>
            </View>
            {step.visual && <Visual visual={step.visual} lang={lang} />}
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
                ? t("Finish lesson", "Voltooi les")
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
        v.strips.map((f, i) => (
          <View
            key={i}
            accessible
            accessibilityLabel={
              lang
                ? f.n + " uit " + f.d + " dele ingekleur"
                : f.n + " of " + f.d + " parts coloured"
            }
            style={{ gap: 5 }}
          >
            <Text style={s.label}>{f.label || f.n + "/" + f.d}</Text>
            <View style={s.strip}>
              {Array.from({ length: f.d }, (_, j) => (
                <View
                  key={j}
                  style={[s.part, { backgroundColor: j < f.n ? WRAGGIES.gold : "#E5EBE7" }]}
                />
              ))}
            </View>
          </View>
        ))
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
  root: { gap: 12, width: "100%", maxWidth: 760, alignSelf: "center" },
  board: { backgroundColor: WRAGGIES.teal, padding: 18, borderRadius: 20, gap: 5 },
  heading: { fontSize: 25, fontFamily: "NunitoSans_800ExtraBold", color: "white" },
  white: { color: "white", fontSize: 14 },
  panel: { backgroundColor: "#FFF7E6", borderRadius: 20, padding: 14, gap: 14 },
  small: { fontSize: 13, color: "#526D67" },
  title: { fontSize: 23, fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.ink },
  body: { fontSize: 17, lineHeight: 25, color: WRAGGIES.ink, fontFamily: "NunitoSans_400Regular" },
  bubble: { backgroundColor: "#FFE9BD", borderRadius: 18, padding: 14 },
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
  visual: { backgroundColor: "white", borderRadius: 16, padding: 16, gap: 14 },
  strip: { flexDirection: "row", height: 42, gap: 2 },
  part: { flex: 1, borderWidth: 1, borderColor: "#A4B6AC", borderRadius: 3 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: WRAGGIES.teal },
});
