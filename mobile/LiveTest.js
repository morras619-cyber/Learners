import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { ActivityIndicator, Text, TextInput, View } from "react-native";
import { Action, useStyles } from "./LiveCheckup";
import { Question } from "./LivePractice";
const { WORDS } = require("./planWords.cjs");
const { testView, resultView, waitingMarks } = require("./planView.cjs");
const { offeredStep } = require("./tutorFlow.cjs");
const TYPED = ["empty", "too_long", "not_allowed", "long_number"];

/** A typed or on-paper answer. The server checks and marks it; only its size is limited here. */
function WrittenQuestion({ written, w, busy, problem, submitLabel, onAnswer }) {
  const s = useStyles();
  const [text, setText] = useState("");
  const onPaper = written.format === "on_paper";
  return (
    <View style={[s.stack, s.sheet]}>
      <Text style={s.heading}>{written.prompt}</Text>
      <Text style={s.body}>{w.worth(written.marks)}</Text>
      {onPaper ? (
        <Text style={s.body}>{w.onPaperNow}</Text>
      ) : (
        <TextInput
          style={[s.input, written.format === "written" && { minHeight: 130, fontSize: 19 }]}
          accessibilityLabel={w.yourAnswerHere}
          placeholder={w.yourAnswerHere}
          value={text}
          onChangeText={setText}
          editable={!busy}
          multiline={written.format === "written"}
          maxLength={written.maxLength}
          autoCorrect={false}
          spellCheck={false}
        />
      )}
      {!!problem && (
        <Text accessibilityLiveRegion="polite" style={s.label}>
          {problem}
        </Text>
      )}
      <Action
        primary
        label={onPaper ? w.wroteOnPaper : submitLabel}
        disabled={busy}
        onPress={() => onAnswer(onPaper ? "" : text)}
      />
    </View>
  );
}

/** One answer afterwards: what the child said and, where it helps, the right answer. */
function AnswerCard({ a, w }) {
  const s = useStyles();
  const typed = a.writtenFormat !== null;
  return (
    <View style={s.card}>
      <Text style={s.label}>{a.prompt}</Text>
      {a.writtenFormat === "on_paper" ? (
        <Text style={s.body}>{w.writtenOnPaper}</Text>
      ) : (
        <Text style={s.body}>
          {typed ? w.youWrote : w.youSaid} {a.given}
        </Text>
      )}
      <Text style={s.body}>
        {a.markedBy === "waiting" ? w.waiting : w.marksGot(a.marksAwarded, a.marks)}
      </Text>
      {!!a.right && (
        <Text style={s.body}>
          {typed ? w.goodAnswer : w.rightAnswer} {a.right}
        </Text>
      )}
      {!!a.workedStep && <Text style={s.body}>{a.workedStep}</Text>}
    </View>
  );
}

/**
 * The marks, then in the server's own words (`after`, LE4.16): what went well, questions met
 * before and what the test could not ask. Without `after` (switched off) only the marks, as before.
 */
function Marks({ result, w }) {
  const s = useStyles();
  const { after } = result;
  if (after)
    return (
      <>
        {!!after.score && <Text style={s.label}>{after.score}</Text>}
        {result.xpEarned > 0 && <Text style={s.label}>{result.xpEarned} XP</Text>}
        {after.lines.map((line) => (
          <Text key={line} style={s.body}>
            {line}
          </Text>
        ))}
      </>
    );
  return (
    <>
      {/* Marks that still wait are said apart, never counted as wrong. */}
      {result.marksTotal > waitingMarks(result) && (
        <Text style={s.label}>
          {w.marksGot(result.marksAwarded, result.marksTotal - waitingMarks(result))}
        </Text>
      )}
      {waitingMarks(result) > 0 && (
        <Text style={s.body}>{w.waitingMarks(waitingMarks(result))}</Text>
      )}
    </>
  );
}

/** The planner's one next step after the test: an offer, below the answers as on the website. */
function NextStep({ after, onNext }) {
  const s = useStyles();
  const next = onNext ? offeredStep(after?.next) : null;
  if (!next) return null;
  return (
    <View style={s.card}>
      {!!after.notYet && <Text style={s.body}>{after.notYet}</Text>}
      <Text accessibilityRole="header" style={s.title}>
        {next.title}
      </Text>
      <Text style={s.body}>{next.line}</Text>
      <Action primary label={next.action} onPress={() => onNext(next.step)} />
    </View>
  );
}

/**
 * A practice test or the "Where are we?" check on the phone: no hints, nothing about right or
 * wrong until the end, no running clock (the minutes are only a guide). Every answer is stored by
 * the server as it is given, so leaving and carrying on later loses nothing.
 */
export default function LiveTest({
  api,
  token,
  testId,
  subjects,
  lang,
  onClose,
  onAgain,
  onExam,
  onNext,
  onExpired,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const w = WORDS[lang ? 1 : 0].test;
  const study = WORDS[lang ? 1 : 0].study;
  const x = WORDS[lang ? 1 : 0].exam;
  const [view, setView] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const inFlight = useRef(false);
  const failed = useEffectEvent((e) => {
    if (e.message === "unauthorized") onExpired();
    else setError(e.message);
  });
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const next = testView(await api.test(token, testId), testId);
        const done = next.completed ? resultView(await api.testResult(token, testId), testId) : null;
        if (!live) return;
        setView(next);
        setResult(done);
        setProblem("");
      } catch (e) {
        if (live) failed(e);
      } finally {
        if (live) {
          inFlight.current = false;
          setBusy(false);
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [api, token, testId, reload]);

  const answer = async (value) => {
    if (inFlight.current || value === null) return;
    inFlight.current = true;
    setBusy(true);
    setProblem("");
    try {
      await api.answerTest(token, testId, {
        index: view.index,
        answer: value,
        // The question on the screen was taken out before: the server knows an older screen.
        ...(view.screen > 0 && { screen: view.screen }),
      });
      // The next question, or the result, always comes from the server.
      setReload((n) => n + 1);
    } catch (e) {
      inFlight.current = false;
      setBusy(false);
      if (e.message === "unauthorized") onExpired();
      else if (TYPED.includes(e.message)) setProblem(e.line ?? w.typed[e.message]);
      // This question is not asked any more: the test itself shows what comes now.
      else if (e.message === "not_found") setReload((n) => n + 1);
      else setError(e.message);
    }
  };

  const check = view?.kind === "check";
  // A practice exam (LE4.02) goes by its own name, while it is asked and in its result.
  const exam = result?.exam ?? view?.exam;
  const subject = exam && subjects?.find((x) => x.code === view.subjectCode)?.name;
  const last = view && view.index === view.total - 1;
  const submitLabel = last ? w.finish : w.next;
  return (
    <View style={s.root}>
      <View style={s.top}>
        <Action label={t("Back", "Terug")} onPress={onClose} disabled={busy} />
        <View style={{ flex: 1 }}>
          {!!subject && <Text style={s.label}>{subject}</Text>}
          <Text accessibilityRole="header" style={s.title}>
            {check ? w.checkTitle : (exam?.title ?? w.title)}
          </Text>
        </View>
      </View>
      {view?.showsDraft && (
        <Text style={s.notice}>
          {t(
            "Prototype - content not yet teacher-reviewed",
            "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
          )}
        </Text>
      )}
      {error ? (
        <View style={s.card} accessibilityLiveRegion="polite">
          <Text style={s.body}>
            {t(
              "We can't open this now. Your answers are safe.",
              "Ons kan dit nie nou oopmaak nie. Jou antwoorde is veilig.",
            )}
          </Text>
          <Action
            primary
            label={t("Try again", "Probeer weer")}
            onPress={() => {
              setError("");
              setReload((n) => n + 1);
            }}
          />
        </View>
      ) : !view ? (
        <ActivityIndicator accessibilityLabel={t("Loading", "Laai")} />
      ) : result ? (
        <>
          <View style={s.card}>
            <Text style={s.title}>{check ? w.checkDone : w.done}</Text>
            {check ? (
              <>
                <Text style={s.body}>{w.checkNext}</Text>
                {typeof result.skipped === "string" && <Text style={s.body}>{result.skipped}</Text>}
              </>
            ) : (
              <Marks result={result} w={w} />
            )}
            <Action primary label={t("Back", "Terug")} onPress={onClose} />
            {/* Another practice exam goes to its calm start page first, as on the website. */}
            {result.exam
              ? onExam && (
                  <Action
                    label={x.another}
                    onPress={() =>
                      onExam(result.subjectCode, result.exam.term, result.exam.title)
                    }
                  />
                )
              : !check &&
                onAgain && <Action label={w.again} onPress={() => onAgain(testId)} />}
          </View>
          {!check && (
            <>
              {result.onPaper?.length > 0 && (
                <View style={s.card}>
                  <Text style={s.label}>{result.exam ? x.onPaper : w.onPaper}</Text>
                  {result.onPaper.map((line) => (
                    <Text key={line} style={s.body}>
                      {line}
                    </Text>
                  ))}
                </View>
              )}
              <Text accessibilityRole="header" style={s.title}>
                {w.yourAnswers}
              </Text>
              {result.answers.map((a) => (
                <AnswerCard key={a.index} a={a} w={w} />
              ))}
              <NextStep after={result.after} onNext={onNext} />
            </>
          )}
        </>
      ) : (
        <>
          {view.index === 0 && (
            <Text style={s.body}>
              {check
                ? w.checkIntro
                : `${view.length ? `${view.length} ` : ""}${exam ? x.noHints : w.noHints} ${study.minutes(view.minutes)}.`}
            </Text>
          )}
          {!!exam?.section && Number.isInteger(exam.marks) && (
            <Text style={s.label}>
              {/* A written question says its own marks. */}
              {view.current.type === "written"
                ? exam.section
                : `${exam.section} · ${w.worth(exam.marks)}`}
            </Text>
          )}
          <Text style={s.body}>
            {t("Question", "Vraag")} {view.index + 1} / {view.total}
          </Text>
          {view.current.type === "written" ? (
            <WrittenQuestion
              key={`${view.index}-${view.screen ?? 0}`}
              written={view.current.written}
              w={w}
              busy={busy}
              problem={problem}
              submitLabel={submitLabel}
              onAnswer={answer}
            />
          ) : (
            <Question
              key={`${view.index}-${view.screen ?? 0}`}
              question={view.current}
              lang={lang}
              busy={busy}
              submitLabel={submitLabel}
              onAnswer={answer}
            />
          )}
        </>
      )}
    </View>
  );
}
