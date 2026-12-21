/* global window */
// MIF3.2R child-centred player for demonstration D1 (draft, review only). One idea per screen:
// the mascot says one short sentence (read aloud where the device has a voice), one large
// picture shows it, and the child either taps one arrow, taps the picture itself, or picks one
// of two or three picture answers. Wraggies shows first, then does it with the child, then the
// child tries. A wrong answer brings a simpler picture and one sentence, never a mark.
// Reads only review data built by d1-build.cjs; nothing is stored or sent anywhere.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import BuddyPortrait from "./BuddyPortrait";
import { useLearningMotion } from "./LearningMotion";

const C = {
  cream: "#FFF7E6",
  ink: "#062C29",
  teal: "#105B56",
  tealSoft: "#D5ECE8",
  lilac: "#8B80E8",
  lilacSoft: "#E6E3FB",
  cube: "#FFB84D",
  cubeEdge: "#C9852A",
  cubeTop: "#FFD592",
  line: "#5E6E6B",
  card: "#FFFFFF",
  border: "#E7DABF",
};
const STEP_MS = { ones: 700, tens: 950, on: 700, jump: 900 };

// ---- read aloud --------------------------------------------------------------------------
// Uses the device's own voice (no outside service). Many devices have no Afrikaans voice:
// then there is no speaker button rather than English sounds reading Afrikaans.
function useVoice(locale) {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  const [voice, setVoice] = useState(null);
  useEffect(() => {
    if (!synth) return undefined;
    const choose = () => {
      const want = locale === "af" ? /^af/i : /^en/i;
      const all = synth.getVoices().filter((v) => want.test(v.lang));
      setVoice(all.find((v) => /ZA/i.test(v.lang)) ?? all[0] ?? null);
    };
    choose();
    synth.addEventListener?.("voiceschanged", choose);
    return () => synth.removeEventListener?.("voiceschanged", choose);
  }, [synth, locale]);
  const speak = useCallback(
    (text, queue = false) => {
      if (!synth || !voice || !text) return;
      if (!queue) synth.cancel();
      const u = new window.SpeechSynthesisUtterance(String(text));
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.9;
      synth.speak(u);
    },
    [synth, voice],
  );
  useEffect(() => () => synth?.cancel(), [synth]);
  return { speak, can: Boolean(voice) };
}

// ---- pictures ----------------------------------------------------------------------------
/** The items a demonstration counts, one at a time, and the number said for each. */
function countPlan(m) {
  const mode = m.count ?? (m.anim === "jump" ? "jump" : null);
  if (!mode) return null;
  if (m.kind === "blocks") {
    if (mode === "ones") return { mode, total: m.loose, say: (k) => k + 1 };
    if (mode === "tens") return { mode, total: m.tens, say: (k) => (k + 1) * 10 };
    if (mode === "on") return { mode, total: m.loose, say: (k) => m.tens * 10 + k + 1 };
  }
  if (m.kind === "line") {
    if (mode === "on") return { mode, total: m.small, say: (k) => m.big * 10 + k + 1 };
    return { mode, total: m.big, say: (k) => (k + 1) * 10 };
  }
  return null;
}

/** Where every block sits. Block i is in rod floor(i/10) while i < tens*10, else loose, so a
 * ten that is made keeps its blocks: they slide from the pile into the rod. */
function blockLayout(m, W, H, most = 46) {
  const g = 0.14;
  const row = m.tens === 0 && m.loose <= 5;
  const cols = row ? Math.max(m.loose, 1) : 5;
  const rowsLoose = m.loose ? Math.ceil(m.loose / cols) : 0;
  const rodsW = m.tens ? m.tens + (m.tens - 1) * 0.75 : 0;
  const looseW = m.loose ? Math.min(m.loose, cols) * (1 + g) - g : 0;
  const sep = m.tens && m.loose ? 1.6 : 0;
  const rodH = m.tens ? 10 * (1 + g) - g : 0;
  const looseH = rowsLoose ? rowsLoose * (1 + g) - g : 0;
  const wU = rodsW + sep + looseW;
  const hU = Math.max(rodH, looseH) + 1.2; // room for the numbers under the rods
  const s = Math.max(6, Math.min(most, W / Math.max(wU, 1), H / Math.max(hU, 1)));
  const ox = (W - wU * s) / 2;
  const oy = (H - hU * s) / 2;
  const base = Math.max(rodH, looseH);
  const rodX = (r) => ox + (m.onesFirst ? looseW + sep : 0) * s + r * 1.75 * s;
  const looseX = (j) => ox + (m.onesFirst ? 0 : rodsW + sep) * s + (j % cols) * (1 + g) * s;
  const cubes = [];
  for (let i = 0; i < m.tens * 10 + m.loose; i++) {
    if (i < m.tens * 10) {
      const r = Math.floor(i / 10);
      cubes.push({ x: rodX(r), y: oy + (base - rodH) * s + (i % 10) * (1 + g) * s, rod: r });
    } else {
      const j = i - m.tens * 10;
      cubes.push({ x: looseX(j), y: oy + (base - looseH) * s + Math.floor(j / cols) * (1 + g) * s, loose: j });
    }
  }
  const rods = Array.from({ length: m.tens }, (_, r) => ({
    x: rodX(r) - s * 0.12,
    y: oy + (base - rodH) * s - s * 0.12,
    w: s * 1.24,
    h: rodH * s + s * 0.24,
  }));
  return { s, cubes, rods, labelY: oy + base * s + s * 0.25 };
}

function Cube({ x, y, s, label, glow, motion, delay, onPress }) {
  const [pos] = useState(() => new Animated.ValueXY({ x, y }));
  const [grow] = useState(() => new Animated.Value(motion ? 0.3 : 1));
  useEffect(() => {
    Animated.timing(pos, { toValue: { x, y }, duration: motion ? 650 : 0, delay: motion ? delay : 0, useNativeDriver: false }).start();
  }, [pos, x, y, motion, delay]);
  useEffect(() => {
    Animated.spring(grow, { toValue: 1, friction: 6, useNativeDriver: false }).start();
  }, [grow]);
  const body = (
    <View
      style={{
        width: s,
        height: s,
        borderRadius: s * 0.18,
        backgroundColor: C.cube,
        borderWidth: glow ? 3 : 1.5,
        borderColor: glow ?? C.cubeEdge,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: s * 0.28, backgroundColor: C.cubeTop }} />
      {label != null && (
        <Text style={{ fontFamily: "Fredoka_700Bold", fontSize: s * 0.55, color: C.ink }}>{label}</Text>
      )}
    </View>
  );
  return (
    <Animated.View style={{ position: "absolute", left: pos.x, top: pos.y, transform: [{ scale: grow }] }}>
      {onPress ? (
        <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" testID="block">
          {body}
        </Pressable>
      ) : (
        body
      )}
    </Animated.View>
  );
}

/** A rod's outline. It fades in once the blocks have slid into place, so it never sits away
 * from them. */
function Rod({ r, s, glow, motion }) {
  const [fade] = useState(() => new Animated.Value(motion ? 0 : 1));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: motion ? 250 : 0, delay: motion ? 600 : 0, useNativeDriver: false }).start();
  }, [fade, motion]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        opacity: fade,
        borderRadius: s * 0.3,
        borderWidth: glow ? 4 : 2,
        borderColor: glow ? C.teal : "#B98A3A",
        backgroundColor: glow ? C.tealSoft : "transparent",
      }}
    />
  );
}

function Blocks({ m, W, H, step, plan, motion, tapOrder, onTapCube, most, labels, hint }) {
  const L = blockLayout(m, W, H, most);
  const glowTens = m.light === "tens" || m.light === "both";
  const glowOnes = m.light === "ones" || m.light === "both";
  return (
    <View style={{ width: W, height: H }}>
      {L.rods.map((r, k) => {
        const hidden = plan?.mode === "tens" && k >= step;
        const where = [r.x, r.y, r.h].map(Math.round).join("-");
        return hidden ? null : <Rod key={`rod${k}-${where}`} r={r} s={L.s} glow={glowTens} motion={motion} />;
      })}
      {L.cubes.map((c, i) => {
        if (plan?.mode === "tens" && c.rod != null && c.rod >= step) return null;
        if (plan?.mode === "on" && c.loose != null && c.loose >= step) return null;
        const counted = plan?.mode === "ones" && c.loose != null && c.loose < step;
        const tapped = tapOrder ? tapOrder.indexOf(i) : -1;
        const label = counted ? c.loose + 1 : tapped >= 0 ? tapped + 1 : plan?.mode === "on" && c.loose != null ? m.tens * 10 + c.loose + 1 : null;
        const glow = (glowOnes && c.loose != null) || counted || tapped >= 0 || (plan?.mode === "on" && c.loose != null) ? C.lilac : null;
        return (
          <Cube
            key={i}
            x={c.x}
            y={c.y}
            s={L.s}
            label={label}
            glow={glow}
            motion={motion}
            delay={(i % 10) * 45}
            onPress={onTapCube ? () => onTapCube(i) : undefined}
          />
        );
      })}
      {hint && m.loose >= 10 && (() => {
        // The next ten: the first ten loose blocks, outlined, so the tap means "these become a ten".
        const ten = L.cubes.filter((c) => c.loose != null && c.loose < 10);
        const x0 = Math.min(...ten.map((c) => c.x)) - L.s * 0.2;
        const y0 = Math.min(...ten.map((c) => c.y)) - L.s * 0.2;
        const x1 = Math.max(...ten.map((c) => c.x)) + L.s * 1.2;
        const y1 = Math.max(...ten.map((c) => c.y)) + L.s * 1.2;
        return (
          <View
            pointerEvents="none"
            testID="next-ten"
            style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: L.s * 0.35, borderWidth: 4, borderStyle: "dashed", borderColor: C.teal }}
          />
        );
      })()}
      {(plan?.mode === "tens" || m.count === "tens" || (labels && !m.onesFirst)) &&
        L.rods.map((r, k) =>
          k < (plan?.mode === "tens" || m.count === "tens" ? step : m.tens) ? (
            <Text key={`n${k}`} style={[s.under, { left: r.x - 20, width: r.w + 40, top: L.labelY, fontSize: Math.max(16, L.s * 0.7) }]}>
              {(k + 1) * 10}
            </Text>
          ) : null,
        )}
    </View>
  );
}

/**
 * An empty number line (not to scale), as Grade 2 classes draw it: tick marks only where the
 * jumps land, big jumps wide, and the last ten opened up so the small jumps can be counted.
 */
function NumberLine({ m, W, H, step, plan, mini }) {
  const pad = mini ? 14 : 26;
  const y = H * (mini ? 0.72 : 0.62);
  const bigShown = plan && plan.mode !== "on" ? Math.min(step, m.big) : m.big;
  const smallShown = plan?.mode === "on" ? Math.min(step, m.small) : plan && step < m.big ? 0 : m.small;
  const glowTens = m.light === "tens" || m.light === "both";
  const glowOnes = m.light === "ones" || m.light === "both";
  const at = bigShown * 10 + smallShown;
  // Small jumps get their own wider space after the last big jump.
  const zoom = m.small > 0;
  const SMALL = 0.36; // a small jump is this part of a big jump's width
  const units = zoom ? m.big + 10 * SMALL : Math.max(m.end / 10, 1);
  const unit = (W - 2 * pad) / units;
  const x = (v) => (zoom && v > m.big * 10 ? pad + m.big * unit + (v - m.big * 10) * SMALL * unit : pad + (v / 10) * unit);
  const lineEnd = zoom ? Math.min(m.end, m.big * 10 + 10) : m.end;
  const arc = (a, b, h) => `M ${x(a)} ${y} Q ${(x(a) + x(b)) / 2} ${y - h} ${x(b)} ${y}`;
  const fs = mini ? 13 : 18;
  const ticks = [];
  for (let v = 0; v <= lineEnd; v++) if (v % 10 === 0 || (zoom && v > m.big * 10)) ticks.push(v);
  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H}>
        <Line x1={x(0)} y1={y} x2={x(lineEnd)} y2={y} stroke={C.ink} strokeWidth={mini ? 2 : 3} />
        {ticks.map((v) => (
          <Line key={v} x1={x(v)} y1={y - (v % 10 ? 5 : 10)} x2={x(v)} y2={y + (v % 10 ? 5 : 10)} stroke={v % 10 ? "#9AA6A4" : C.ink} strokeWidth={v % 10 ? 1.5 : 2} />
        ))}
        {Array.from({ length: bigShown }, (_, k) => (
          <Path key={`b${k}`} d={arc(k * 10, (k + 1) * 10, Math.min(H * (mini ? 0.45 : 0.3), unit * 0.9))} stroke={C.teal} strokeWidth={glowTens ? 6 : 3.5} fill="none" />
        ))}
        {Array.from({ length: smallShown }, (_, k) => (
          <Path key={`s${k}`} d={arc(m.big * 10 + k, m.big * 10 + k + 1, mini ? H * 0.25 : Math.max(18, unit * SMALL * 0.9))} stroke={C.lilac} strokeWidth={glowOnes ? 4 : 3} fill="none" />
        ))}
        {!mini && <Circle cx={x(at)} cy={y} r={9} fill={C.cube} stroke={C.cubeEdge} strokeWidth={2} />}
      </Svg>
      <Text style={[s.lineLabel, { left: x(0) - 20, top: y + 12, fontSize: fs }]}>0</Text>
      {!mini &&
        Array.from({ length: bigShown }, (_, k) => (
          <Text key={k} style={[s.lineLabel, { left: x((k + 1) * 10) - 20, top: y + 12, fontSize: fs, color: glowTens ? C.teal : C.ink }]}>
            {(k + 1) * 10}
          </Text>
        ))}
      {!mini && smallShown > 0 && (
        <Text style={[s.lineLabel, { left: x(at) - 20, top: y + 12, fontSize: fs, color: C.lilac }]}>{at}</Text>
      )}
    </View>
  );
}

/** Sticks in bundles of ten, or beads on strings of ten (transfer questions). */
function Bundles({ m, W, H }) {
  const unit = Math.min(W / (m.tens * 3.2 + m.loose * 1.4 + 2), H / 12);
  const h = unit * 10;
  const top = (H - h) / 2;
  let cursor = (W - (m.tens * 3.2 + m.loose * 1.4) * unit) / 2;
  const parts = [];
  for (let b = 0; b < m.tens; b++) {
    const x0 = cursor;
    if (m.kind === "sticks") {
      for (let k = 0; k < 10; k++)
        parts.push(<Rect key={`b${b}s${k}`} x={x0 + k * unit * 0.22} y={top} width={unit * 0.16} height={h} rx={unit * 0.08} fill="#B07A3F" />);
      parts.push(<Rect key={`b${b}band`} x={x0 - unit * 0.2} y={top + h * 0.45} width={unit * 2.6} height={unit * 0.5} rx={unit * 0.2} fill="#D9534F" />);
    } else {
      parts.push(<Line key={`b${b}str`} x1={x0 + unit} y1={top - unit * 0.3} x2={x0 + unit} y2={top + h + unit * 0.3} stroke={C.line} strokeWidth={2} />);
      for (let k = 0; k < 10; k++)
        parts.push(<Circle key={`b${b}d${k}`} cx={x0 + unit} cy={top + unit * 0.5 + k * unit} r={unit * 0.45} fill={C.lilac} />);
    }
    cursor += unit * 3.2;
  }
  for (let k = 0; k < m.loose; k++) {
    const xk = cursor + k * unit * 1.4;
    parts.push(
      m.kind === "sticks" ? (
        <Rect key={`l${k}`} x={xk} y={top} width={unit * 0.16} height={h} rx={unit * 0.08} fill="#B07A3F" />
      ) : (
        <Circle key={`l${k}`} cx={xk + unit * 0.5} cy={top + h - unit * 0.5} r={unit * 0.45} fill={C.lilac} />
      ),
    );
  }
  return (
    <Svg width={W} height={H}>
      {parts}
    </Svg>
  );
}

function Digits({ m, size = 76 }) {
  const ds = m.digits.split("");
  const lit = (i) => {
    const place = ds.length === 2 && i === 0 ? "tens" : "ones";
    if (ds.length < 2) return null;
    if (m.light === "both" || m.light === place) return place === "tens" ? C.teal : C.lilac;
    return null;
  };
  return (
    <View style={{ alignItems: "center", marginBottom: 10 }}>
      <View style={{ flexDirection: "row", gap: 4 }} testID="digits">
        {ds.map((d, i) => (
          <View key={i} style={{ alignItems: "center" }}>
            <Text style={{ fontFamily: "Fredoka_700Bold", fontSize: size, lineHeight: size * 1.1, color: lit(i) ?? C.ink }}>{d}</Text>
            <View style={{ height: 6, width: size * 0.5, borderRadius: 3, backgroundColor: lit(i) ?? "transparent" }} />
          </View>
        ))}
      </View>
      {m.sum && (
        <Text style={{ fontFamily: "Fredoka_700Bold", fontSize: size * 0.42, color: C.ink, marginTop: 4 }}>
          <Text style={{ color: C.teal }}>{Number(m.digits) - (Number(m.digits) % 10)}</Text>
          {"  +  "}
          <Text style={{ color: C.lilac }}>{Number(m.digits) % 10}</Text>
        </Text>
      )}
    </View>
  );
}

/** The one picture on the board. Runs the demonstration's counting, one item at a time. */
function Picture({ model, replay, epoch, motion, onCount, onSettled, tapOrder, onTapCube, onTapPile, labels, hint }) {
  const [box, setBox] = useState(null);
  const plan = countPlan(model);
  const [step, setStep] = useState(0);
  // "bundle": show the ten loose blocks first, then let them slide into the rod.
  const [pre, setPre] = useState(model.anim === "bundle");
  const key = JSON.stringify(model);
  const settled = useRef(onSettled);
  settled.current = onSettled;
  const counter = useRef(onCount);
  counter.current = onCount;
  useEffect(() => {
    const timers = [];
    const wait = (fn, ms) => timers.push(setTimeout(fn, ms));
    const m = JSON.parse(key);
    const p = countPlan(m);
    setStep(0);
    if (m.anim === "bundle") {
      setPre(true);
      wait(() => setPre(false), motion ? 900 : 0);
      wait(() => settled.current?.(), motion ? 1700 : 0);
    } else if (p) {
      const ms = motion ? STEP_MS[p.mode] : 250;
      for (let k = 1; k <= p.total; k++)
        wait(() => {
          setStep(k);
          counter.current?.(p.say(k - 1));
        }, 900 + (k - 1) * ms);
      wait(() => settled.current?.(), 900 + p.total * ms);
    } else wait(() => settled.current?.(), motion ? 700 : 0);
    return () => timers.forEach(clearTimeout);
  }, [key, replay, epoch, motion]);

  const shown = pre ? { ...model, tens: model.tens - 1, loose: model.loose + 10 } : model;
  const digitsOnTop = model.digits && model.kind !== "digits";
  const inner = box && (
    <>
      {shown.kind === "blocks" && (
        <Blocks m={shown} W={box.w} H={box.h} step={plan ? step : 0} plan={pre ? null : plan} motion={motion} tapOrder={tapOrder} onTapCube={onTapCube} labels={labels} hint={hint} />
      )}
      {shown.kind === "line" && <NumberLine m={shown} W={box.w} H={box.h} step={step} plan={plan} />}
      {(shown.kind === "sticks" || shown.kind === "beads") && <Bundles m={shown} W={box.w} H={box.h} />}
      {shown.kind === "digits" && (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Digits m={shown} size={Math.min(140, box.h * 0.6)} />
        </View>
      )}
    </>
  );
  return (
    <View style={{ flex: 1 }}>
      {digitsOnTop && <Digits m={model} />}
      <View style={{ flex: 1 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {/* The wrapper never changes while a scene is on screen, so the blocks are not rebuilt. */}
        {onTapPile ? (
          <Pressable style={{ flex: 1 }} onPress={onTapPile} accessibilityRole="button" testID="pile">
            {inner}
          </Pressable>
        ) : (
          inner
        )}
      </View>
    </View>
  );
}

/** A small, still picture inside an answer card. Never shows a number that gives it away. */
function Mini({ m, w, h, most }) {
  if (m.kind === "number")
    return <Text style={{ fontFamily: "Fredoka_700Bold", fontSize: Math.min(56, h * 0.6), color: C.ink }}>{m.n}</Text>;
  if (m.kind === "blocks") return <Blocks m={{ ...m, light: undefined }} W={w} H={h} step={0} plan={null} motion={false} most={most} />;
  if (m.kind === "line") return <NumberLine m={m} W={w} H={h} step={0} plan={null} mini />;
  return <Bundles m={m} W={w} H={h} />;
}

function Answers({ options, onPick, locale }) {
  const wide = options.some((o) => o.kind === "line");
  const tall = options.some((o) => o.kind === "blocks" && o.tens > 0);
  const w = wide ? 320 : options.length === 3 ? 86 : 150;
  const h = wide ? 96 : tall ? 170 : 84;
  // One block size for every card, so a ten always looks ten times as big as a one.
  const most = Math.min(...options.filter((o) => o.kind === "blocks").map((o) => blockLayout(o, w, h).s), 46);
  return (
    <View style={[s.answers, wide && { flexDirection: "column" }]}>
      {options.map((o, i) => (
        <Pressable
          key={i}
          testID={`answer-${i}`}
          accessibilityRole="button"
          accessibilityLabel={`${locale === "af" ? "Antwoord" : "Answer"} ${i + 1}`}
          onPress={() => onPick(i)}
          style={({ pressed }) => [
            s.answer,
            { width: w + 20, height: h + 20 },
            pressed && { transform: [{ scale: 0.97 }] },
          ]}
        >
          <View style={{ width: w, height: h, alignItems: "center", justifyContent: "center" }}>
            <Mini m={o} w={w} h={h} most={most} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function Arrow({ onPress, locale, visible }) {
  if (!visible) return <View style={{ height: 76 }} />;
  return (
    <Pressable testID="next" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Volgende" : "Next"} onPress={onPress} style={s.arrow}>
      <Ionicons name="arrow-forward" size={38} color="#FFFFFF" />
    </Pressable>
  );
}

// ---- the player --------------------------------------------------------------------------
const fresh = (scene) => ({
  mode: scene.kind === "ask" ? "ask" : "plain",
  tries: 0,
  say: scene.say,
  model: scene.show,
  ready: false,
  made: 0,
  tapOrder: [],
});

/**
 * mode "lesson": scenes with teaching. mode "later": questions on your own, no help, a neutral
 * thank-you after each answer. onDone gets what happened, for the reviewer only.
 */
export default function D1Child({ data, mode, buddy, locale, onDone }) {
  const items = mode === "later" ? data.tasks.map((t) => ({ ...t, kind: "ask", show: t.show })) : data.scenes;
  const [i, setI] = useState(0);
  const [st, setSt] = useState(() => fresh(items[0]));
  const [replay, setReplay] = useState(0);
  const [log, setLog] = useState([]);
  const motion = useLearningMotion();
  const { speak, can } = useVoice(locale);
  const [sound, setSound] = useState(true);
  const scene = items[i];
  const thanks = locale === "af" ? "Dankie!" : "Thank you!";

  useEffect(() => {
    if (sound) speak(st.say);
  }, [st.say, replay, sound, speak]);

  const go = (n) => {
    if (n >= items.length) return onDone?.(log);
    setI(n);
    setSt(fresh(items[n]));
  };
  const next = () => {
    if (st.mode === "help") return setSt({ ...fresh(scene), tries: 1 });
    if (scene.kind === "finish") return onDone?.(log);
    go(i + 1);
  };
  const pick = (k) => {
    const right = k === scene.answer;
    if (mode === "later") {
      const entry = { id: scene.id, choice: k, right, face: scene.face != null && k === scene.face };
      setLog((l) => [...l, entry]);
      setSt({ ...st, mode: "thanks", say: thanks, ready: true });
      return;
    }
    if (st.tries === 0) setLog((l) => [...l, { id: scene.id, firstTry: right }]);
    if (right) setSt({ ...st, mode: "right", say: scene.right, model: scene.after ?? scene.show, ready: false });
    else if (st.tries === 0) setSt({ ...st, mode: "help", say: scene.help.say, model: scene.help.show, ready: false });
    else setSt({ ...st, mode: "reveal", say: scene.reveal, model: scene.help.show, ready: true });
  };
  const tapPile = () => {
    if (scene.kind !== "makeTens" || st.busy || st.ready) return;
    const loose = scene.show.loose - st.made * 10;
    if (loose < 10) return;
    const made = st.made + 1;
    const left = loose - 10;
    setSt({ ...st, made, busy: true, say: scene.each[made - 1], model: { ...scene.show, tens: made, loose: left } });
    setTimeout(
      () =>
        setSt((cur) =>
          left < 10 ? { ...cur, busy: false, say: scene.done, ready: true } : { ...cur, busy: false },
        ),
      motion ? 1300 : 300,
    );
  };
  // A child who does not tap is never stuck: after a while Wraggies makes the ten.
  const tapPileRef = useRef(tapPile);
  tapPileRef.current = tapPile;
  useEffect(() => {
    if (scene.kind !== "makeTens" || st.ready || st.busy) return undefined;
    const t = setTimeout(() => tapPileRef.current(), 6000);
    return () => clearTimeout(t);
  }, [scene.kind, st.made, st.ready, st.busy]);
  const tapCube = (k) => {
    if (st.ready || st.tapOrder.includes(k)) return;
    const order = [...st.tapOrder, k];
    if (sound) speak(String(order.length), true);
    const done = order.length === scene.show.loose;
    setSt({ ...st, tapOrder: order, ...(done ? { say: scene.done, ready: true } : {}) });
  };

  const onSettled = () => {
    setSt((cur) => (cur.mode === "ask" || scene.kind === "makeTens" || scene.kind === "tapEach" ? cur : { ...cur, ready: true }));
  };

  const asking = st.mode === "ask";
  const progress = (i + 1) / items.length;
  return (
    <View style={s.screen}>
      <View style={s.progress}>
        <View style={[s.progressFill, { width: `${progress * 100}%` }]} />
      </View>
      <View style={s.talk}>
        <BuddyPortrait buddy={buddy} style={{ width: 72, height: 72 }} excited={st.mode === "right"} />
        <View style={s.bubble} testID="say">
          <Text style={s.sayText}>{st.say}</Text>
        </View>
        <Pressable
          testID="again"
          accessibilityRole="button"
          accessibilityLabel={locale === "af" ? "Weer" : "Again"}
          onPress={() => {
            if (!can) setSound(true);
            setReplay((n) => n + 1);
          }}
          style={s.again}
        >
          <Ionicons name="volume-high" size={26} color={C.teal} />
        </Pressable>
      </View>
      <View style={s.board}>
        <Picture
          key={`${i}-${st.mode}-${st.tries}`}
          model={st.model}
          replay={replay}
          epoch={`${i}-${st.mode}-${st.tries}`}
          motion={motion}
          onCount={(n) => sound && speak(String(n), true)}
          onSettled={onSettled}
          tapOrder={scene.kind === "tapEach" ? st.tapOrder : null}
          onTapCube={scene.kind === "tapEach" ? tapCube : undefined}
          onTapPile={scene.kind === "makeTens" ? tapPile : undefined}
          labels={mode !== "later"}
          hint={scene.kind === "makeTens" && !st.ready && !st.busy}
        />
      </View>
      <View style={s.foot}>
        {asking ? (
          <Answers options={scene.options} onPick={pick} locale={locale} />
        ) : (
          <Arrow onPress={next} locale={locale} visible={st.ready} />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream, width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 14, paddingBottom: 14 },
  progress: { height: 6, borderRadius: 3, backgroundColor: "#F0E3C8", marginTop: 8, overflow: "hidden" },
  progressFill: { height: 6, backgroundColor: C.cube },
  talk: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  bubble: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: C.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 64,
    justifyContent: "center",
  },
  sayText: { fontFamily: "NunitoSans_700Bold", fontSize: 23, lineHeight: 30, color: C.ink },
  again: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.card,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  board: { flex: 1, minHeight: 220 },
  foot: { minHeight: 96, alignItems: "center", justifyContent: "center", gap: 10, paddingTop: 6 },
  answers: { flexDirection: "row", gap: 12, justifyContent: "center", flexWrap: "wrap" },
  answer: {
    backgroundColor: C.card,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: C.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  under: { position: "absolute", textAlign: "center", fontFamily: "Fredoka_700Bold", color: C.teal },
  lineLabel: { position: "absolute", width: 40, textAlign: "center", fontFamily: "Fredoka_700Bold", color: C.ink },
});
