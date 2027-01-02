/**
 * The worked solution of the child's own question on the page itself, as on the website
 * (src/components/kids/OwnSolution.tsx): the answer, with the first step right under it. The main
 * button goes on step by step, the answer stays in sight, and the way out is there at every step.
 * The steps are the same `lesson` the server sends for HandsOnLesson (contract document 02), marked
 * `solved`. Nothing here is sent, stored or marked.
 */
import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { LessonButton, Say, Steps } from "./sceneParts/LessonFrame";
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

/**
 * `leave`: the words on the way out ("Try a new one"); `own`: the question; `inside`: the page is as
 * high as the screen, so the steps scroll here and the buttons stay in sight.
 */
export default function OwnSolution({ lesson, title, own, answer, leave, onLeave, lang, audio, inside }) {
  const look = useLook(s, looks);
  const { height } = useWindowDimensions();
  const [{ way, i }, go] = useState({ way: 0, i: 0 });
  const [room, setRoom] = useState(300);
  const scroll = useRef(null);
  const answerAt = useRef(0);
  const [seen, setSeen] = useState(0);
  const [words, setWords] = useState(140);
  // At every next step: the answer at the top, with the step under it.
  useEffect(() => {
    if (way || i) scroll.current?.scrollTo?.({ y: answerAt.current, animated: false });
  }, [way, i]);
  const steps = lesson.ways[way];
  const step = steps[i];
  const last = i === steps.length - 1;
  const w = lesson.words;
  const longest = Math.max(...lesson.ways.flat().map((x) => x.say.length));
  const otherWay = lesson.ways.length > 1 && (last || (!way && i >= (lesson.wayFrom ?? Infinity)));
  // The picture gets the room that the answer and the words leave. Without a page of its own: the same
  // height at every step, so that the page does not jump.
  const left = inside && seen ? seen - words : height - 390;
  const high = Math.max(inside ? 128 : 170, Math.min(380, left));
  return (
    <View style={[look.card, { gap: 8, paddingVertical: 10 }, inside && { flex: 1 }]}>
      <ScrollView ref={scroll} onLayout={(e) => setSeen(e.nativeEvent.layout.height)} style={inside && { flex: 1 }} contentContainerStyle={{ gap: 8 }}>
        {!!own && <Words text={own} size={18} />}
        <View accessible accessibilityRole="header" accessibilityLabel={`${title} ${answer}`}
          onLayout={(e) => { answerAt.current = e.nativeEvent.layout.y; }}>
          <Words text={`${title} ${answer}`} size={18} />
        </View>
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
      </ScrollView>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {i > 0 && <LessonButton narrow icon="arrow-back" label={w.back} onPress={() => go({ way, i: i - 1 })} />}
        {last ? (
          <LessonButton main label={leave} onPress={onLeave} />
        ) : (
          <LessonButton main label={lang ? "Volgende stap" : "Next step"} onPress={() => go({ way, i: i + 1 })} />
        )}
      </View>
      {(otherWay || !last) && (
        <View style={{ flexDirection: "row", gap: 10 }}>
          {otherWay && <LessonButton label={way ? w.firstWay : w.anotherWay} onPress={() => go({ way: 1 - way, i: 0 })} />}
          {!last && <LessonButton label={leave} onPress={onLeave} />}
        </View>
      )}
    </View>
  );
}
