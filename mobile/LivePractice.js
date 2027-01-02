import PracticeDesk from "./PracticeDesk";
import { WRAGGIES } from "./brandTheme";
import BuddyPortrait from "./BuddyPortrait";
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { AccessibilityInfo, ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeVisual from "./PracticeVisual";
import * as SecureStore from "expo-secure-store";
import ReadingComprehension, { HintPill } from "./ReadingComprehension";
import HandsOnLesson from "./HandsOnLesson";
import OwnSolution, { solvedLesson } from "./OwnSolution";
import { useSketch } from "./SketchParts";
import WordLesson from "./WordLesson";
import { ReadQuestion } from "./ReadToMe";
import { Words } from "./sceneParts/kit";
import { practiceLook, useLook } from "./mintLook";
import { newspaperReady } from "./assets/reading/newspaper";
import { informationReady } from "./assets/reading/information";
const { allowsPracticeHelp, allowsPracticeTools } = require("./practiceDesk.cjs");
const { CHALLENGES, finishTitle, roundNotYet, celebrates, isChallenge } = require("./challengeWords.cjs");
const { answerFor, supported, optionWordHidden, wayOpened, wayChanged } = require("./livePractice.cjs");
const { readingLayout } = require("./readingPassage.cjs");
const { playable, playableWords } = require("./sceneParts/lessonState.cjs");
const { offeredStep, WORDS: TUTOR } = require("./tutorFlow.cjs");
const { RESTING } = require("./restingWords.cjs");
const { createHintStorage } = require("./hintStorage.cjs");
const hints = createHintStorage(SecureStore);
/** Best effort: a hint that could not be removed never holds the child up. */
const forgetHints = (sessionId) => hints.finish(sessionId).catch(() => {});

function Button({
  label,
  onPress,
  disabled,
  selected = false,
  emoji,
  hideWord = false,
  variant = "option",
  horizontal = false,
}) {
  const s = useStyles();
  if (variant === "guide") {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label}
        disabled={disabled} onPress={onPress} style={[s.guide,disabled && s.disabled]}>
        <Ionicons name="bulb-outline" size={24} color={WRAGGIES.teal} />
        <Text style={s.guideLabel}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={[
        s.button,
        horizontal && s.horizontalButton,
        variant === "primary" && s.primary,
        variant === "link" && s.link,
        selected && s.selected,
        disabled && (variant === "primary" ? s.primaryOff : s.disabled),
      ]}
    >
      {emoji && <Text style={s.picture}>{emoji}</Text>}
      {!hideWord && <Text style={[s.buttonText, variant === "primary" && s.primaryLabel, variant === "primary" && disabled && s.primaryOffText]}>{label}</Text>}
    </Pressable>
  );
}
// A reading question's answer card: a neutral circle (one answer), box (several) or the
// position chosen (ordering). Selection never shows whether the answer is right.
function Choice({ soft, label, onPress, disabled, selected, mark, position }) {
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole={mark === "radio" ? "radio" : "checkbox"}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, checked: selected, selected }}
      disabled={disabled}
      onPress={onPress}
      style={[s.choice, selected && s.choiceSelected, soft && s.softChoice, disabled && s.disabled]}
    >
      <View
        style={[
          mark === "radio" ? s.radio : s.box,
          selected && { borderColor: WRAGGIES.teal },
          selected && mark !== "radio" && { backgroundColor: WRAGGIES.teal },
        ]}
      >
        {selected && mark === "radio" && <View style={s.radioDot} />}
        {selected && mark === "box" && <Ionicons name="checkmark" size={18} color="white" />}
        {selected && mark === "number" && <Text style={s.position}>{position}</Text>}
      </View>
      <Text style={[s.choiceText, soft && s.softLabel]}>{label}</Text>
    </Pressable>
  );
}
// A finished question. With a lesson from the server its steps are played, with pictures; without
// one (an older server, or drafts off) they are written out as before.
function Explanation({ value, onSteps, inside }) {
  const s = useStyles();
  const steps = onSteps ? playable(value?.lesson) : null;
  // Steps without one picture say no more than the lines here.
  const lesson = steps?.ways.flat().some((step) => step.show || step.act) ? steps : null;
  const lines = [
    ...new Set(
      [value?.workedStep, ...((!lesson && value?.tutor) || []).map((step) => step.say)]
        .filter(Boolean)
        .map((line) => line.trim()),
    ),
  ];
  return value ? (
    <View style={inside ? s.inner : s.card}>
      {!!value.correctAnswer && <Text style={s.label}>{value.correctAnswer}</Text>}
      {lines.map((line, i) => (
        <Text key={i} style={s.body}>
          {line}
        </Text>
      ))}
      {lesson && (
        <Button variant="guide" label={lesson.words.open} onPress={() => onSteps(lesson)} />
      )}
    </View>
  ) : null;
}
export function Question({
  question,
  help,
  noHints = true,
  busy,
  lang,
  onAnswer,
  onExample,
  onGiveUp,
  onHint,
  hidden,
  previouslyHinted,
  reading,
  readingMemory,
  buddy,
  showsDraft,
  topic,
  exampleSeen,
  // How to start, from the lesson the child has just worked through ("Start with the ones.").
  firstMove,
  // Opens the lesson for a hand-written question, where the server has one.
  onWordLesson,
  mathsDesk = false,
  board,
  onBoard,
  submitLabel,
  // "Read to me" (#109): only practice gives this. A test, a check-up and a guided adventure use this
  // same question without it, so nothing is read there and nobody is told to ask.
  audio,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [keys, setKeys] = useState([]);
  const [text, setText] = useState("");
  const [pairs, setPairs] = useState({});
  const [hint, setHint] = useState(!!previouslyHinted && !noHints && !help);
  const assisted = noHints === false;
  const desk = assisted && mathsDesk && !reading;
  const tap = question.tap;
  const focus = help?.step === "again" ? help.hint || true : hint ? tap?.hint : exampleSeen;
  const format = tap?.format;
  const multi = ["choose_all", "order", "build_word"].includes(format);
  const options =
    question.type === "multiple_choice"
      ? (question.choices || []).map((value, i) => ({ key: String(i), text: value }))
      : tap?.options || [];
  const encoded = answerFor(question, { keys, text, pairs });
  const firstMoveRef = useRef(null);
  useEffect(() => {
    if (!firstMove) return;
    const timer = setTimeout(() => {
      if (firstMoveRef.current)
        AccessibilityInfo.sendAccessibilityEvent?.(firstMoveRef.current, "focus");
    }, 300);
    return () => clearTimeout(timer);
  }, [firstMove]);
  const wordLessonButton = !!onWordLesson && !noHints && (
    <Button label={t("Show me how", "Wys my hoe")} variant="guide" disabled={busy} onPress={onWordLesson} />
  );
  const select = (key) =>
    setKeys((old) =>
      multi ? (old.includes(key) ? old.filter((k) => k !== key) : [...old, key]) : [key],
    );
  if (!supported(question)) {
    return (
      <View style={!reading && s.sheet}><Text style={s.body}>
        {t(
          "This question needs a visual or interaction not yet available on this phone. Your progress is saved.",
          "Hierdie vraag benodig 'n prent of interaksie wat nog nie op hierdie foon beskikbaar is nie. Jou vordering is gestoor.",
        )}
      </Text></View>
    );
  }
  const choiceMark =
    format === "choose_all" ? "box" : ["order", "build_word"].includes(format) ? "number" : "radio";
  const body = (
    <View style={[s.question, desk ? s.desk : !reading && s.sheet, reading ? s.readingQuestion : hidden && { display: "none" }]}>
      {!reading && !!tap?.passage && (
        <>
          <Text style={s.label}>{tap.passage.title}</Text>
          <Text style={s.body}>{tap.passage.text}</Text>
        </>
      )}
      {assisted && mathsDesk ? (
        <PracticeDesk
          prompt={question.prompt} lang={lang} buddy={buddy} topic={topic}
          maths compact={!!reading} disabled={busy}
          hint={focus}
          board={board || undefined} askBoard={onBoard}
        />
      ) : <Text style={reading ? s.readingPrompt : s.heading}>{question.prompt}</Text>}
      {!!audio && <ReadQuestion {...{ question, audio, lang, noHints }} />}
      {tap?.picture && (
        <Text accessible accessibilityLabel={tap.picture.word} style={s.picture}>
          {tap.picture.emoji}
        </Text>
      )}
      {question.visual && (
        <PracticeVisual visual={question.visual} description={question.visualText} lang={lang} />
      )}
      {assisted && help?.step === "again" && !!help.hint && (
        <View style={reading ? s.hintPanel : s.help}>
          <Text style={s.body}>{help.hint}</Text>
        </View>
      )}
      {assisted && help?.step === "again" && wordLessonButton}
      {!!firstMove && (
        <View ref={firstMoveRef} accessible accessibilityLabel={firstMove} style={s.firstMove}>
          <Words text={firstMove} size={18} family="NunitoSans_700Bold" />
        </View>
      )}
      {question.type === "numeric" || format === "spell" ? (
        <TextInput
          accessibilityLabel={t("Your answer", "Jou antwoord")}
          style={s.input}
          value={text}
          editable={!busy}
          onChangeText={setText}
          maxLength={question.type === "numeric" ? 7 : 20}
          keyboardType={question.type === "numeric" ? "number-pad" : "default"}
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
        />
      ) : format === "match" ? (
        options.map((option) => (
          <View key={option.key} style={s.inner}>
            {option.emoji && <Text style={s.picture}>{option.emoji}</Text>}
            {!optionWordHidden(tap, option) && <Text style={s.label}>{option.text}</Text>}
            {(tap.targets || []).map((target) => (
              <Button
                key={target.key}
                label={target.text}
                emoji={target.emoji}
                selected={pairs[option.key] === target.key}
                disabled={
                  busy ||
                  Object.entries(pairs).some(([k, v]) => k !== option.key && v === target.key)
                }
                onPress={() => setPairs((old) => ({ ...old, [option.key]: target.key }))}
              />
            ))}
          </View>
        ))
      ) : (
        <>
          {multi && (
            <Text style={s.body}>
              {keys
                .map((k) => {
                  const option = options.find((o) => o.key === k);
                  return optionWordHidden(tap, option) ? option.emoji : option?.text;
                })
                .join(" · ")}
            </Text>
          )}
          <View style={desk ? undefined : options.every((o) => /^[<>=]$/.test(o.text)) ? s.symbolRow : s.options}>
            {options.map((option) =>
              (reading || desk) && !option.emoji ? (
                <Choice
                  soft={desk}
                  key={option.key}
                  label={option.text}
                  mark={choiceMark}
                  position={keys.indexOf(option.key) + 1}
                  selected={keys.includes(option.key)}
                  disabled={
                    busy ||
                    (help?.step === "again" && !!help.ruledOut?.includes(option.key))
                  }
                  onPress={() => select(option.key)}
                />
              ) : (
                <Button
                  key={option.key}
                  label={option.text}
                  emoji={option.emoji}
                  horizontal={options.every((o) => /^[<>=]$/.test(o.text))}
                  hideWord={optionWordHidden(tap, option)}
                  selected={keys.includes(option.key)}
                  disabled={
                    busy ||
                    (help?.step === "again" && !!help.ruledOut?.includes(option.key))
                  }
                  onPress={() => select(option.key)}
                />
              ),
            )}
          </View>
        </>
      )}
      {multi || format === "match" ? (
        <Button
          label={t("Clear", "Maak skoon")}
          disabled={busy}
          onPress={() => {
            setKeys([]);
            setPairs({});
          }}
        />
      ) : null}
      {!noHints &&
        !help &&
        !!tap?.hint &&
        (reading ? (
          <HintPill
            label={t("Hint", "Wenk")}
            disabled={busy || hint}
            onPress={async () => {
              if (await onHint()) setHint(true);
            }}
          />
        ) : (
          <Button
            label={t("Hint", "Wenk")}
            variant={desk ? "guide" : "link"}
            disabled={busy || hint}
            onPress={async () => {
              if (await onHint()) setHint(true);
            }}
          />
        ))}
      {hint && !noHints && !help && !!tap?.hint && (
        <View style={reading ? s.hintPanel : s.help}>
          <Text style={s.body}>{tap.hint}</Text>
          {wordLessonButton}
        </View>
      )}
      {!noHints && question.type !== "tap" && (!help || help.canShowExample) && (
        <Button
          label={t("Show me how", "Wys my hoe")}
          variant={desk ? "guide" : "link"}
          disabled={busy}
          onPress={onExample}
        />
      )}
      {desk ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy || encoded === null}
          accessibilityState={{ disabled: busy || encoded === null }}
          onPress={() => onAnswer(encoded, hint)}
          style={({pressed}) => [s.check, (busy || encoded === null) && s.inactive, pressed && {opacity:0.8}]}
        >
          <Text style={[s.buttonText,busy || encoded === null ? s.inactiveText : {color:"white"}]}>
            {t("Check answer","Kontroleer antwoord")}
          </Text>
        </Pressable>
      ) : !reading && (
        <Button
          label={submitLabel || t("Check answer", "Kontroleer antwoord")}
          variant="primary"
          disabled={busy || encoded === null}
          onPress={() => onAnswer(encoded, hint)}
        />
      )}
      {desk && showsDraft && (
        <Text style={s.notice}>
          {t("Prototype - content not yet teacher-reviewed","Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie")}
        </Text>
      )}
      {assisted && help && (
        <Button
          label={t("Show me the answer", "Wys my die antwoord")}
          variant="link"
          disabled={busy}
          onPress={onGiveUp}
        />
      )}
    </View>
  );
  if (!reading) return body;
  // Reading questions: the same question, answer and submit call, inside the two-view frame.
  return (
    <ReadingComprehension
      lang={lang}
      layout={reading}
      showsDraft={showsDraft}
      busy={busy}
      hidden={hidden}
      memory={readingMemory}
      question={body}
      confirmDisabled={encoded === null}
      onConfirm={() => onAnswer(encoded, hint)}
      buddy={buddy}
    />
  );
}
/**
 * The end of a round. With the server's own words (`end`, LE1.06): what was worked on, that this
 * is a good place to stop, and at most one step from the planner, said last. `onNext` is given
 * only where the child is free to stop, so the welcome and the Pizza Shop carry on as before.
 */
function RoundEnd({ view, lang, buddy, onClose, onStop, onNext }) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const end = onNext && Array.isArray(view.end?.lines) ? view.end : null;
  const next = end && offeredStep(end.next);
  // #86: the planner's step, else this topic once more; and whether it stands equal to stopping.
  const carryOn = next
    ? { label: next.action, step: next.step }
    : end?.again?.topicId
      ? { label: end.again.label, step: { kind: "topic", topicId: end.again.topicId } }
      : null;
  const equal = !!(end?.carryOn && carryOn);
  return (
    <View style={s.card}>
      <BuddyPortrait buddy={buddy} excited={celebrates(view)} style={s.mascot} />
      <Text style={s.heading}>
        {finishTitle(view, lang) ||
          (roundNotYet(view) && TUTOR[lang ? 1 : 0].goodTry) ||
          t("Well done! Round complete.", "Mooi so! Rondte voltooi.")}
      </Text>
      {!!view.lengthNote && <Text style={s.body}>{view.lengthNote}</Text>}
      {(end?.lines || []).map((line) => (
        <Text key={line} style={s.body}>
          {line}
        </Text>
      ))}
      {(!end || view.xpEarned > 0) && <Text style={s.label}>{view.xpEarned} XP</Text>}
      {end ? (
        <>
          <Text style={s.label}>{end.goodStop}</Text>
          {equal && next && <Text style={s.body}>{next.line}</Text>}
          {equal ? (
            <View style={s.equal}>
              <View style={s.half}>
                <Button
                  label={next ? end.carryOn : carryOn.label}
                  onPress={() => onNext(carryOn.step)}
                />
              </View>
              <View style={s.half}>
                <Button label={end.stop} onPress={onStop} />
              </View>
            </View>
          ) : (
            <Button variant="primary" label={end.stop} onPress={onStop} />
          )}
        </>
      ) : (
        <Button variant="primary" label={t("Finish", "Voltooi")} onPress={onClose} />
      )}
      {carryOn && !equal && (
        <>
          {next && <Text style={s.body}>{next.line}</Text>}
          <Button label={carryOn.label} onPress={() => onNext(carryOn.step)} />
        </>
      )}
      {end?.lookAgain?.sessionId && (
        <>
          <Text style={s.body}>{end.lookAgain.line}</Text>
          <Button
            label={end.lookAgain.label}
            onPress={() =>
              onNext({
                kind: "topic",
                topicId: end.lookAgain.topicId,
                lookAgain: end.lookAgain.sessionId,
              })
            }
          />
        </>
      )}
    </View>
  );
}
export default function LivePractice({
  api,
  token,
  sessionId,
  // True only for a round the server says it has just made (resumed: false).
  fresh = false,
  entrySubject,
  lang,
  buddy,
  onClose,
  onStop = onClose,
  onNext,
  onExpired,
  viewportHeight,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const [view, setView] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [example, setExample] = useState(null);
  const [exampleSeen, setExampleSeen] = useState(false);
  const [exampleStep, setExampleStep] = useState(0);
  // The lesson being played over the question: {hands} (maths) or {words} (hand-written).
  const [lesson, setLesson] = useState(null);
  const [firstMove, setFirstMove] = useState("");
  const [revision, setRevision] = useState(0);
  const [reload, setReload] = useState(0);
  const [ready, setReady] = useState(false);
  // A question worked out step by step comes first; the new one when the child asks for it.
  const [trying, setTrying] = useState(false);
  const calm = !!useSketch();
  const inFlight = useRef(false);
  // The way of explaining a lesson showed last before this try; the answer takes it along, so that
  // no way is held to have failed that the child was not on.
  const way = useRef(null);
  // The plain steps in words are neither of the two ways, so then it is not known.
  const lessonOpened = (data, played) => {
    way.current = played ? wayOpened(data) : null;
  };
  const onWay = (second) => {
    way.current = wayChanged(way.current, second);
  };
  // Per question: was its hint opened? A question that is not in here is unknown, and unknown is told
  // to the server as "with a hint": an answer must never look more independent than we know.
  const hinted = useRef(new Map());
  // The question the child cannot have seen before: the first of a new round, then each next one.
  const unseen = useRef(fresh ? 0 : -1);
  // Reading questions: which tab and scroll positions, per question (kept across help steps).
  const [readingMemory] = useState(() => new Map());
  const [visibleHints, setVisibleHints] = useState([]);
  const expired = useEffectEvent(() => onExpired());
  useEffect(() => {
    let live = true;
    Promise.all([api.practice(token, sessionId), hints.load(sessionId)])
      .then(async ([data, saved]) => {
        if (!live) return;
        if (data.version !== 1 || data.sessionId !== sessionId) throw Error("invalid_response");
        if (data.completed) await forgetHints(sessionId);
        if (!data.completed && !hinted.current.has(data.index)) {
          if (saved?.index === data.index) hinted.current.set(data.index, saved.hint);
          else if (unseen.current === data.index) {
            hinted.current.set(data.index, false);
            // Not saved: known while this round is open, unknown when it is opened again.
            await hints.save(sessionId, data.index, false).catch(() => {});
          }
        }
        if (!live) return;
        setVisibleHints([...hinted.current].filter((x) => x[1]).map((x) => x[0]));
        // The server decides when a new topic needs an introductory example.
        if (data.startWithTutor && allowsPracticeHelp(data) && !data.help && !data.completed) {
          try {
            const intro = await api.examplePractice(token, sessionId);
            if (intro.version !== 1 || !Array.isArray(intro.steps) || !intro.steps.length)
              throw Error("invalid_response");
            if (live) {
              const hands = playable(intro.lesson);
              const words = playableWords(intro.wordLesson);
              if (hands) setLesson({ hands });
              else if (words) setLesson({ words });
              else {
                setExampleStep(0);
                setExample(intro);
              }
              setExampleSeen(true);
              lessonOpened(intro, hands || words);
            }
          } catch (e) {
            // Some templates cannot produce a distinct example. The server explicitly
            // permits continuing in that case; other failures require a reload.
            if (e.message !== "not_available") throw e;
          }
        }
        if (!live) return;
        setView({ ...data, noHints: !allowsPracticeHelp(data) });
        setReady(true);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [api, token, sessionId, reload]);
  useEffect(() => {
    if (error === "unauthorized") expired();
  }, [error]);
  const refresh = () => {
    setReady(false);
    setError("");
    setFeedback(null);
    setExampleSeen(false);
    setExample(null);
    setLesson(null);
    setFirstMove("");
    setTrying(false);
    setRevision((n) => n + 1);
    setReload((n) => n + 1);
  };
  const run = async (action) => {
    if (inFlight.current || !ready || (feedback && !feedback.help)) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
      setReady(false);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const submit = (answer, hintShown, gaveUp = false) =>
    run(async () => {
      if (hintShown && !hinted.current.get(view.index)) throw Error("invalid_hint_state");
      const shown = way.current && { way: way.current.now };
      const result = view.help
        ? await api.helpPractice(token, sessionId, {
            index: view.index,
            step: view.help.step,
            ...(gaveUp ? { gaveUp: true } : { answer, ...shown }),
          })
        : await api.answerPractice(token, sessionId, {
            index: view.index,
            answer,
            hintShown: hinted.current.get(view.index) ?? true,
            ...shown,
          });
      if (result.version !== 1) throw Error("invalid_response");
      way.current = null;
      if (!result.help) unseen.current = view.index + 1;
      if (result.finished && !result.help) await forgetHints(sessionId);
      setExample(null);
      setFirstMove("");
      setFeedback(result);
      if (result.help) {
        setTrying(false);
        setExampleSeen(false);
        setView((old) => ({ ...old, help: result.help, wordLesson: result.wordLesson === true }));
        setRevision((n) => n + 1);
      }
    });
  const showExample = () =>
    run(async () => {
      const data = await api.examplePractice(token, sessionId).catch((e) => {
        // The word lesson is not there any more: the child just carries on with the question.
        if (e.message !== "not_available" || question?.type !== "tap") throw e;
        setView((old) => ({ ...old, wordLesson: false }));
      });
      if (!data) return;
      if (data.version !== 1 || !Array.isArray(data.steps) || !data.steps.length)
        throw Error("invalid_response");
      const hands = playable(data.lesson);
      const words = playableWords(data.wordLesson);
      if (hands) setLesson({ hands });
      else if (words) setLesson({ words });
      else {
        setExampleStep(0);
        setExample(data);
      }
      setExampleSeen(true);
      lessonOpened(data, hands || words);
    });
  const closeLesson = (first) => {
    setLesson(null);
    // Only the lesson about an example ends with how to start on this question.
    if (first && !lesson?.own) setFirstMove(first);
  };
  const question = view?.help?.step === "twin" ? view.help.twin : view?.current;
  // Only once the answer may be seen, and never in a round without help.
  const solved = (value) => (calm && view?.noHints === false ? solvedLesson(value) : null);
  const solvedFirst = view?.help?.step === "twin" ? solved(view.help.first) : null;
  const explaining = !!solvedFirst && !trying;
  const ended = feedback && !feedback.help ? feedback.explained || feedback : null;
  const wentRight = feedback?.correct === true || ["got_it", "twin_right"].includes(feedback?.outcome);
  const solvedLast = ended && !wentRight ? solved(ended) : null;
  const shownWords = TUTOR[lang ? 1 : 0];
  /** What happened with the last try: the same words as on the website. */
  const happened = () => {
    if (feedback.outcome === "shown") return shownWords.shown;
    if (feedback.outcome) return shownWords.twinWrong;
    const kind = lang ? ["Mooi probeer!", "Amper!", "Goeie poging!", "Hou aan!"] : ["Nice try!", "Almost!", "Good effort!", "Keep going!"];
    // "Almost" says too much when there are two answers only.
    const fits = question?.choices?.length === 2 ? kind.filter((_, k) => k !== 1) : kind;
    return fits[view.index % fits.length];
  };
  const reading = question
    ? readingLayout(question, {
        allowDrama: view.noHints === false && !view.help,
        allowStory: view.noHints === false && !view.help,
        // Same normal-reading gate as approved illustrations, including help.
        allowDiary: view.noHints === false,
        allowPoetry: view.noHints === false && !view.help,
        allowNewspaper: view.noHints === false && !view.help,
        newspaperAssetsReady: newspaperReady,
        allowInformation: view.noHints === false && !view.help,
        allowInstructions: view.noHints === false && !view.help,
        informationAssetsReady: informationReady,
        // Normal reading includes pictures; existing no-hints challenges stay unchanged.
        allowIllustration: view.noHints === false,
      })
    : null;
  const readingKey = view ? view.index + (view.help?.step === "twin" ? ":twin" : "") : "";
  if (reading && !readingMemory.has(readingKey)) readingMemory.set(readingKey, new Map());
  // The reading frame draws its own title board and prototype notice.
  const readingShown = ready && !!reading && !example && !(feedback && !feedback.help);
  // Diary uses the teal reading header from the approved notebook mockup.
  const illustrated = readingShown && (!!reading.illustration || reading.storyPlaceholder === true) && !reading.diary;
  // LiveLearner is an outer ScrollView. Give the reading frame a bounded viewport so
  // the inner passage/question scrolls, not the entire page and its progress/footer.
  const readingHeight = readingShown && viewportHeight > 0 ? viewportHeight : undefined;
  // The worked solution in the same way: its steps scroll, its buttons stay in sight (not on a phone on its side).
  const solving = ready && ((explaining && !ended) || !!solvedLast);
  const solvingHeight = solving && viewportHeight >= 480 ? viewportHeight : undefined;
  const mathsDesk = allowsPracticeTools(view, entrySubject);
  const deskShown = ready && mathsDesk && !reading && !explaining && !example &&
    (!feedback || !!feedback.help) && (!view.completed || !!view.help) && !!question;
  const rememberHint = async () => {
    if (inFlight.current || !ready || view.noHints !== false || view.help) return false;
    inFlight.current = true;
    setBusy(true);
    try {
      await hints.save(sessionId, view.index, true);
      hinted.current.set(view.index, true);
      setVisibleHints((old) => [...old, view.index]);
      return true;
    } catch {
      setError("hint_storage_failed");
      setReady(false);
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return (
    <View
      style={[
        s.root,
        deskShown && s.deskRoot,
        readingShown && s.readingRoot,
        readingHeight && { flex: 0, height: readingHeight },
        solvingHeight && { flex: undefined, flexGrow: 0, flexShrink: 0, flexBasis: solvingHeight, gap: 6, paddingVertical: 6 },
      ]}
    >
      <View
        style={[
          s.progressHeader,
          readingShown && s.readingHeader,
          deskShown && s.deskHeader,
          illustrated && s.illustratedHeader,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Leave practice", "Verlaat oefening")}
          disabled={busy}
          onPress={onClose}
          style={[s.close, readingShown && s.readingClose, illustrated && s.illustratedClose]}
        >
          <Ionicons name="close" size={27} color={deskShown ? s.deskIcon.color : WRAGGIES.teal} />
        </Pressable>
        <View
          style={[s.track, readingShown && s.readingTrack, deskShown && s.deskTrack, illustrated && s.illustratedTrack]}
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: view?.total || 10,
            now: view
              ? Math.min(view.completed && !view.help ? view.total : view.index + 1, view.total)
              : 0,
          }}
        >
          <View
            style={[
              s.fill,
              readingShown && s.readingFill,
              deskShown && s.deskFill,
              illustrated && s.illustratedFill,
              {
                width:
                  (view
                    ? (Math.min(
                        view.completed && !view.help ? view.total : view.index + 1,
                        view.total,
                      ) /
                        Math.max(1, view.total)) *
                      100
                    : 0) + "%",
              },
            ]}
          />
        </View>
        <Text
          style={[s.counter, readingShown && s.readingCounter, deskShown && s.deskCounter, illustrated && s.illustratedCounter]}
        >
          {view ? Math.min(view.index + 1, view.total) + "/" + view.total : "…"}
        </Text>
      </View>
      {!readingShown && !deskShown && !solving && (
        <Text style={s.topic}>{view?.topic?.title || t("Practice", "Oefening")}</Text>
      )}
      {view?.showsDraft && !readingShown && !deskShown && (
        <Text style={s.notice}>
          {t(
            "Prototype - content not yet teacher-reviewed",
            "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
          )}
        </Text>
      )}
      {ready && !view.completed && isChallenge(view) && !readingShown && !deskShown && (
        <Text style={s.body}>{CHALLENGES[lang ? 1 : 0].noHints}</Text>
      )}
      {error === "not_available" && (
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>{RESTING[lang ? 1 : 0]}</Text>
          <Button variant="primary" label={t("Back", "Terug")} onPress={onClose} />
        </View>
      )}
      {!!error && error !== "not_available" && (
        <View style={s.card}>
          <Text accessibilityRole="alert" style={s.body}>
            {t(
              "Could not continue. Reload your saved round.",
              "Kon nie voortgaan nie. Herlaai jou gestoorde rondte.",
            )}
          </Text>
          <Button label={t("Reload round", "Herlaai rondte")} onPress={refresh} disabled={busy} />
        </View>
      )}
      {!ready && !error && <ActivityIndicator color={WRAGGIES.teal} />}
      {ready && view.completed && !view.help && (
        <RoundEnd {...{ view, lang, buddy, onClose, onStop, onNext }} />
      )}
      {ready && (!view.completed || view.help) && (
        <>
          {!!view.lengthNote && !solving && <Text style={s.lengthNote}>{view.lengthNote}</Text>}
          {explaining && !ended && (
            <OwnSolution inside={!!solvingHeight} lesson={solvedFirst} title={t("The right answer:", "Die regte antwoord:")}
              happened={t("Here's how it works.", "Só werk dit.")}
              own={view.current?.prompt} answer={view.help.first.correctAnswer} lang={lang} audio={api.audio}
              buddy={buddy}
              leave={t("Try a new one", "Probeer ’n nuwe een")} onLeave={() => setTrying(true)} />
          )}
          {view.noHints === false && !example && view.help?.step === "twin" && !solvedFirst && (
            <Explanation value={view.help.first}
              onSteps={(hands) => setLesson({ hands, own: view.current?.prompt })} />
          )}
          {example && (
            <View style={s.teaching}>
              {mathsDesk ? (
                <PracticeDesk key={example.prompt} buddy={buddy} lang={lang}
                  topic={t("Worked example", "Uitgewerkte voorbeeld")}
                  prompt={example.prompt} maths hint />
              ) : (
                <>
                  <BuddyPortrait buddy={buddy} style={s.mascot} />
                  <Text style={s.topic}>{t("Worked example", "Uitgewerkte voorbeeld")}</Text>
                  <Text style={s.heading}>{example.prompt}</Text>
                </>
              )}

              <View style={s.card}>
                <Text style={s.body}>
                  {typeof example.steps[exampleStep] === "string"
                    ? example.steps[exampleStep]
                    : example.steps[exampleStep]?.say}
                </Text>
              </View>
              <Text style={s.counter}>
                {Math.min(exampleStep + 1, example.steps.length)} / {example.steps.length}
              </Text>
              <Button
                variant="primary"
                label={
                  exampleStep + 1 < example.steps.length
                    ? t("Next step", "Volgende stap")
                    : t("My turn", "My beurt")
                }
                onPress={() =>
                  exampleStep + 1 < example.steps.length
                    ? setExampleStep((n) => n + 1)
                    : setExample(null)
                }
              />
            </View>
          )}
          {solvedLast ? (
            <OwnSolution inside={!!solvingHeight} lesson={solvedLast} title={t("The right answer:", "Die regte antwoord:")} happened={happened()}
              own={question?.prompt} answer={ended.correctAnswer} lang={lang} audio={api.audio}
              buddy={buddy}
              leave={feedback.finished ? t("See my results", "Sien my uitslae") : t("Next question", "Volgende vraag")} onLeave={refresh} />
          ) : feedback && !feedback.help ? (
            <View style={s.card}>
              <BuddyPortrait buddy={buddy} excited={feedback.correct === true || ["got_it", "twin_right"].includes(feedback.outcome)}
                style={s.mascot}
              />
              <Text style={s.heading}>
                {feedback.correct === true || ["got_it", "twin_right"].includes(feedback.outcome)
                  ? t("Well done!", "Mooi so!")
                  : t("Here is how.", "Hier is hoe.")}
              </Text>
              <Explanation value={feedback.explained || feedback}
                inside onSteps={(hands) => setLesson({ hands, own: question?.prompt })} />
              <Button
                variant="primary"
                label={t("Continue", "Gaan voort")}
                onPress={refresh}
                disabled={busy}
              />
            </View>
          ) : question && !explaining ? (
            <Question
              key={revision}
              question={question}
              help={view.help}
              noHints={view.noHints !== false}
              topic={view.topic?.title || t("Practice", "Oefening")}
              mathsDesk={mathsDesk}
              board={!view.help && question === view.current ? view.current.board : null}
              onBoard={(marks, next) =>
                api.boardPractice(token, sessionId, { index: view.index, marks, next }).then((r) => {
                  if (r.version !== 1 || !Array.isArray(r.steps)) throw Error("invalid_response");
                  return r;
                })
              }
              audio={api.audio}
              exampleSeen={exampleSeen}
              firstMove={firstMove}
              onWordLesson={view.wordLesson === true && question.type === "tap" ? showExample : undefined}
              busy={busy}
              lang={lang}
              hidden={!!example}
              previouslyHinted={visibleHints.includes(view.index)}
              reading={reading}
              readingMemory={reading ? readingMemory.get(readingKey) : undefined}
              showsDraft={view.showsDraft}
              buddy={buddy}
              onHint={rememberHint}
              onAnswer={submit}
              onExample={showExample}
              onGiveUp={() => submit("", false, true)}
            />
          ) : null}
        </>
      )}
      {lesson?.hands && (
        <HandsOnLesson lesson={lesson.hands} own={lesson.own || question?.prompt}
          ownPicture={lesson.own ? undefined : question} buddy={buddy} lang={lang}
          audio={api.audio} onWay={lesson.own ? undefined : onWay} onClose={closeLesson} />
      )}
      {lesson?.words && <WordLesson lesson={lesson.words} buddy={buddy} lang={lang} audio={api.audio} onWay={onWay} onClose={closeLesson} />}
    </View>
  );
}
const label = {
  fontFamily: "NunitoSans_800ExtraBold",
  color: WRAGGIES.ink,
  fontSize: 17,
  textAlign: "center",
};
const card = { backgroundColor: "white", borderRadius: 18, padding: 14, gap: 10 };
const s = StyleSheet.create({
  lengthNote:{color:WRAGGIES.teal,fontSize:16,textAlign:"center",paddingHorizontal:12,fontFamily:"NunitoSans_700Bold"},
  guide:{minHeight:48,flexDirection:"row",alignItems:"center",gap:8},
  firstMove:{backgroundColor:"#FFF8E1",borderColor:"#FFC83D",borderWidth:1,borderRadius:16,padding:12},
  guideLabel:{color:WRAGGIES.teal,fontSize:18,fontFamily:"NunitoSans_700Bold"},
  deskRoot: {padding:0, gap:0, backgroundColor:"#fffaf2",flex:0,flexGrow:1},
  deskHeader:{paddingHorizontal:12, backgroundColor:WRAGGIES.teal,minHeight:50},
  desk:{paddingHorizontal:18,paddingTop:0, paddingBottom:12,gap:8,flex:0,flexGrow:1},
  softChoice:{borderWidth:0,borderBottomWidth:1,borderRadius:0,borderBottomColor:"#dedbd2",backgroundColor:"transparent",paddingHorizontal:6,minHeight:54},
  softLabel:{fontFamily:"NunitoSans_700Bold",fontSize:20,lineHeight:26},
  check:{minHeight:52,backgroundColor:WRAGGIES.teal,borderRadius:15,justifyContent:"center",padding:10},
  inactive:{backgroundColor:"#c4e1da"},
  inactiveText:{color:WRAGGIES.teal},
  root: { flex: 1, gap: 12, padding: 16 },
  progressHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  track: { flex: 1, height: 10, borderRadius: 6, backgroundColor: "#DCECE5", overflow: "hidden" },
  fill: { height: 10, backgroundColor: WRAGGIES.teal, borderRadius: 6 },
  counter: {
    color: WRAGGIES.teal,
    fontFamily: "NunitoSans_800ExtraBold",
    textAlign: "center",
    fontSize: 14,
  },
  topic: {
    color: "#526D67",
    fontSize: 13,
    fontFamily: "NunitoSans_800ExtraBold",
    textAlign: "center",
  },
  question: { flex: 1, gap: 12, paddingTop: 12 },
  teaching: { flex: 1, gap: 16, justifyContent: "center" },
  options: { gap: 8 },
  symbolRow: { flexDirection: "row", gap: 8 },
  card,
  inner: card,
  heading: {
    fontFamily: "NunitoSans_800ExtraBold",
    color: WRAGGIES.ink,
    fontSize: 23,
    textAlign: "center",
  },
  label,
  buttonText: label,
  body: { fontFamily: "NunitoSans_400Regular", color: WRAGGIES.ink, fontSize: 17, lineHeight: 24 },
  button: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DADFD7",
    borderRadius: 14,
    minHeight: 48,
    padding: 12,
    justifyContent: "center",
    flexGrow: 0,
    flexShrink: 0,
  },
  horizontalButton: { flex: 1 },
  equal: { flexDirection: "row", gap: 10, alignItems: "stretch" },
  half: { flex: 1 },
  primary: { backgroundColor: WRAGGIES.teal, borderColor: WRAGGIES.teal },
  primaryLabel: { color: "white" },
  link: { backgroundColor: "transparent", borderWidth: 0 },
  selected: { backgroundColor: "#B9E5D3", borderWidth: 2, borderColor: WRAGGIES.teal },
  disabled: { opacity: 0.5 },
  primaryOff: { opacity: 0.5 },
  primaryOffText: {},
  input: {
    borderColor: WRAGGIES.teal,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 22,
    color: WRAGGIES.ink,
  },
  notice: { color: "#526D67", fontSize: 11, textAlign: "center" },
  picture: { fontSize: 48, textAlign: "center" },
  mascot: { alignSelf: "center", width: 90, height: 100 },
  // The reading frame sets its own side margins (16, or 12 on narrow phones) and bottom space.
  readingRoot: { padding: 0, gap: 0, minHeight: 0 },
  illustratedHeader: { backgroundColor: "#FFF7E6", paddingVertical: 0 },
  illustratedClose: { backgroundColor: "transparent" },
  illustratedTrack: { backgroundColor: "#D0E7E1" },
  illustratedFill: { backgroundColor: WRAGGIES.teal },
  illustratedCounter: { color: WRAGGIES.teal },
  readingHeader: { paddingHorizontal: 16, paddingVertical: 4, backgroundColor: WRAGGIES.teal },
  readingClose: { backgroundColor: "#FFF7E6", borderRadius: 14 },
  readingTrack: { backgroundColor: "#A9D0C9" },
  readingFill: { backgroundColor: WRAGGIES.gold },
  readingCounter: { color: "#FFF7E6" },
  deskIcon: { color: "white" },
  deskTrack: { backgroundColor: "#A9D0C9" },
  deskFill: { backgroundColor: WRAGGIES.gold },
  deskCounter: { color: "#FFF7E6" },
  readingQuestion: { gap: 12 },
  hintPanel: {
    backgroundColor: "#E5F4EE",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#B9DCCD",
    padding: 12,
  },
  readingPrompt: {
    fontFamily: "NunitoSans_800ExtraBold",
    color: WRAGGIES.ink,
    fontSize: 22,
    lineHeight: 29,
  },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#D9DED8",
    backgroundColor: "white",
  },
  choiceSelected: { borderColor: WRAGGIES.teal, borderWidth: 2, backgroundColor: "#E5F4EE" },
  choiceText: {
    flex: 1,
    fontFamily: "NunitoSans_400Regular",
    color: WRAGGIES.ink,
    fontSize: 17,
    lineHeight: 23,
  },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#7D8A86",
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: WRAGGIES.teal },
  box: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "#7D8A86",
    alignItems: "center",
    justifyContent: "center",
  },
  position: { color: "white", fontFamily: "NunitoSans_800ExtraBold", fontSize: 14 },
});
const looks = practiceLook(s);
const useStyles = () => useLook(s, looks);
