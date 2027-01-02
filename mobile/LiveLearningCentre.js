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
import SketchSubject from "./SketchSubject";
import { DashedButton, NoteGrid, PageTitle, StickyNote, SubjectPicture, useSketch } from "./SketchParts";
import ChallengeCard from "./ChallengeCard";
import { topicLook, useLook } from "./mintLook";
const { CHALLENGES, subjectChallenges, masteryState } = require("./challengeWords.cjs");
const { invitationNow } = require("./sketchHome.cjs");
const { offeredStep, topicWork, WORDS: TUTOR } = require("./tutorFlow.cjs");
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
  homeWords,
  onShow,
  // A topic to open first ({ subject, topic }): the way back goes through its subject.
  start: openAt,
}) {
  const sketch = useSketch();
  const s = useLook(styles, looks);
  const lang = profile.language === "af" || profile.language === "af-ZA" ? 1 : 0;
  const t = (en, af) => (lang ? af : en);
  const layout = usePageLayout();
  const [subject, S] = useState(openAt?.subject ?? null),
    [term, T] = useState(null),
    [topic, Q] = useState(openAt?.topic ?? null),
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
  // The server has no check-up or steps for this topic.
  const [nothing, setNothing] = useState(null);
  // The step the child chose could not be opened any more.
  const [changed, setChanged] = useState(false);
  const diagnosticRequest = useRef(0);
  const currentDiagnostic =
    diagnostic?.topic === topic && diagnostic?.token === token && diagnostic?.retry === retry
      ? diagnostic.data
      : null;
  const currentDiagnosticError =
    diagnosticError?.topic === topic &&
    diagnosticError?.token === token &&
    diagnosticError?.retry === retry;

  // `fresh`: the server says it has just made this round; otherwise it is carried on.
  const openSession = (id, code = subject, fresh = false) => {
    setSession({ id, subjectCode: code, fresh: fresh === true });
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
        else if (e.message === "not_available") setNothing({ topic, token, retry });
        else setDiagnosticError({ topic, token, retry });
      });
    return () => {
      live = false;
    };
  }, [api, token, topic, retry, profile.gradeNumber]);
  const data = isCurrent(result) ? result.data : null;
  // The child's own journeys and steps on this topic. Known: the server answered, or it has none.
  const known =
    !!currentDiagnostic ||
    profile.gradeNumber !== 6 ||
    (nothing?.topic === topic && nothing.token === token && nothing.retry === retry);
  const work = topicWork(currentDiagnostic, topic, lang, !!data?.activities?.practice);
  const error = isCurrent(failure);
  const back = () => {
    E(null);
    if (starting) return;
    setStartError(false);
    setChanged(false);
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
  const start = async (how) => {
    if (startLock.current || !data?.activities?.practice) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    try {
      const round = await (how === "lesson"
        ? api.startWithLesson(token, topic)
        : how === "fresh"
          ? api.startFresh(token, topic)
          : api.startPractice(token, topic));
      if (round.version !== 1 || typeof round.sessionId !== "string")
        throw Error("invalid_response");
      openSession(round.sessionId, subject, round.resumed === false);
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      // Nothing left here today (the child stopped a skill): the page says so.
      else if (e.message === "not_available") R((n) => n + 1);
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
      openSession(round.sessionId, subject, round.resumed === false);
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
  const words = TUTOR[lang];
  /** A journey or a skill's next step: its name, a short line, and the one thing to do now. */
  const cardOf = (c) => (
    <View key={c.skillId} style={{ gap: 6 }}>
      <Text style={s.body}>{c.name}</Text>
      {c.why && <Text style={s.body}>{c.why}</Text>}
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
  );
  const openStep = (offered) => {
    setSession(null);
    setChanged(false);
    setStep(offered);
    onPracticeChange?.(true);
  };
  // The subject's invitation: asked again at the tap, as on the home. When it is no longer the
  // one, the page shows what is offered now. What the child chooses meanwhile goes first.
  const asked = useRef(null);
  useEffect(() => () => void (asked.current = null), []);
  const openInvitation = async (offered) => {
    if (startLock.current) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    setChanged(false);
    const mine = (asked.current = {});
    try {
      const now = invitationNow(await api.openInvitation(token, offered.topicId, subject));
      if (asked.current !== mine) return;
      if (now.go === "activity") openStep(now.next);
      else {
        setChanged(true);
        R((n) => n + 1);
      }
    } catch (e) {
      if (asked.current !== mine) return;
      if (e.message === "unauthorized") onExpired();
      else setStartError(true);
    } finally {
      startLock.current = false;
      setStarting(false);
    }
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
        onClose={(why) => {
          setChanged(why === "changed");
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
        onPractise={(round) => {
          setCheckupId(null);
          openSession(round.sessionId, round.subjectCode, round.fresh);
        }}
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
        fresh={session.fresh}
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
  const backButton = sketch ? (
    <View style={{ flexDirection: "row" }}>
      <DashedButton label={"← " + t("Back", "Terug")} name={t("Back", "Terug")} onPress={back} />
    </View>
  ) : (
    button(t("Back", "Terug"), back)
  );
  if (sketch && subject && !topic && data?.page && !error)
    return (
      <View style={{ gap: 14 }}>
        {backButton}
        <SketchSubject
          api={api}
          token={token}
          lang={lang}
          grade={profile.gradeNumber}
          buddy={buddy}
          subjectCode={subject}
          data={data}
          changed={changed ? words.topic.changed : null}
          invitation={offeredStep(data.invitation)}
          challenges={subjectChallenges(data)}
          starting={starting}
          startError={startError}
          onStep={openInvitation}
          onShow={onShow}
          onTopic={(id) => {
            asked.current = null;
            Q(id);
          }}
          onOpen={(...round) => {
            asked.current = null;
            openSession(...round);
          }}
          onChallenge={startChallenge}
          onExpired={onExpired}
        />
      </View>
    );
  if (!sketch && subject && !term && !topic && data && !error)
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
        onStep={openInvitation}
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
        {subject && backButton}
        {sketch ? (
          <PageTitle picture={subject && <SubjectPicture code={subject} />}>
            {data?.topic?.title ||
              data?.subject?.name ||
              (subject ? "" : (homeWords?.subjects ?? t("Learning Centre", "Leersentrum")))}
          </PageTitle>
        ) : !subject ? (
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
                {sketch ? (
                  <NoteGrid>
                    {subjects.map((x, i) => (
                      <StickyNote
                        key={x.code}
                        index={i}
                        label={x.name}
                        picture={<SubjectPicture code={x.code} />}
                        onPress={() => S(x.code)}
                      />
                    ))}
                  </NoteGrid>
                ) : (
                  <PracticeSubjectGrid
                    subjects={subjects}
                    art={art}
                    lang={lang}
                    onOpen={(x) => S(x.code)}
                  />
                )}
                {sketch && !subjects.length && homeWords && (
                  <Text style={s.body}>{homeWords.noSubjects}</Text>
                )}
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
                <Text style={s.heading}>{t("What you will learn", "Wat jy sal leer")}</Text>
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
                {changed && (
                  <Text accessibilityRole="alert" style={s.body}>
                    {words.topic.changed}
                  </Text>
                )}
                {currentDiagnostic && (
                  <View style={s.diagnostic}>
                    <Text style={s.heading}>{t("Learning check-up", "Leerkontrole")}</Text>
                    <Text style={s.body}>
                      {t(
                        "Try a few questions on your own. It helps us choose what to learn next.",
                        "Probeer ’n paar vrae op jou eie. Dit help ons kies wat jy volgende moet leer.",
                      )}
                    </Text>
                    {typeof currentDiagnostic.checkup.rests === "string" && (
                      <Text style={s.body}>{currentDiagnostic.checkup.rests}</Text>
                    )}
                    {currentDiagnostic.checkup.doneToday ? !currentDiagnostic.checkup.rests && (
                      <Text style={s.body}>
                        {work.limit ?? words.card.waitTomorrow}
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
                    {work.steps.length > 0 && (
                      <View style={s.diagnostic} testID="next-steps">
                        <Text style={s.heading}>{words.steps.title}</Text>
                        {work.limit && !currentDiagnostic.checkup.doneToday && (
                          <Text style={s.body}>{work.limit}</Text>
                        )}
                        {work.steps.map(cardOf)}
                      </View>
                    )}
                    {work.journeys.length > 0 && (
                      <View style={s.diagnostic} testID="journey-cards">
                        <Text style={s.heading}>{words.card.title}</Text>
                        {work.journeys.map(cardOf)}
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
                {!work.other && typeof data.resting === "string" && (
                  <Text style={s.body}>{data.resting}</Text>
                )}
                {known && work.other && <Text style={s.body}>{work.other.text}</Text>}
                {known && work.other?.how === "choose" && button(words.topic.chooseButton, back)}
                {typeof data.grownUp === "string" && <Text style={s.body}>{data.grownUp}</Text>}
                {/* The shared skill step: questions to do on your own, ready now. */}
                {data.activities?.practice && data.fresh && (
                  <>
                    <Text style={s.body}>{data.fresh.title}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${data.fresh.action}: ${data.fresh.title}`}
                      disabled={starting}
                      onPress={() => start("fresh")}
                      style={[{ minHeight: 48 }, s.button]}
                    >
                      <Text style={s.label}>{data.fresh.action}</Text>
                    </Pressable>
                  </>
                )}
                {data.activities?.practice && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={starting}
                    onPress={() => start()}
                    style={s.button}
                  >
                    <Text style={s.label}>
                      {starting
                        ? t("Opening…", "Maak oop…")
                        : t("Start practice", "Begin oefening")}
                    </Text>
                  </Pressable>
                )}
                {/* The child may want the lesson first; the line only where it is likely to help. */}
                {data.activities?.practice && data.lessonFirst && (
                  <>
                    {data.lessonFirst.advised === true && (
                      <Text style={s.body}>
                        {t("Want to see how it works first?", "Wil jy eers sien hoe dit werk?")}
                      </Text>
                    )}
                    <Pressable
                      accessibilityRole="button"
                      disabled={starting}
                      onPress={() => start("lesson")}
                      style={s.row}
                    >
                      <Text style={[s.label, { flex: 1, textAlign: "left" }]}>
                        {t("Show me first", "Wys my eers")}
                      </Text>
                      <Ionicons name="chevron-forward" size={20} color={WRAGGIES.teal} />
                    </Pressable>
                  </>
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
              </View>
            ) : term ? (
              <View style={s.panel}>
                <Text style={s.heading}>{t("Topics", "Onderwerpe")}</Text>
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
const label = {
  fontSize: 16,
  fontFamily: DISPLAY_SEMIBOLD,
  color: WRAGGIES.ink,
  textAlign: "center",
};
const styles = StyleSheet.create({
  root: { gap: 12 },
  diagnostic: { gap: 10, padding: 12, borderRadius: 14, backgroundColor: "#E7F1ED" },
  subjectHeading: {
    fontFamily: DISPLAY_BOLD,
    fontSize: 19,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
  heading: label,
  label,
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
const looks = topicLook(styles);
