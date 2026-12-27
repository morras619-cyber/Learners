/**
 * The parts of the parent area's screens (LE8.01, LE8.33): text, cards, links, menus and the light
 * pictures of the website's dashboard, drawn with plain views (no chart library). Every picture is
 * hidden from screen readers and said in words with its numbers, and reads without colour. Every
 * touch target is at least 48 high.
 */
import React, { createContext, useContext, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
const {
  SIGN,
  answerBars,
  answerLines,
  namedLines,
  storyBars,
  storyText,
  asks,
  asksParent,
  showsNext,
  nextText,
  shortDay,
  stepsOf,
  stepsText,
} = require("./parentView.cjs");

/** { lang: 0 | 1, w: the words, wide, open(name, params) } */
export const Parent = createContext(null);
export const useParent = () => useContext(Parent);

const C = {
  ink: "#18181B",
  soft: "#3F3F46",
  line: "#D5E0DE",
  /** Not there yet, or not known: a dashed line, as on the website. */
  open: "#71717A",
  link: "#105B56",
  /** One colour, one meaning, as on the website: teal is "alone", light teal "with help". */
  teal: "#105B56",
  light: "#CFE3E0",
};
const TILE = {
  alone: { backgroundColor: C.teal, color: "#FFFFFF" },
  learning: { backgroundColor: "#4A8FC7", color: "#0C1A24" },
  needs: { backgroundColor: "#E8A33D", color: "#1B2B2A" },
  unknown: {
    backgroundColor: "#FFFFFF",
    color: C.ink,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: C.open,
  },
};
/** A picture whose words stand next to it. */
const picture = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
};

/** kind: "h1" | "h2" | "h3" | "small" | "strong"; plain text without one. */
export function T({ kind, style, children, ...props }) {
  const { lang } = useParent();
  const heading = kind === "h1" || kind === "h2" || kind === "h3";
  return (
    <Text
      accessibilityRole={heading ? "header" : undefined}
      accessibilityLanguage={lang ? "af-ZA" : "en-ZA"}
      style={[s.text, kind && s[kind], style]}
      {...props}
    >
      {children}
    </Text>
  );
}
export function Card({ title, urgent = false, children, style, testID }) {
  return (
    <View testID={testID} style={[s.card, urgent && s.urgent, style]}>
      {title ? <T kind="h2">{title}</T> : null}
      {children}
    </View>
  );
}
/** Side by side on a tablet, under each other on a phone. */
export function Columns({ children }) {
  const { wide } = useParent();
  return (
    <View style={wide ? s.columns : s.stack}>
      {React.Children.toArray(children).map((child) => (
        <View key={child.key} style={wide ? s.column : null}>
          {child}
        </View>
      ))}
    </View>
  );
}
/** `name`: what a screen reader says, where the label alone is too short. */
export function Go({ label, name, hint, onPress, plain = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [plain ? s.plainLink : s.go, pressed && s.pressed]}
    >
      <T kind={plain ? "link" : "strong"} style={s.shrink}>
        {label}
      </T>
      {!plain && (
        <Text {...picture} style={s.arrow}>
          ›
        </Text>
      )}
    </Pressable>
  );
}
export const Bullets = ({ items }) =>
  items.map((x, i) => (
    <View key={i} style={s.bullet}>
      <Text {...picture} style={s.text}>
        •
      </Text>
      <T style={s.shrink}>{x}</T>
    </View>
  ));

/** One choice, folded away: the chosen one shows, the others open under it. */
export function Menu({ label, options, onChoose }) {
  const [open, setOpen] = useState(false);
  const { w } = useParent();
  const chosen = options.find((o) => o.on);
  return (
    <View style={s.menu}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${chosen?.name}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={s.menuTop}
      >
        <View style={s.shrink}>
          <T kind="small">{label}</T>
          <T kind="strong" numberOfLines={1}>
            {chosen?.name}
          </T>
        </View>
        <Text {...picture} style={s.arrow}>
          {open ? "▴" : "▾"}
        </Text>
      </Pressable>
      {open &&
        options.map((o) => (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityState={{ selected: o.on }}
            accessibilityLabel={o.on ? `${o.name}, ${w.own.chosen}` : o.name}
            onPress={() => {
              setOpen(false);
              if (!o.on) onChoose(o.key);
            }}
            style={s.option}
          >
            <T kind={o.on ? "strong" : "link"}>{o.name}</T>
          </Pressable>
        ))}
    </View>
  );
}
/** Something the parent opens when they want it. */
export function Fold({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={s.fold}
      >
        <T kind="link" style={s.shrink}>
          {label}
        </T>
        <Text {...picture} style={s.arrow}>
          {open ? "▴" : "▾"}
        </Text>
      </Pressable>
      {open && <View style={s.stack}>{children}</View>}
    </View>
  );
}

export function Sign({ group }) {
  const { color, ...tile } = TILE[group];
  return (
    <View {...picture} style={[s.sign, tile]}>
      <Text style={[s.signText, { color }]}>{SIGN[group]}</Text>
    </View>
  );
}

// ─── The dashboard's pictures ───

/** One finished test: a column that is full at full marks. No line, no arrow, no average. */
export function TestColumn({ t, onPress }) {
  const { w, lang } = useParent();
  const o = w.overview;
  const day = shortDay(t.day, lang);
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={o.testSays(t.subjectName, day, t.marks, t.of)}
      onPress={onPress}
      style={s.testColumn}
    >
      <T kind="strong" style={s.columnText}>
        {t.marks}/{t.of}
      </T>
      <View style={s.testBox}>
        <View style={{ flex: t.of - t.marks }} />
        <View style={{ flex: t.marks, backgroundColor: C.teal }} />
      </View>
      <T kind="small" style={s.columnText}>
        {day}
      </T>
    </Pressable>
  );
}

const stepNames = (o) => [o.steps.before, o.steps.now, o.steps.later];
export function StepHeads() {
  const { w } = useParent();
  return (
    <View {...picture} style={s.steps}>
      {stepNames(w.overview).map((name) => (
        <T key={name} kind="small" style={s.stepHead}>
          {name}
        </T>
      ))}
    </View>
  );
}
/** One skill on its steps: a filled stop is seen, an open one is not there yet. */
export function StepsRow({ x, nickname }) {
  const { w, lang } = useParent();
  const stops = stepsOf(x);
  return (
    <View
      accessible
      accessibilityLabel={stepsText(x, nickname, w, lang)}
      style={s.gain}
    >
      <T kind="strong">{x.title}</T>
      <View style={s.steps}>
        {stops.map((stop, i) => (
          <View key={stop.id} style={s.step}>
            <View style={s.stopRow}>
              <View
                style={[s.track, i > 0 && (i === 1 || stop.seen ? s.trackSeen : s.trackOpen)]}
              />
              <View style={[s.stop, stop.seen ? s.stopSeen : i === 0 ? s.stopFirst : s.stopOpen]}>
                <Text style={s.stopText}>{stop.seen ? "✓" : ""}</Text>
              </View>
              <View
                style={[
                  s.track,
                  i < 2 && (stops[i + 1].seen || i === 0 ? s.trackSeen : s.trackOpen),
                ]}
              />
            </View>
            <T kind="small">{stop.day ? shortDay(stop.day, lang) : " "}</T>
          </View>
        ))}
      </View>
    </View>
  );
}
/** One equal square for each topic or skill: no group looks bigger than it is. */
export const Squares = ({ parts }) => (
  <View {...picture} style={s.squares}>
    {parts.flatMap((p) =>
      Array.from({ length: p.count }, (_, i) => <Sign key={`${p.group}${i}`} group={p.group} />),
    )}
  </View>
);

/**
 * The questions of each day of a week (or week of a month): alone, and with help on top. The words
 * under it, and the sentences for a screen reader, come from the server (parent story).
 */
export function StoryBars({ story, small = false }) {
  const tall = small ? 48 : 104;
  return (
    <View accessible accessibilityLabel={storyText(story).join(". ")} style={{ gap: 6 }}>
      <View {...picture} style={s.days}>
        {storyBars(story).map((b, i) => (
          <View key={i} style={s.day}>
            {b.all > 0 && !small && <T kind="strong">{b.all}</T>}
            {b.helped > 0 && (
              <View style={[s.dayBar, s.dayHelp, { height: Math.max(4, tall * b.h) }]} />
            )}
            {b.alone > 0 && (
              <View
                style={[
                  s.dayBar,
                  { height: Math.max(4, tall * b.a), backgroundColor: C.teal },
                  b.helped > 0 && { marginTop: 2, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
                ]}
              />
            )}
            <View style={[s.dayLine, b.ahead && { borderStyle: "dashed" }]} />
            <T kind="small" style={[s.dayName, b.now && s.dayNow]} numberOfLines={1}>
              {b.label}
            </T>
          </View>
        ))}
      </View>
      <View {...picture} style={s.key}>
        {["alone", "helped"]
          .filter((k) => story.bars.some((b) => b[k] > 0))
          .map((k) => (
            <View key={k} style={s.key}>
              <View style={[s.keyDot, k === "alone" ? { backgroundColor: C.teal } : s.dayHelp]} />
              <T kind="small">{story.key[k]}</T>
            </View>
          ))}
      </View>
    </View>
  );
}
const Mark = ({ id, judged }) => (
  <View
    {...picture}
    style={[s.mark, judged ? { backgroundColor: id === "well" ? C.teal : "#E8A33D" } : s.markFact]}
  >
    <Text style={[s.signText, { color: judged && id === "well" ? "#FFFFFF" : C.ink }]}>
      {judged ? (id === "well" ? "✓" : "✎") : "•"}
    </Text>
  </View>
);
/** What went well and what needed help, by name: two of each at most. */
export const Named = ({ story }) =>
  story.named.map((n) => (
    <View key={n.id} style={s.bullet}>
      <Mark id={n.id} judged={n.judged} />
      <View style={s.shrink}>
        <T kind="h3">{n.heading}</T>
        {n.items.map((x) => (
          <View key={x.title} style={{ paddingBottom: 4 }}>
            <T>{x.title}</T>
            <T kind="small">{x.say}</T>
          </View>
        ))}
      </View>
    </View>
  ));
/** The same in one line each, on a child's card. */
export const NamedShort = ({ story }) =>
  namedLines(story).map((n) => (
    <View key={n.id} style={s.bullet}>
      <Mark id={n.id} judged={n.judged} />
      <T style={s.shrink}>
        <T kind="strong">{n.heading}: </T>
        {n.text}
      </T>
    </View>
  ));
/** The bars of a week or month in a card, with what they were about. */
export function Story({ story, title }) {
  return (
    <Card title={title ?? story.title} testID="work">
      <T>{story.questions ?? story.none}</T>
      {story.questions && <StoryBars story={story} />}
      {story.named.length > 0 && (
        <View style={s.under}>
          {story.soFar && <T kind="small">{story.soFar}</T>}
          <Named story={story} />
        </View>
      )}
    </Card>
  );
}
/** "How is my child?" first: the plain answer, then what comes next. */
export function Answer({ d }) {
  const { w, lang } = useParent();
  const [first, ...more] = answerLines(d.answer);
  return (
    <Card testID="answer">
      {first && <T kind="h2" accessibilityRole="text">{first}</T>}
      {more.map((x) => (
        <T key={x}>{x}</T>
      ))}
      <ForAll d={d} />
      {!asksParent(d.youCan) && (
        <View testID="msg-you" style={s.stack}>
          <T kind="h3">{w.progress.youTitle}</T>
          <Asks d={d} />
        </View>
      )}
      {showsNext(d) && (
        <View style={s.under}>
          <T kind="h3">{w.progress.nextTitle}</T>
          <T>{nextText(d.next, d.child.nickname, w, lang)}</T>
          {d.next.why ? <T kind="small">{d.next.why}</T> : null}
        </View>
      )}
    </Card>
  );
}

/**
 * One subject's squares: one for each topic or skill, with the sign of its group. `soFar`: also how much of
 * the year's topics was practised at all.
 */
export function StatusBar({ bar, soFar }) {
  const { w } = useParent();
  const practised = soFar ? w.overview.practised(bar.practised.done, bar.practised.of) : null;
  return (
    <View
      accessible
      accessibilityLabel={`${bar.name}. ${practised ? `${practised}. ` : ""}${bar.parts.map((p) => `${w.progress.group[p.group]}: ${p.count}`).join(", ")}`}
    >
      <T>{bar.name}</T>
      {practised && <T kind="small">{practised}</T>}
      <Squares parts={bar.parts} />
    </View>
  );
}
/** Answers alone and answers with help, one bar each on the same scale. */
export function AnswerBars({ answers }) {
  const { w } = useParent();
  const p = w.progress;
  return (
    <View style={s.stack}>
      {answerBars(answers).map((b) => (
        <View key={b.id}>
          <T>
            <T kind="strong">{b.id === "own" ? p.alone : p.helped}: </T>
            {p.right(b.right, b.of)}
          </T>
          {b.of > 0 && (
            <View {...picture} style={s.answers}>
              {b.full > 0 && (
                <View
                  style={{ flex: b.full, backgroundColor: b.id === "own" ? C.teal : "#8FB8B2" }}
                />
              )}
              {b.empty > 0 && <View style={[s.notYet, { flex: b.empty }]} />}
              {b.rest > 0 && <View style={{ flex: b.rest }} />}
            </View>
          )}
        </View>
      ))}
      {(answers.kinds?.shown ?? []).map((x) => (
        <T key={x}>{x}</T>
      ))}
      {answers.after ? <T>{answers.after}</T> : null}
      {answers.note ? <T kind="small">{answers.note}</T> : null}
    </View>
  );
}
/** What the full and empty bars mean. */
export function BarKey() {
  const { key } = useParent().w.progress;
  return (
    <View style={s.key}>
      <View {...picture} style={[s.keyBox, { backgroundColor: C.teal }]} />
      <T kind="small">{key.right}</T>
      <View {...picture} style={[s.keyBox, s.notYet]} />
      <T kind="small">{key.notYet}</T>
    </View>
  );
}
/** The answers of a period, what the bars mean, and what they do not say. */
export function Answers({ answers }) {
  const { w } = useParent();
  const p = w.progress;
  return (
    <Card title={p.answers}>
      <AnswerBars answers={answers} />
      <BarKey />
      <Fold label={p.how}>
        <T kind="small">{p.answersNote}</T>
        {(answers.kinds?.folded ?? []).map((x) => (
          <T key={x} kind="small">
            {`\u2022 ${x}`}
          </T>
        ))}
      </Fold>
    </Card>
  );
}
/** Why some numbers are lower than before: only where one is (an older server sends nothing). */
export function CountedChange({ of }) {
  return of ? (
    <Fold label={of.title}>
      <T kind="small">{of.text}</T>
    </Fold>
  ) : null;
}

// ─── The messages ───

/** Said on a box that is about every subject while one subject is chosen. */
export function ForAll({ d }) {
  const { w } = useParent();
  return d.filter?.subject ? <T kind="small">{w.overview.allSubjects}</T> : null;
}
function Asks({ d }) {
  const { w, open } = useParent();
  return asks(d, w).map((x, i) => (
    <View key={i} style={{ gap: 6 }}>
      <T>{x.text}</T>
      {x.status && <T>{x.status}</T>}
      {x.link && <Go label={x.link.text} onPress={() => open(x.link.to, x.link.params)} />}
    </View>
  ));
}
/** What comes next; with `withYou` also what the parent can do, when nothing is asked of them. */
export function WhatNext({ d, withYou = false }) {
  const { w, lang } = useParent();
  return (
    <Card title={w.progress.nextTitle}>
      <ForAll d={d} />
      <T>{nextText(d.next, d.child.nickname, w, lang)}</T>
      {d.next.why ? <T kind="small">{d.next.why}</T> : null}
      {withYou && (
        <View testID="msg-you" style={s.under}>
          <T kind="h2">{w.progress.youTitle}</T>
          <Asks d={d} />
        </View>
      )}
    </Card>
  );
}
/** Every request, none of them hidden by a filter. */
export function WhatYouCanDo({ d }) {
  const { w } = useParent();
  return (
    <Card title={w.progress.youTitle} urgent={asksParent(d.youCan)} testID="msg-you">
      <ForAll d={d} />
      <Asks d={d} />
    </Card>
  );
}
/** Lessons, and what the child showed alone before and after them. Never "because of". */
export function Teaching({ lessons, journeys, none, nickname }) {
  const { w, lang } = useParent();
  const p = w.progress;
  return (
    <Card title={p.taughtTitle}>
      {lessons.length + journeys.length === 0 && none ? <T>{none}</T> : null}
      {journeys.map((j, i) => (
        <View key={`j${i}`} style={s.quiet}>
          <T kind="strong">
            {j.title} ({w.box.journey.label[j.label] ?? j.label})
          </T>
          <T>{j.status}</T>
        </View>
      ))}
      {lessons.map((l) => (
        <View key={`${l.title}-${l.day}`} style={s.quiet}>
          <T kind="strong">{p.taught(l.title, shortDay(l.day, lang))}</T>
          <T>
            {p.before} {p.right(l.before.right, l.before.of)}.
          </T>
          <T>
            {p.after} {p.right(l.after.right, l.after.of)}.
          </T>
          <T>
            {l.mixed ? p.mixed : p.verdict[l.verdict](nickname)}
            {!l.mixed && l.stillRight ? ` ${p.laterGood}` : ""}
          </T>
        </View>
      ))}
    </Card>
  );
}

export const s = StyleSheet.create({
  text: { fontFamily: "NunitoSans_400Regular", fontSize: 16, lineHeight: 23, color: C.ink },
  h1: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 24, lineHeight: 31 },
  h2: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 19, lineHeight: 26 },
  h3: { fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: "NunitoSans_700Bold" },
  small: { fontSize: 14, lineHeight: 20, color: C.soft },
  link: { color: C.link, textDecorationLine: "underline" },
  shrink: { flexShrink: 1 },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  urgent: { backgroundColor: "#FFF6E3", borderColor: "#C98316" },
  quiet: { backgroundColor: "#FAFAFA", borderRadius: 10, padding: 12, gap: 4 },
  stack: { gap: 12 },
  columns: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  column: { flex: 1, minWidth: 0 },
  go: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderWidth: 1,
    borderColor: "#A9BDBA",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
  },
  plainLink: { minHeight: 48, justifyContent: "center" },
  pressed: { opacity: 0.7 },
  arrow: { fontSize: 20, color: C.soft },
  bullet: { flexDirection: "row", gap: 8 },
  menu: {
    flexGrow: 1,
    flexBasis: 140,
    borderWidth: 1,
    borderColor: "#A9BDBA",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  menuTop: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  option: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  fold: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 8 },
  sign: { width: 28, height: 28, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  signText: { fontFamily: "NunitoSans_700Bold", fontSize: 14, lineHeight: 19 },
  testColumn: { minWidth: 56, minHeight: 48, alignItems: "center", gap: 4 },
  columnText: { fontSize: 14, lineHeight: 19, textAlign: "center" },
  testBox: {
    width: 34,
    height: 84,
    borderWidth: 2,
    borderColor: C.teal,
    borderRadius: 5,
    overflow: "hidden",
  },
  steps: { flexDirection: "row" },
  stepHead: { flex: 1, textAlign: "center" },
  under: { gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  gain: { gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  step: { flex: 1, alignItems: "center" },
  stopRow: { flexDirection: "row", alignItems: "center", width: "100%" },
  track: { flex: 1, height: 4 },
  trackSeen: { backgroundColor: C.teal },
  trackOpen: { height: 0, borderTopWidth: 2, borderStyle: "dashed", borderColor: C.open },
  stop: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  stopSeen: { backgroundColor: C.teal },
  stopFirst: { borderWidth: 2, borderColor: C.teal, backgroundColor: "#FFFFFF" },
  stopOpen: { borderWidth: 2, borderStyle: "dashed", borderColor: C.open, backgroundColor: "#FFFFFF" },
  stopText: { color: "#FFFFFF", fontFamily: "NunitoSans_700Bold", fontSize: 14 },
  squares: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 6 },
  days: { flexDirection: "row", alignItems: "flex-end" },
  day: { flex: 1, minWidth: 0, alignItems: "center" },
  dayBar: {
    width: "70%",
    maxWidth: 28,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  dayHelp: { backgroundColor: C.light, borderWidth: 1, borderColor: C.teal },
  dayLine: { width: "100%", height: 0, borderTopWidth: 1, borderColor: "#5F7774" },
  dayName: { fontSize: 13, paddingTop: 2 },
  dayNow: { fontFamily: "NunitoSans_700Bold", color: C.ink },
  keyDot: { width: 14, height: 14, borderRadius: 3 },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  markFact: { borderWidth: 1, borderColor: C.teal, backgroundColor: "#FFFFFF" },
  answers: { flexDirection: "row", height: 16, gap: 2, marginTop: 4 },
  notYet: { borderWidth: 2, borderColor: C.teal, backgroundColor: "#FFFFFF" },
  key: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  keyBox: { width: 24, height: 16 },
});
