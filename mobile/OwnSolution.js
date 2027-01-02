/**
 * The worked solution of the child's own question on the page itself, as on the website
 * (src/components/kids/OwnSolution.tsx): the answer, with the first step right under it. The main
 * button goes on step by step, the answer stays in sight, and the way out is there at every step.
 * The steps are the same `lesson` the server sends for HandsOnLesson (contract document 02), marked
 * `solved`. Beside "another way" is "Which part is confusing?" (`lesson.parts`): five choices in the
 * place of the step, and the part as a lesson that comes back to the right step here. The parts
 * came with the solution: nothing is sent, stored or marked, and all of it works without internet.
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, ScrollView, View, useWindowDimensions } from "react-native";
import { LessonButton, Say, Steps, useTight } from "./sceneParts/LessonFrame";
import HandsOnLesson from "./HandsOnLesson";
import Picture, { saysItself } from "./sceneParts/Picture";
import { Words } from "./sceneParts/kit";
import ReadToMe from "./ReadToMe";
import { useLook, practiceLook } from "./mintLook";
const { readOf } = require("./readPlayer.cjs");
const { playable } = require("./sceneParts/lessonState.cjs");

/** The worked solution, when the server sent one that this app can show; else null. */
export const solvedLesson = (value) => (value?.lesson?.solved ? playable(value.lesson) : null);

const s = { card: { backgroundColor: "white", borderRadius: 18, padding: 14, gap: 10 } };
const looks = practiceLook(s);

/** A quick second tap on "Next step" must not land on the way out that came in its place. */
const REST_MS = 350;

/** One choice as a lesson to play, for a child in `way` of the solution; null when this app cannot. */
function partOf(lesson, item, way) {
  const back = item?.back?.[way];
  if (!Array.isArray(item?.ways) || !Array.isArray(back?.steps) || !lesson.ways[way][back.at]) return null;
  const { band, headings, reads, words, parts } = lesson;
  const good = playable({
    band, headings, reads, heading: item.label, prompt: item.prompt, yours: false, wayFrom: item.wayFrom,
    ways: item.ways.map((steps, k) => (Array.isArray(steps) ? [...steps, back.steps[k]] : null)),
    words: { ...words, done: parts.backTo },
  });
  return good && { lesson: good, at: back.at };
}
/** The choices that can be played here; none when the server sent no parts. */
const choicesIn = (lesson, way) => {
  const items = Array.isArray(lesson.parts?.items) ? lesson.parts.items : [];
  const good = items.filter((x) => x?.key === "unsure" || partOf(lesson, x, way));
  return good.some((x) => x.key !== "unsure") ? good : [];
};

/** The five choices in the place of the step: big to tap, and one tap back to the solution. */
function PartList({ title: heading, items, backTo, onPick, onClose }) {
  const title = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (title.current) AccessibilityInfo.sendAccessibilityEvent?.(title.current, "focus");
    }, 120);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={{ gap: 8 }}>
      <View ref={title} accessible accessibilityRole="header" accessibilityLabel={heading}>
        <Words text={heading} size={20} />
      </View>
      {items.map(({ key, label }) => (
        <View key={key} style={{ flexDirection: "row" }}>
          <LessonButton label={label} onPress={() => onPick(key)} />
        </View>
      ))}
      <View style={{ flexDirection: "row" }}>
        <LessonButton main label={backTo} onPress={onClose} />
      </View>
    </View>
  );
}

/**
 * `happened`: what happened with the last try, said once; `leave`: the words on the
 * way out ("Try a new one"); `own`: the question; `inside`: the page is as high as the screen, so the steps scroll here and the buttons stay in sight.
 */
export default function OwnSolution({ lesson, title, happened, own, answer, leave, onLeave, buddy, lang, audio, inside }) {
  const look = useLook(s, looks);
  const { height } = useWindowDimensions();
  const [{ way, i }, go] = useState({ way: 0, i: 0 });
  const [room, setRoom] = useState(300);
  const [choosing, setChoosing] = useState(false);
  const [part, setPart] = useState(null);
  const items = useMemo(() => choicesIn(lesson, way), [lesson, way]);
  const back = (to) => {
    setChoosing(false);
    setPart(null);
    go(to);
  };
  const close = () => back({ way, i });
  // "I'm not sure": the other way through the same question.
  const pick = (key) =>
    key === "unsure" ? back({ way: 1 - way, i: 0 }) : setPart(partOf(lesson, items.find((x) => x.key === key), way));
  const scroll = useRef(null);
  const answerAt = useRef(0);
  const [seen, setSeen] = useState(0);
  const [words, setWords] = useState(140);
  // At every next step: the answer at the top, with the step under it.
  useEffect(() => {
    if (way || i || choosing) scroll.current?.scrollTo?.({ y: answerAt.current, animated: false });
  }, [way, i, choosing]);
  // What is on the screen now, since when: the way out does nothing for a moment after a change.
  const since = useRef(-Infinity);
  const here = `${way}-${i}-${choosing}-${!!part}`;
  const was = useRef(here);
  useLayoutEffect(() => {
    if (was.current !== here) since.current = performance.now();
    was.current = here;
  }, [here]);
  const out = () => {
    if (performance.now() - since.current >= REST_MS) onLeave();
  };
  const steps = lesson.ways[way];
  const step = steps[i];
  const last = i === steps.length - 1;
  const w = lesson.words;
  const longest = Math.max(...lesson.ways.flat().map((x) => x.say.length));
  const otherWay = lesson.ways.length > 1 && (last || way === 1 || i >= (lesson.wayFrom ?? Infinity));
  const withParts = otherWay && items.length > 0;
  // The picture gets the room that the answer and the words leave. Without a page of its own: the same
  // height at every step, so that the page does not jump.
  const left = inside && seen ? seen - words : height - 390;
  const high = Math.max(inside ? 128 : 170, Math.min(380, left));
  // Very big text: under the step, so that its words keep their room.
  const tight = useTight() && inside;
  const buttons = !choosing && (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {i > 0 && <LessonButton narrow icon="arrow-back" label={w.back} onPress={() => go({ way, i: i - 1 })} />}
        {last ? (
          <LessonButton main label={leave} onPress={out} />
        ) : (
          <LessonButton main label={lang ? "Volgende stap" : "Next step"} onPress={() => go({ way, i: i + 1 })} />
        )}
      </View>
      {(otherWay || !last) && (
        <View style={{ flexDirection: "row", gap: 10 }}>
          {otherWay && <LessonButton label={way ? w.firstWay : w.anotherWay} onPress={() => go({ way: 1 - way, i: 0 })} />}
          {withParts && <LessonButton label={lesson.parts.title} onPress={() => setChoosing(true)} />}
          {!withParts && !last && <LessonButton label={leave} onPress={out} />}
        </View>
      )}
      {withParts && !last && (
        <View style={{ flexDirection: "row" }}>
          <LessonButton label={leave} onPress={out} />
        </View>
      )}
    </View>
  );
  return (
    <View style={[look.card, { gap: 8, paddingVertical: 10 }, inside && { flex: 1 }]}>
      <ScrollView ref={scroll} onLayout={(e) => setSeen(e.nativeEvent.layout.height)} style={inside && { flex: 1 }} contentContainerStyle={{ gap: 8 }}>
        {!!own && <Words text={own} size={18} />}
        {!!happened && !way && !i && !choosing && <Words text={happened} size={18} />}
        <View accessible accessibilityRole="header" accessibilityLabel={`${title} ${answer}`}
          onLayout={(e) => { answerAt.current = e.nativeEvent.layout.y; }}>
          <Words text={`${title} ${answer}`} size={18} />
        </View>
        {choosing ? (
          <PartList title={lesson.parts.title} backTo={lesson.parts.backTo} items={items} onPick={pick} onClose={close} />
        ) : (<>
        <Steps i={i} n={steps.length} count={step.count} />
        <Say text={step.say} longest={longest} band={lesson.band} turn={`${way}-${i}`} portrait={false} />
        <ReadToMe text={step.say} path={readOf(lesson.reads, step.say)} audio={audio} lang={lang} />
        {!!step.show && (
          <View style={{ height: high, justifyContent: "center", alignItems: "center" }} onLayout={(e) => {
              setRoom(e.nativeEvent.layout.width);
              setWords(e.nativeEvent.layout.y - answerAt.current);
            }}>
            {!saysItself(step.show) && (
              <View accessible accessibilityRole="image" accessibilityLabel={step.show.words} pointerEvents="none"
                style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }} />
            )}
            <Picture show={step.show} last={step.show.picture} headings={lesson.headings} big={lesson.band === "young"}
              lang={lang} room={room} high={high} />
          </View>
        )}
        </>)}
        {tight && buttons}
      </ScrollView>
      {!tight && buttons}
      {!!part && <HandsOnLesson lesson={part.lesson} buddy={buddy} lang={lang} audio={audio} onClose={close}
        // Never past steps that the child has not seen yet.
        onDone={() => back({ way, i: Math.min(i, part.at) })} />}
    </View>
  );
}
