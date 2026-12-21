// MIF3.2R review screen for demonstration D1 (Grade 2 place value: 46), child-centred. A
// reviewer tries each draft lesson exactly as a child would (D1Child.js), then the later
// questions on your own, followed by a short note for the reviewer only. The data (d1.json,
// journeys.json) holds the answers, so this screen is never part of a learner build. Nothing is
// stored or sent.
import React, { useState } from "react";
import { View, ScrollView, Text, Pressable, StyleSheet } from "react-native";
import D1Child from "./D1Child";
const d1 = require("./d1.json");
const journeys = require("./journeys.json");

const lessonFor = (intervention) => intervention.replace(/^INT-/, "LESSON-");
const DECISION = {
  teach: ["Teach", "Onderrig"],
  "teach-again-new-example": ["Same way again, new example", "Dieselfde manier, nuwe voorbeeld"],
  alternative: ["Change to a different way", "Verander na ’n ander manier"],
  investigate: ["Investigate: a short check of the earlier skill", "Ondersoek: ’n kort toets van die vroeër vaardigheid"],
  "step-back": ["Step back to an earlier skill", "Gaan terug na ’n vroeër vaardigheid"],
  return: ["Return to the lesson", "Terug na die les"],
  recheck: ["Ask again another day", "Vra weer ’n ander dag"],
  "brain-decides": ["Stop teaching: the Brain decides", "Stop onderrig: die Brein besluit"],
  "call-adult": ["Call in a parent or teacher", "Roep ’n ouer of onderwyser in"],
};

export default function D1Review({ locale, t, buddy, start }) {
  const [view, setView] = useState(start ?? { screen: "menu" });
  const lesson = d1.lessons.find((l) => l.lessonId === view.lessonId);
  const data = lesson?.[locale];
  const open = (lessonId) => setView({ screen: "lesson", lessonId, run: Date.now() });

  if (view.screen === "lesson" && data)
    return (
      <D1Child
        key={`${view.run}-${locale}`}
        data={data}
        mode="lesson"
        buddy={buddy}
        locale={locale}
        onDone={(log) => setView({ ...view, screen: "after", guided: log })}
      />
    );

  if (view.screen === "later" && data)
    return (
      <D1Child
        key={`${view.run}-${locale}-later`}
        data={data}
        mode="later"
        buddy={buddy}
        locale={locale}
        onDone={(log) => setView({ ...view, screen: "after-later", answers: log })}
      />
    );

  if (view.screen === "after" && data) {
    const first = view.guided.filter((g) => g.firstTry).length;
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("For the reviewer", "Vir die hersiener")}</Text>
        <Text style={s.note}>
          {t(
            `Questions during the lesson, right the first time: ${first} of ${view.guided.length}. These are never evidence: the child had just been shown how.`,
            `Vrae tydens die les, die eerste keer reg: ${first} van ${view.guided.length}. Dit is nooit bewys nie: die kind is pas gewys hoe.`,
          )}
        </Text>
        <Text style={s.note}>
          {t(
            "Next comes a later sitting with questions on your own, no help. Only those answers can be evidence, and only the Brain decides what they mean.",
            "Daarna kom ’n latere sessie met vrae op jou eie, sonder hulp. Net daardie antwoorde kan bewys wees, en net die Brein besluit wat hulle beteken.",
          )}
        </Text>
        <Button
          label={t("Try the later questions (another day)", "Probeer die latere vrae (’n ander dag)")}
          onPress={() => setView({ ...view, screen: "later", run: Date.now() })}
          id="d1-later"
        />
        <Button label={t("Back to D1", "Terug na D1")} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );
  }

  if (view.screen === "after-later" && data)
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("For the reviewer: on your own", "Vir die hersiener: op jou eie")}</Text>
        {view.answers.map((a) => (
          <View key={a.id} style={s.card}>
            <Text style={s.stepHead}>{a.id}</Text>
            <Text style={s.decision}>
              {a.right
                ? t("Right without help: evidence for the Brain.", "Reg sonder hulp: bewys vir die Brein.")
                : a.face
                  ? t("Not right: shows the mix-up PV_DIGIT_FACE (the digit read as ones).", "Nie reg nie: wys die verwarring PV_DIGIT_FACE (die syfer as ene gelees).")
                  : t("Not right; no known mix-up.", "Nie reg nie; geen bekende verwarring nie.")}
            </Text>
          </View>
        ))}
        <Button label={t("Back to D1", "Terug na D1")} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );

  if (view.screen === "journeys") {
    return (
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.heading}>{t("Simulated journeys", "Gesimuleerde reise")}</Text>
        <Text style={s.warn}>
          {t(
            "Scripted children: every answer was written in advance. These show how Wraggies decides what to do next, not whether the teaching works.",
            "Geskrewe kinders: elke antwoord is vooraf geskryf. Dit wys hoe Wraggies besluit wat om volgende te doen, nie of die onderrig werk nie.",
          )}
        </Text>
        <Text style={s.note}>
          {t(
            "Wraggies default (not a scientific rule): investigate after one unsuccessful check on your own; two unsuccessful rounds normally bring a different way; change earlier if the child clearly stays confused.",
            "Wraggies-verstek (nie ’n wetenskaplike reël nie): ondersoek ná een onsuksesvolle toets op eie houtjie; twee onsuksesvolle rondtes bring gewoonlik ’n ander manier; verander vroeër as die kind duidelik deurmekaar bly.",
          )}
        </Text>
        {journeys.journeys.map((j) => (
          <View key={j.id} style={s.card} testID={`journey-${j.id}`}>
            <Text style={s.cardTitle}>{`${j.id}: ${j.title}`}</Text>
            <Text style={s.note}>{j.summary}</Text>
            {j.steps.map((step, n) => {
              if (step.kind === "probe")
                return (
                  <View key={n} style={s.step}>
                    <Text style={s.stepHead}>
                      {`${t("Day", "Dag")} ${step.day}: ${t("short check of counting", "kort toets van tel")} (${step.probe.difficulty})`}
                    </Text>
                    <Text style={s.small}>{step.story}</Text>
                    <Text style={s.decision}>{`→ ${DECISION[step.decision.kind][locale === "af" ? 1 : 0]}`}</Text>
                    <Text style={s.small}>{step.decision.reason}</Text>
                  </View>
                );
              const l = d1.lessons.find((x) => x.lessonId === lessonFor(step.intervention));
              return (
                <View key={n} style={s.step}>
                  <Text style={s.stepHead}>
                    {`${t("Day", "Dag")} ${step.day}: ${l ? l.title[locale] : step.intervention} · ${t("check alone on day", "toets alleen op dag")} ${step.checkDay}`}
                  </Text>
                  <Text style={s.small}>{step.story}</Text>
                  <Text style={s.decision}>{`→ ${DECISION[step.decision.kind][locale === "af" ? 1 : 0]}`}</Text>
                  <Text style={s.small}>{step.decision.reason}</Text>
                  {l && (
                    <Button
                      label={t("Open this lesson", "Maak hierdie les oop")}
                      onPress={() => open(l.lessonId)}
                      id={`journey-${j.id}-${n}`}
                    />
                  )}
                </View>
              );
            })}
          </View>
        ))}
        <Button label={t("Back to D1", "Terug na D1")} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.heading}>{t("D1: what does the 4 in 46 mean?", "D1: wat beteken die 4 in 46?")}</Text>
      <Text style={s.note}>
        {t(
          "Grade 2, Term 2 (numbers to 50). Redesigned for a child who has never understood place value: one idea at a time, Wraggies shows first, then you do it together, then the child tries. Draft for founder review: not teacher-reviewed, not active anywhere.",
          "Graad 2, Kwartaal 2 (getalle tot 50). Herontwerp vir ’n kind wat plekwaarde nog nooit verstaan het nie: een idee op ’n slag, Wraggies wys eers, dan doen julle dit saam, dan probeer die kind. Konsep vir die stigter: nog nie deur onderwysers hersien nie, nêrens aktief nie.",
        )}
      </Text>
      <Text style={s.small}>
        {t(
          "Read aloud uses this device's own voice, where it has one. Many devices have no Afrikaans voice; recorded narration is needed before release.",
          "Voorlees gebruik hierdie toestel se eie stem, waar daar een is. Baie toestelle het geen Afrikaanse stem nie; opgeneemde vertelling is nodig voor vrystelling.",
        )}
      </Text>
      {d1.lessons.map((l, n) => (
        <View key={l.lessonId} style={s.card}>
          <Text style={s.cardTitle}>{l.title[locale]}</Text>
          <Text style={s.small}>
            {[
              t("First way: 10 blocks make 1 ten", "Eerste manier: 10 blokkies maak 1 tien"),
              t("Different way: big and small jumps on a number line", "Ander manier: groot en klein spronge op ’n getallelyn"),
              t("Step back: counting how many", "Stap terug: tel hoeveel"),
            ][n] ?? l.lessonId}
          </Text>
          <Button label={t("Try it", "Probeer dit")} onPress={() => open(l.lessonId)} id={`d1-try-${l.lessonId}`} />
        </View>
      ))}
      <View style={s.card}>
        <Text style={s.cardTitle}>{t("Simulated journeys", "Gesimuleerde reise")}</Text>
        <Text style={s.small}>
          {t(
            "Scripted children: right after the first way · the other way after two rounds · a step back to counting · an early change",
            "Geskrewe kinders: reg ná die eerste manier · die ander manier ná twee rondtes · ’n stap terug na tel · ’n vroeë verandering",
          )}
        </Text>
        <Button label={t("See the journeys", "Sien die reise")} onPress={() => setView({ screen: "journeys" })} id="d1-journeys" />
      </View>
    </ScrollView>
  );
}

const Button = ({ label, onPress, id }) => (
  <Pressable testID={id} accessibilityRole="button" onPress={onPress} style={s.button}>
    <Text style={s.buttonText}>{label}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  page: { padding: 20, gap: 14, maxWidth: 900, width: "100%", alignSelf: "center" },
  heading: { color: "#075353", fontFamily: "Fredoka_600SemiBold", fontSize: 26 },
  note: { color: "#062C29", fontFamily: "NunitoSans_400Regular", fontSize: 16 },
  warn: { color: "#7A3A00", fontFamily: "NunitoSans_700Bold", fontSize: 16 },
  card: { padding: 14, gap: 8, borderRadius: 20, backgroundColor: "#FFFDF7", borderWidth: 1, borderColor: "#E7DABF" },
  cardTitle: { fontFamily: "Fredoka_600SemiBold", fontSize: 20, color: "#062C29" },
  step: { gap: 4, paddingTop: 8, borderTopWidth: 1, borderColor: "#EFE4CC" },
  stepHead: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: "#062C29" },
  small: { fontFamily: "NunitoSans_400Regular", fontSize: 15, color: "#33403E" },
  decision: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: "#075353" },
  button: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#FFCB57",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonText: { fontFamily: "Fredoka_600SemiBold", fontSize: 17, color: "#062C29" },
});
