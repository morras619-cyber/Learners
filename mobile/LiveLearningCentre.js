import { usePageLayout } from "./PageScene";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeSubjectGrid from "./PracticeSubjectGrid";
import PracticeCentreHeading from "./PracticeCentreHeading";
import AdventureHeader from "./AdventureHeader";
import LivePractice from "./LivePractice";
import LiveCheckup from "./LiveCheckup";
import LiveTutor from "./LiveTutor";
import OpenPractice from "./OpenPractice";
import SubjectOverview from "./SubjectOverview";
import ChallengeCard from "./ChallengeCard";
const { CHALLENGES, subjectChallenges, masteryState } = require("./challengeWords.cjs");
const { journeyCard, offeredStep, WORDS: TUTOR } = require("./tutorFlow.cjs");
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
export default function LiveLearningCentre({
  api,
  token,
  profile,
  buddy,
  onExpired,
  onPracticeChange,
  onRootChange,
  viewportHeight,
}) {
  const lang = profile.language === "af" || profile.language === "af-ZA" ? 1 : 0;
  const t = (en, af) => (lang ? af : en);
  const layout = usePageLayout();
  const [subject, S] = useState(null),
    [term, T] = useState(null),
    [topic, Q] = useState(null),
    [retry, R] = useState(0);
  const [session, setSession] = useState(null);
  const sessionId = session?.id;
  const [checkupId, setCheckupId] = useState(null);
  // One step the shared planner offered: on the subject's page, or after a round.
  const [step, setStep] = useState(null);
  useEffect(() => {
    onRootChange?.(!subject && !sessionId && !checkupId && !step);
  }, [subject, sessionId, checkupId, step, onRootChange]);
  const [diagnostic, setDiagnostic] = useState(null);
  const [diagnosticError, setDiagnosticError] = useState(null);
  const diagnosticRequest = useRef(0);
  const currentDiagnostic =
    diagnostic?.topic === topic && diagnostic?.token === token && diagnostic?.retry === retry
      ? diagnostic.data
      : null;
  // The teaching journeys on this topic, each with the one thing the child can do now.
  const journeys = (currentDiagnostic?.journeys ?? [])
    .map((c) => journeyCard(c, topic, lang))
    .filter(Boolean);
  const currentDiagnosticError =
    diagnosticError?.topic === topic &&
    diagnosticError?.token === token &&
    diagnosticError?.retry === retry;

  const openSession = (id, code = subject) => {
    setSession({ id, subjectCode: code });
    onPracticeChange?.(true);
  };
  const [starting, setStarting] = useState(false);
  const startLock = useRef(false);
  const [startError, setStartError] = useState(false);
  // The loaded data and any error belong to one request; a new request shows "loading" without
  // resetting state inside the effect.
  const [result, D] = useState(null),
    [failure, E] = useState(null);
  const isCurrent = (r) =>
    r !== null &&
    r.api === api &&
    r.token === token &&
    r.subject === subject &&
    r.topic === topic &&
    r.retry === retry;
  const expired = useEffectEvent(() => onExpired());
  useEffect(() => {
    let live = true;
    const request = { api, token, subject, topic, retry };
    (topic ? api.topic(token, topic) : subject ? api.subject(token, subject) : api.subjects(token))
      .then((data) => {
        if (!live) return;
        if (data.version !== 1) throw Error("invalid_response");
        D({ ...request, data });
      })
      .catch((e) => {
        if (!live) return;
        if (e.message === "unauthorized") expired();
        else E(request);
      });
    return () => {
      live = false;
    };
  }, [api, token, subject, topic, retry]);
  useEffect(() => {
    if (!topic || profile.gradeNumber !== 6) return;
    let live = true;
    const request = ++diagnosticRequest.current;
    api
      .topicSteps(token, topic)
      .then((data) => {
        if (!live || request !== diagnosticRequest.current) return;
        if (
          data.version !== 1 ||
          data.topicId !== topic ||
          !data.checkup ||
          !Array.isArray(data.steps)
        )
          throw Error("invalid_response");
        setDiagnostic({ topic, token, retry, data });
      })
      .catch((e) => {
        if (!live || request !== diagnosticRequest.current) return;
        if (e.message === "unauthorized") expired();
        else if (e.message !== "not_available") setDiagnosticError({ topic, token, retry });
      });
    return () => {
      live = false;
    };
  }, [api, token, topic, retry, profile.gradeNumber]);
  const data = isCurrent(result) ? result.data : null;
  const error = isCurrent(failure);
  const back = () => {
    E(null);
    if (starting) return;
    setStartError(false);
    if (topic) Q(null);
    else if (term) T(null);
    else S(null);
  };
  const button = (label, fn) => (
    <Pressable accessibilityRole="button" onPress={fn} style={s.button}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  const row = (label, fn) => (
    <Pressable accessibilityRole="button" style={s.row} onPress={fn}>
      <Text style={[s.label, { flex: 1, textAlign: "left" }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color={WRAGGIES.teal} />
    </Pressable>
  );
  const subjects = (data?.subjects || []).map((x) => ({ ...x, names: [x.name, x.name] }));
  const start = async () => {
    if (startLock.current || !data?.activities?.practice) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    try {
      const round = await api.startPractice(token, topic);
      if (round.version !== 1 || typeof round.sessionId !== "string")
        throw Error("invalid_response");
      openSession(round.sessionId);
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      else setStartError(true);
    } finally {
      startLock.current = false;
      setStarting(false);
    }
  };
  // Quick, memory and mastery challenges (#67 gap 13): the server decides again at the tap. When
  // one is no longer offered (a topic rests, or it was done today) the page simply reloads.
  const startChallenge = async (kind) => {
    if (startLock.current) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    try {
      const round = await (kind === "quick"
        ? api.startQuick(token, subject)
        : kind === "memory"
          ? api.startMemory(token, subject)
          : api.startMastery(token, topic));
      if (round.version !== 1 || typeof round.sessionId !== "string")
        throw Error("invalid_response");
      openSession(round.sessionId);
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      else if (e.message === "not_available") R((n) => n + 1);
      else setStartError(true);
    } finally {
      startLock.current = false;
      setStarting(false);
    }
  };
  const w = CHALLENGES[lang];
  const openStep = (offered) => {
    setSession(null);
    setStep(offered);
    onPracticeChange?.(true);
  };
  const startDiagnostic = async () => {
    if (startLock.current || !currentDiagnostic || currentDiagnostic.checkup.doneToday) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    try {
      const result = await api.startCheckup(token, topic);
      if (result.version !== 1 || typeof result.sessionId !== "string")
        throw Error("invalid_response");
      setCheckupId(result.sessionId);
      onPracticeChange?.(true);
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      else if (e.message === "done_today") R((n) => n + 1);
      else setStartError(true);
    } finally {
      startLock.current = false;
      setStarting(false);
    }
  };
  if (step)
    return (
      <LiveTutor
        api={api}
        token={token}
        lang={lang}
        buddy={buddy}
        step={step}
        onExpired={onExpired}
        onClose={() => {
          setStep(null);
          onPracticeChange?.(false);
          R((n) => n + 1);
        }}
      />
    );
  if (checkupId)
    return (
      <LiveCheckup
        key={checkupId}
        api={api}
        token={token}
        topicId={topic}
        sessionId={checkupId}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={() => {
          setCheckupId(null);
          onPracticeChange?.(false);
          R((n) => n + 1);
        }}
      />
    );
  if (sessionId)
    return (
      <LivePractice
        key={sessionId}
        viewportHeight={viewportHeight}
        api={api}
        token={token}
        sessionId={sessionId}
        entrySubject={session.subjectCode}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onNext={openStep}
        onClose={() => {
          setSession(null);
          onPracticeChange?.(false);
          R((n) => n + 1);
        }}
      />
    );
  if (subject && !term && !topic && data && !error)
    return (
      <SubjectOverview
        subject={data.subject}
        subjectCode={subject}
        grade={profile.gradeNumber}
        buddy={buddy}
        lang={lang}
        terms={data.terms || []}
        showsDraft={data.showsDraft}
        onBack={back}
        onTerm={T}
        api={api}
        token={token}
        onOpen={openSession}
        onExpired={onExpired}
        challenges={subjectChallenges(data)}
        onChallenge={startChallenge}
        invitation={offeredStep(data.invitation)}
        onStep={openStep}
        starting={starting}
        startError={startError}
      />
    );
  const { split } = layout;
  return (
    <View
      style={[
        s.root,
        split && { flexDirection: "row", alignItems: subject ? "flex-start" : "center" },
      ]}
    >
      <View style={{ width: split ? layout.board : "100%", gap: 6 }}>
        {subject && button(t("Back", "Terug"), back)}
        {!subject ? (
          <PracticeCentreHeading lang={lang} grade={profile.gradeNumber} />
        ) : (
          <AdventureHeader
            narrow={split}
            title={data?.topic?.title || data?.subject?.name || t("Learning Centre", "Leersentrum")}
            subtitle={
              t("Grade", "Graad") +
              " " +
              profile.gradeNumber +
              (term ? " · " + t("Term", "Kwartaal") + " " + term : "")
            }
            buddy={buddy}
          />
        )}
      </View>
      <View style={split ? { flex: 1, minWidth: 0, gap: 8 } : s.root}>
        {error ? (
          <View style={s.panel}>
            <Text accessibilityRole="alert" style={s.body}>
              {t("Could not load the curriculum.", "Kon nie die kurrikulum laai nie.")}
            </Text>
            {button(t("Try again", "Probeer weer"), () => {
              E(null);
              R((x) => x + 1);
            })}
          </View>
        ) : !data ? (
          <ActivityIndicator color={WRAGGIES.teal} accessibilityLabel={t("Loading", "Laai")} />
        ) : (
          <>
            {data.showsDraft && (
              <View style={s.notice}>
                <Text style={s.body}>
                  {t(
                    "Prototype - content not yet teacher-reviewed",
                    "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
                  )}
                </Text>
              </View>
            )}
            {!subject ? (
              <>
                <PracticeSubjectGrid
                  subjects={subjects}
                  art={art}
                  lang={lang}
                  onOpen={(x) => S(x.code)}
                />
                <OpenPractice
                  api={api}
                  token={token}
                  lang={lang}
                  onOpen={openSession}
                  onExpired={onExpired}
                />
              </>
            ) : topic ? (
              <View style={s.panel}>
                <Text style={s.label}>{t("What you will learn", "Wat jy sal leer")}</Text>
                {(data.objectives || []).map((o) => (
                  <View key={o.id}>
                    <Text accessibilityLanguage={o.afrikaans ? "af-ZA" : "en-ZA"} style={s.body}>
                      {o.text}
                    </Text>
                    {o.shownInEnglish && lang === 1 && <Text style={s.body}>English</Text>}
                  </View>
                ))}
                {!data.objectives?.length && (
                  <Text style={s.body}>
                    {t("No objectives available.", "Geen leerdoelwitte beskikbaar nie.")}
                  </Text>
                )}
                {currentDiagnostic && (
                  <View style={s.diagnostic}>
                    <Text style={s.label}>{t("Learning check-up", "Leerkontrole")}</Text>
                    <Text style={s.body}>
                      {t(
                        "Try a few questions on your own. It helps us choose what to learn next.",
                        "Probeer ’n paar vrae op jou eie. Dit help ons kies wat jy volgende moet leer.",
                      )}
                    </Text>
                    {currentDiagnostic.checkup.doneToday ? (
                      <Text style={s.body}>
                        {t(
                          "Done for today. Come back tomorrow.",
                          "Klaar vir vandag. Kom môre terug.",
                        )}
                      </Text>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        disabled={starting}
                        onPress={startDiagnostic}
                        style={s.button}
                      >
                        <Text style={s.label}>
                          {currentDiagnostic.checkup.unfinished
                            ? t("Carry on check-up", "Gaan voort met kontrole")
                            : t("Start check-up", "Begin kontrole")}
                        </Text>
                      </Pressable>
                    )}
                    {currentDiagnostic.steps.length > 0 && (
                      <View style={s.diagnostic}>
                        <Text style={s.label}>{t("Next steps", "Volgende stappe")}</Text>
                        {currentDiagnostic.steps.map((skill) => (
                          <View key={skill.skillId}>
                            <Text style={s.body}>{skill.name}</Text>
                            {!!skill.whyText && <Text style={s.body}>{skill.whyText}</Text>}
                          </View>
                        ))}
                        <Text style={s.body}>
                          {t(
                            "Personalised lesson activities are not connected yet.",
                            "Persoonlike lesaktiwiteite is nog nie gekoppel nie.",
                          )}
                        </Text>
                      </View>
                    )}
                    {journeys.length > 0 && (
                      <View style={s.diagnostic} testID="journey-cards">
                        <Text style={s.label}>{TUTOR[lang].card.title}</Text>
                        {journeys.map((c) => (
                          <View key={c.skillId} style={{ gap: 6 }}>
                            <Text style={s.body}>{c.name}</Text>
                            {c.line && <Text style={s.body}>{c.line}</Text>}
                            {c.action && (
                              <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`${c.action.label}: ${c.name}`}
                                disabled={starting}
                                onPress={() => openStep(c.action.step)}
                                style={[s.button, { minHeight: 48 }]}
                              >
                                <Text style={s.label}>{c.action.label}</Text>
                              </Pressable>
                            )}
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}
                {currentDiagnosticError && (
                  <View style={s.diagnostic}>
                    <Text accessibilityRole="alert" style={s.body}>
                      {t("Could not load the check-up.", "Kon nie die kontrole laai nie.")}
                    </Text>
                    {button(t("Try again", "Probeer weer"), () => R((n) => n + 1))}
                  </View>
                )}
                {data.activities?.practice && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={starting}
                    onPress={start}
                    style={s.button}
                  >
                    <Text style={s.label}>
                      {starting
                        ? t("Opening…", "Maak oop…")
                        : t("Start practice", "Begin oefening")}
                    </Text>
                  </Pressable>
                )}
                {masteryState(data) === "ready" && (
                  <ChallengeCard
                    kind="mastery"
                    title={w.mastery}
                    about={w.masteryAbout}
                    disabled={starting}
                    onPress={() => startChallenge("mastery")}
                  />
                )}
                {masteryState(data) === "tomorrow" && (
                  <Text style={s.body}>{w.masteryTomorrow}</Text>
                )}
                {startError && (
                  <Text accessibilityRole="alert" style={s.body}>
                    {t(
                      "Could not open the round. Try again or return to your subjects to carry on.",
                      "Kon nie die rondte oopmaak nie. Probeer weer of keer terug na jou vakke om voort te gaan.",
                    )}
                  </Text>
                )}
                {journeys.length === 0 && (
                  <Text style={s.body}>
                    {t(
                      "Interactive lessons are not connected yet.",
                      "Interaktiewe lesse is nog nie gekoppel nie.",
                    )}
                  </Text>
                )}
              </View>
            ) : term ? (
              <View style={s.panel}>
                <Text style={s.label}>{t("Topics", "Onderwerpe")}</Text>
                {(data.terms?.find((x) => x.number === term)?.topics || []).map((x) => (
                  <React.Fragment key={x.id}>
                    {row(
                      x.title +
                        (x.inClass ? " · " + t("In class", "In die klas") : "") +
                        (x.star ? " ★" : ""),
                      () => Q(x.id),
                    )}
                  </React.Fragment>
                ))}
              </View>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  root: { gap: 12 },
  diagnostic: { gap: 10, padding: 12, borderRadius: 14, backgroundColor: "#E7F1ED" },
  subjectHeading: {
    fontFamily: DISPLAY_BOLD,
    fontSize: 19,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  label: {
    fontSize: 16,
    fontFamily: DISPLAY_SEMIBOLD,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  body: { fontSize: 15, lineHeight: 22, color: "#526D67" },
  notice: { padding: 10, borderRadius: 14, backgroundColor: "#FFF0CC" },
  panel: { padding: 16, borderRadius: 20, backgroundColor: "white", gap: 12 },
  button: { padding: 14, backgroundColor: WRAGGIES.gold, borderRadius: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F2F4EF",
  },
});
