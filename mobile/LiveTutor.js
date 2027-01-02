import { WRAGGIES } from "./brandTheme";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import Mascot from "./Mascot";
import { mascotExpression } from "./mascotAssets";
import LiveCheckup, { Action, useStyles } from "./LiveCheckup";
import LiveLesson from "./LiveLesson";
import LivePractice from "./LivePractice";
import LiveSession from "./LiveSession";
const { tutorNext, tutorWords } = require("./tutorFlow.cjs");

/** Something changed since a button was drawn: it cannot be opened now. */
const CHANGED = ["done_today", "wait", "not_next", "in_journey", "lesson_first"];
/** One chosen step may also be gone altogether: then the page that offered it says so. */
const GONE = [...CHANGED, "not_available", "not_found"];

/**
 * The guided learning adventure behind the Home screen's one button. It asks the server what
 * comes next (GET next: the tutor reads the child's own evidence), opens that activity through
 * the existing check-up, lesson, step and journey routes, and when the child finishes, asks
 * again: the next activity adapts to what the child just did. Everything is stored on the server
 * as it happens, so closing the app and coming back carries on where the child left off.
 *
 * With `step` (one step the planner offered on another page) it opens that step only, and closes
 * when the child is done with it: `onClose("changed")` when it could not be opened any more.
 */
export default function LiveTutor({
  api,
  token,
  lang,
  buddy,
  step,
  onClose,
  onExpired,
  onOpenPractice,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [next, setNext] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const first = useRef(true);
  const lock = useRef(false);
  // The offered step to open (again after a lost connection), when there is one.
  const wanted = useRef(step);
  const opening = useRef(null);

  const fail = useCallback(
    (e) => {
      if (e?.message === "unauthorized") onExpired();
      else setError(true);
    },
    [onExpired],
  );

  const start = useCallback(
    async (data) => {
      const n = data.next;
      opening.current = n;
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      try {
        if (n.kind === "checkup") {
          const r = await api.startCheckup(token, n.topicId);
          setOpen({ kind: "checkup", sessionId: r.sessionId, topicId: n.topicId });
        } else if (n.kind === "journey" || n.kind === "practice") {
          const r =
            n.kind === "journey"
              ? await api.startJourney(token, n.skillId)
              : await api.extraJourney(token, n.skillId);
          setOpen({ kind: "session", source: "journey", sessionId: r.sessionId });
        } else if (n.kind === "step") {
          const r = await api.startLearningStep(token, n.topicId, n.skillId, n.step);
          if (r.kind === "lesson") {
            const lesson = await api.lesson(token, n.skillId, r.explanation);
            setOpen({ kind: "lesson", skillId: n.skillId, lesson });
          } else setOpen({ kind: "session", source: "step", sessionId: r.sessionId });
        } else if (n.kind === "topic") {
          const r = n.lookAgain
            ? await api.lookAgain(token, n.topicId, n.lookAgain)
            : n.forTest
              ? await api.startForTest(token, n.topicId, n.forTest)
              : n.begin === "lesson"
              ? await api.startWithLesson(token, n.topicId)
              : n.begin === "memory"
                ? await api.startMemory(token, n.subjectCode)
                : n.begin === "fresh"
                  ? await api.startFresh(token, n.topicId)
                  : await api.startPractice(token, n.topicId);
          if (r?.version !== 1 || typeof r.sessionId !== "string") throw Error("invalid_response");
          setOpen({
            kind: "round",
            sessionId: r.sessionId,
            fresh: r.resumed === false,
            subjectCode: n.subjectCode,
          });
        } else if (onOpenPractice) onOpenPractice();
        else onClose();
      } catch (e) {
        // Something changed since the button was drawn (done for today, wait): ask again.
        if (step && GONE.includes(e.message)) onClose("changed");
        else if (!step && CHANGED.includes(e.message)) setNext(null);
        else fail(e);
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [api, token, step, onClose, onOpenPractice, fail],
  );

  // Ask what comes next whenever no activity is open. The first time, open it at once.
  useEffect(() => {
    if (open || next || error) return;
    if (step) {
      const offered = wanted.current;
      wanted.current = null;
      if (offered) start({ next: offered });
      return;
    }
    let live = true;
    api
      .next(token)
      .then((data) => {
        if (!live) return;
        const checked = tutorNext(data);
        const go = first.current && tutorWords(checked, lang).go;
        first.current = false;
        setNext(checked);
        if (go) start(checked);
      })
      .catch((e) => live && fail(e));
    return () => {
      live = false;
    };
  }, [api, token, lang, step, open, next, error, start, fail]);

  const finished = () => {
    if (step) return onClose();
    setOpen(null);
    setNext(null);
  };
  const lessonDone = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await api.completeLesson(token, open.skillId, open.lesson.explanation);
      finished();
    } catch (e) {
      fail(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  if (error)
    return (
      <View style={s.root}>
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>
            {t(
              "Could not connect. Your work is saved.",
              "Ons kon nie koppel nie. Jou werk is gestoor.",
            )}
          </Text>
          <Action
            label={t("Try again", "Probeer weer")}
            onPress={() => {
              wanted.current = opening.current;
              setError(false);
              setNext(null);
            }}
          />
          <Action label={t("Back home", "Terug huis toe")} onPress={onClose} />
        </View>
      </View>
    );
  if (open?.kind === "checkup")
    return (
      <LiveCheckup
        key={open.sessionId}
        api={api}
        token={token}
        topicId={open.topicId}
        sessionId={open.sessionId}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={finished}
        onStop={onClose}
        onPractise={(round) => setOpen({ kind: "round", ...round })}
      />
    );
  if (open?.kind === "round")
    return (
      <LivePractice
        key={open.sessionId}
        api={api}
        token={token}
        sessionId={open.sessionId}
        fresh={open.fresh}
        entrySubject={open.subjectCode}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={finished}
        onStop={onClose}
        onNext={(offered) => {
          setOpen(null);
          start({ next: offered });
        }}
      />
    );
  if (open?.kind === "session")
    return (
      <LiveSession
        key={open.sessionId}
        api={api}
        token={token}
        sessionId={open.sessionId}
        source={open.source}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onFinish={finished}
      />
    );
  if (open?.kind === "lesson")
    return (
      <LiveLesson
        lesson={open.lesson}
        audio={api.audio}
        lang={lang}
        buddy={buddy}
        busy={busy}
        onDone={lessonDone}
        onClose={finished}
      />
    );
  if (!next || busy)
    return (
      <View style={s.root}>
        <ActivityIndicator color={WRAGGIES.teal} />
      </View>
    );

  // Between activities: what comes next, and why, in one line. The child taps to carry on.
  const words = tutorWords(next, lang);
  return (
    <View style={s.root}>
      <View style={s.card}>
        <Mascot source={mascotExpression(buddy, "excited")} style={s.mascot} />
        <Text style={s.title}>{t("What's next", "Wat kom")}</Text>
        <Text style={s.body}>{words.status}</Text>
        {next.showsDraft && (
          <Text style={s.notice}>
            {t(
              "Prototype - content not yet teacher-reviewed",
              "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
            )}
          </Text>
        )}
        <Action primary label={words.label} disabled={busy} onPress={() => start(next)} />
        <Action label={t("Back home", "Terug huis toe")} disabled={busy} onPress={onClose} />
      </View>
    </View>
  );
}
