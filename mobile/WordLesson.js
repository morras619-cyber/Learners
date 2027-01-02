/**
 * "Show me how" for hand-written questions (language, science and the rest): Wraggies thinks aloud
 * about a fresh example and the child tries it out. The same lesson as the website (WordTutor.tsx
 * and WordAct.tsx). A tapped word goes into the sentence and Wraggies says why it fits or not. There
 * is no score, nothing is sent or stored, and "Next" is never locked: a child may look only.
 */
import React, { useMemo, useReducer } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import ReadToMe from "./ReadToMe";
import BuddyPortrait from "./BuddyPortrait";
import { buddies } from "./mascotAssets";
import LessonFrame, { LessonButton, Say, Steps, useRest } from "./sceneParts/LessonFrame";
import { useSketch } from "./SketchParts";
import { BOLD, INK, Pop, range, TEAL } from "./sceneParts/kit";
const { readOf } = require("./readPlayer.cjs");
const { WORDS_START, afterWords, cardSign, pairsOver, playableWords, spoken } = require("./sceneParts/lessonState.cjs");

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

/** `now`: the card Wraggies talks about; it has the thick edge. */
function Card({ card, onPress, look, now = false, size, left = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={card.text}
      accessibilityState={{ selected: !!look }}
      onPress={onPress}
      style={({ pressed }) => [s.card, style, look && s[look], now && s.now, pressed && { opacity: 0.7 }]}
    >
      {/* A tick or a cross, so that colour is never the only clue; the words say it too. */}
      {!!cardSign(card, !!look || now) && (
        <View pointerEvents="none" style={s.sign}>
          <Text accessible={false} allowFontScaling={false} style={s.signText}>{cardSign(card, true)}</Text>
        </View>
      )}
      {!!card.emoji && <Text accessible={false} maxFontSizeMultiplier={1.2} style={s.emoji}>{card.emoji}</Text>}
      <Text style={[s.cardText, { fontSize: size, lineHeight: size * 1.25, textAlign: left ? "left" : "center" }]}>
        {card.text}
      </Text>
    </Pressable>
  );
}

/** The one small thing to do in a step. */
function Act({ act, state, tap, narrow }) {
  const { cards } = act;
  const look = (k) => {
    const { mark, fits } = cards[k];
    if (!state.tapped.includes(k)) return "";
    return mark === "no" ? "marked" : mark === "yes" || fits ? "fits" : k === state.now ? "" : "aside";
  };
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
          <Card key={k} card={c} onPress={() => tap(k)} look={look(k)} now={k === state.now} size={19} left style={s.sentence} />
        ))}
      </View>
    );
  const [before, rest] = act.frame?.split("___") ?? [];
  const longest = Math.max(...cards.map((c) => c.text.length));
  const across = longest > 14 || narrow ? 1 : cards.length === 3 && longest <= 5 ? 3 : 2;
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
            <Card card={c} onPress={() => tap(k)} look={look(k)} now={k === state.now} size={longest > 14 ? 19 : 23} style={{ flex: 1 }} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** The question's own hint. */
const Clue = ({ text, language }) => (
  <View accessible accessibilityLabel={text} accessibilityLanguage={language} style={s.clue}>
    <Ionicons name="bulb" allowFontScaling={false} size={22} color="#b7791f" />
    <Text maxFontSizeMultiplier={1.5} style={s.clueText}>{text}</Text>
  </View>
);
const Choice = ({ text, onPress, style }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={spoken(text)} onPress={onPress}
    style={({ pressed }) => [s.choice, style, pressed && { opacity: 0.7 }]}>
    <Text maxFontSizeMultiplier={1.6} style={s.choiceText}>{text}</Text>
  </Pressable>
);
/** The ones the child kept, or the pairs that were made. */
const Kept = ({ title, lines }) => (
  <View accessible accessibilityLiveRegion="polite" accessibilityLabel={[title, ...lines.map((x) => x.name)].join(" ")} style={s.kept}>
    <Text style={s.choiceText}>{title}</Text>
    {lines.map((x, k) => <Text key={k} style={s.choiceText}>{x.text}</Text>)}
  </View>
);

/**
 * "Use your clue": the child holds the clue next to one answer at a time and decides. Nothing here
 * knows which answer is right.
 */
function Judge({ act, state, send, language }) {
  const rested = useRest((type, k) => send({ type, k }));
  const { items, partners } = act;
  const { at, kept, mine, pairs } = state;
  if (partners) {
    // Fewer partners after each pair, as with real cards. Nothing says whether a pair is right.
    const side = mine === null ? 0 : 1;
    const texts = mine === null ? items.map((x) => x.text) : partners;
    return (
      <View style={{ gap: 8 }}>
        <Clue text={act.clue} language={language} />
        {mine !== null && (
          <Pop><Text accessibilityLiveRegion="polite" style={s.mine}>{items[mine].text}</Text></Pop>
        )}
        {pairsOver(act, pairs) ? (
          <Kept title={act.kept} lines={pairs.map(([a, b]) => `${items[a].text} – ${partners[b]}`).map((text) => ({ text, name: `${text}.` }))} />
        ) : (
          texts.map((text, k) =>
            pairs.some((p) => p[side] === k) ? null : (
              <Choice key={`${side}-${k}`} text={text} onPress={() => rested("pair", k)} />
            ),
          )
        )}
      </View>
    );
  }
  const item = items[at];
  return (
    <View style={{ gap: 8 }}>
      {!!act.about && (!!item || kept.length < 2) && (
        <Text accessibilityLabel={spoken(act.about)} style={[s.choiceText, { paddingHorizontal: 4 }]}>{act.about}</Text>
      )}
      <Clue text={act.clue} language={language} />
      {item ? (
        <Pop key={at}>
          <View accessible accessibilityLiveRegion="polite" accessibilityLabel={spoken(item.text)} style={s.item}>
            {!!item.emoji && <Text maxFontSizeMultiplier={1.2} style={s.emoji}>{item.emoji}</Text>}
            {!item.hideText && <Text style={s.itemText}>{item.text}</Text>}
          </View>
        </Pop>
      ) : (
        kept.length > 0 && (
          <Kept title={act.kept} lines={kept.map((k) => ({
            text: `${items[k].emoji ?? "•"} ${items[k].hideText ? "" : items[k].text}`, name: `${items[k].text}.`,
          }))} />
        )
      )}
      {!!item && (
        <View style={{ flexDirection: "row", gap: 8 }}>
          {range(act.buttons.length).map((k) => (
            <Choice key={k} text={act.buttons[k].text} onPress={() => rested("decide", k)} style={{ flex: 1, paddingHorizontal: 4 }} />
          ))}
        </View>
      )}
    </View>
  );
}

export default function WordLesson({ lesson: sent, buddy, lang = 0, audio, onWay, onClose }) {
  const { fontScale } = useWindowDimensions();
  const lesson = useMemo(() => playableWords(sent), [sent]);
  const [state, send] = useReducer((old, event) => afterWords(lesson, old, event), WORDS_START);
  const ownShows = !!useSketch();
  if (!lesson) return null;
  const { way, i } = state;
  const steps = lesson.ways[way];
  const step = steps[i];
  const last = i === steps.length - 1;
  // The child's own animal shows, all the way; with the intelligent home off the lion does.
  const shows = ownShows || last ? buddy : buddies.lion;
  const w = lesson.words;
  // The small text stays in sight while the child weighs the answers against it.
  const read = step.act?.kind === "try" && steps.slice(0, i).find((x) => x.act?.kind === "text");
  // Words only: the one who says them stands big on the empty page. Grade 7 stays plain.
  const alone = !step.act && !step.show && !step.emoji && !step.clue && lesson.band !== "older";
  const ready = !step.act || state.found;
  const judging = `${state.at}-${state.mine}-${state.pairs.length}`;
  const turn = `${way}-${i}-${state.reply ?? ""}-${state.placed.length}-${judging}`;
  const speak = lesson.language === "af" ? "af-ZA" : "en-ZA";
  // With something to do under it, the board is small.
  const longest = step.act ? 99 : Math.max(0, ...(step.show ?? []).map((x) => x.length));
  return (
    <LessonFrame
      band={lesson.band}
      heading={lesson.own ? w.title : w.example}
      prompt={lesson.prompt}
      close={w.close}
      turn={turn}
      place={`${way}-${i}-${judging}`}
      lang={lang}
      onClose={() => onClose()}
      language={speak}
      footer={
        <>
          {last && ready && lesson.ways.length > 1 && (
            <View style={s.row}>
              <LessonButton label={way ? w.firstWay : w.anotherWay} onPress={() => {
                onWay?.(!way);
                send({ type: "otherWay" });
              }} />
            </View>
          )}
          <View style={s.row}>
            {last ? (
              <>
                {(i > 0 || state.found) && <LessonButton label={w.again} onPress={() => send({ type: "again" })} />}
                {/* A clue lesson is about the child's own question: there is no first move to take along. */}
                <LessonButton main={ready} label={w.done} onPress={() => onClose(lesson.own ? undefined : step.say)} />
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
          {/* One screen only: nothing to count. */}
          {steps.length > 1 && <Steps i={i} n={steps.length} part="" count={step.count} />}
          <Say text={state.reply ?? step.say} band={lesson.band} language={speak}
            turn={turn} buddy={shows} portrait={!alone} />
          <ReadToMe text={state.reply ?? step.say} path={readOf(lesson.reads, state.reply ?? step.say)}
            audio={audio} lang={lesson.language === "af" ? 1 : 0} />
          {(!!step.show || !!step.emoji) && (
            <View accessible accessibilityLanguage={speak} style={[s.board, step.act ? s.lowBoard : { flexGrow: 1 }]}
              accessibilityLabel={(step.show ?? []).map(spoken).join(". ").replace(/[[\]]/g, "")}>
              {!!step.emoji && <Text maxFontSizeMultiplier={1.2} style={{ fontSize: 60, lineHeight: 74 }}>{step.emoji}</Text>}
              {(step.show ?? []).map((x, k) => <BoardLine key={k} text={x} longest={longest} />)}
            </View>
          )}
          {!!step.clue && <Clue text={step.clue} language={speak} />}
          {read && (
            <Text accessibilityLanguage={speak} style={s.read}>{read.act.cards.map((c) => c.text).join(" ")}</Text>
          )}
          {step.act ? (
            <View style={s.work}>
              {step.act.kind === "judge" ? (
                <Judge key={`${way}-${i}`} act={step.act} state={state} send={send} language={speak} />
              ) : (
                <Act key={`${way}-${i}`} act={step.act} state={state} narrow={fontScale > 1.5} tap={(k) => send({ type: "card", k })} />
              )}
            </View>
          ) : (
            alone && (
              <View style={s.work}>
                <BuddyPortrait buddy={shows} style={s.big} />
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
  fits: { backgroundColor: "#fef9c3", borderColor: TEAL },
  marked: { backgroundColor: "#ffedd5" },
  now: { borderColor: TEAL, borderWidth: 4, borderBottomWidth: 4 },
  sign: {
    position: "absolute", top: -9, right: -5, width: 30, height: 30, borderRadius: 15, backgroundColor: INK,
    alignItems: "center", justifyContent: "center", zIndex: 2,
  },
  signText: { fontFamily: BOLD, fontSize: 18, lineHeight: 22, color: "white" },
  lowBoard: { minHeight: 0, paddingVertical: 8, paddingHorizontal: 12, gap: 2 },
  clue: {
    flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 18, borderWidth: 1, borderColor: "#ffc83d",
    backgroundColor: "#fff8e1", paddingHorizontal: 12, paddingVertical: 7,
  },
  clueText: { flex: 1, fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 23, color: "#5c4300" },
  choice: {
    minHeight: 50, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    borderWidth: 2, borderBottomWidth: 4, borderColor: "#d9d4ec", backgroundColor: "white",
  },
  choiceText: { fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 23, color: INK, textAlign: "center" },
  item: { alignItems: "center", paddingHorizontal: 12, paddingVertical: 11, borderRadius: 18, borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white" },
  itemText: { fontFamily: BOLD, fontSize: 20, lineHeight: 26, color: INK, textAlign: "center" },
  kept: { gap: 4, padding: 11, borderRadius: 18, borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white" },
  mine: {
    fontFamily: BOLD, fontSize: 20, lineHeight: 26, color: INK, textAlign: "center", borderRadius: 14, overflow: "hidden",
    paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#fef9c3",
  },
  aside: { opacity: 0.6, borderStyle: "dashed", borderBottomWidth: 2 },
  story: { gap: 8, padding: 10, borderRadius: 20, backgroundColor: "white" },
  sentence: { minHeight: 48, borderWidth: 1.5, borderBottomWidth: 1.5, borderRadius: 12 },
  placed: {
    minHeight: 56, padding: 8, borderRadius: 18, borderWidth: 1, borderColor: "#ebe4d3", backgroundColor: "white",
  },
  put: { borderRadius: 10, backgroundColor: "#fef9c3", paddingHorizontal: 9, paddingVertical: 4 },
});
