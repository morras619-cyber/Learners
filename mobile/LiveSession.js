import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeVisual from "./PracticeVisual";
import Mascot from "./Mascot";
import TeacherMascot from "./TeacherMascot";
import { mascotExpression } from "./mascotAssets";
import LiveLesson from "./LiveLesson";
import TeachingScene from "./teaching/TeachingScene";
import { Action, Question, s } from "./LiveCheckup";
const { sessionView, leaveSitting, endLines, endTitle, notYetToday, WORDS } = require("./tutorFlow.cjs");
const { resultPose } = require("./livingMascot/phonePoses.cjs");

/**
 * One teaching sitting (source "journey": the shared teaching engine) or one planned step
 * (source "step": practise with hints, on my own, show what you learnt), through the existing
 * routes. The server marks every answer and decides every next question; this screen shows the
 * lesson the engine asked for first, then each question, right or wrong where the website shows
 * it, and the website's help ladder after a wrong answer: a hint and the same question again,
 * then the first one explained and a similar one to try alone, or "Show me the answer".
 */
export default function LiveSession({
  api,
  token,
  sessionId,
  source,
  lang,
  buddy,
  onFinish,
  onExpired,
}) {
  const t = (en, af) => (lang ? af : en);
  const w = WORDS[lang ? 1 : 0];
  const journey = source === "journey";
  const [view, setView] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const [help, setHelp] = useState(null);
  const [result, setResult] = useState(null);
  const [hint, setHint] = useState(false);
  const lock = useRef(false);
  const alive = useRef(false);
  const expired = useEffectEvent(() => onExpired());
  const finished = useEffectEvent(() => onFinish());
  const read = (id) => (journey ? api.journey(token, id) : api.checkup(token, id));

  useEffect(() => {
    alive.current = true;
    let live = true;
    read(sessionId)
      .then((data) => {
        if (!live) return;
        const v = sessionView(data, sessionId, source);
        // Already stopped for today, here or on another screen: nothing to show, so leave.
        if (v.stopped) return finished();
        setView(v);
        setHelp(v.help);
        setResult(null);
        setHint(false);
      })
      .catch((e) => {
        if (!live) return;
        if (e.message === "unauthorized") expired();
        else setError(e.message);
      });
    return () => {
      live = false;
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, token, sessionId, source, reload]);

  const refresh = () => {
    setError("");
    setReload((n) => n + 1);
  };
  const guarded = async (work) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await work();
    } catch (e) {
      if (alive.current) {
        if (e.message === "unauthorized") onExpired();
        else setError(e.message);
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };

  const afterHelp = (r) => {
    if (r.outcome === "twin" && r.help) {
      setHelp(r.help);
      return;
    }
    setHelp(null);
    setResult({ kind: "help", outcome: r.outcome, explained: r.explained });
  };
  const submit = (answer) =>
    guarded(async () => {
      if (!view || !answer) return;
      if (help) {
        const r = journey
          ? await api.helpJourney(token, sessionId, {
              index: view.index,
              step: help.step,
              ...answer,
            })
          : await api.helpCheckup(token, sessionId, {
              index: view.index,
              step: help.step,
              ...answer,
            });
        afterHelp(r);
        return;
      }
      const body = { index: view.index, ...answer, hintShown: hint };
      const r = journey
        ? await api.answerJourney(token, sessionId, body)
        : await api.answerCheckup(token, sessionId, body);
      if (r.help) setHelp(r.help);
      else if (r.feedback) setResult({ kind: "feedback", feedback: r.feedback });
      else refresh();
    });
  const giveUp = () =>
    guarded(async () => {
      const body = { index: view.index, step: help.step, gaveUp: true };
      afterHelp(
        journey
          ? await api.helpJourney(token, sessionId, body)
          : await api.helpCheckup(token, sessionId, body),
      );
    });
  // Closing questions, a scene or a lesson stops the sitting for today where the server allows it.
  const close = () =>
    guarded(async () => {
      await leaveSitting(view, () => api.stopJourney(token, sessionId));
      onFinish();
    });
  const lessonDone = () =>
    guarded(async () => {
      await api.completeJourneyLesson(token, sessionId, view.lessonExplanation);
      refresh();
    });

  if (error)
    return (
      <View style={s.root}>
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>
            {t(
              "Could not continue. Your work is saved.",
              "Kon nie voortgaan nie. Jou werk is gestoor.",
            )}
          </Text>
          <Action label={t("Try again", "Probeer weer")} disabled={busy} onPress={refresh} />
          <Action label={t("Back home", "Terug huis toe")} disabled={busy} onPress={onFinish} />
        </View>
      </View>
    );
  if (!view)
    return (
      <View style={s.root}>
        <ActivityIndicator color={WRAGGIES.teal} />
      </View>
    );
  // A teaching scene from the Master Teaching Library: the server holds the scene and sends one
  // frame at a time; each tap goes back to it and it answers with what comes next.
  const sceneAction = (frameId, choiceId) =>
    guarded(async () => {
      const data = await api.journeyScene(token, sessionId, {
        frameId,
        choiceId: choiceId ?? null,
      });
      const v = sessionView(data, sessionId, source);
      if (v.stopped) return onFinish();
      setView(v);
    });
  if (view.scene && !view.completed)
    return (
      <View style={{ flex: 1 }}>
        <View style={[s.top, { paddingHorizontal: 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Back home", "Terug huis toe")}
            disabled={busy}
            onPress={close}
            style={s.close}
          >
            <Ionicons name="close" size={27} color={WRAGGIES.teal} />
          </Pressable>
          <Text style={[s.label, { flex: 1 }]}>
            {view.scene.why === "another-way"
              ? t("Let's try another way", "Kom ons probeer dit anders")
              : view.skillName || t("Let's learn this together", "Kom ons leer dit saam")}
          </Text>
        </View>
        {view.showsDraft && (
          <Text style={s.notice}>
            {t(
              "Prototype - content not yet teacher-reviewed",
              "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
            )}
          </Text>
        )}
        <TeachingScene
          key={view.scene.frame.frameId}
          frame={view.scene.frame}
          buddy={buddy}
          onAction={sceneAction}
        />
      </View>
    );
  if (view.lesson && !view.completed)
    return (
      <LiveLesson
        lesson={view.lesson}
        lang={lang}
        buddy={buddy}
        busy={busy}
        onDone={lessonDone}
        onClose={close}
      />
    );

  const top = (
    <View style={s.top}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Back home", "Terug huis toe")}
        disabled={busy}
        onPress={close}
        style={s.close}
      >
        <Ionicons name="close" size={27} color={WRAGGIES.teal} />
      </Pressable>
      <Text style={[s.label, { flex: 1 }]}>
        {view.skillName || t("Let's learn this together", "Kom ons leer dit saam")}
      </Text>
    </View>
  );
  const banner = view.showsDraft && (
    <Text style={s.notice}>
      {t(
        "Prototype - content not yet teacher-reviewed",
        "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
      )}
    </Text>
  );

  if (view.completed)
    return (
      <View style={s.root}>
        {top}
        {banner}
        <View style={s.card}>
          <Mascot
            source={mascotExpression(buddy, journey && notYetToday(view) ? "neutral" : "excited")}
            style={s.mascot}
          />
          <Text style={s.heading}>
            {journey ? endTitle(view, lang) : t("Great work!", "Puik werk!")}
          </Text>
          {(journey ? endLines(view, lang) : [w.sittingDone]).map((line) => (
            <Text key={line} style={s.body}>
              {line}
            </Text>
          ))}
          {view.xpEarned > 0 && <Text style={s.label}>+{view.xpEarned} XP</Text>}
          <Action primary label={t("Continue", "Gaan voort")} onPress={onFinish} />
        </View>
      </View>
    );

  // After an answer: right or wrong with the worked step, or how the help ended.
  if (result) {
    const f = result.kind === "feedback" ? result.feedback : null;
    const right = f ? f.correct : result.outcome === "got_it" || result.outcome === "twin_right";
    const explained = f ?? result.explained;
    const line = f
      ? f.correct
        ? w.right
        : w.rightAnswer + f.correctAnswer
      : result.outcome === "got_it"
        ? w.gotIt
        : result.outcome === "twin_right"
          ? w.twinRight
          : result.outcome === "twin_wrong"
            ? w.twinWrong
            : result.outcome === "shown"
              ? w.shown
              : w.hereIsHow;
    return (
      <View style={s.root}>
        {top}
        {banner}
        <View style={s.card} accessibilityLiveRegion="polite">
          <TeacherMascot
            buddy={buddy}
            pose={resultPose({ journey, mode: view.mode, right })}
            frame={`result:${sessionId}:${view.index}:${help?.step ?? ""}:${right ? 1 : 0}`}
            expression={right ? "excited" : "neutral"}
            style={s.mascot}
          />
          <Text style={s.heading}>{line}</Text>
          {!right && explained?.correctAnswer && !f && (
            <Text style={s.label}>
              {w.rightAnswer}
              {explained.correctAnswer}
            </Text>
          )}
          {!!explained?.mixUp && !right && <Text style={s.body}>{explained.mixUp}</Text>}
          {!!explained?.workedStep && <Text style={s.body}>{explained.workedStep}</Text>}
          <Action primary label={t("Next", "Volgende")} disabled={busy} onPress={refresh} />
        </View>
      </View>
    );
  }

  const question = help?.step === "twin" ? help.twin : view.current;
  return (
    <View style={s.root}>
      {top}
      {banner}
      {view.mode && !help && <Text style={s.body}>{w.mode[view.mode] ?? ""}</Text>}
      {view.example && !help && (
        <View style={s.card}>
          <Text style={s.label}>{w.example}</Text>
          <Text style={s.body}>{view.example.prompt}</Text>
          {view.example.visual && (
            <PracticeVisual
              visual={view.example.visual}
              description={view.example.visualText}
              lang={lang}
            />
          )}
          <Text style={s.label}>
            {w.exampleAnswer}
            {view.example.answer}
          </Text>
          <Text style={s.body}>{view.example.workedStep}</Text>
        </View>
      )}
      {help?.step === "again" && (
        <View style={s.card} accessibilityLiveRegion="polite">
          <Text style={s.heading}>{w.notQuite}</Text>
          {!!help.given && <Text style={s.body}>{w.youSaid(help.given)}</Text>}
          <Text style={s.body}>💡 {help.hint}</Text>
        </View>
      )}
      {help?.step === "twin" && (
        <View style={s.card} accessibilityLiveRegion="polite">
          <Text style={s.label}>{w.hereIsHow}</Text>
          <Text style={s.body}>
            {w.rightAnswer}
            {help.first.correctAnswer}
          </Text>
          {!!help.first.mixUp && <Text style={s.body}>{help.first.mixUp}</Text>}
          <Text style={s.body}>{help.first.workedStep}</Text>
          <Text style={s.heading}>{w.nowYou}</Text>
        </View>
      )}
      {!help && question?.hint && (
        <Action
          label={hint ? "💡 " + question.hint : t("Show me a hint", "Wys my 'n wenk")}
          disabled={busy || hint}
          onPress={() => setHint(true)}
        />
      )}
      <Question
        key={`${view.index}-${help?.step ?? ""}`}
        question={question}
        lang={lang}
        busy={busy}
        submit={submit}
        notSure={false}
        ruledOut={help?.step === "again" ? help.ruledOut || [] : []}
      />
      {help && <Action label={w.showAnswer} disabled={busy} onPress={giveUp} />}
    </View>
  );
}
