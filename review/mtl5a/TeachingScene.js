import React, { useState, useRef, useEffect } from "react";
import { Animated, View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PracticeDesk from "./PracticeDesk";
import { WRAGGIES as c } from "./brandTheme";
import { useLearningMotion } from "./LearningMotion";
import Sectors from "./Sectors";
const { screenFor, members } = require("./contract.cjs");

function Button({ label, onPress, disabled, icon }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, { opacity: disabled ? 0.48 : pressed ? 0.8 : 1 }]}
    >
      {icon && <Ionicons name={icon} color={c.ink} size={22} />}
      <Text style={s.bold}>{label}</Text>
    </Pressable>
  );
}

// Shared neutral entry. Input is local and never sent to the fixture driver.
function Entry({ frame, label, onNext }) {
  const [value, setValue] = useState("");
  const af = frame.locale === "af";
  const erase = af ? "Vee uit" : "Erase";
  return (
    <View style={s.gap}>
      <Text accessibilityLiveRegion="polite" style={s.answer}>
        {value || (af ? "Jou antwoord" : "Your answer")}
      </Text>
      {["123", "456", "789", frame.input === "fraction" ? "/0⌫" : " 0⌫"].map((row) => (
        <View style={s.row} key={row}>
          {[...row].map((k) =>
            k === " " ? (
              <View key={k} style={{ flex: 1 }} />
            ) : (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={
                  k === "⌫" ? erase : k === "/" ? (af ? "Breukstreep" : "Fraction bar") : k
                }
                style={({ pressed }) => [s.key, pressed && s.pressed]}
                onPress={() =>
                  setValue((old) => (k === "⌫" ? old.slice(0, -1) : (old + k).slice(0, 32)))
                }
              >
                <Text style={s.bold}>{k}</Text>
              </Pressable>
            ),
          )}
        </View>
      ))}
      <Button label={label} disabled={!value} onPress={onNext} />
    </View>
  );
}
const role = (f, id) => f.attention.find((g) => g.targets.includes(id))?.role;
function Equation({ frame, t }) {
  function token(id, value) {
    const r = role(frame, id);
    const name = r === "hold" ? t("Keep", "Behou") : r === "focus" ? t("Focus", "Fokus") : "";
    return (
      <Text key={id} accessibilityLabel={name + " " + value} style={[s.token, r && s[r]]}>
        {value}
      </Text>
    );
  }
  function row(m, key) {
    const components = members(m, key);
    if (!components.length) return token(m.id + "." + key, m[key]);
    return (
      <View style={[s.factors, s[role(frame, m.id + "." + key)]]}>
        {components.map((c) => token(c.id, c.value))}
      </View>
    );
  }
  return (
    <View style={s.equation}>
      {frame.math.map((m) =>
        m.symbol ? (
          token(m.id, m.symbol)
        ) : (
          <View key={m.id} style={s.fraction}>
            {row(m, "n")}
            <View style={s.line} />
            {row(m, "d")}
          </View>
        ),
      )}
    </View>
  );
}

// Slots define geometry. A piece retains its React key through both moves.
function Piece({ id, decoration, x, y, width, motion }) {
  const [point] = useState(() => new Animated.ValueXY({ x, y }));
  useEffect(() => {
    const animation = Animated.timing(point, {
      toValue: { x, y },
      duration: motion ? 360 : 0,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [point, x, y, motion]);
  return (
    <Animated.View
      pointerEvents="none"
      testID={"piece-" + id}
      style={[s.piece, { width: width - 4, transform: point.getTranslateTransform() }]}
    >
      <View style={s.thread}>
        <Text style={{ color: "white", textAlign: "center" }}>{decoration}</Text>
      </View>
    </Animated.View>
  );
}
function Model({ frame, t, next }) {
  const [width, setWidth] = useState(0);
  const motion = useLearningMotion();
  const pieces = [];
  const move = frame.action.kind === "moveOne";
  return (
    <View style={s.model}>
      {frame.objects.map((o, row) => (
        <View key={o.id} style={s.strip}>
          <Text style={s.stripName} numberOfLines={2} adjustsFontSizeToFit>
            {o.label}
          </Text>
          <View style={s.slots} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
            {o.slots.map((id, i) => {
              const target = o.id + ".part." + i;
              const active = move && frame.action.from === target;
              const focused = role(frame, target) === "focus";
              if (id && width)
                pieces.push(
                  <Piece
                    key={id}
                    id={id}
                    decoration={
                      o.id === "reference"
                        ? ""
                        : ["●", "◆", "▲", "■", "✦", "★"][id.charCodeAt(id.length - 1) % 6]
                    }
                    width={width / o.parts}
                    x={(width * i) / o.parts + 2}
                    y={row * 56 + 4}
                    motion={motion}
                  />,
                );
              return (
                <Pressable
                  key={target}
                  accessible
                  accessibilityRole={active ? "button" : "text"}
                  accessibilityLabel={[
                    o.label,
                    i + 1,
                    id ? t("filled", "gevul") : t("empty", "leeg"),
                    focused ? t("Focus", "Fokus") : "",
                    active ? frame.action.label : "",
                  ].join(" ")}
                  disabled={!active}
                  onPress={active ? next : undefined}
                  style={[s.slot, focused && s.active]}
                />
              );
            })}
          </View>
        </View>
      ))}
      <View pointerEvents="none" style={s.overlay}>
        {pieces}
      </View>
    </View>
  );
}
function Teaching({ frame, buddy, t, next, kind }) {
  const prediction = kind === "prediction";
  const visual = kind === "visual-prediction";
  const title = {
    look: t("Look", "Kyk"),
    why: t("Why", "Hoekom"),
    do: t("Do", "Doen"),
    check: t("Check", "Kontroleer"),
  }[frame.moment];
  const groups = prediction ? [] : frame.attention;
  return (
    <>
      <PracticeDesk
        key={frame.taskRef}
        maths
        topic={prediction || visual ? t("Predict", "Voorspel") : title}
        buddy={buddy}
        lang={frame.locale === "af" ? 1 : 0}
        prompt={frame.prompt}
        attention={groups}
      />
      {!prediction && (
        <View style={s.card}>
          <Text style={s.copy}>{frame.look}</Text>
          {frame.math.length > 0 && <Equation frame={frame} t={t} />}
          {["sectors", "liquid"].includes(frame.objects[0]?.kind) ? (
            <Sectors {...{ frame, t, next }} />
          ) : (
            <Model frame={frame} next={next} t={t} />
          )}
          {groups.map((g) => (
            <View key={g.targets[0]} style={s.reason}>
              <Text style={[s.tag, s[g.role]]}>
                {g.role === "hold"
                  ? t("Keep", "Behou")
                  : g.role === "clue"
                    ? t("Clue", "Leidraad")
                    : t("Look", "Kyk")}
              </Text>
              <Text style={[s.copy, { flex: 1 }]}>{g.why}</Text>
            </View>
          ))}
        </View>
      )}
      {frame.input === "integer" ? (
        <Entry frame={frame} label={t("Continue", "Gaan voort")} onNext={next} />
      ) : frame.input === "choice" ? (
        <View style={s.gap}>
          <Text style={s.copy}>{frame.action.label}</Text>
          <View style={s.choiceRow}>
            {frame.action.choices.map((c) => (
              <View key={c.id} style={{ minWidth: 72, flexGrow: 1 }}>
                <Button label={c.label} onPress={next} />
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Button
          label={frame.action.label}
          icon={
            frame.action.kind === "moveOne"
              ? frame.moment === "check"
                ? "return-up-back"
                : frame.objects[0]?.kind === "liquid"
                  ? "water"
                  : frame.objects[0]?.kind === "sectors"
                    ? "pizza"
                    : "cut"
              : null
          }
          onPress={next}
        />
      )}
    </>
  );
}
export default function TeachingScene({ frame, buddy, onAction }) {
  const kind = screenFor(frame);
  const scroll = useRef(null);
  useEffect(() => scroll.current?.scrollTo({ y: 0, animated: false }), [frame?.frameRef]);
  if (!kind) return <Text>Unavailable / Nie beskikbaar nie</Text>;
  const t = (en, af) => (frame.locale === "af" ? af : en);
  const next = () => onAction(frame.frameRef);
  return (
    <ScrollView ref={scroll} contentContainerStyle={s.page}>
      {kind === "independent" ? (
        <View key={frame.taskRef} style={s.gap}>
          <Text style={s.answer}>{frame.prompt}</Text>
          <Entry frame={frame} label={t("Continue", "Gaan voort")} onNext={next} />
        </View>
      ) : (
        <Teaching key={frame.taskRef} {...{ frame, buddy, t, next, kind }} />
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: {
    paddingHorizontal: 18,
    paddingBottom: 30,
    gap: 10,
    maxWidth: 550,
    width: "100%",
    alignSelf: "center",
  },
  gap: { gap: 8, paddingTop: 12 },
  row: { flexDirection: "row", gap: 8 },
  bold: { fontFamily: "Fredoka_600SemiBold", color: c.ink, fontSize: 19, textAlign: "center" },
  button: {
    minHeight: 52,
    padding: 11,
    backgroundColor: "#FFCB57",
    borderRadius: 18,
    borderBottomWidth: 4,
    borderColor: "#C48425",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    flexDirection: "row",
  },
  key: {
    flex: 1,
    minHeight: 48,
    backgroundColor: "white",
    borderRadius: 12,
    borderBottomWidth: 2,
    borderColor: "#D9DAD5",
    justifyContent: "center",
  },
  pressed: { backgroundColor: c.softGold },
  answer: {
    fontSize: 24,
    textAlign: "center",
    padding: 12,
    color: c.ink,
    fontFamily: "NunitoSans_700Bold",
    backgroundColor: "#E3F1EC",
    borderRadius: 14,
  },
  card: {
    borderRadius: 20,
    padding: 12,
    backgroundColor: "#fff",
    gap: 8,
    borderColor: "#E7DABF",
    borderWidth: 1,
  },
  equation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  factors: { flexDirection: "row", borderWidth: 1, borderColor: "transparent", borderRadius: 8 },
  choiceRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  fraction: { gap: 2, alignItems: "center" },
  line: { height: 2, backgroundColor: c.ink, width: "100%" },
  token: {
    fontFamily: "Fredoka_600SemiBold",
    minWidth: 31,
    textAlign: "center",
    color: c.ink,
    fontSize: 23,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: "transparent",
  },
  focus: { backgroundColor: "#FFF1C1", borderColor: "#CA8100" },
  hold: { backgroundColor: "#EFEAFF", borderColor: "#70529A", borderStyle: "dashed" },
  clue: { backgroundColor: "#B5EEE0", textDecorationLine: "underline" },
  reason: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tag: {
    fontFamily: "NunitoSans_700Bold",
    fontSize: 13,
    color: c.ink,
    borderRadius: 6,
    borderWidth: 2,
    paddingHorizontal: 5,
  },
  copy: { fontSize: 16, color: c.ink, fontFamily: "NunitoSans_400Regular" },
  model: { paddingVertical: 0 },
  strip: { height: 56, flexDirection: "row", alignItems: "center" },
  stripName: {
    width: 76,
    paddingRight: 5,
    color: c.teal,
    fontFamily: "NunitoSans_700Bold",
    fontSize: 14,
  },
  slots: { flex: 1, flexDirection: "row", height: 48 },
  slot: {
    flex: 1,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#A4B7AC",
    backgroundColor: "#F1F4EF",
  },
  active: { borderWidth: 3, borderColor: "#D79300", backgroundColor: "#FFDE68" },
  overlay: { position: "absolute", left: 76, right: 0, top: 0, bottom: 0 },
  piece: {
    position: "absolute",
    top: 4,
    height: 40,
    borderRadius: 4,
    backgroundColor: "#08756E",
    justifyContent: "center",
    borderBottomWidth: 4,
    borderColor: "#054943",
  },
  thread: {
    height: 23,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#ADDFCC",
  },
});
