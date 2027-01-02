import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeVisual from "./PracticeVisual";
import Mascot from "./Mascot";
import { mascotExpression } from "./mascotAssets";
import { mintLook, useLook } from "./mintLook";
const {
  diagnosticAnswer,
  checkupView,
  checkupEnd,
  reasonAskOf,
  REASON_WORDS,
  shortReason,
} = require("./liveCheckup.cjs");
const { RESTING } = require("./restingWords.cjs");

export function Action({ label, onPress, disabled, selected, primary, half, help }) {
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      disabled={disabled}
      onPress={onPress}
      style={[
        s.button,
        help && s.askHelp,
        half && s.half,
        primary && s.primary,
        selected && s.selected,
        disabled && (help ? s.helpOff : primary ? s.primaryOff : s.disabled),
      ]}
    >
      <Text style={[s.buttonText, primary && s.white, primary && disabled && s.primaryOffText]}>{label}</Text>
    </Pressable>
  );
}

export function Question({ question, lang, busy, submit, notSure = true, ruledOut = [] }) {
  const s = useStyles();
  const [value, setValue] = useState("");
  const t = (en, af) => (lang ? af : en);
  const answer = diagnosticAnswer(question, value);
  return (
    <View style={[s.stack, s.sheet]}>
      <Text style={s.heading}>{question.prompt}</Text>
      {question.visual && (
        <PracticeVisual visual={question.visual} description={question.visualText} lang={lang} />
      )}
      {question.type === "multiple_choice" ? (
        (question.choices || []).map((choice) => (
          <Action
            key={choice.key}
            label={
              ruledOut.includes(choice.key)
                ? choice.label + " · " + t("already tried", "reeds probeer")
                : choice.label
            }
            selected={value === choice.key}
            disabled={busy || ruledOut.includes(choice.key)}
            onPress={() => setValue(choice.key)}
          />
        ))
      ) : (
        <>
          <TextInput
            style={s.input}
            value={value}
            onChangeText={setValue}
            editable={!busy}
            maxLength={50}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel={t("Your answer", "Jou antwoord")}
            keyboardType="number-pad"
            showSoftInputOnFocus={false}
          />
          <View style={s.keys}>
            {[..."123456789", "/", "0", " "]
              .filter((k) => question.type === "fraction" || /^\d$/.test(k))
              .map((k) => (
                <Pressable
                  key={k}
                  accessibilityRole="button"
                  accessibilityLabel={k === " " ? t("Space", "Spasie") : k}
                  disabled={busy}
                  style={s.key}
                  onPress={() => setValue((old) => (old + k).slice(0, 50))}
                >
                  <Text style={s.buttonText}>{k === " " ? t("Space", "Spasie") : k}</Text>
                </Pressable>
              ))}
          </View>
          <Action
            label={t("Delete last character", "Vee die laaste teken uit")}
            disabled={busy}
            onPress={() => setValue((old) => old.slice(0, -1))}
          />
        </>
      )}
      <Action
        primary
        label={t("Continue", "Gaan voort")}
        disabled={busy || !answer}
        onPress={() => submit(answer)}
      />
      {notSure && (
        <Action
          label={t("I'm not sure", "Ek is nie seker nie")}
          disabled={busy}
          onPress={() => submit(diagnosticAnswer(question, "", true))}
        />
      )}
    </View>
  );
}

export default function LiveCheckup({
  api,
  token,
  topicId,
  sessionId,
  lang,
  buddy,
  onClose,
  onPractise,
  onStop = onClose,
  onExpired,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [view, setView] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  // Decision 271: the reason question after a check-up answer, and whether one was chosen.
  const [ask, setAsk] = useState(null);
  const [thanked, setThanked] = useState(false);
  // Practice that may not start any more (a rest began since the screen was drawn).
  const [gone, setGone] = useState(false);
  const lock = useRef(false);
  const alive = useRef(false);
  const expired = useEffectEvent(() => onExpired());
  const why = REASON_WORDS[lang ? 1 : 0];
  useEffect(() => {
    alive.current = true;
    let live = true;
    api
      .checkup(token, sessionId)
      .then((data) => {
        if (live) setView(checkupView(data, sessionId, topicId));
      })
      .catch((e) => {
        if (live) {
          if (e.message === "unauthorized") expired();
          else setError(e.message);
        }
      });
    return () => {
      live = false;
      alive.current = false;
    };
  }, [api, token, sessionId, topicId, reload]);
  const refresh = () => {
    setView(null);
    setError("");
    setReload((n) => n + 1);
  };
  const submit = async (answer) => {
    if (lock.current || !view || view.completed || error || !answer) return;
    lock.current = true;
    setBusy(true);
    try {
      const result = await api.answerCheckup(token, sessionId, { index: view.index, ...answer });
      if (result.version !== 1 || result.feedback !== null || result.help !== null)
        throw Error("invalid_response");
      const reason = reasonAskOf(result, view.index);
      const next = checkupView(await api.checkup(token, sessionId), sessionId, topicId);
      if (alive.current) {
        setThanked(false);
        setAsk(reason);
        setView(next);
      }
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
  // A reason chosen, or Skip (null). Saved or not, the check-up carries on (as the website).
  const chooseReason = async (code) => {
    if (lock.current || !ask) return;
    lock.current = true;
    setBusy(true);
    try {
      await api.reasonCheckup(token, sessionId, ask.index, code);
      if (alive.current && code) setThanked(true);
    } catch (e) {
      if (alive.current && e.message === "unauthorized") onExpired();
    } finally {
      lock.current = false;
      if (alive.current) {
        setAsk(null);
        setBusy(false);
      }
    }
  };
  const end = checkupEnd(view, lang);
  const practise = onPractise && !gone ? end.practise : null;
  // Practice in the same topic, where "Show me how" teaches. The server asks today's rests again.
  const begin = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const r = await api.startPractice(token, topicId, sessionId);
      if (r?.version !== 1 || typeof r.sessionId !== "string") throw Error("invalid_response");
      if (alive.current)
        onPractise({
          sessionId: r.sessionId,
          fresh: r.resumed === false,
          subjectCode: practise.subjectCode,
        });
    } catch (e) {
      if (alive.current) {
        if (e.message === "unauthorized") onExpired();
        else if (e.message === "not_available") setGone(true);
        else setError(e.message);
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };
  return (
    <View style={s.root}>
      <View style={s.top}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Leave check-up", "Maak toets-jouself toe")}
          disabled={busy}
          onPress={onClose}
          style={s.close}
        >
          <Ionicons name="close" size={27} color={WRAGGIES.teal} />
        </Pressable>
        <Text style={s.label}>{t("Learning check-up", "Toets-jouself")}</Text>
      </View>
      {view?.showsDraft && (
        <Text style={s.notice}>
          {t(
            "Prototype - content not yet teacher-reviewed",
            "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
          )}
        </Text>
      )}
      {error === "not_available" ? (
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>{RESTING[lang ? 1 : 0]}</Text>
          <Action primary label={t("Back", "Terug")} onPress={onClose} />
        </View>
      ) : error ? (
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>
            {t(
              "Could not continue. Reload your saved check-up.",
              "Ons kon nie verder gaan nie. Jou antwoorde is gestoor. Maak die toets-jouself weer oop.",
            )}
          </Text>
          <Action
            label={t("Reload check-up", "Maak weer oop")}
            disabled={busy}
            onPress={refresh}
          />
        </View>
      ) : !view ? (
        <ActivityIndicator color={WRAGGIES.teal} />
      ) : ask ? (
        <View style={s.card} accessibilityLiveRegion="polite">
          <Text style={s.title}>{why.title}</Text>
          <View style={s.pairs}>
            {ask.choices.map((c) => (
              <Action
                key={c.code}
                half
                label={shortReason(c, lang)}
                disabled={busy}
                onPress={() => chooseReason(c.code)}
              />
            ))}
            <Action half label={why.skip} disabled={busy} onPress={() => chooseReason(null)} />
          </View>
        </View>
      ) : view.completed ? (
        <View style={s.card}>
          {/* The same for every child: a check-up never says how it went. */}
          <Mascot source={mascotExpression(buddy, "neutral")} style={s.mascot} />
          <Text style={s.title}>{end.title}</Text>
          {end.lines.map((line) => (
            <Text key={line} style={s.body}>
              {line}
            </Text>
          ))}
          {practise && <Action primary label={practise.label} onPress={begin} disabled={busy} />}
          <Action
            primary={!practise}
            label={practise ? end.stop : t("Finish", "Klaar")}
            onPress={practise ? onStop : onClose}
            disabled={busy}
          />
        </View>
      ) : (
        <>
          {thanked && <Text style={s.label}>{why.thanks}</Text>}
          <Text style={s.body}>
            {t("Question", "Vraag")} {view.index + 1}
          </Text>
          <Question
            key={view.index}
            question={view.current}
            lang={lang}
            busy={busy}
            submit={submit}
          />
        </>
      )}
    </View>
  );
}
const heading = {
  fontFamily: "NunitoSans_800ExtraBold",
  fontSize: 24,
  color: WRAGGIES.ink,
  textAlign: "center",
};
const label = {
  fontFamily: "NunitoSans_800ExtraBold",
  fontSize: 17,
  color: WRAGGIES.ink,
  textAlign: "center",
};
export const s = StyleSheet.create({
  root: { padding: 18, gap: 18, flex: 1, backgroundColor: "#FFF7E6" },
  top: { flexDirection: "row", alignItems: "center", gap: 16 },
  close: { minWidth: 48, minHeight: 48, justifyContent: "center", alignItems: "center" },
  stack: { gap: 14 },
  pairs: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "space-between" },
  half: { width: "48%" },
  card: { backgroundColor: "white", padding: 20, borderRadius: 22, gap: 16 },
  title: heading,
  heading,
  label,
  buttonText: label,
  body: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 16,
    color: "#526D67",
    textAlign: "center",
  },
  notice: { color: "#526D67", textAlign: "center", fontSize: 14 },
  button: {
    minHeight: 48,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#CAD9D4",
    justifyContent: "center",
  },
  primary: { backgroundColor: WRAGGIES.teal, borderColor: WRAGGIES.teal },
  white: { color: "white" },
  selected: { backgroundColor: "#D9ECE6", borderColor: WRAGGIES.teal, borderWidth: 2 },
  disabled: { opacity: 0.45 },
  helpOff: { opacity: 0.45 },
  primaryOff: { opacity: 0.45 },
  primaryOffText: {},
  input: {
    borderWidth: 1,
    borderColor: WRAGGIES.teal,
    borderRadius: 14,
    backgroundColor: "white",
    padding: 14,
    fontSize: 25,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  key: {
    width: "29%",
    minHeight: 48,
    padding: 10,
    backgroundColor: "white",
    borderRadius: 12,
    justifyContent: "center",
  },
  mascot: { height: 125, width: 125, alignSelf: "center" },
});
const looks = mintLook(s);
/** These styles, for every page that shares them: in the one look with the intelligent home on. */
export const useStyles = () => useLook(s, looks);
