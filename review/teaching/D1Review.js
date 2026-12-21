// MIF3.2 review screen for demonstration D1 (Grade 2 place value: 46). A reviewer tries each
// draft lesson as a child would: the next screen follows the answer given, predictions are not
// marked, and the later on-your-own questions come with a reviewer note of what each answer
// would show. The data (d1.json, journeys.json) is review-only: it holds routes and expected
// answers, so this screen is never part of a learner build. Nothing is stored or sent.
import React, { useState } from "react";
import { View, ScrollView, Text, Pressable, StyleSheet } from "react-native";
import TeachingScene from "./D1TeachingScene";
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

function answerText(choiceId, values, envelope) {
  if (choiceId) return envelope.action?.choices?.find((c) => c.id === choiceId)?.label ?? choiceId;
  if (Array.isArray(values)) return values.join(" ");
  if (values && typeof values === "object") return Object.values(values).join(" ");
  return String(values ?? "");
}

export default function D1Review({ locale, t, buddy, start }) {
  const [view, setView] = useState(start ?? { screen: "menu" });
  const lesson = d1.lessons.find((l) => l.lessonId === view.lessonId);
  const data = lesson?.[locale];

  if (view.screen === "lesson" && data) {
    const i = view.index;
    const frame = data.frames[i];
    const g = data.go[i];
    const choose = (key, optionId) => {
      if (g.finish) return setView({ ...view, screen: "tasks", task: 0, answers: [] });
      const nextIndex = g.next ?? g.options?.[optionId] ?? i;
      const note = g.options
        ? g.unmarked
          ? t("Prediction: not marked. Every answer goes on to the next step.", "Voorspelling: nie gemerk nie. Elke antwoord gaan aan na die volgende stap.")
          : optionId === g.expected
            ? t("Guided check: as expected.", "Begeleide toets: soos verwag.")
            : t("Guided check: help comes next.", "Begeleide toets: hulp volg.")
        : null;
      // The first guess is kept so the child can look back at it later in the lesson.
      const guess = g.unmarked ? answerText(optionId, null, frame) : view.guess;
      setView({ ...view, index: nextIndex, note, guess });
    };
    return (
      <View style={{ flex: 1 }}>
        <Strip
          text={`${lesson.title[locale]} · ${i + 1}/${data.frames.length}${view.note ? ` · ${view.note}` : ""}`}
        />
        {frame.frameId === "revisit" && view.guess && (
          <Strip text={`${t("Your first guess", "Jou eerste raaiskoot")}: ${view.guess}`} />
        )}
        <TeachingScene key={`${lesson.lessonId}-${i}`} frame={frame} buddy={buddy} onAction={choose} />
      </View>
    );
  }

  if (view.screen === "tasks" && data) {
    const task = data.tasks[view.task];
    const answered = view.answers.length > view.task;
    if (!task || answered) {
      return (
        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.heading}>{t("Another day: on your own", "’n Ander dag: op jou eie")}</Text>
          <Text style={s.note}>
            {t(
              "These come in a later sitting, without help. Only answers like these count as evidence, and only the Brain decides what they mean.",
              "Hierdie kom in ’n latere sessie, sonder hulp. Net sulke antwoorde tel as bewys, en net die Brein besluit wat hulle beteken.",
            )}
          </Text>
          {view.answers.map((a, n) => (
            <ReviewerCard key={n} task={data.tasks[n]} answer={a} t={t} />
          ))}
          {task && (
            <Button label={t("Next question", "Volgende vraag")} onPress={() => setView({ ...view, task: view.task + 1 })} id="next-task" />
          )}
          <Button label={t("Back to D1", "Terug na D1")} onPress={() => setView({ screen: "menu" })} id="d1-menu" />
        </ScrollView>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <Strip
          text={`${t("On your own", "Op jou eie")} · ${view.task + 1}/${data.tasks.length} · ${t("reviewer view", "hersienersaansig")}`}
        />
        <TeachingScene
          key={task.envelope.taskId}
          frame={task.envelope}
          buddy={buddy}
          onAction={(key, choiceId, values) =>
            setView({ ...view, answers: [...view.answers, answerText(choiceId, values, task.envelope)] })
          }
        />
      </View>
    );
  }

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
                      onPress={() => setView({ screen: "lesson", lessonId: l.lessonId, index: l[locale].entry })}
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
      <Text style={s.heading}>{t("D1: what does the 4 in 46 stand for?", "D1: waarvoor staan die 4 in 46?")}</Text>
      <Text style={s.note}>
        {t(
          "Grade 2, Term 2 (numbers to 50). Draft lessons for founder review: not teacher-reviewed, not active anywhere. Try them as a child would.",
          "Graad 2, Kwartaal 2 (getalle tot 50). Konseplesse vir die stigter: nog nie deur onderwysers hersien nie, nêrens aktief nie. Probeer hulle soos ’n kind.",
        )}
      </Text>
      {d1.lessons.map((l, n) => (
        <View key={l.lessonId} style={s.card}>
          <Text style={s.cardTitle}>{l.title[locale]}</Text>
          <Text style={s.small}>
            {[
              t("First way: group blocks into tens", "Eerste manier: groepeer blokkies in tiene"),
              t("Different way: jumps on a number line", "Ander manier: spronge op ’n getallelyn"),
              t("Step back: counting how many", "Stap terug: tel hoeveel"),
            ][n] ?? l.lessonId}
          </Text>
          <Button
            label={t("Try it", "Probeer dit")}
            onPress={() => setView({ screen: "lesson", lessonId: l.lessonId, index: l[locale].entry })}
            id={`d1-try-${l.lessonId}`}
          />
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

function ReviewerCard({ task, answer, t }) {
  const shows = Object.entries(task.shows ?? {}).find(([, v]) => String(v) === String(answer).trim());
  return (
    <View style={s.card}>
      <Text style={s.stepHead}>{task.envelope.prompt}</Text>
      <Text style={s.small}>{`${t("Answer given", "Antwoord gegee")}: ${answer || "—"}`}</Text>
      <Text style={s.small}>{`${t("Expected", "Verwag")}: ${task.expected}`}</Text>
      {Object.entries(task.shows ?? {}).map(([code, v]) => (
        <Text key={code} style={s.small}>{`${t("Would show", "Sou wys")} ${code}: ${v}`}</Text>
      ))}
      <Text style={s.decision}>
        {String(answer).trim() === String(task.expected)
          ? t("Right without help: evidence for the Brain.", "Reg sonder hulp: bewys vir die Brein.")
          : shows
            ? t(`Shows the mix-up ${shows[0]}.`, `Wys die verwarring ${shows[0]}.`)
            : t("Not right; no known mix-up.", "Nie reg nie; geen bekende verwarring nie.")}
      </Text>
    </View>
  );
}

const Strip = ({ text }) => (
  <View style={s.strip}>
    <Text style={s.stripText} numberOfLines={2}>
      {text}
    </Text>
  </View>
);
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
  strip: { backgroundColor: "#FFE7A8", paddingHorizontal: 12, paddingVertical: 6 },
  stripText: { fontFamily: "NunitoSans_700Bold", fontSize: 14, color: "#062C29" },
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
