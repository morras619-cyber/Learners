/**
 * "Show me how" for hand-written questions (language, science and the rest): Wraggies thinks aloud
 * about a fresh example and the child tries it out. The same lesson as the website (WordTutor.tsx
 * and WordAct.tsx). A tapped word goes into the sentence and Wraggies says why it fits or not. There
 * is no score, nothing is sent or stored, and "Next" is never locked: a child may look only.
 */
import React, { useMemo, useReducer } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import BuddyPortrait from "./BuddyPortrait";
import { buddies } from "./mascotAssets";
import LessonFrame, { LessonButton, Say, Steps } from "./sceneParts/LessonFrame";
import { BOLD, INK, Pop, TEAL } from "./sceneParts/kit";
const { WORDS_START, afterWords, playableWords } = require("./sceneParts/lessonState.cjs");

/** One line on the board; [square brackets] light up a part. */
function BoardLine({ text, longest }) {
  const size = longest > 34 ? 19 : longest > 16 ? 23 : 30;
  return (
    <Text style={[s.line, { fontSize: size, lineHeight: size * 1.35 }]}>
      {text.split(/(\[[^\]]*\])/).map((part, i) =>
        part.startsWith("[") ? <Text key={i} style={s.lit}>{part.slice(1, -1)}</Text> : part,
      )}
    </Text>
  );
}

function Card({ card, onPress, look, size, left = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={card.text}
      accessibilityState={{ selected: !!look }}
      onPress={onPress}
      style={({ pressed }) => [s.card, style, look === "fits" && s.fits, look === "aside" && s.aside, pressed && { opacity: 0.7 }]}
    >
      {!!card.emoji && <Text accessible={false} maxFontSizeMultiplier={1.2} style={s.emoji}>{card.emoji}</Text>}
      <Text style={[s.cardText, { fontSize: size, lineHeight: size * 1.25, textAlign: left ? "left" : "center" }]}>
        {card.text}
      </Text>
    </Pressable>
  );
}

/** The one small thing to do in a step. */
function Act({ act, state, tap, narrow, small }) {
  const { cards } = act;
  const look = (k) =>
    !state.tapped.includes(k) ? "" : cards[k].fits ? "fits" : k === state.now ? "" : "aside";
  if (act.kind === "order") {
    const short = cards.every((c) => c.text.length <= 9);
    const many = short ? s.wrap : { gap: 8 };
    return (
      <View style={{ gap: 8 }}>
        <View style={[s.placed, many]}>
          {state.placed.map((k, i) => (
            <Pop key={k} style={s.put}>
              <Text style={[s.cardText, { fontSize: short ? 23 : 17, lineHeight: short ? 29 : 22 }]}>
                {short ? cards[k].text : `${i + 1}. ${cards[k].text}`}
              </Text>
            </Pop>
          ))}
        </View>
        <View style={many}>
          {cards.map((c, k) =>
            state.placed.includes(k) ? null : (
              <Card key={k} card={c} onPress={() => tap(k)} size={short ? 23 : 17} left={!short}
                style={short && { minWidth: 62 }} />
            ),
          )}
        </View>
      </View>
    );
  }
  if (act.kind === "text")
    return (
      <View style={s.story}>
        {cards.map((c, k) => (
          <Card key={k} card={c} onPress={() => tap(k)} look={look(k)} size={19} left style={s.sentence} />
        ))}
      </View>
    );
  const [before, rest] = act.frame?.split("___") ?? [];
  const longest = Math.max(...cards.map((c) => c.text.length));
  const across = longest > 14 || narrow ? 1 : cards.length === 3 && longest <= (small ? 5 : 6) ? 3 : 2;
  return (
    <View style={{ gap: 8 }}>
      {!!act.frame && (
        <Text style={s.frame}>
          {before}
          <Text style={[s.gap, state.now !== null && s.lit]}>
            {state.now === null ? "\u00a0".repeat(8) : cards[state.now].text}
          </Text>
          {/* The full stop never stands alone on a line. */}
          {/^[.,!?]/.test(rest ?? "") ? "\u2060" : ""}
          {rest}
        </Text>
      )}
      <View style={[s.wrap, { gap: 0, marginHorizontal: -4 }]}>
        {cards.map((c, k) => (
          <View key={k} style={{ width: `${100 / across}%`, padding: 4 }}>
            <Card card={c} onPress={() => tap(k)} look={look(k)} size={longest > 14 ? 19 : 23} style={{ flex: 1 }} />
          </View>
        ))}
      </View>
    </View>
  );
}

export default function WordLesson({ lesson: sent, buddy, lang = 0, onClose }) {
  const { fontScale, width } = useWindowDimensions();
  const lesson = useMemo(() => playableWords(sent), [sent]);
  const [state, send] = useReducer((old, event) => afterWords(lesson, old, event), WORDS_START);
  if (!lesson) return null;
  const { way, i } = state;
  const steps = lesson.ways[way];
  const step = steps[i];
  const last = i === steps.length - 1;
  const w = lesson.words;
  // The small text stays in sight while the child weighs the answers against it.
  const read = step.act?.kind === "try" && steps.slice(0, i).find((x) => x.act?.kind === "text");
  // Words only: the one who says them stands big on the empty page. Grade 7 stays plain.
  const alone = !step.act && !step.show && !step.emoji && lesson.band !== "older";
  const ready = !step.act || state.found;
  const turn = `${way}-${i}-${state.reply ?? ""}-${state.placed.length}`;
  const speak = lesson.language === "af" ? "af-ZA" : "en-ZA";
  const longest = Math.max(0, ...(step.show ?? []).map((x) => x.length));
  return (
    <LessonFrame
      band={lesson.band}
      heading={w.example}
      prompt={lesson.prompt}
      close={w.close}
      turn={turn}
      place={`${way}-${i}`}
      lang={lang}
      onClose={() => onClose()}
      language={speak}
      footer={
        <>
          {last && lesson.ways.length > 1 && (
            <View style={s.row}>
              <LessonButton label={way ? w.firstWay : w.anotherWay} onPress={() => send({ type: "otherWay" })} />
            </View>
          )}
          <View style={s.row}>
            {last ? (
              <>
                <LessonButton label={w.again} onPress={() => send({ type: "again" })} />
                <LessonButton main label={w.done} onPress={() => onClose(step.say)} />
              </>
            ) : (
              <>
                {i > 0 && <LessonButton narrow icon="arrow-back" label={w.back} onPress={() => send({ type: "back" })} />}
                <LessonButton main={ready} icon="arrow-forward" label={w.next} onPress={() => send({ type: "next" })} />
              </>
            )}
          </View>
        </>
      }
    >
      {() => (
        <>
          <Steps i={i} n={steps.length} part="" count={step.count} />
          <Say text={state.reply ?? step.say} band={lesson.band} language={speak}
            turn={turn} buddy={last ? buddy : undefined} portrait={!alone} />
          {(!!step.show || !!step.emoji) && (
            <View accessible accessibilityLanguage={speak} style={[s.board, !step.act && { flexGrow: 1 }]}
              accessibilityLabel={(step.show ?? []).join(". ").replace(/[[\]]/g, "")}>
              {!!step.emoji && <Text maxFontSizeMultiplier={1.2} style={{ fontSize: 60, lineHeight: 74 }}>{step.emoji}</Text>}
              {(step.show ?? []).map((x, k) => <BoardLine key={k} text={x} longest={longest} />)}
            </View>
          )}
          {read && (
            <Text accessibilityLanguage={speak} style={s.read}>{read.act.cards.map((c) => c.text).join(" ")}</Text>
          )}
          {step.act ? (
            <View style={s.work}>
              <Act key={`${way}-${i}`} act={step.act} state={state} narrow={fontScale > 1.5} small={width < 360} tap={(k) => send({ type: "card", k })} />
            </View>
          ) : (
            alone && (
              <View style={s.work}>
                <BuddyPortrait buddy={last ? buddy : buddies.lion} style={s.big} />
              </View>
            )
          )}
        </>
      )}
    </LessonFrame>
  );
}

const s = StyleSheet.create({
  work: { flexGrow: 1, justifyContent: "center", paddingVertical: 4 },
  big: { width: 170, height: 195, alignSelf: "center" },
  row: { flexDirection: "row", gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "stretch", gap: 10 },
  board: {
    minHeight: 120, alignItems: "center", justifyContent: "center", gap: 10, padding: 14, borderRadius: 22,
    borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white",
  },
  line: { fontFamily: BOLD, color: INK, textAlign: "center" },
  lit: { backgroundColor: "#fef08a", color: "#09090b" },
  frame: {
    fontFamily: BOLD, fontSize: 23, lineHeight: 34, color: INK, textAlign: "center", borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: "white", overflow: "hidden",
  },
  gap: { textDecorationLine: "underline", textDecorationColor: TEAL },
  read: {
    fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 23, color: INK, borderRadius: 16,
    paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#fffdf8", overflow: "hidden",
  },
  card: {
    minHeight: 54, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16,
    borderWidth: 2, borderBottomWidth: 4, borderColor: "#d9d4ec", backgroundColor: "white",
  },
  cardText: { fontFamily: BOLD, color: INK },
  emoji: { fontSize: 42, lineHeight: 52, textAlign: "center" },
  fits: { backgroundColor: "#fef9c3", borderColor: TEAL, borderWidth: 3, borderBottomWidth: 4 },
  aside: { opacity: 0.6, borderStyle: "dashed", borderBottomWidth: 2 },
  story: { gap: 8, padding: 10, borderRadius: 20, backgroundColor: "white" },
  sentence: { minHeight: 48, borderWidth: 1.5, borderBottomWidth: 1.5, borderRadius: 12 },
  placed: {
    minHeight: 56, padding: 8, borderRadius: 18, borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white",
  },
  put: { borderRadius: 10, backgroundColor: "#fef9c3", paddingHorizontal: 9, paddingVertical: 4 },
});
