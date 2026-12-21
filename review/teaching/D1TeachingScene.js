// MIF3.2 DRAFT (founder review only): a copy of the approved TeachingScene.js with the D1 additions
// (tensOnes and jumpLine models; bundle, jump, countOut and take actions done on the model).
// The approved renderer and its byte-identical phone copy (mobile/teaching) are unchanged.
// Adopting these additions needs founder approval and Astra's visual design.
// TeachingScene (WUI5d): one reusable scene for all eleven MTL5B.5 teaching solutions, in
// English and Afrikaans, laid out for phone, tablet and website in portrait and landscape
// (docs/standards/wraggies-universal-design-standard.md). It renders only envelopes that
// envelope.cjs accepts, never sees a route or answer, and records nothing. Any response moves
// the reviewer's chosen storyboard on; marking and evidence stay with the one existing system.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeDesk from "./PracticeDesk";
import BuddyPortrait from "./BuddyPortrait";
import { WRAGGIES as c } from "./brandTheme";
import { useLearningMotion } from "./LearningMotion";
import Models, { ROLE } from "./D1Models";
const { screenFor, roleMap } = require("./d1Envelope.cjs");
const { applyAction, actionTargets, PHYSICAL, INTERACTIVE } = require("./d1Transitions.cjs");
const { layout } = require("./layout.cjs");
const inputs = require("./inputs.cjs");

const CREAM = "#FFF7E6";

function Button({ label, onPress, disabled, icon, quiet, size = 52, testID }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        quiet && s.quiet,
        { minHeight: size, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
      ]}
    >
      {icon && <Ionicons name={icon} color={c.ink} size={22} />}
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

function Token({ id, value, roles, size, t }) {
  const role = roles.get(id);
  const name = { focus: t("Look", "Kyk"), hold: t("Keep", "Behou"), clue: t("Clue", "Leidraad") }[
    role
  ];
  return (
    <Text
      testID={"math-" + id}
      accessibilityLabel={[name, value].filter(Boolean).join(" ")}
      style={[
        s.token,
        { fontSize: size },
        role && {
          backgroundColor: ROLE[role].fill,
          borderColor: ROLE[role].stroke,
          borderStyle: role === "hold" ? "dashed" : "solid",
        },
      ]}
    >
      {value}
    </Text>
  );
}

// Fractions are drawn as fractions; components keep their own highlight.
export function MathRow({ math, roles, size, t }) {
  if (!math.length) return null;
  const row = (m, key) => {
    const parts = (m.components ?? []).filter((x) => x.id.startsWith(m.id + "." + key + "."));
    const role = roles.get(m.id + "." + key);
    return (
      <View
        style={[
          s.mathRow,
          role && {
            backgroundColor: ROLE[role].fill,
            borderColor: ROLE[role].stroke,
            borderStyle: role === "hold" ? "dashed" : "solid",
          },
        ]}
      >
        {parts.length ? (
          parts.map((x) => <Token key={x.id} id={x.id} value={x.value} roles={roles} size={size} t={t} />)
        ) : (
          <Token id={m.id + "." + key} value={m[key]} roles={new Map()} size={size} t={t} />
        )}
      </View>
    );
  };
  return (
    <View testID="math" style={s.equation} accessibilityRole="text">
      {math.map((m) => {
        if (m.symbol !== undefined) {
          const parts = m.components ?? [];
          return parts.length ? (
            <View key={m.id} style={s.mathRow}>
              {parts.map((x) => (
                <Token key={x.id} id={x.id} value={x.value} roles={roles} size={size} t={t} />
              ))}
            </View>
          ) : (
            <Token key={m.id} id={m.id} value={m.symbol} roles={roles} size={size} t={t} />
          );
        }
        const role = roles.get(m.id);
        return (
          <View
            key={m.id}
            style={[
              s.fraction,
              role && {
                backgroundColor: ROLE[role].fill,
                borderColor: ROLE[role].stroke,
                borderStyle: role === "hold" ? "dashed" : "solid",
              },
            ]}
          >
            {row(m, "n")}
            <View style={s.bar} />
            {row(m, "d")}
          </View>
        );
      })}
    </View>
  );
}

// Neutral answer entry: whole numbers, fractions, mixed numbers, yes/no. Nothing is marked.
export function Keypad({ input, locale, keySize, onDone, t }) {
  const [state, dispatch] = useState(() => inputs.start(input));
  const send = (event) => dispatch((old) => inputs.reduce(old, event));
  const words = inputs.WORDS[locale];
  if (input === "yes-no")
    return (
      <View style={s.gap} testID="keypad-yes-no">
        <View style={s.choiceRow}>
          {["yes", "no"].map((v) => (
            <Pressable
              key={v}
              testID={"answer-" + v}
              accessibilityRole="radio"
              accessibilityState={{ selected: state.values.choice === v }}
              accessibilityLabel={words[v]}
              onPress={() => send({ type: "choose", value: v })}
              style={[s.yesNo, { minHeight: keySize }, state.values.choice === v && s.chosen]}
            >
              <Text style={s.buttonText}>{words[v]}</Text>
            </Pressable>
          ))}
        </View>
        <Button testID="continue" label={t("Continue", "Gaan voort")} disabled={!inputs.complete(state)} onPress={() => onDone(state.values)} />
      </View>
    );
  const box = (slot) => (
    <Pressable
      key={slot}
      testID={"box-" + slot}
      accessibilityRole="button"
      accessibilityLabel={words[slot] + " " + (state.values[slot] || t("empty", "leeg"))}
      onPress={() => send({ type: "focus", slot })}
      style={[s.box, { minWidth: keySize * 1.2, minHeight: keySize }, state.active === slot && s.boxActive]}
    >
      <Text style={s.boxText}>{state.values[slot] || " "}</Text>
    </Pressable>
  );
  const fraction = (
    <View style={s.fractionEntry}>
      {box("n")}
      <View style={[s.bar, { width: keySize * 1.3 }]} />
      {box("d")}
    </View>
  );
  return (
    <View style={s.gap} testID={"keypad-" + input}>
      <View style={s.entry}>
        {input === "integer" && box("value")}
        {input === "mixed-or-fraction" && box("whole")}
        {input !== "integer" && fraction}
      </View>
      {input !== "integer" && (
        <Text style={s.hint}>
          {input === "mixed-or-fraction"
            ? t(
                "Tap a box to fill it. The whole-number box can stay empty.",
                "Tik ’n blokkie om dit in te vul. Die heelgetal-blokkie kan leeg bly.",
              )
            : t("Tap a box to fill it.", "Tik ’n blokkie om dit in te vul.")}
        </Text>
      )}
      {["123", "456", "789", "0⌫"].map((keys) => (
        <View key={keys} style={s.keyRow}>
          {[...keys].map((k) => (
            <Pressable
              key={k}
              testID={"key-" + (k === "⌫" ? "erase" : k)}
              accessibilityRole="button"
              accessibilityLabel={k === "⌫" ? words.erase : k}
              onPress={() => send(k === "⌫" ? { type: "erase" } : { type: "digit", digit: k })}
              style={({ pressed }) => [s.key, { minHeight: keySize }, pressed && s.pressed]}
            >
              <Text style={s.keyText}>{k}</Text>
            </Pressable>
          ))}
        </View>
      ))}
      <Button
        testID="continue"
        label={t("Continue", "Gaan voort")}
        disabled={!inputs.complete(state)}
        onPress={() => onDone(state.values)}
      />
    </View>
  );
}

function Reasons({ attention, t }) {
  const seen = new Set();
  const list = attention.filter((g) => !seen.has(g.why) && seen.add(g.why));
  if (!list.length) return null;
  return (
    <View style={s.gap} testID="reasons">
      {list.map((g) => (
        <View key={g.role + g.why} style={s.reason}>
          <Text
            style={[
              s.tag,
              { backgroundColor: ROLE[g.role].fill, borderColor: ROLE[g.role].stroke },
              g.role === "hold" && { borderStyle: "dashed" },
            ]}
          >
            {{ focus: t("Look", "Kyk"), hold: t("Keep", "Behou"), clue: t("Clue", "Leidraad") }[g.role]}
          </Text>
          <Text style={[s.copy, { flex: 1 }]}>{g.why}</Text>
        </View>
      ))}
    </View>
  );
}

// Icons follow the approved pilot: scissors for strips, a pizza cutter for pizzas, water for
// jugs, and an arrow back when a check returns a piece.
function iconFor(frame) {
  const a = frame.action;
  if (a.kind !== "movePiece") return ICON[a.kind];
  if (frame.moment === "check") return "return-up-back";
  const geometry = frame.models.find((o) => o.id === a.source.objectId)?.geometry;
  return geometry === "liquid" ? "water" : geometry === "sector" ? "pizza" : "cut";
}
const ICON = {
  splitParts: "cut",
  select: "color-fill",
  regroup: "apps",
  repartition: "resize",
  refineLine: "git-commit",
  newExample: "refresh",
  finishTeaching: "flag",
  continue: "arrow-forward",
};

export default function TeachingScene({ frame, buddy, onAction, size }) {
  const window = useWindowDimensions();
  const box = layout(size ?? window);
  const kind = screenFor(frame);
  const motion = useLearningMotion();
  const scroll = useRef(null);
  const key = frame?.frameId ?? frame?.taskId;
  // The result of a physical action belongs to the frame it was done on.
  const [done, setDone] = useState(null);
  const after = done?.frame === frame ? done.models : null;
  useEffect(() => {
    scroll.current?.scrollTo?.({ y: 0, animated: false });
  }, [frame, key]);
  const roles = useMemo(() => (kind ? roleMap(frame) : new Map()), [frame, kind]);
  if (!kind)
    return (
      <Text testID="unavailable" style={s.copy}>
        Unavailable / Nie beskikbaar nie
      </Text>
    );
  const locale = frame.locale;
  const t = (en, af) => (locale === "af" ? af : en);
  const next = () => onAction(key);
  const physical = PHYSICAL.includes(frame.action?.kind);
  // Physical actions first show their result, then move on to the next authored frame.
  const act = () => {
    if (after) return;
    if (!physical) return next();
    setDone({ frame, models: applyAction(frame.models, frame.action) });
    setTimeout(next, motion ? 650 : 120);
  };
  const targets = new Set(kind === "assisted" && physical && !after ? actionTargets(frame.action) : []);
  // MIF3.2: the child does these on the model itself, step by step; the model says when done.
  const live =
    kind === "assisted" && INTERACTIVE.includes(frame.action?.kind) && !after
      ? { action: frame.action, onDone: act }
      : null;
  const [first, lesson] = [box.columns[0], box.columns.at(-1)];
  const lang = locale === "af" ? 1 : 0;
  const compactDesk = box.desk === "compact";
  const title =
    kind === "independent"
      ? t("On your own", "Op jou eie")
      : kind === "neutral-prediction" || kind === "visual-prediction"
        ? t("Predict", "Voorspel")
        : {
            look: t("Look", "Kyk"),
            why: t("Why", "Hoekom"),
            do: t("Do", "Doen"),
            check: t("Check", "Kontroleer"),
          }[frame.moment];

  // WUI6: the desk is the question. Narrow portrait screens get the slim strip, phone
  // landscape the chalkboard button; everything else keeps the full scene.
  const desk = (
    <View>
      {compactDesk && buddy && (
        <View style={s.compactBuddy}>
          <BuddyPortrait buddy={buddy} style={{ width: 56, height: 56 }} />
          <Text style={s.title}>{title}</Text>
        </View>
      )}
      <PracticeDesk
        key={key}
        maths
        autoChalk={false}
        compact={compactDesk}
        slim={box.desk === "slim"}
        buddy={buddy}
        lang={lang}
        topic={title}
        width={first.width}
        bleed={0}
        {...(kind === "independent"
          ? { prompt: frame.prompt }
          : { rows: frame.prompt, attention: frame.attention ?? [] })}
      />
    </View>
  );

  const typeSize = box.type;
  let visual = null;
  let action;
  if (kind === "independent") {
    action = (
      <View style={{ width: Math.min(box.card.side, 480), alignSelf: "center" }}>
        <Keypad key={key} input={frame.input} locale={locale} keySize={box.key} onDone={(values) => onAction(key, null, values)} t={t} />
      </View>
    );
  } else {
    if (kind !== "neutral-prediction")
      visual = (
        <View style={s.gap} testID="visual">
          <Text style={[s.copy, { fontSize: typeSize.body }]}>{frame.look}</Text>
          <MathRow math={frame.math} roles={roles} size={typeSize.math} t={t} />
          {frame.models.length > 0 && (
            <Models
              key={key}
              models={after ?? frame.models}
              roles={roles}
              targets={targets}
              onAct={act}
              width={box.card.visual}
              height={box.modelHeight}
              t={t}
              motion={motion}
              live={live}
            />
          )}
        </View>
      );
    const a = frame.action;
    action =
      a.kind === "choose" ? (
        <View style={s.gap} testID="choices">
          <Text style={[s.copy, { fontSize: typeSize.body, fontFamily: "NunitoSans_700Bold" }]}>{a.label}</Text>
          <View style={s.choiceRow}>
            {a.choices.map((choice) => (
              <View key={choice.id} style={{ minWidth: 88, flexGrow: 1 }}>
                <Pressable
                  testID={"choice-" + choice.id}
                  accessibilityRole="button"
                  accessibilityLabel={choice.label}
                  onPress={() => onAction(key, choice.id)}
                  style={({ pressed }) => [s.answerCard, { minHeight: Math.max(box.touch, 64) }, pressed && s.chosen]}
                >
                  <Text style={s.buttonText}>{choice.label}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : INTERACTIVE.includes(a.kind) ? (
        <Text testID="do-on-model" style={[s.copy, { fontSize: typeSize.body, fontFamily: "NunitoSans_700Bold" }]}>
          {a.label}
        </Text>
      ) : (
        <Button testID="act" label={a.label} icon={iconFor(frame)} size={box.touch} disabled={!!after} onPress={act} />
      );
  }
  const reasons = kind === "assisted" ? <Reasons attention={frame.attention} t={t} /> : null;

  // One lesson card keeps the model, the reasons and the action together. On wide lesson
  // columns the model sits beside the reasons and action, divided by a soft rule.
  const side = (reasons || action) && (
    <View style={{ gap: 12 }}>
      {reasons}
      {action}
    </View>
  );
  const card = (
    <View testID="lesson" style={s.card}>
      {visual && box.card.row ? (
        <View style={s.cardRow}>
          <View style={{ width: box.card.visual }}>{visual}</View>
          <View style={s.divider} />
          <View style={{ flex: 1, justifyContent: "center" }}>{side}</View>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          {visual}
          {side}
        </View>
      )}
    </View>
  );
  const body =
    box.arrangement === "stack" ? (
      <View style={{ width: first.width, gap: 12 }}>
        {desk}
        {card}
      </View>
    ) : (
      <View style={[s.columns, { gap: box.gutter }]}>
        <View style={{ width: first.width, gap: 12 }}>{desk}</View>
        <View style={{ width: lesson.width, gap: 12 }}>{card}</View>
      </View>
    );
  return (
    <ScrollView
      ref={scroll}
      testID={"scene-" + kind}
      contentContainerStyle={{ padding: box.pad, paddingBottom: 32, alignItems: "center" }}
      style={{ backgroundColor: CREAM }}
    >
      <View testID={"layout-" + box.arrangement} style={{ width: box.content }}>
        {body}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  gap: { gap: 10 },
  columns: { flexDirection: "row", alignItems: "flex-start" },
  title: { fontFamily: "Fredoka_600SemiBold", fontSize: 20, color: c.teal },
  compactBuddy: { flexDirection: "row", alignItems: "center", gap: 8 },
  card: {
    borderRadius: 24,
    padding: 12,
    backgroundColor: "#FFFDF5",
    borderColor: "rgba(7,83,83,0.22)",
    borderWidth: 1,
    borderBottomWidth: 4,
    borderBottomColor: "#D7B88A",
    boxShadow: "0px 4px 10px rgba(124,93,52,0.14)",
  },
  copy: { fontSize: 17, color: c.ink, fontFamily: "NunitoSans_400Regular", lineHeight: 25 },
  button: {
    padding: 11,
    backgroundColor: "#FFCB57",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#E0A63E",
    borderBottomWidth: 5,
    borderBottomColor: "#C48425",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    flexDirection: "row",
    boxShadow: "0px 3px 6px rgba(124,93,52,0.18)",
  },
  quiet: { backgroundColor: "#FDE2B6" },
  buttonText: { fontFamily: "Fredoka_600SemiBold", color: c.teal, fontSize: 19, textAlign: "center" },
  choiceRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  equation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 10,
    paddingVertical: 4,
  },
  mathRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 9,
    gap: 2,
  },
  fraction: {
    alignItems: "center",
    gap: 2,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 10,
    padding: 2,
  },
  bar: { height: 3, backgroundColor: c.ink, alignSelf: "stretch", borderRadius: 2 },
  token: {
    fontFamily: "Fredoka_600SemiBold",
    color: c.ink,
    minWidth: 30,
    textAlign: "center",
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  reason: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tag: {
    fontFamily: "NunitoSans_700Bold",
    fontSize: 14,
    color: c.ink,
    borderRadius: 7,
    borderWidth: 2,
    paddingHorizontal: 6,
    overflow: "hidden",
  },
  entry: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14 },
  fractionEntry: { alignItems: "center", gap: 4 },
  box: {
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(7,83,83,0.38)",
    borderBottomWidth: 4,
    borderBottomColor: "#D7B88A",
    backgroundColor: "#FFFDF5",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    boxShadow: "0px 2px 5px rgba(124,93,52,0.12)",
  },
  boxActive: { borderColor: c.teal, borderWidth: 3, borderBottomWidth: 5, backgroundColor: "#E1F4ED" },
  boxText: { fontFamily: "Fredoka_600SemiBold", fontSize: 28, color: c.teal },
  hint: { textAlign: "center", color: c.teal, fontFamily: "NunitoSans_400Regular", fontSize: 15 },
  keyRow: { flexDirection: "row", gap: 8 },
  key: {
    flex: 1,
    backgroundColor: "#FFFDF5",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(7,83,83,0.28)",
    borderBottomWidth: 4,
    borderBottomColor: "#D7B88A",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0px 2px 5px rgba(124,93,52,0.14)",
  },
  keyText: { fontFamily: "Fredoka_600SemiBold", fontSize: 24, color: c.teal },
  pressed: { backgroundColor: c.softGold, borderBottomWidth: 2, transform: [{ translateY: 2 }] },
  yesNo: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: "#FFFDF5",
    borderWidth: 2,
    borderColor: "rgba(7,83,83,0.38)",
    borderBottomWidth: 5,
    borderBottomColor: "#D7B88A",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 3px 6px rgba(124,93,52,0.14)",
  },
  chosen: { backgroundColor: "#E1F4ED", borderColor: c.teal, borderWidth: 3, borderBottomWidth: 5 },
  // Answer cards follow the Pizza Shop benchmark (mobile/QuestionScreen.js): cream card,
  // soft teal outline, caramel edge and a warm shadow.
  answerCard: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#FFFDF5",
    borderWidth: 2,
    borderColor: "rgba(7,83,83,0.38)",
    borderBottomWidth: 5,
    borderBottomColor: "#D7B88A",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 3px 6px rgba(124,93,52,0.14)",
  },
  cardRow: { flexDirection: "row", alignItems: "stretch", gap: 12 },
  divider: { width: 2, borderRadius: 1, backgroundColor: "rgba(7,83,83,0.14)" },
});
