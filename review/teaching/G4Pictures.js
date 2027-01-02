// G5.1 pictures on the G2 chalkboard: the approved G4.1 base-ten blocks and the G4.2 number
// line, drawn from the shared pure module g5-pictures.cjs.
//
// Blocks: every cube is the G4.1 master SVG in its own animated layer and keeps its identity, so
// when ten loose ones become a ten they slide into the rod's places and turn gold as they
// arrive (G4.1 regrouping; the total never changes). Tap areas come from G4.1 arrange(): at
// least 44 px, never overlapping. Number line: the G4.2 scene, with each counted jump
// travelling along its arc unless the device asks for reduced motion.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";

const P = require("./g5-pictures.cjs");
const CHALK = "#fff9df";
const GOLD = "#ffc339";
const TURQ = "#3adad1";
const SVG = { unit: P.cubeSvg(false), rod: P.cubeSvg(true) };

function Cube({ x, y, size, inRod, motion, delay, label, labelBox, faded }) {
  const [pos] = useState(() => new Animated.ValueXY({ x, y }));
  const [gold, setGold] = useState(inRod);
  useEffect(() => {
    const ms = motion ? 650 : 0;
    Animated.timing(pos, { toValue: { x, y }, duration: ms, delay: motion ? delay : 0, useNativeDriver: false }).start();
    // A cube turns gold only once it has arrived in the rod.
    const t = setTimeout(() => setGold(inRod), motion ? ms + delay : 0);
    return () => clearTimeout(t);
  }, [pos, x, y, inRod, motion, delay]);
  return (
    <Animated.View pointerEvents="none" style={{ position: "absolute", left: pos.x, top: pos.y, width: size, height: size, opacity: faded ? 0.28 : 1 }}>
      <SvgXml xml={gold ? SVG.rod : SVG.unit} width={size} height={size} />
      {label != null && (
        <Text
          style={{
            position: "absolute",
            left: labelBox.x,
            top: labelBox.y,
            width: labelBox.s,
            height: labelBox.s,
            textAlign: "center",
            lineHeight: labelBox.s,
            fontFamily: "Fredoka_600SemiBold",
            fontSize: Math.max(11, labelBox.s * 0.58),
            color: "#06302c",
          }}
        >
          {label}
        </Text>
      )}
    </Animated.View>
  );
}

const ring = (b, pad, extra = {}) => ({
  position: "absolute",
  left: b.x - pad,
  top: b.y - pad,
  width: b.w + 2 * pad,
  height: b.h + 2 * pad,
  borderRadius: 12,
  borderWidth: 2,
  borderColor: "#fffbd7",
  backgroundColor: "rgba(255,247,186,0.13)",
  shadowColor: "#ffcb45",
  shadowOpacity: 0.7,
  shadowRadius: 10,
  ...extra,
});

/**
 * One blocks picture. `states` are the counts the scene passes through (one cube size for all).
 * plan/step: a demonstration counting ones, tens, or on from the tens. tapOrder/onTapCube:
 * touch-counting. hint: outline the next ten to make. labels: numbers under the rods.
 * ghost (G5.1A, the child counts by tapping): the ones not yet counted are drawn faint instead
 * of hidden, so the child sees what there is to count, and each tap brings the next one in.
 */
export function BlocksG4({ m, W, H, step = 0, plan, motion, tapOrder, onTapCube, labels = true, hint, states, ghost }) {
  const L = useMemo(() => P.blockLayout(m, { x: 0, y: 0, w: W, h: H }, { states, labels, interactive: !!onTapCube }), [m, W, H, states, labels, onTapCube]);
  if (!L) return null;
  const s = L.scale;
  const size = L.box + 2 * L.margin;
  const face = { x: L.margin, y: L.margin + 6.6 * s, s: 26 * s };
  const glowTens = m.light === "tens" || m.light === "both";
  const glowOnes = m.light === "ones" || m.light === "both";
  const shown = (c) =>
    !(plan?.mode === "tens" && c.rod != null && c.rod >= step) && !(plan?.mode === "on" && c.loose != null && c.loose >= step);
  const visibleRods = L.rods.filter((r) => !(plan?.mode === "tens" && r.k >= step));
  const unitGroup = L.groups.find((g) => g.kind === "unit" && !g.empty);
  const labelOf = (c) => {
    if (c.loose == null) return null;
    if (plan?.mode === "ones" && c.loose < step) return c.loose + 1;
    const tapped = tapOrder ? tapOrder.indexOf(c.i) : -1;
    if (tapped >= 0) return tapped + 1;
    if (plan?.mode === "on" && c.loose < step) return m.tens * 10 + c.loose + 1;
    return null;
  };
  const firstTen = L.cubes.filter((c) => c.loose != null && c.loose < 10);
  return (
    <View style={{ width: W, height: H }}>
      {glowTens && visibleRods.map((r) => <View key={`gr${r.k}`} pointerEvents="none" style={ring(r, 5 * s + 2)} />)}
      {glowOnes && unitGroup && <View pointerEvents="none" style={ring(unitGroup, 2)} />}
      {L.order.map((i) => {
        const c = L.cubes[i];
        if (!shown(c) && !ghost) return null;
        return (
          <Cube
            key={i}
            x={c.x - L.margin}
            y={c.y - L.margin}
            size={size}
            inRod={c.rod != null}
            motion={motion}
            delay={c.rod != null ? (9 - c.row) * 40 : 0}
            label={labelOf(c)}
            labelBox={face}
            faded={!shown(c)}
          />
        );
      })}
      {hint && m.loose >= 10 && firstTen.length === 10 && (() => {
        const x0 = Math.min(...firstTen.map((c) => c.x)) - 6;
        const y0 = Math.min(...firstTen.map((c) => c.y)) - 6;
        const x1 = Math.max(...firstTen.map((c) => c.x)) + L.box + 6;
        const y1 = Math.max(...firstTen.map((c) => c.y)) + L.box + 6;
        return (
          <View
            pointerEvents="none"
            testID="next-ten"
            style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 14, borderWidth: 3, borderStyle: "dashed", borderColor: CHALK }}
          />
        );
      })()}
      {onTapCube &&
        L.cubes
          .filter((c) => c.hit)
          .map((c) => (
            <Pressable
              key={`hit${c.i}`}
              testID="block"
              accessibilityRole="button"
              accessibilityLabel={String((tapOrder?.indexOf(c.i) ?? -1) + 1 || "")}
              onPress={() => onTapCube(c.i)}
              style={{ position: "absolute", left: c.hit.x, top: c.hit.y, width: c.hit.w, height: c.hit.h }}
            />
          ))}
      {labels &&
        visibleRods.map((r) =>
          plan?.mode === "tens" || m.count === "tens" || !m.onesFirst ? (
            <Text
              key={`n${r.k}`}
              style={{ position: "absolute", left: r.x + r.w / 2 - 30, width: 60, top: r.labelY, textAlign: "center", fontFamily: "Fredoka_600SemiBold", fontSize: 18, color: GOLD }}
            >
              {r.value}
            </Text>
          ) : null,
        )}
    </View>
  );
}

/** The number line, with the last counted jump travelling along its arc. */
export function LineG4({ m, W, H, step = 0, plan, motion, fontPx, locale }) {
  const [flight, setFlight] = useState(1);
  const raf = useRef(null);
  useEffect(() => {
    if (!plan || !motion || step === 0) return setFlight(1);
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / 600);
      setFlight(t);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    setFlight(0);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [step, plan, motion]);
  const progress = P.lineProgress(m, plan, step, flight);
  const r = P.lineScene(m, { x: 0, y: 0, w: W, h: H }, { fontPx: fontPx ?? P.lineFont(W), progress });
  return (
    <View style={{ width: W, height: H }} testID={r.magnifier ? "magnified" : "line"} accessible accessibilityLabel={P.lineWords(m, locale)}>
      <SvgXml xml={r.svg} width={W} height={H} />
    </View>
  );
}

/** The number written large in chalk (G2 ".number"), with a gold bar under the tens digit and
 * a turquoise bar under the ones digit when that place is lit: position and bar, not colour
 * alone. G5.1A: with onTapDigit each digit of a two-digit number is a button (at least 48 px),
 * outlined in dashed chalk until it has been tapped. */
export function ChalkDigits({ m, size = 64, onTapDigit, tapped = [], locale }) {
  const ds = m.digits.split("");
  const place = (i) => (ds.length === 2 ? (i === 0 ? "tens" : "ones") : "ones");
  const lit = (i) => ds.length === 2 && (m.light === "both" || m.light === place(i));
  const colour = (i) => (place(i) === "tens" ? GOLD : TURQ);
  return (
    // G5.1A: "46 = 40 + 6" on one line, so the picture below keeps its room.
    <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10, marginBottom: 4 }}>
      <View style={{ flexDirection: "row", gap: 2 }} testID="digits">
        {ds.map((d, i) => {
          const body = (
            <>
              <Text style={{ fontFamily: "PatrickHand", fontSize: size, lineHeight: size * 1.05, color: lit(i) ? colour(i) : CHALK }}>{d}</Text>
              <View style={{ height: 5, width: size * 0.42, borderRadius: 3, backgroundColor: lit(i) ? colour(i) : "transparent" }} />
            </>
          );
          if (!(onTapDigit && ds.length === 2)) return (
            <View key={i} style={{ alignItems: "center" }}>
              {body}
            </View>
          );
          const p = place(i);
          const name = locale === "af" ? (p === "tens" ? `Tiene-syfer ${d}` : `Ene-syfer ${d}`) : p === "tens" ? `Tens digit ${d}` : `Ones digit ${d}`;
          return (
            <Pressable
              key={i}
              testID={`digit-${p}`}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => onTapDigit(p)}
              hitSlop={6}
              style={{ alignItems: "center", justifyContent: "center", minWidth: 48, minHeight: 48, paddingHorizontal: 4, borderRadius: 12, borderWidth: 2, borderStyle: "dashed", borderColor: tapped.includes(p) ? "transparent" : "rgba(255,249,223,0.6)" }}
            >
              {body}
            </Pressable>
          );
        })}
      </View>
      {m.sum && (
        <Text testID="sum" style={{ fontFamily: "PatrickHand", fontSize: size * 0.62, color: CHALK }}>
          {"=  "}
          <Text style={{ color: GOLD }}>{Number(m.digits) - (Number(m.digits) % 10)}</Text>
          {"  +  "}
          <Text style={{ color: TURQ }}>{Number(m.digits) % 10}</Text>
        </Text>
      )}
    </View>
  );
}
