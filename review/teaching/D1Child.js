/* global window */
// MIF3.2R child-centred player for demonstration D1 (draft, review only). One idea per screen:
// the mascot says one short sentence (read aloud where the device has a voice), one large
// picture shows it, and the child either taps one arrow, taps the picture itself, or picks one
// of two or three picture answers. Wraggies shows first, then does it with the child, then the
// child tries. A wrong answer brings a simpler picture and one sentence, never a mark; a second
// wrong answer brings an explanation of why, with "watch again". Help is offered, never forced.
// Reads only review data built by d1-build.cjs; nothing is stored or sent anywhere.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import BuddyPortrait from "./BuddyPortrait";
import { useLearningMotion } from "./LearningMotion";
const { cueFor } = require("./livingMascot/cue.cjs");
const { createNarration } = require("./livingMascot/narration.cjs");
// MIF3.3 D2 (Grade 6 decimals): the same player, with decimal pictures, shading and a comma key.
import { DEC_KINDS, DecMini, DecPicture, dec, decPlan, parseDec } from "./DecimalPictures";
// MIF3.4 D3 (Grade 7 operations): calculation pictures whose numbers the D3 script computed, a
// "work it out" tap on each part, and longer typed answers.
import { OPS_KINDS, OpsMini, OpsPicture, opsPlan, parseOps } from "./OperationPictures";
// G5.1 (D1 only): Astra's G2 scene, the child's chosen teacher in the six G3 poses, G4.1 blocks
// and the G4.2 number line. D2 keeps the earlier look while it stays a draft.
import G2Scene from "./G2Scene";
import { BlocksG4, ChalkDigits, LineG4 } from "./G4Pictures";
const P = require("./g5-pictures.cjs");
// G5.1A: the one door for Astra's approved teacher motion assets (none approved yet).
const PE = require("./presentation-events.cjs");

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
const STEP_MS = { ones: 700, tens: 950, on: 700, jump: 900, tenths: 800, parts: 1100 };

// ---- read aloud --------------------------------------------------------------------------
// Uses the device's own voice (no outside service). Many devices have no Afrikaans voice:
// then there is no speaker button rather than English sounds reading Afrikaans.
// A1: `narration` (livingMascot/narration.cjs) is told when a line tagged with a cue id really
// starts, reaches each word and ends, so the teacher's mouth follows the actual voice.
function useVoice(locale, narration) {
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
    (text, queue = false, tag = null) => {
      if (!synth || !voice || !text) return;
      if (!queue) {
        synth.cancel();
        narration?.stop();
      }
      const u = new window.SpeechSynthesisUtterance(String(text));
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.9;
      if (tag && narration) {
        u.onstart = () => narration.start(tag);
        // The word itself (from the boundary's place in the line) sets how long the mouth moves.
        const line = String(text);
        u.onboundary = (e) => {
          if (e.name !== "word") return;
          const from = Number(e.charIndex) || 0;
          const len = Number(e.charLength) || line.slice(from).search(/\s|$/);
          narration.word(tag, performance.now(), line.slice(from, from + Math.max(0, len)));
        };
        u.onend = u.onerror = () => narration.end(tag);
      }
      synth.speak(u);
    },
    [synth, voice, narration],
  );
  useEffect(
    () => () => {
      synth?.cancel();
      narration?.stop();
    },
    [synth, narration],
  );
  return { speak, can: Boolean(voice) };
}

// ---- pictures ----------------------------------------------------------------------------
/** The items a demonstration counts, one at a time, and the number said for each. */
function countPlan(m) {
  if (DEC_KINDS.includes(m.kind)) return decPlan(m);
  if (OPS_KINDS.includes(m.kind)) return opsPlan(m);
  const mode = m.count ?? (m.anim === "jump" ? "jump" : null);
  if (!mode) return null;
  if (m.kind === "blocks") {
    if (mode === "ones") return { mode, total: m.loose, say: (k) => k + 1 };
    if (mode === "tens") return { mode, total: m.tens, say: (k) => (k + 1) * 10 };
    if (mode === "on") return { mode, total: m.loose, say: (k) => m.tens * 10 + k + 1 };
  }
  if (m.kind === "line") {
    if (mode === "on") return { mode, total: m.small, say: (k) => m.big * 10 + k + 1 };
    // G5.1A: every jump from 0, the big ones first, then the small ones (28: 10, 20, 21 ... 28).
    if (mode === "all") return { mode, total: m.big + m.small, say: (k) => (k < m.big ? (k + 1) * 10 : m.big * 10 + (k - m.big) + 1) };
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
 * A number line drawn TO SCALE: every one is the same width, every ten ten times as wide
 * (founder, 21 December 2026: never stretch or squeeze part of a continuous scale). On a phone a
 * small jump is only a few points wide, so when there are small jumps a second, MAGNIFIED line
 * below shows just the last ten (for 46, from 40 to 50), joined to its place on the real line by
 * dashed guides and marked with a magnifying glass. Both lines are mathematically exact.
 */
function NumberLine({ m, W, H, step, plan, mini }) {
  const pad = mini ? 14 : 26;
  const bigShown = plan && plan.mode !== "on" ? Math.min(step, m.big) : m.big;
  const smallShown = plan?.mode === "on" ? Math.min(step, m.small) : plan && step < m.big ? 0 : m.small;
  const glowTens = m.light === "tens" || m.light === "both";
  const glowOnes = m.light === "ones" || m.light === "both";
  const at = bigShown * 10 + smallShown;
  const zoom = m.small > 0;
  const y = H * (zoom ? (mini ? 0.3 : 0.34) : mini ? 0.72 : 0.62);
  const yz = H * (mini ? 0.84 : 0.8);
  const unit = (W - 2 * pad) / m.end; // one, to scale
  const x = (v) => pad + v * unit;
  const z0 = m.big * 10;
  const zunit = (W - 2 * pad) / 10; // one, on the magnified line
  const zx = (v) => pad + (v - z0) * zunit;
  const arc = (X, a, b, yy, h) => `M ${X(a)} ${yy} Q ${(X(a) + X(b)) / 2} ${yy - h} ${X(b)} ${yy}`;
  const fs = mini ? 13 : 18;
  const bigH = Math.min(H * (zoom ? 0.2 : mini ? 0.45 : 0.3), unit * 10 * 0.5);
  const ticks = Array.from({ length: m.end + 1 }, (_, v) => v);
  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H}>
        {zoom && <Rect x={x(z0)} y={y - 8} width={unit * 10} height={16} rx={4} fill={C.lilacSoft} />}
        <Line x1={x(0)} y1={y} x2={x(m.end)} y2={y} stroke={C.ink} strokeWidth={mini ? 2 : 3} />
        {ticks.map((v) => (
          <Line key={v} x1={x(v)} y1={y - (v % 10 ? 3 : 9)} x2={x(v)} y2={y + (v % 10 ? 3 : 9)} stroke={v % 10 ? "#9AA6A4" : C.ink} strokeWidth={v % 10 ? 1 : 2} />
        ))}
        {Array.from({ length: bigShown }, (_, k) => (
          <Path key={`b${k}`} d={arc(x, k * 10, (k + 1) * 10, y, bigH)} stroke={C.teal} strokeWidth={glowTens ? 6 : 3.5} fill="none" />
        ))}
        {Array.from({ length: smallShown }, (_, k) => (
          <Path key={`s${k}`} d={arc(x, z0 + k, z0 + k + 1, y, Math.max(3, unit * 0.7))} stroke={C.lilac} strokeWidth={2} fill="none" />
        ))}
        {!mini && <Circle cx={x(at)} cy={y} r={zoom ? 6 : 9} fill={C.cube} stroke={C.cubeEdge} strokeWidth={2} />}
        {zoom && (
          <>
            <Line x1={x(z0)} y1={y + (mini ? 9 : 34)} x2={zx(z0)} y2={yz - 10} stroke={C.lilac} strokeWidth={1.5} strokeDasharray="5 4" />
            <Line x1={x(z0 + 10)} y1={y + (mini ? 9 : 34)} x2={zx(z0 + 10)} y2={yz - 10} stroke={C.lilac} strokeWidth={1.5} strokeDasharray="5 4" />
            <Line x1={zx(z0)} y1={yz} x2={zx(z0 + 10)} y2={yz} stroke={C.ink} strokeWidth={mini ? 2 : 3} />
            {Array.from({ length: 11 }, (_, k) => (
              <Line key={`z${k}`} x1={zx(z0 + k)} y1={yz - (k % 10 ? 6 : 10)} x2={zx(z0 + k)} y2={yz + (k % 10 ? 6 : 10)} stroke={k % 10 ? C.line : C.ink} strokeWidth={k % 10 ? 1.5 : 2} />
            ))}
            {Array.from({ length: smallShown }, (_, k) => (
              <Path key={`zs${k}`} d={arc(zx, z0 + k, z0 + k + 1, yz, Math.min(zunit * 0.8, H * 0.14))} stroke={C.lilac} strokeWidth={glowOnes ? 4 : 3} fill="none" />
            ))}
            {!mini && <Circle cx={zx(at < z0 ? z0 : at)} cy={yz} r={9} fill={C.cube} stroke={C.cubeEdge} strokeWidth={2} />}
          </>
        )}
      </Svg>
      {zoom && (
        <View testID="magnified" style={{ position: "absolute", left: pad - 4, top: yz - (mini ? 30 : 44) }}>
          <Ionicons name="search" size={mini ? 14 : 20} color={C.lilac} />
        </View>
      )}
      <Text style={[s.lineLabel, { left: x(0) - 20, top: y + 12, fontSize: fs }]}>0</Text>
      {!mini &&
        Array.from({ length: bigShown }, (_, k) => (
          <Text key={k} style={[s.lineLabel, { left: x((k + 1) * 10) - 20, top: y + 12, fontSize: fs, color: glowTens ? C.teal : C.ink }]}>
            {(k + 1) * 10}
          </Text>
        ))}
      {!mini && !zoom && m.end % 10 === 0 && bigShown * 10 !== m.end && (
        <Text style={[s.lineLabel, { left: x(m.end) - 20, top: y + 12, fontSize: fs, color: C.line }]}>{m.end}</Text>
      )}
      {!mini && zoom && (
        <>
          <Text style={[s.lineLabel, { left: zx(z0) - 20, top: yz + 12, fontSize: fs }]}>{z0}</Text>
          <Text style={[s.lineLabel, { left: zx(z0 + 10) - 20, top: yz + 12, fontSize: fs }]}>{z0 + 10}</Text>
          {smallShown > 0 && smallShown < 10 && (
            <Text style={[s.lineLabel, { left: zx(at) - 20, top: yz + 12, fontSize: fs, color: C.lilac }]}>{at}</Text>
          )}
        </>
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
function Picture({ model, replay, epoch, motion, onCount, onSettled, tapOrder, onTapCube, onTapPile, labels, hint, onTapColumn, shaded, locale, onTapStep, placed, g2, states, digitSize, manualStep, tapHint, onTapDigit, tappedDigits, revealed, onTapPart }) {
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
  // G5.1A: on a tap-to-count screen the CHILD moves the counting on (manualStep), so nothing
  // here counts by itself.
  const manual = manualStep != null;
  useEffect(() => {
    if (manual) return undefined;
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
  }, [key, replay, epoch, motion, manual]);
  const at = manual ? manualStep : step;

  const shown = pre ? { ...model, tens: model.tens - 1, loose: model.loose + 10 } : model;
  const digitsOnTop = model.digits && model.kind !== "digits";
  const inner = box && (
    <>
      {shown.kind === "blocks" &&
        (g2 ? (
          <BlocksG4 m={shown} W={box.w} H={box.h} step={plan ? at : 0} plan={pre ? null : plan} motion={motion} tapOrder={tapOrder} onTapCube={onTapCube} labels={labels} hint={hint} states={states} ghost={manual} />
        ) : (
          <Blocks m={shown} W={box.w} H={box.h} step={plan ? step : 0} plan={pre ? null : plan} motion={motion} tapOrder={tapOrder} onTapCube={onTapCube} labels={labels} hint={hint} />
        ))}
      {shown.kind === "line" &&
        (g2 ? <LineG4 m={shown} W={box.w} H={box.h} step={at} plan={plan} motion={motion} locale={locale} /> : <NumberLine m={shown} W={box.w} H={box.h} step={at} plan={plan} />)}
      {(shown.kind === "sticks" || shown.kind === "beads") && <Bundles m={shown} W={box.w} H={box.h} />}
      {DEC_KINDS.includes(shown.kind) && (
        <DecPicture m={shown} W={box.w} H={box.h} step={step} plan={plan} motion={motion} onTapColumn={onTapColumn} shaded={shaded} locale={locale} labels={labels} onTapStep={onTapStep} placed={placed} />
      )}
      {OPS_KINDS.includes(shown.kind) && (
        <OpsPicture m={shown} W={box.w} H={box.h} step={step} plan={plan} revealed={revealed} onTapPart={onTapPart} locale={locale} />
      )}
      {shown.kind === "digits" && (
        <View style={{ flex: 1, justifyContent: "center" }}>
          {g2 ? <ChalkDigits m={shown} size={Math.min(140, box.h * 0.6)} /> : <Digits m={shown} size={Math.min(140, box.h * 0.6)} />}
        </View>
      )}
    </>
  );
  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      {digitsOnTop && (g2 ? <ChalkDigits m={model} size={digitSize} onTapDigit={onTapDigit} tapped={tappedDigits} locale={locale} /> : <Digits m={model} />)}
      {/* minHeight 0 (G5.1A): when digits appear above the picture after the child has counted,
          the picture's box shrinks and the blocks are fitted again, instead of running off the board. */}
      <View style={{ flex: 1, minHeight: 0 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {/* The wrapper never changes while a scene is on screen, so the blocks are not rebuilt. */}
        {onTapPile ? (
          <Pressable style={{ flex: 1 }} onPress={onTapPile} accessibilityRole="button" accessibilityLabel={locale === "af" ? "Tik die prent" : "Tap the picture"} testID="pile">
            {inner}
            {/* G5.1A: a dashed chalk edge says "tap here" while the child is counting. */}
            {tapHint && <View pointerEvents="none" testID="tap-here" style={s.tapHere} />}
          </Pressable>
        ) : (
          inner
        )}
      </View>
    </View>
  );
}

/** A small, still picture inside an answer card. Never shows a number that gives it away. */
function Mini({ m, w, h, most, g2, states, locale, fontPx }) {
  if (g2 && m.kind === "number")
    return <Text style={{ fontFamily: "PatrickHand", fontSize: Math.min(64, h * 0.7), color: "#fff9df" }}>{m.n}</Text>;
  if (g2 && m.kind === "blocks") return <BlocksG4 m={{ ...m, light: undefined }} W={w} H={h} motion={false} labels={false} states={states} />;
  if (g2 && m.kind === "line") return <LineG4 m={m} W={w} H={h} motion={false} fontPx={fontPx ?? 13} locale={locale} />;
  if (DEC_KINDS.includes(m.kind)) return <DecMini m={m} w={w} h={h} />;
  if (OPS_KINDS.includes(m.kind)) return <OpsMini m={m} w={w} h={h} />;
  if (m.kind === "number")
    return <Text style={{ fontFamily: "Fredoka_700Bold", fontSize: Math.min(56, h * 0.6), color: C.ink }}>{m.n}</Text>;
  if (m.kind === "blocks") return <Blocks m={{ ...m, light: undefined }} W={w} H={h} step={0} plan={null} motion={false} most={most} />;
  if (m.kind === "line") return <NumberLine m={m} W={w} H={h} step={0} plan={null} mini />;
  return <Bundles m={m} W={w} H={h} />;
}

/** G5.1 answer cards on the chalkboard: the same size and look for every option, sized to the
 * room there is (P.answerSize), one block size for every card. */
function BoardAnswers({ options, onPick, locale, room }) {
  const { w, h, column, fontPx } = P.answerSize(options, room);
  const states = options.filter((o) => o.kind === "blocks").map((o) => ({ tens: o.tens, loose: o.loose }));
  return (
    <View style={[s.answers, column && { flexDirection: "column" }]}>
      {options.map((o, i) => (
        <Pressable
          key={i}
          testID={`answer-${i}`}
          accessibilityRole="button"
          accessibilityLabel={`${locale === "af" ? "Antwoord" : "Answer"} ${i + 1}`}
          onPress={() => onPick(i)}
          style={({ pressed }) => [s.tile, { width: w + 16, height: h + 16 }, pressed && { transform: [{ scale: 0.97 }] }]}
        >
          <View style={{ width: w, height: h, alignItems: "center", justifyContent: "center" }}>
            <Mini m={o} w={w} h={h} g2 states={states} locale={locale} fontPx={fontPx} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function Answers({ options, onPick, locale }) {
  const wide = options.some((o) => o.kind === "line" || o.kind === "dline" || (o.kind === "expr" && o.e) || o.kind === "area");
  const tall = options.some((o) => (o.kind === "blocks" && o.tens > 0) || o.kind === "grid");
  const w = wide ? 320 : options.length === 3 ? 86 : 150;
  const h = wide ? (options.some((o) => (o.kind === "line" && o.small > 0) || (o.kind === "dline" && o.zoom != null) || o.kind === "area") ? 150 : 96) : tall ? 150 : 84;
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

/** A number pad for typed answers (later questions): 48-point keys, one number, then OK. */
function Pad({ onDone, decimal, compact, size, locale, long }) {
  const [v, setV] = useState("");
  // D3 (long): whole numbers up to six digits (7222), decimals with up to three whole digits
  // (6,75). OK gives the value in hundredths (parseOps), or null if it is not one.
  // Whole numbers: at most two digits. Decimals (D2): "0,35" style. Three places may be typed so
  // the CAPS-noted slip (12 hundredths written 0,012) can be seen; it is never right. OK gives the
  // value in hundredths (null if it is not a two-place decimal) and the text as typed.
  const add = (d) =>
    setV((x) => {
      if (!decimal) return x.length < (long ? 6 : 2) ? x + d : x;
      if (d === ",") return x.includes(",") ? x : (x || "0") + ",";
      const [, places = null] = x.split(",");
      if (places == null) return x.length < (long ? 3 : 1) ? x + d : x;
      return places.length < 3 ? x + d : x;
    });
  // G5.1A: the keys with pictures have spoken names, and "done" is an arrow, never a tick: a
  // tick could look like "right" while the child answers on their own (founder).
  const names = { "key-del": locale === "af" ? "Vee uit" : "Delete", "key-ok": locale === "af" ? "Klaar" : "Done" };
  const key = (label, onPress, id, wide) => (
    <Pressable key={id} testID={id} accessibilityRole="button" accessibilityLabel={names[id] ?? String(label)} onPress={onPress} style={[s.key, compact && { height: 48 }, size && { width: size.keyW, height: size.keyH }, wide && { width: 112 }, id === "key-ok" && { backgroundColor: C.teal }]}>
      {typeof label === "string" && label.length < 3 ? <Text style={s.keyText}>{label}</Text> : label}
    </Pressable>
  );
  return (
    <View style={{ alignItems: "center", gap: compact ? 6 : 8 }}>
      <View style={[s.typed, compact && { height: 50 }]} testID="typed">
        <Text style={s.typedText}>{v || " "}</Text>
      </View>
      {compact && !decimal ? (
        // Phone boards: four columns, three rows, so the picture keeps a row's worth of room.
        <View style={[s.pad, { width: size ? size.w : 4 * 64 + 3 * 6, gap: 6 }]}>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "del", "ok"].map((d) =>
            d === "del"
              ? key(<Ionicons name="backspace-outline" size={26} color={C.ink} />, () => setV((x) => x.slice(0, -1)), "key-del")
              : d === "ok"
                ? key(<Ionicons name="arrow-forward" size={30} color="#FFFFFF" />, () => v && onDone(Number(v), v), "key-ok")
                : d === "0"
                  ? key("0", () => setV((x) => (x && x.length < 2 ? x + "0" : x)), "key-0")
                  : key(d, () => add(d), `key-${d}`),
          )}
        </View>
      ) : (
      <View style={s.pad}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => key(d, () => add(d), `key-${d}`))}
        {decimal && key(",", () => add(","), "key-comma")}
        {!decimal && key(<Ionicons name="backspace-outline" size={26} color={C.ink} />, () => setV((x) => x.slice(0, -1)), "key-del")}
        {key("0", () => (decimal ? add("0") : setV((x) => (x && x.length < (long ? 6 : 2) ? x + "0" : x))), "key-0")}
        {decimal && key(<Ionicons name="backspace-outline" size={26} color={C.ink} />, () => setV((x) => x.slice(0, -1)), "key-del")}
        {key(<Ionicons name="arrow-forward" size={30} color="#FFFFFF" />, () => v && onDone(long ? parseOps(v) : decimal ? parseDec(v) : Number(v), v), "key-ok", decimal)}
      </View>
      )}
    </View>
  );
}

/** G5.1A building keys: add a ten, add a one, take the last one away. Each is at least 56 px,
 * and says its value in words and number, not by colour alone. */
function BuildKeys({ locale, model, canUndo, onStep, column }) {
  const af = locale === "af";
  const key = (id, label, a11y, style, enabled) => (
    <Pressable
      key={id}
      testID={`build-${id}`}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={() => onStep(id)}
      style={({ pressed }) => [s.buildKey, style, !enabled && { opacity: 0.35 }, pressed && { transform: [{ scale: 0.96 }] }]}
    >
      {label}
    </Pressable>
  );
  return (
    <View style={[s.footRow, column && { flexDirection: "column", gap: 12 }]}>
      {key("ten", <Text style={s.buildText}>+10</Text>, af ? "Sit ’n tien by" : "Add a ten", s.buildTen, Boolean(P.buildStep(model, "ten")))}
      {key("one", <Text style={s.buildText}>+1</Text>, af ? "Sit ’n een by" : "Add a one", s.buildOne, Boolean(P.buildStep(model, "one")))}
      {key("undo", <Ionicons name="arrow-undo" size={26} color="#093f3b" />, af ? "Haal die laaste weg" : "Take the last one away", null, canUndo)}
    </View>
  );
}

function Arrow({ onPress, locale, visible, board }) {
  if (!visible) return <View style={{ height: board ? 64 : 76 }} />;
  // On the chalkboard: cream with a teal arrow, like the other board buttons, so it stands out.
  return (
    <Pressable testID="next" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Volgende" : "Next"} onPress={onPress} style={board ? s.boardArrow : s.arrow}>
      <Ionicons name="arrow-forward" size={board ? 34 : 38} color={board ? "#093f3b" : "#FFFFFF"} />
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
  offered: false,
  at: null,
  // G5.1A: taps so far when the child counts; digits tapped; the pictures before each build step.
  count: 0,
  digits: [],
  hist: [],
  // G5.1A: Wraggies made at least one step of the number the child is building (help).
  helped: false,
});
/** After this long with no tap, Wraggies OFFERS help (a hand button). It never acts alone:
 * a child may simply be thinking (founder, 21 December 2026). */
const OFFER_AFTER_MS = 9000;

/**
 * mode "lesson": scenes with teaching. mode "later": questions on your own, no help, a neutral
 * thank-you after each answer. onDone gets what happened, for the reviewer only. Anything
 * Wraggies does for the child is logged as shown (shownByWraggies), never as the child's own.
 */
export default function D1Child({ data, mode, buddy, locale, onDone, g2, teacher, responsePoses, onExit, seed }) {
  const items = mode === "later" ? data.tasks.map((t) => ({ ...t, kind: t.type ? "type" : "ask", show: t.show })) : data.scenes;
  const [i, setI] = useState(0);
  const [st, setSt] = useState(() => fresh(items[0]));
  const [replay, setReplay] = useState(0);
  const [log, setLog] = useState([]);
  const motion = useLearningMotion();
  const [narration] = useState(() => createNarration());
  const { speak, can } = useVoice(locale, narration);
  const [sound, setSound] = useState(true);
  const scene = items[i];
  // A1: the authored frame on screen. A new screen, response frame or replay is a new frame, so
  // the teacher's living cue (and its narration) for the old one is cancelled.
  const frame = `${mode}:${i}:${scene.id}:${st.mode}:${st.tries}:${replay}`;
  const thanks = locale === "af" ? "Dankie!" : "Thank you!";
  const note = (entry) => setLog((l) => [...l, entry]);
  // G5.1A (founder-approved): answer cards in a shuffled order that stays the same for the
  // whole attempt. D1 only (g2); D2 keeps its authored order while it is a draft.
  const [attempt] = useState(() => seed ?? `${Date.now()}-${Math.random()}`);
  const order = g2 && scene.options ? P.shuffleOrder(scene.options.length, `${attempt}:${scene.id}`) : scene.options?.map((_, k) => k);
  const shownOptions = order?.map((k) => scene.options[k]);

  useEffect(() => {
    if (sound) speak(st.say, false, frame);
    // `frame` changes with every authored frame; the line is read when its words change or on replay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  // Back: the previous screen from its start. Never during the later questions (on your own).
  const back = () => i > 0 && go(i - 1);
  // `k` is the place tapped; the authored option there is order[k], so marking is unchanged.
  const pick = (place) => {
    const k = P.optionAt(order, place);
    const right = k === scene.answer;
    if (mode === "later") {
      note({
        id: scene.id,
        form: scene.form,
        choice: k,
        // The order the cards were shown in (authored option in each place).
        shown: order,
        right,
        face: scene.face != null && k === scene.face,
        // D2: which shortcut the wrong choice fits ("pick the longer" or "pick the shorter").
        longer: scene.longer != null && k === scene.longer,
        shorter: scene.shorter != null && k === scene.shorter,
        // D3: the catalogue pattern a wrong choice fits, if any (one answer is never evidence).
        mixUp: scene.mixUps?.[String(k)] ?? null,
      });
      setSt({ ...st, mode: "thanks", say: thanks, ready: true });
      return;
    }
    if (st.tries === 0) note({ id: scene.id, firstTry: right });
    if (right) setSt({ ...st, mode: "right", say: scene.right, model: scene.after ?? scene.show, ready: false });
    else if (st.tries === 0) setSt({ ...st, mode: "help", say: scene.help.say, model: scene.help.show, ready: false });
    else {
      // Second miss: explain WHY while the picture demonstrates it. The child can watch it
      // again or go on. This is never taken as understanding.
      note({ id: scene.id, explained: true });
      setSt({ ...st, mode: "reveal", say: scene.reveal, model: scene.help.why ?? scene.help.show, ready: false });
    }
  };
  const typed = (n, text) => {
    note({
      id: scene.id,
      form: scene.form,
      typed: text ?? n,
      right: n === scene.answer,
      added: scene.added != null && n === scene.added,
      // D2: the CAPS p252 slip, 12 hundredths typed as 0,012.
      zeroSlip: scene.zeroSlip != null && text === scene.zeroSlip,
      mixUp: n != null ? scene.mixUps?.[String(n)] ?? null : null,
    });
    setSt({ ...st, mode: "thanks", say: thanks, ready: true });
  };
  const tapPile = (byWraggies = false) => {
    if (scene.kind !== "makeTens" || st.busy || st.ready) return;
    const loose = scene.show.loose - st.made * 10;
    if (loose < 10) return;
    const made = st.made + 1;
    const left = loose - 10;
    if (byWraggies) note({ id: scene.id, shownByWraggies: `ten ${made}` });
    setSt({ ...st, made, busy: true, offered: false, say: byWraggies ? scene.shown : scene.each[made - 1], model: { ...scene.show, tens: made, loose: left } });
    setTimeout(
      () =>
        setSt((cur) =>
          left < 10 ? { ...cur, busy: false, say: scene.done, ready: true } : { ...cur, busy: false, say: byWraggies ? scene.each[made - 1] : cur.say },
        ),
      motion ? 1300 : 300,
    );
  };
  const tapCube = (k, byWraggies = false) => {
    if (st.ready || st.tapOrder.includes(k)) return;
    const order = [...st.tapOrder, k];
    if (sound) speak(String(order.length), true, frame);
    const done = order.length === scene.show.loose;
    setSt((cur) => ({ ...cur, tapOrder: order, offered: false, ...(done ? { say: scene.done, ready: true } : byWraggies ? { say: scene.shown } : cur.offered ? { say: scene.say } : {}) }));
  };
  // G5.1A tap to count: each tap counts the next ten, block or jump, at the child's pace.
  const plan = scene.kind === "tapCount" ? countPlan(scene.show) : null;
  const tapCount = (byWraggies = false) => {
    if (!plan || st.ready) return;
    const k = st.count + 1;
    if (k > plan.total) return;
    if (byWraggies) note({ id: scene.id, shownByWraggies: `count ${k}` });
    if (sound) speak(String(plan.say(k - 1)), true, frame);
    const done = k === plan.total;
    setSt((cur) => ({
      ...cur,
      count: k,
      offered: false,
      // Once all are counted the number appears (the picture after counting).
      ...(done ? { say: scene.done, ready: true, model: scene.after ?? cur.model } : byWraggies ? { say: scene.shown } : cur.offered ? { say: scene.say } : {}),
    }));
  };
  // G5.1A tap the digits: the place lights up in the picture and Wraggies says what it stands for.
  const tapDigit = (place, byWraggies = false) => {
    if (scene.kind !== "tapDigits" || st.ready) return;
    const line = place === "tens" ? scene.tens : scene.ones;
    if (byWraggies) note({ id: scene.id, shownByWraggies: `digit ${place}` });
    if (st.digits.includes(place)) {
      if (sound) speak(line, false, frame);
      return;
    }
    const digits = [...st.digits, place];
    const both = digits.length === 2;
    setSt((cur) => ({
      ...cur,
      digits,
      offered: false,
      say: both ? `${line} ${scene.done}` : line,
      model: { ...scene.show, light: both ? "both" : place, ...(both ? { sum: true } : {}) },
      ready: both,
    }));
  };
  // G5.1A build the number: "+10", "+1", or take the last one away.
  const worth = (m) => (m.kind === "line" ? m.big * 10 + m.small : m.tens * 10 + m.loose);
  const buildDo = (step, byWraggies = false) => {
    if (scene.kind !== "build" || st.ready) return;
    const m = step === "undo" ? st.hist.at(-1) : P.buildStep(st.model, step);
    if (!m) return;
    const hist = step === "undo" ? st.hist.slice(0, -1) : [...st.hist, st.model];
    const v = worth(m);
    if (byWraggies) note({ id: scene.id, shownByWraggies: step });
    if (sound) speak(String(v), true, frame);
    const done = v === scene.target;
    const helped = st.helped || byWraggies;
    // The record says when Wraggies helped build it, so a helped build is never read as the
    // child's own (G5.1A review).
    if (done) note({ id: scene.id, built: true, helped });
    setSt((cur) => ({
      ...cur,
      helped,
      // The child put the last piece in: the lesson's "right" frame (its fixed celebrating pose).
      // Not when Wraggies made the last step. Lesson only; never evidence.
      ...(done && !byWraggies ? { mode: "right" } : {}),
      model: m,
      hist,
      offered: false,
      say: done ? scene.done : v > scene.target ? scene.over : byWraggies ? scene.shown : cur.say === scene.over || cur.offered ? scene.say : cur.say,
      ready: done,
    }));
  };
  // D2 shading: the child taps columns (tenths). Tapping the last shaded column takes it away,
  // so a child who shades too many can put it right. Wraggies shades only when asked (help).
  const shade = (k, byWraggies = false) => {
    if (scene.kind !== "shade" || st.ready) return;
    const cols = st.made === k + 1 ? k : k + 1;
    const done = cols * 10 === scene.target;
    if (sound) speak(String(cols), true, frame);
    setSt((cur) => ({ ...cur, made: cols, offered: false, say: done ? scene.done : byWraggies ? scene.shown : cur.offered ? scene.say : cur.say, ready: done }));
  };
  // D2 placing: the child taps the magnified line and the dot moves there (to the nearest
  // hundredth). Tapping again moves it, so a wrong place can be put right.
  const place = (h, byWraggies = false) => {
    if (scene.kind !== "place" || st.ready) return;
    const done = h === scene.target;
    if (sound) speak(dec(h), true, frame);
    setSt((cur) => ({ ...cur, at: h, offered: false, say: done ? scene.done : byWraggies ? scene.shown : cur.offered ? scene.say : cur.say, ready: done }));
  };
  // D3 working out: the child taps each part (a term, a pair of brackets, a row, a part of the
  // rectangle, a packet or a friend) and its value appears. The values come with the picture,
  // computed by the D3 script; for packets the running total is said.
  const workPart = (k, byWraggies = false) => {
    if (scene.kind !== "work" || st.ready || st.tapOrder.includes(k) || k >= scene.parts) return;
    const order = [...st.tapOrder, k];
    if (byWraggies) note({ id: scene.id, shownByWraggies: `part ${k + 1}` });
    const parts = scene.show.calc?.parts ?? [];
    const said = scene.show.kind === "packets" ? parts[order.length - 1] : parts[k];
    if (sound && said) speak(String(said), true, frame);
    const done = order.length === scene.parts;
    setSt((cur) => ({ ...cur, tapOrder: order, offered: false, ...(done ? { say: scene.done, ready: true } : byWraggies ? { say: scene.shown } : cur.offered ? { say: scene.say } : {}) }));
  };
  // Help on offer: after a quiet spell the hand appears. Wraggies acts only when it is tapped.
  const doing = ["makeTens", "tapEach", "tapCount", "tapDigits", "build", "shade", "place", "work"].includes(scene.kind);
  useEffect(() => {
    if (!doing || st.ready || st.busy || st.offered) return undefined;
    const t = setTimeout(() => setSt((cur) => ({ ...cur, offered: true, say: scene.offer })), OFFER_AFTER_MS);
    return () => clearTimeout(t);
  }, [doing, scene, st.made, st.tapOrder.length, st.count, st.digits.length, st.model, st.ready, st.busy, st.offered]);
  const help = () => {
    if (scene.kind === "makeTens") return tapPile(true);
    if (scene.kind === "tapCount") return tapCount(true);
    if (scene.kind === "tapDigits") return tapDigit(st.digits.includes("tens") ? "ones" : "tens", true);
    if (scene.kind === "build") {
      const step = P.buildHelpStep(st.model, scene.target);
      return step && buildDo(step, true);
    }
    if (scene.kind === "shade") {
      // One column towards the target: shade the next, or take one away if there are too many.
      const want = scene.target / 10;
      if (st.made === want) return;
      note({ id: scene.id, shownByWraggies: `column ${st.made < want ? st.made + 1 : st.made}` });
      return shade(st.made < want ? st.made : st.made - 1, true);
    }
    if (scene.kind === "work") {
      // Wraggies works out the next part the child has not done yet, and says so.
      const k = Array.from({ length: scene.parts }, (_, j) => j).find((j) => !st.tapOrder.includes(j));
      return k == null ? undefined : workPart(k, true);
    }
    if (scene.kind === "place") {
      // One hundredth towards the target, starting from the start of the magnified tenth.
      const from = st.at ?? scene.show.zoom * 10;
      const to = from === scene.target ? from : from + (from < scene.target ? 1 : -1);
      note({ id: scene.id, shownByWraggies: `step ${dec(to)}` });
      return place(to, true);
    }
    // Touch-counting: Wraggies touches the next block and says its number.
    const nextBlock = Array.from({ length: scene.show.loose }, (_, k) => k).find((k) => !st.tapOrder.includes(k));
    if (nextBlock == null) return;
    note({ id: scene.id, shownByWraggies: `block ${st.tapOrder.length + 1}` });
    tapCube(nextBlock, true);
  };

  const onSettled = () => {
    setSt((cur) => (cur.mode === "ask" || doing ? cur : { ...cur, ready: true }));
  };

  const asking = st.mode === "ask";
  const progress = (i + 1) / items.length;
  if (g2) {
    // The teacher's pose comes only from the authored frame: the scene's own pose, or the fixed
    // pose of the lesson's response frame (right, help, reveal). The later questions have none.
    const pose = P.teacherPose(mode, st.mode, scene.pose, responsePoses);
    // On your own: the picture exactly as authored for the question, with nothing lit, counted
    // or moving that could point at an answer.
    const model = mode === "later" ? P.still(st.model) : st.model;
    const statesFor =
      model.kind !== "blocks" ? undefined : scene.kind === "build" ? P.buildStates(scene.target) : P.blockStates(scene.kind === "makeTens" ? scene.show : model, scene.kind === "makeTens");
    // G5.1A: an approved motion asset for this authored pose, if Astra's are approved; never on
    // your own unless it is the same whatever the child does (presentation-events.cjs).
    const shows = PE.resolve({ pose, mode, teacher, reducedMotion: !motion });
    // A1: Astra's living mascot for this authored frame. None on your own (no cue, so nothing is
    // mounted that could move), and the mouth only while this frame's words are really being read:
    // its line, and (founder, 21 December 2026) the numbers said aloud as the child counts.
    const live = cueFor({ host: mode, phase: scene.phase, state: st.mode, pose, teacher, frame, narration: sound && can });
    const sign = P.phaseSign(mode, scene.phase);
    return (
      <G2Scene
        teacher={teacher}
        pose={pose}
        event={shows.event}
        motionAsset={shows.asset}
        live={live}
        reducedMotion={!motion}
        muted={!(sound && can)}
        narration={narration}
        say={st.say}
        locale={locale}
        onExit={onExit}
        onSound={() => {
          if (!can) setSound(true);
          setReplay((n) => n + 1);
        }}
      >
        {({ w, h }) => {
          const B = P.boardLayout({ w, h }, { kind: st.mode === "ask" ? "ask" : scene.kind === "type" && st.mode !== "thanks" ? "type" : "other", options: scene.options ?? [], model });
          const { row, compact, top, footW } = B;
          const signBox = P.signSize(w);
          return (
            <View style={{ flex: 1 }}>
              <View style={[s.boardTop, { height: top }]}>
                {mode !== "later" && i > 0 ? (
                  <Pressable testID="back" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Terug" : "Back"} onPress={back} style={[s.boardBack, { width: top, height: top }]}>
                    <Ionicons name="chevron-back" size={26} color="#fff9df" />
                  </Pressable>
                ) : (
                  <View style={{ width: top }} />
                )}
                {/* G5.1A: which part of the learning this is (I show you, together, your turn, on your own). */}
                {sign && (
                  <View testID={`phase-${mode === "later" ? "alone" : scene.phase}`} accessible accessibilityLabel={sign[locale]} style={[s.sign, { width: signBox.w }]}>
                    <Ionicons name={sign.icon} size={22} color="#fff9df" />
                    {signBox.words && <Text style={s.signText} numberOfLines={1}>{sign[locale]}</Text>}
                  </View>
                )}
                <View style={s.boardProgress}>
                  <View style={[s.boardProgressFill, { width: `${progress * 100}%` }]} />
                </View>
                <View style={{ width: Math.max(top, P.LEAF_W) }} />
              </View>
              <View style={{ flex: 1, minHeight: 0, flexDirection: row ? "row" : "column", gap: 8 }}>
                <View style={{ flex: 1, minHeight: 0 }}>
                  <Picture
                    key={`${i}-${st.mode}-${st.tries}`}
                    model={model}
                    replay={replay}
                    epoch={`${i}-${st.mode}-${st.tries}`}
                    motion={motion && mode !== "later"}
                    onCount={(n) => sound && mode !== "later" && speak(String(n), true, frame)}
                    onSettled={onSettled}
                    tapOrder={scene.kind === "tapEach" ? st.tapOrder : null}
                    onTapCube={scene.kind === "tapEach" ? (k) => tapCube(k) : undefined}
                    onTapPile={scene.kind === "makeTens" ? () => tapPile() : scene.kind === "tapCount" && !st.ready ? () => tapCount() : undefined}
                    labels={mode !== "later"}
                    hint={scene.kind === "makeTens" && !st.ready && !st.busy}
                    manualStep={scene.kind === "tapCount" ? st.count : undefined}
                    tapHint={scene.kind === "tapCount" && !st.ready}
                    onTapDigit={scene.kind === "tapDigits" && !st.ready ? (place) => tapDigit(place) : undefined}
                    tappedDigits={st.digits}
                    locale={locale}
                    g2
                    states={statesFor}
                    digitSize={B.digitSize}
                  />
                </View>
                <View style={[s.boardFoot, { width: footW }, !row && { height: B.footH }, row && { justifyContent: "center" }]}>
                  {asking ? (
                    <BoardAnswers options={shownOptions} onPick={pick} locale={locale} room={B.room} />
                  ) : scene.kind === "type" && st.mode !== "thanks" ? (
                    <Pad onDone={typed} decimal={scene.pad === "decimal"} compact={B.padCompact} size={B.pad} locale={locale} />
                  ) : (
                    <View style={[s.footRow, row && { flexDirection: "column", gap: 12 }]}>
                      {st.mode === "reveal" && (
                        <Pressable testID="watch" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Kyk weer" : "Watch again"} onPress={() => setReplay((n) => n + 1)} style={s.boardSmall}>
                          <Ionicons name="refresh" size={28} color="#093f3b" />
                        </Pressable>
                      )}
                      {scene.kind === "build" && !st.ready && (
                        <BuildKeys locale={locale} model={st.model} canUndo={st.hist.length > 0} onStep={(k) => buildDo(k)} column={row} />
                      )}
                      {doing && st.offered && !st.ready && (
                        <Pressable testID="help" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Hulp" : "Help"} onPress={help} style={s.boardSmall}>
                          <Ionicons name="hand-left-outline" size={28} color="#093f3b" />
                        </Pressable>
                      )}
                      {!(scene.kind === "build" && !st.ready) && <Arrow onPress={next} locale={locale} visible={st.ready} board />}
                    </View>
                  )}
                </View>
              </View>
            </View>
          );
        }}
      </G2Scene>
    );
  }
  return (
    <View style={s.screen}>
      <View style={s.top}>
        {mode !== "later" && i > 0 ? (
          <Pressable testID="back" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Terug" : "Back"} onPress={back} style={s.back}>
            <Ionicons name="chevron-back" size={24} color={C.line} />
          </Pressable>
        ) : (
          <View style={{ width: 48 }} />
        )}
        <View style={s.progress}>
          <View style={[s.progressFill, { width: `${progress * 100}%` }]} />
        </View>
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
          model={mode === "later" ? P.still(st.model) : st.model}
          replay={replay}
          epoch={`${i}-${st.mode}-${st.tries}`}
          motion={motion && mode !== "later"}
          onCount={(n) => sound && mode !== "later" && speak(String(n), true, frame)}
          onSettled={onSettled}
          tapOrder={scene.kind === "tapEach" ? st.tapOrder : null}
          onTapCube={scene.kind === "tapEach" ? (k) => tapCube(k) : undefined}
          onTapPile={scene.kind === "makeTens" ? () => tapPile() : undefined}
          labels={mode !== "later"}
          hint={scene.kind === "makeTens" && !st.ready && !st.busy}
          onTapColumn={scene.kind === "shade" ? (k) => shade(k) : undefined}
          shaded={scene.kind === "shade" ? st.made * 10 : undefined}
          onTapStep={scene.kind === "place" ? (h) => place(h) : undefined}
          placed={scene.kind === "place" && st.at != null ? st.at : undefined}
          revealed={scene.kind === "work" ? st.tapOrder : undefined}
          onTapPart={scene.kind === "work" && !st.ready ? (k) => workPart(k) : undefined}
          locale={locale}
        />
      </View>
      <View style={s.foot}>
        {asking ? (
          <Answers options={scene.options} onPick={pick} locale={locale} />
        ) : scene.kind === "type" && st.mode !== "thanks" ? (
          <Pad onDone={typed} decimal={scene.pad === "decimal"} long={scene.long} locale={locale} />
        ) : (
          <View style={s.footRow}>
            {st.mode === "reveal" && (
              <Pressable testID="watch" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Kyk weer" : "Watch again"} onPress={() => setReplay((n) => n + 1)} style={s.small}>
                <Ionicons name="refresh" size={28} color={C.teal} />
              </Pressable>
            )}
            {doing && st.offered && !st.ready && (
              <Pressable testID="help" accessibilityRole="button" accessibilityLabel={locale === "af" ? "Hulp" : "Help"} onPress={help} style={s.small}>
                <Ionicons name="hand-left-outline" size={28} color={C.teal} />
              </Pressable>
            )}
            <Arrow onPress={next} locale={locale} visible={st.ready} />
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream, width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 14, paddingBottom: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  back: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  progress: { flex: 1, height: 6, borderRadius: 3, backgroundColor: "#F0E3C8", overflow: "hidden", marginRight: 48 },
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
  footRow: { flexDirection: "row", alignItems: "center", gap: 18 },
  small: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.card, borderWidth: 2, borderColor: C.border, alignItems: "center", justifyContent: "center" },
  typed: { minWidth: 120, height: 60, borderRadius: 16, borderWidth: 2, borderColor: C.teal, backgroundColor: C.card, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  typedText: { fontFamily: "Fredoka_700Bold", fontSize: 38, color: C.ink },
  pad: { flexDirection: "row", flexWrap: "wrap", width: 3 * 64 + 2 * 8, gap: 8, justifyContent: "center" },
  key: { width: 64, height: 52, borderRadius: 14, backgroundColor: C.card, borderWidth: 2, borderColor: C.border, alignItems: "center", justifyContent: "center" },
  keyText: { fontFamily: "Fredoka_700Bold", fontSize: 26, color: C.ink },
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
  // G5.1 chalkboard controls.
  boardTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  boardBack: { alignItems: "center", justifyContent: "center", borderRadius: 24 },
  boardProgress: { flex: 1, height: 6, borderRadius: 3, backgroundColor: "rgba(255,249,223,0.18)", overflow: "hidden" },
  boardProgressFill: { height: 6, backgroundColor: "#ffe36e" },
  boardFoot: { alignItems: "center", justifyContent: "flex-end", gap: 8, paddingBottom: 4 },
  boardArrow: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#fffbe9", borderBottomWidth: 3, borderBottomColor: "#d39d58", alignItems: "center", justifyContent: "center" },
  boardSmall: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#fffbe9", borderBottomWidth: 3, borderBottomColor: "#d39d58", alignItems: "center", justifyContent: "center" },
  tile: { borderRadius: 18, borderWidth: 2, borderColor: "rgba(255,249,223,0.55)", backgroundColor: "rgba(255,249,223,0.07)", alignItems: "center", justifyContent: "center" },
  lineLabel: { position: "absolute", width: 40, textAlign: "center", fontFamily: "Fredoka_700Bold", color: C.ink },
  // G5.1A.
  tapHere: { position: "absolute", left: 2, top: 2, right: 2, bottom: 2, borderRadius: 16, borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(255,249,223,0.6)" },
  sign: { height: 40, borderRadius: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 9, backgroundColor: "rgba(255,249,223,0.12)" },
  signText: { fontFamily: "Fredoka_600SemiBold", fontSize: 15, color: "#fff9df" },
  buildKey: { minWidth: 64, height: 60, borderRadius: 18, paddingHorizontal: 12, backgroundColor: "#fffbe9", borderBottomWidth: 3, borderBottomColor: "#d39d58", alignItems: "center", justifyContent: "center" },
  buildTen: { backgroundColor: "#ffc339", borderBottomColor: "#b9861b" },
  buildOne: { backgroundColor: "#3adad1", borderBottomColor: "#1f8f89" },
  buildText: { fontFamily: "Fredoka_700Bold", fontSize: 26, color: "#06302c" },
});
