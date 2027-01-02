import { WRAGGIES } from "./brandTheme";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import PracticeVisual from "./PracticeVisual";
import ReadToMe from "./ReadToMe";
import TeacherMascot from "./TeacherMascot";
const { readOf } = require("./readPlayer.cjs");
const { lessonPose } = require("./livingMascot/phonePoses.cjs");
import { PrimaryAction } from "./FractionsUI";
import { InkButton, TEXT, useSketch } from "./SketchParts";
import { mintLook, useLook } from "./mintLook";
import FractionExplorer from "./FractionExplorer";

/**
 * A lesson from the server (GET lessons/{skillId} or a journey sitting's lesson), one step at a
 * time: the buddy, the words and the picture model the website's lesson page shows. The child
 * reads to the end and taps "I've finished"; only then is the lesson recorded (onDone).
 * P0.1: a step with a fraction strip or dots picture adds the hands-on Fraction Explorer (split
 * the parts, colour rows). It only shows; nothing the child does there is marked or stored.
 * Only where the server says the lesson is a fractions lesson (`explore`): D3's rows of dots
 * (3 x 4) and the other skill-gap lessons are not fractions, as on the website.
 */
export default function LiveLesson({ lesson, lang, buddy, busy, audio, onDone, onClose }) {
  const s = useLook(styles, looks);
  const Go = useSketch() ? InkButton : PrimaryAction;
  const t = (en, af) => (lang ? af : en);
  const steps = lesson.steps || [];
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index >= steps.length - 1;
  return (
    <View style={s.root}>
      <View style={s.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Back home", "Terug huis toe")}
          disabled={busy}
          onPress={onClose}
          style={s.close}
        >
          <Text style={s.heading}>←</Text>
        </Pressable>
        <Text style={[s.label, { flex: 1 }]}>{lesson.title}</Text>
      </View>
      {lesson.showsDraft && (
        <Text style={s.notice}>
          {t(
            "Prototype - content not yet teacher-reviewed",
            "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
          )}
        </Text>
      )}
      {lesson.explanation === 2 && (
        <Text style={s.body}>{t("Here is another way.", "Hier is 'n ander manier.")}</Text>
      )}
      <View style={s.card}>
        <TeacherMascot
          buddy={buddy}
          pose={lessonPose(index, steps.length)}
          frame={`lesson:${lesson.lessonId ?? lesson.title ?? ""}:${lesson.explanation ?? 1}:${index}`}
          expression={last ? "excited" : "neutral"}
          style={s.mascot}
        />
        {step && (
          <>
            <Text style={s.step} accessibilityRole="text">
              {step.text}
            </Text>
            <ReadToMe text={step.text} path={readOf(lesson.reads, step.text)} audio={audio}
              lang={lesson.english ? 0 : lang} />
            {(step.visual || step.visualText) && (
              <PracticeVisual visual={step.visual} description={step.visualText} lang={lang} />
            )}
            {step.visual && lesson.explore === true && (
              <FractionExplorer
                key={index + ":" + lang}
                visual={step.visual}
                lang={lang}
                index={index}
                free
              />
            )}
          </>
        )}
        <Text style={s.body}>
          {index + 1} / {Math.max(1, steps.length)}
        </Text>
      </View>
      <View style={s.row}>
        {index > 0 && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => setIndex(index - 1)}
            style={s.button}
          >
            <Text style={s.buttonText}>{t("Back", "Terug")}</Text>
          </Pressable>
        )}
        <View style={s.go}>
          <Go
            disabled={busy}
            label={last ? t("I've finished", "Ek is klaar") : t("Next", "Volgende")}
            onPress={() => (last ? onDone() : setIndex(index + 1))}
          />
        </View>
      </View>
    </View>
  );
}

const label = {
  fontFamily: "NunitoSans_800ExtraBold",
  fontSize: 17,
  color: WRAGGIES.ink,
  textAlign: "center",
};
const styles = StyleSheet.create({
  root: { padding: 18, gap: 16, flex: 1, backgroundColor: "#FFF7E6" },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  close: { minWidth: 48, minHeight: 48, justifyContent: "center", alignItems: "center" },
  card: { backgroundColor: "white", padding: 20, borderRadius: 22, gap: 14 },
  row: { flexDirection: "row", gap: 10, alignItems: "center" },
  heading: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 24, color: WRAGGIES.teal },
  label,
  buttonText: label,
  go: { flex: 1 },
  step: {
    fontFamily: "NunitoSans_700Bold",
    fontSize: 21,
    lineHeight: 29,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  body: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 16,
    color: "#526D67",
    textAlign: "center",
  },
  notice: { color: "#526D67", textAlign: "center", fontSize: 14 },
  button: {
    minHeight: 48,
    minWidth: 96,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#CAD9D4",
    justifyContent: "center",
  },
  mascot: { height: 110, width: 110, alignSelf: "center" },
});
const looks = mintLook(styles, {
  go: { flex: 1, flexDirection: "row", justifyContent: "flex-end" },
  step: [styles.step, { textAlign: "left", color: TEXT }],
});
