/**
 * "Show me how" as a lesson the child takes part in: I show you, we do it together, now you. The
 * same lesson as the website (src/components/kids/TutorDo.tsx), which the server sends as plain data
 * (src/lib/mobile-lesson.ts, contract document 02). Nothing the child does here is sent, stored or
 * marked. "Show me" does a step for the child, and after a second wrong tap the lesson explains it.
 */
import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLearningMotion } from "./LearningMotion";
import LessonFrame, { LessonButton, Say, Steps } from "./sceneParts/LessonFrame";
import { useSketch } from "./SketchParts";
import OwnQuestion from "./sceneParts/OwnPicture";
import ReadToMe from "./ReadToMe";
import Picture, { saysItself, spotsInPicture } from "./sceneParts/Picture";
import { INK, LAVENDER, Words } from "./sceneParts/kit";
const { readOf } = require("./readPlayer.cjs");
const { START, after, playable, screen } = require("./sceneParts/lessonState.cjs");

/** The rest of a long count goes by itself, slowly enough to follow. */
const NEXT_FRAME_MS = 420;
/** The hand that points: at once for the youngest; older children may look first. */
const HAND_WAIT = { young: 0, middle: 2000, older: 5000 };

/** How much the phone's own text size may make the answers bigger. */
const KEY_GROW = 1.3;
/**
 * How big the answers may be so that none of them breaks in two: they share `room` in one row, with
 * 10 between them; a key has 8 on each side, and a bold letter or digit is about 0.6 wide.
 */
export function keySize(texts, room, grow = 1) {
  const key = Math.max(60, (room - 10 * (texts.length - 1)) / texts.length);
  // A few words ("the round edge") stand on two lines, so they need not be tiny.
  const two = texts.some((x) => x.length > 9 && x.includes(" "));
  const line = (x) => (two ? Math.max(...x.split(" ").map((word) => word.length), Math.ceil(x.length / 2) + 2) : x.length);
  const longest = Math.max(1, ...texts.map(line));
  return Math.max(12, Math.min(two ? 19 : 27, Math.floor((key - 16) / (longest * 0.6 * grow))));
}

/** An answer to choose, big, under the picture. */
function AnswerKeys({ act, tried, over, onPick, room }) {
  const { fontScale } = useWindowDimensions();
  const size = keySize(act.options.map((o) => o.text), room, Math.min(fontScale, KEY_GROW));
  return (
    <View style={s.keys}>
      {act.options.map((o, i) => {
        const gone = tried.includes(i);
        const right = over && i === act.right;
        return (
          <Pressable
            key={o.text}
            accessibilityRole="button"
            accessibilityLabel={o.text}
            accessibilityState={{ disabled: gone || over, selected: right }}
            disabled={gone || over}
            onPress={() => onPick(i)}
            style={({ pressed }) => [s.key, right && s.right, gone && { opacity: 0.35 }, pressed && { opacity: 0.7 }]}
          >
            <Words text={o.text} size={size} align="center" scale={KEY_GROW} />
            {/* On the corner, so it never takes room from the number. */}
            {right && (
              <View pointerEvents="none" style={s.tick}>
                <Ionicons allowFontScaling={false} name="checkmark-circle" size={22} color="#15803d" />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * `lesson`: as the server sent it; `own`: the question the child is busy with, and `ownPicture` its
 * `visual`, `visualText` and `choices`, shown again at "Now you". `onClose` gets the
 * last line ("Start with the ones.") when the child went through the whole lesson, else nothing.
 * `onDone`: where the last button goes instead, for a lesson from inside a worked solution.
 */
export default function HandsOnLesson({ lesson: sent, own, ownPicture, buddy, lang, audio, onWay, onClose, onDone }) {
  const lesson = useMemo(() => playable(sent), [sent]);
  const [state, send] = useReducer((old, event) => after(lesson, old, event), START);
  const [top, setTop] = useState(110);
  const moving = useLearningMotion();
  const fade = useState(() => new Animated.Value(1))[0];
  const now = lesson && screen(lesson, state, own);
  const { way, i, frame, running } = state;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => send({ type: moving ? "tick" : "atOnce" }), moving ? NEXT_FRAME_MS : 0);
    return () => clearTimeout(timer);
  }, [running, frame, moving]);
  // A new step comes in softly.
  useEffect(() => {
    if (!moving) return;
    fade.setValue(0);
    const show = Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true, isInteraction: false });
    show.start();
    return () => {
      show.stop();
      fade.setValue(1);
    };
  }, [way, i, moving, fade]);
  // While the child makes one jump after the other, a listening child hears the new picture.
  const heard = useRef("");
  const words = now?.show?.words ?? "";
  useEffect(() => {
    if (frame > 0 && words && words !== heard.current) AccessibilityInfo.announceForAccessibility(words);
    heard.current = words;
  }, [frame, words]);

  const ownShows = !!useSketch();
  if (!now) return null;
  const { step, todo, last, mine, itself, show, keys } = now;
  const w = lesson.words;
  const { band } = lesson;
  // One size for the words of the whole lesson, both ways: they do not jump from step to step.
  const longest = Math.max(...lesson.ways.flat().map((s) => s.say.length));
  // The child's own question stands on the board itself, with its picture or its answers.
  const withOwn = itself && !!own && (!!ownPicture?.visual || !show);
  const spots = todo?.kind === "pick" && todo.spots && spotsInPicture(show)
    ? { labels: todo.options.map((o) => o.text), tried: state.tried, onPick: (k) => send({ type: "choose", k }) }
    : undefined;
  const buttons = keys ?? (todo?.kind === "pick" && !spots ? todo : null);
  const hit = todo?.kind === "tap" && !running
    ? { ask: todo.ask, label: todo.say, onTap: () => send({ type: "tap" }), wait: HAND_WAIT[band] ?? 0 }
    : undefined;
  const question = mine && own ? own : lesson.prompt ?? own;
  const turn = `${way}-${i}-${!!todo}-${state.tried.length}`;
  // The worked solution of the child's own question offers the other way from `wayFrom` on.
  const another = (last || (!way && i >= (lesson.wayFrom ?? Infinity))) && !todo && lesson.ways.length > 1;
  return (
    <LessonFrame
      band={band}
      heading={mine ? w.yourQuestion : lesson.heading}
      // The board shows the question itself at "Now you".
      prompt={mine ? "" : (lesson.prompt ?? own)}
      close={w.close}
      turn={turn}
      place={`${way}-${i}-${!!todo}`}
      lang={lang}
      onClose={() => onClose()}
      footer={
        <>
          {another && (
            <View style={s.row}>
              <LessonButton label={way ? w.firstWay : w.anotherWay} onPress={() => {
                onWay?.(!way);
                send({ type: "otherWay" });
              }} />
            </View>
          )}
          <View style={s.row}>
            {last && !todo ? (
              <>
                <LessonButton label={w.again} onPress={() => send({ type: "again" })} />
                <LessonButton main label={w.done} onPress={() => (onDone ? onDone() : onClose(mine ? step.say : undefined))} />
              </>
            ) : (
              <>
                {i > 0 && <LessonButton narrow icon="arrow-back" label={w.back} onPress={() => send({ type: "back" })} />}
                {todo ? (
                  <LessonButton label={w.showMe} disabled={running} onPress={() => send({ type: "showMe" })} />
                ) : (
                  <LessonButton main icon="arrow-forward" label={w.next} onPress={() => send({ type: "next" })} />
                )}
              </>
            )}
          </View>
        </>
      }
    >
      {(room) => (
        <>
          <View style={{ gap: 8 }} onLayout={(e) => setTop(e.nativeEvent.layout.height)}>
            <Steps i={i} n={lesson.ways[way].length} part={now.part} count={step.count} />
            <Say
              text={now.say}
              longest={longest}
              band={band}
              lookAgain={now.wrong}
              turn={turn}
              // The child's own animal shows, all the way ("Now you" says so in words). With the
              // intelligent home off: the lion shows, and the child's own takes over at "Now you".
              buddy={mine || ownShows ? buddy : undefined}
            />
            <ReadToMe text={now.say} path={readOf(lesson.reads, now.say)} audio={audio} lang={lang} />
          </View>
          <Animated.View key={`${way}-${i}`} style={[s.scene, band === "older" && { borderRadius: 12 }, { opacity: fade }]}>
            {!withOwn && !!show?.words && !saysItself(show) && (
              <View accessible accessibilityRole="image" accessibilityLabel={show.words} pointerEvents="none" style={StyleSheet.absoluteFill} />
            )}
            {withOwn ? (
              <OwnQuestion text={own} own={ownPicture} lang={lang} room={room.width - 20} high={Math.max(150, room.height - top - 46)} />
            ) : show ? (
              <Picture
                show={show}
                last={step.show?.picture}
                headings={lesson.headings}
                big={band === "young"}
                lang={lang}
                room={room.width - 16}
                high={Math.max(170, room.height - top - (buttons ? 74 : 0) - 56)}
                hit={hit}
                spots={spots}
              />
            ) : (
              <View accessible accessibilityLabel={question} style={{ paddingHorizontal: 8 }}>
                <Words text={question} align="center" scale={1.6} color={INK}
                  size={(question ?? "").length > 60 ? 22 : 34} />
              </View>
            )}
          </Animated.View>
          {buttons && (
            <AnswerKeys room={room.width} act={buttons} tried={state.tried} over={!todo} onPick={(k) => send({ type: "choose", k })} />
          )}
        </>
      )}
    </LessonFrame>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  scene: {
    flexGrow: 1, maxHeight: 640, minHeight: 170, alignItems: "center", justifyContent: "center", paddingVertical: 10,
    paddingHorizontal: 6, borderRadius: 22, borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white",
  },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  key: {
    flex: 1, minWidth: 60, minHeight: 60, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingHorizontal: 6, borderRadius: 18, borderWidth: 2, borderColor: LAVENDER, backgroundColor: "white",
  },
  tick: { position: "absolute", top: -9, right: -5, borderRadius: 11, backgroundColor: "white" },
  right: { borderColor: "#22c55e", backgroundColor: "#f0fdf4" },
});
