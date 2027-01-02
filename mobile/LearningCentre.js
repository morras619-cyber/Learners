import { usePageLayout } from "./PageScene";
import WorkshopEntry from "./Workshop";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useState } from "react";
import PracticeSubjectGrid from "./PracticeSubjectGrid";
import PracticeCentreHeading from "./PracticeCentreHeading";
import LessonScreen from "./LessonScreen";
import AdventureHeader from "./AdventureHeader";
import { View, Text, StyleSheet, useWindowDimensions, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
const { previewSubjects, previewTopics } = require("./learningPreview.cjs");
const art = {
  math: require("./assets/subjects/math.webp"),
  english: require("./assets/subjects/english.webp"),
  afrikaans: require("./assets/subjects/afrikaans.webp"),
  science: require("./assets/subjects/science.webp"),
  geography: require("./assets/subjects/geography.webp"),
  history: require("./assets/subjects/history.webp"),
  life: require("./assets/subjects/life.webp"),
  creative: require("./assets/subjects/creative.webp"),
};
export default function LearningCentre({ lang, grade, buddy, onSample }) {
  const [subject, setSubject] = useState(null),
    [term, setTerm] = useState(null),
    [topic, setTopic] = useState(null);
  const [lesson, setLesson] = useState(false);
  const layout = usePageLayout();
  const { width, fontScale } = useWindowDimensions();
  const responsive = require("./responsive.cjs").layout(width, fontScale);
  const t = (en, af) => (lang ? af : en);
  const subjects = previewSubjects(grade),
    active = subjects.find((x) => x.code === subject);
  const topics = active ? previewTopics(grade, active.code, term) : [];
  const back = () => {
    if (topic) setTopic(null);
    else if (term) setTerm(null);
    else setSubject(null);
  };
  const heading = topic
    ? topic.names[lang]
    : active
      ? active.names[lang]
      : t("Learning Centre", "Leersentrum");
  const action = (label, fn) => (
    <Pressable accessibilityRole="button" style={s.action} onPress={fn}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  if (lesson) return <LessonScreen lang={lang} buddy={buddy} onClose={() => setLesson(false)} />;
  const { split } = layout;
  return (
    <View
      style={[
        s.root,
        split && { flexDirection: "row", alignItems: active ? "flex-start" : "center" },
      ]}
    >
      <View style={{ width: split ? layout.board : "100%", gap: 6 }}>
        {active && (
          <Pressable accessibilityRole="button" onPress={back} style={s.back}>
            <Ionicons name="chevron-back" size={22} color={WRAGGIES.teal} />
            <Text style={s.label}>{t("Back", "Terug")}</Text>
          </Pressable>
        )}
        {!active ? (
          <PracticeCentreHeading lang={lang} grade={grade} />
        ) : (
          <AdventureHeader
            narrow={split}
            title={heading}
            subtitle={
              t("Grade", "Graad") +
              " " +
              grade +
              (term ? " · " + t("Term", "Kwartaal") + " " + term : "")
            }
            buddy={buddy}
          />
        )}
        <View style={s.notice}>
          <Text style={s.body}>
            {t("Preview • sample content only.", "Voorskou • slegs voorbeeldinhoud.")}
          </Text>
        </View>
      </View>
      <View style={split ? { flex: 1, minWidth: 0, gap: 8 } : s.root}>
        {!active ? (
          <>
            <PracticeSubjectGrid
              key={grade}
              subjects={subjects}
              art={art}
              lang={lang}
              onOpen={(item) => {
                setSubject(item.code);
                setTerm(null);
                setTopic(null);
              }}
            />
          </>
        ) : (
          <>
            <Image
              source={art[active.code]}
              style={[s.hero, split && { height: 88 }]}
              resizeMode="cover"
            />
            {grade === 6 &&
              active.code === "math" &&
              (!term || topic?.id === "sample-fractions") && (
                <WorkshopEntry lang={lang} buddy={buddy} />
              )}
            {topic ? (
              <View style={s.panel}>
                <Text style={s.label}>{t("Explore this topic", "Verken hierdie onderwerp")}</Text>
                <Text style={s.body}>
                  {t(
                    "Lessons, worked examples and progress will be supplied by the learning system.",
                    "Lesse, uitgewerkte voorbeelde en vordering sal deur die leerstelsel verskaf word.",
                  )}
                </Text>
                {topic.id === "sample-fractions" && (
                  <>
                    {action(t("Learn equivalent fractions", "Leer gelykwaardige breuke"), () =>
                      setLesson(true),
                    )}
                    {action(
                      t("Try sample fractions activity", "Probeer voorbeeldaktiwiteit oor breuke"),
                      onSample,
                    )}
                  </>
                )}
              </View>
            ) : term ? (
              <View style={s.panel}>
                <Text style={s.label}>{t("Topics", "Onderwerpe")}</Text>
                {topics.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    style={s.row}
                    onPress={() => setTopic(item)}
                  >
                    <Text style={[s.label, { flex: 1, textAlign: "left" }]}>
                      {item.names[lang]}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color={WRAGGIES.teal} />
                  </Pressable>
                ))}
                {!topics.length && (
                  <Text style={s.body}>
                    {t(
                      "Topics will appear when the curriculum is connected.",
                      "Onderwerpe sal verskyn wanneer die kurrikulum gekoppel is.",
                    )}
                  </Text>
                )}
              </View>
            ) : (
              <>
                <View style={s.panel}>
                  <Text style={s.label}>{t("Continue learning", "Leer verder")}</Text>
                  <Text style={s.body}>
                    {t(
                      "Your real recommendations will appear here after connecting your account.",
                      "Jou werklike aanbevelings sal hier verskyn nadat jou rekening gekoppel is.",
                    )}
                  </Text>
                </View>
                <Text style={s.label}>{t("Explore your curriculum", "Verken jou kurrikulum")}</Text>
                <View style={s.grid}>
                  {[1, 2, 3, 4].map((n) => (
                    <Pressable
                      key={n}
                      accessibilityRole="button"
                      style={[
                        s.term,
                        {
                          width: responsive.columns === 1 ? "100%" : "48%",
                          backgroundColor: ["#DCECE5", "#FFE8B9", "#E5DFFA", "#DCEAF9"][n - 1],
                        },
                      ]}
                      onPress={() => setTerm(n)}
                    >
                      <Ionicons name="book-outline" size={30} color={WRAGGIES.teal} />
                      <Text style={s.label}>
                        {t("Term", "Kwartaal")} {n}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View style={s.panel}>
                  <Text style={s.label}>{t("More ways to learn", "Meer maniere om te leer")}</Text>
                  {[
                    [t("Quick Challenge", "Vinnige uitdaging"), "flash-outline"],
                    [t("Memory Challenge", "Geheue-uitdaging"), "bulb-outline"],
                    [t("Mastery Challenge", "Bemeesteringsuitdaging"), "trophy-outline"],
                    [t("Classroom topics", "Klasonderwerpe"), "school-outline"],
                  ].map(([label, icon]) => (
                    <View key={icon} style={s.row}>
                      <Ionicons name={icon} size={23} color="#526D67" />
                      <View style={{ flex: 1 }}>
                        <Text style={s.label}>{label}</Text>
                        <Text style={s.body}>{t("Not connected yet", "Nog nie gekoppel nie")}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { gap: 8 },
  title: { fontSize: 28, fontFamily: DISPLAY_BOLD, color: WRAGGIES.teal },
  body: { fontSize: 14, lineHeight: 21, color: "#526D67", fontFamily: "NunitoSans_400Regular" },
  notice: { padding: 7, borderRadius: 14, backgroundColor: "#FFF0CC" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  ribbon: {
    backgroundColor: "#FFE4B2",
    borderRadius: 14,
    padding: 10,
    borderWidth: 2,
    borderColor: "#E2B66F",
  },
  tile: {
    borderRadius: 20,
    padding: 4,
    paddingBottom: 12,
    gap: 8,
    borderWidth: 3,
    borderColor: "white",
    elevation: 3,
    shadowColor: "#694822",
    shadowOpacity: 0.22,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  art: { width: "100%", height: 112, borderRadius: 14 },
  hero: { width: "100%", height: 150, borderRadius: 20 },
  label: {
    fontSize: 16,
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    textAlign: "center",
    paddingHorizontal: 6,
  },
  panel: { padding: 16, borderRadius: 20, backgroundColor: "white", gap: 12 },
  action: { padding: 14, minHeight: 48, borderRadius: 14, backgroundColor: WRAGGIES.gold },
  back: {
    backgroundColor: "#FFF7E6",
    borderRadius: 12,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    minHeight: 44,
  },
  term: {
    width: "48%",
    minHeight: 100,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F2F4EF",
  },
});
