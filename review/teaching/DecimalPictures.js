// MIF3.3 pictures for demonstration D2 (Grade 6 decimal fractions, draft, review only), used by
// D1Child.js. Values are in hundredths (0,25 is 25) and written with the decimal comma.
//   grid  one whole as 10 x 10: a column is one tenth, a small square one hundredth.
//   grids two grids of the SAME whole, side by side, to compare the parts.
//   dline a number line from 0 to 1 drawn to scale, with an optional separate MAGNIFIED tenth
//         showing its hundredths, joined by dashed guides (founder rule for number lines).
//   dnum  a decimal, optionally with a unit (R, m); vs: two decimals to compare.
import React, { useEffect, useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

const C = {
  ink: "#062C29",
  teal: "#105B56",
  tealSoft: "#D5ECE8",
  lilac: "#8B80E8",
  lilacSoft: "#E6E3FB",
  fill: "#FFB84D",
  fillEdge: "#C9852A",
  line: "#5E6E6B",
  cell: "#FFFDF7",
  faint: "#E7DABF",
};
export const DEC_KINDS = ["grid", "grids", "dline", "dnum", "vs"];

/** 25 -> "0,25"; 50 -> "0,5"; 100 -> "1". p forces the number of places (0,50). */
export function dec(h, p = h % 10 === 0 ? 1 : 2) {
  if (h === 100) return "1";
  return `0,${p === 1 ? h / 10 : String(h).padStart(2, "0")}`;
}
/** "0,35" or ",35" -> 35 hundredths; anything else -> null. Typed answers only. */
export function parseDec(text) {
  const m = /^(0?),(\d{1,2})$/.exec(text);
  if (!m) return null;
  return m[2].length === 1 ? Number(m[2]) * 10 : Number(m[2]);
}

/** What a decimal demonstration counts, one step at a time, and what it says each step. */
export function decPlan(m) {
  const mode = m.count;
  if (!mode) return null;
  if (m.kind === "grid") {
    const full = Math.floor(m.h / 10);
    if (mode === "tenths") return { mode, total: full, say: (k) => String(k + 1) };
    if (mode === "tens") return { mode, total: full, say: (k) => String((k + 1) * 10) };
    if (mode === "on") {
      const from = m.ghost != null ? m.h : full * 10;
      const to = m.ghost != null ? m.ghost : m.h;
      return { mode, from, total: Math.max(0, to - from), say: (k) => String(from + k + 1) };
    }
  }
  if (m.kind === "dline") {
    const top = Math.max(0, ...m.marks);
    if (mode === "tenths") return { mode, total: Math.floor(top / 10), say: (k) => dec((k + 1) * 10) };
    if (mode === "on") {
      const z0 = m.zoom * 10;
      const inside = m.marks.filter((h) => h >= z0 && h <= z0 + 10);
      const end = Math.max(...inside);
      return { mode, from: z0, total: end - z0, say: (k) => dec(z0 + k + 1) };
    }
  }
  return null;
}

/** Which small squares are shaded after `step` of a demonstration (column by column). */
function shadedCount(m, plan, step) {
  if (!plan) return m.h;
  if (plan.mode === "on") return plan.from + step;
  // tenths/tens: columns appear one at a time, then any loose hundredths.
  const full = Math.floor(m.h / 10);
  return step < full ? step * 10 : m.h;
}

export function Grid({ m, W, H, step = 0, plan, mini, onTapColumn, shaded, locale }) {
  const labelH = mini || m.label == null ? 0 : 34;
  const side = Math.max(40, Math.min(W, H - labelH, mini ? 150 : 320));
  const c = side / 10;
  const ox = (W - side) / 2;
  const oy = (H - labelH - side) / 2;
  const n = shaded != null ? shaded : shadedCount(m, plan, step);
  const counting = plan?.mode === "on";
  const cells = [];
  for (let k = 0; k < 100; k++) {
    const col = Math.floor(k / 10);
    const row = k % 10;
    const on = k < n;
    const counted = counting && k >= plan.from && k < n;
    const ghost = !on && m.ghost != null && k < m.ghost;
    cells.push(
      <Rect
        key={k}
        x={ox + col * c + 0.5}
        y={oy + row * c + 0.5}
        width={c - 1}
        height={c - 1}
        fill={counted ? C.lilac : on ? C.fill : ghost ? C.lilacSoft : C.cell}
        stroke={m.light === "hundredths" || m.light === "hundredth" ? C.lilac : C.faint}
        strokeWidth={m.light === "hundredth" && k === 0 ? 3 : 1}
      />,
    );
  }
  const strong = m.light === "tenths" || m.count === "tenths" || m.count === "tens" || onTapColumn;
  const tenthBox = m.light === "tenth";
  const colLabels = (plan?.mode === "tenths" || plan?.mode === "tens") && !mini;
  const label = m.label != null ? dec(m.label) : null;
  return (
    <View style={{ width: W, height: H }} testID="grid">
      <Svg width={W} height={H}>
        {cells}
        <Rect x={ox} y={oy} width={side} height={side} fill="none" stroke={C.ink} strokeWidth={mini ? 2 : 3} />
        {strong &&
          Array.from({ length: 9 }, (_, k) => (
            <Line key={`c${k}`} x1={ox + (k + 1) * c} y1={oy} x2={ox + (k + 1) * c} y2={oy + side} stroke={C.teal} strokeWidth={2} />
          ))}
        {tenthBox && <Rect x={ox} y={oy} width={c} height={side} fill="none" stroke={C.teal} strokeWidth={4} />}
        {m.ghost != null && (
          <Path d={ghostOutline(m.ghost, ox, oy, c)} fill="none" stroke={C.lilac} strokeWidth={3} strokeDasharray="6 4" />
        )}
      </Svg>
      {colLabels &&
        Array.from({ length: Math.min(step, Math.floor(m.h / 10)) }, (_, k) => (
          <Text key={k} style={[lab, { left: ox + k * c - 10, width: c + 20, top: oy - 24, fontSize: 15, color: C.teal }]}>
            {plan.mode === "tens" ? (k + 1) * 10 : k + 1}
          </Text>
        ))}
      {counting && !mini && plan.total > 0 && step > 0 && (
        <Text style={[lab, { left: 0, width: W, top: oy - 26, fontSize: 18, color: C.lilac }]}>{plan.from + step}</Text>
      )}
      {label && !mini && (
        <Text style={[lab, { left: 0, width: W, top: oy + side + 4, fontSize: 24 }]}>
          {label}
          {m.light === "hundredths" ? `  =  ${m.label} ${locale === "af" ? "honderdstes" : "hundredths"}` : ""}
        </Text>
      )}
      {onTapColumn && (
        <View style={{ position: "absolute", left: ox, top: oy, width: side, height: side, flexDirection: "row" }}>
          {Array.from({ length: 10 }, (_, k) => (
            <Pressable
              key={k}
              testID={`column-${k}`}
              accessibilityRole="button"
              accessibilityLabel={`${locale === "af" ? "Kolom" : "Column"} ${k + 1}`}
              onPress={() => onTapColumn(k)}
              style={{ flex: 1, height: side }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

/** The outline of the first `h` squares (column by column), for "this is where it reaches". */
function ghostOutline(h, ox, oy, c) {
  const full = Math.floor(h / 10);
  const rest = h % 10;
  const x1 = ox + full * c;
  if (!rest) return `M ${ox} ${oy} H ${x1} V ${oy + 10 * c} H ${ox} Z`;
  return `M ${ox} ${oy} H ${x1 + c} V ${oy + rest * c} H ${x1} V ${oy + 10 * c} H ${ox} Z`;
}

export function Grids({ m, W, H, locale }) {
  const each = Math.min((W - 24) / 2, H);
  return (
    <View style={{ width: W, height: H, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 24 }}>
      {[m.a, m.b].map((g, k) => (
        <Grid key={k} m={{ kind: "grid", h: g.h, label: g.h, light: m.light === "hundredths" ? "hundredths" : undefined }} W={each} H={each} locale={locale} />
      ))}
    </View>
  );
}

/** A number line from 0 to 1, to scale. The magnified tenth (zoom) sits below, exact too. */
export function DLine({ m, W, H, step = 0, plan, mini, motion, labels = true, onTapStep, placed }) {
  const pad = mini ? 16 : 28;
  const zoom = m.zoom != null;
  const y = H * (zoom ? (mini ? 0.3 : 0.3) : mini ? 0.55 : 0.5);
  const yz = H * (mini ? 0.8 : 0.78);
  const unit = (W - 2 * pad) / 100; // one hundredth, to scale
  const x = (h) => pad + h * unit;
  const z0 = zoom ? m.zoom * 10 : 0;
  const zunit = (W - 2 * pad) / 10; // one hundredth, magnified
  const zx = (h) => pad + (h - z0) * zunit;
  const arc = (X, a, b, yy, hh) => `M ${X(a)} ${yy} Q ${(X(a) + X(b)) / 2} ${yy - hh} ${X(b)} ${yy}`;
  const tenthsShown = plan?.mode === "tenths" ? step : 0;
  const onShown = plan?.mode === "on" ? step : 0;
  const fs = mini ? 12 : 16;
  const [fade] = useState(() => new Animated.Value(m.anim === "zoom" && motion ? 0 : 1));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: m.anim === "zoom" && motion ? 900 : 0, delay: 300, useNativeDriver: false }).start();
  }, [fade, m.anim, motion]);
  // D2 placing: the child taps the magnified line; the dot snaps to the nearest hundredth.
  const marks = placed != null ? [...m.marks, placed] : m.marks;
  // A dot's value is written only in teaching (never in a later question: it would give the
  // answer away), and inside the magnified view when the dot is in it, so labels never collide.
  const inZoom = (h) => zoom && h >= z0 && h <= z0 + 10;
  const labelled = (h) => labels && !mini && !inZoom(h);
  return (
    <View style={{ width: W, height: H }} testID="dline">
      <Svg width={W} height={H}>
        {zoom && <Rect x={x(z0)} y={y - 8} width={unit * 10} height={16} rx={3} fill={C.lilacSoft} />}
        <Line x1={x(0)} y1={y} x2={x(100)} y2={y} stroke={C.ink} strokeWidth={mini ? 2 : 3} />
        {Array.from({ length: 11 }, (_, k) => (
          <Line key={k} x1={x(k * 10)} y1={y - (k % 10 ? 7 : 11)} x2={x(k * 10)} y2={y + (k % 10 ? 7 : 11)} stroke={C.ink} strokeWidth={k % 5 ? 1.5 : 2.5} />
        ))}
        {Array.from({ length: tenthsShown }, (_, k) => (
          <Path key={`t${k}`} d={arc(x, k * 10, (k + 1) * 10, y, Math.min(H * 0.16, unit * 6))} stroke={C.teal} strokeWidth={3} fill="none" />
        ))}
        {marks.map((h) => (
          <Circle key={`m${h}`} cx={x(h)} cy={y} r={mini ? 5 : 7} fill={C.fill} stroke={C.fillEdge} strokeWidth={2} />
        ))}
      </Svg>
      {zoom && (
        <Animated.View style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: fade }} testID="magnified">
          <Svg width={W} height={H}>
            <Line x1={x(z0)} y1={y + 12} x2={zx(z0)} y2={yz - 12} stroke={C.lilac} strokeWidth={1.5} strokeDasharray="5 4" />
            <Line x1={x(z0 + 10)} y1={y + 12} x2={zx(z0 + 10)} y2={yz - 12} stroke={C.lilac} strokeWidth={1.5} strokeDasharray="5 4" />
            <Line x1={zx(z0)} y1={yz} x2={zx(z0 + 10)} y2={yz} stroke={C.ink} strokeWidth={mini ? 2 : 3} />
            {Array.from({ length: 11 }, (_, k) => (
              <Line key={`z${k}`} x1={zx(z0 + k)} y1={yz - (k % 10 ? (k === 5 ? 9 : 6) : 11)} x2={zx(z0 + k)} y2={yz + (k % 10 ? (k === 5 ? 9 : 6) : 11)} stroke={k % 10 ? C.line : C.ink} strokeWidth={k % 10 ? 1.5 : 2.5} />
            ))}
            {Array.from({ length: onShown }, (_, k) => (
              <Path key={`o${k}`} d={arc(zx, z0 + k, z0 + k + 1, yz, Math.min(zunit * 0.8, H * 0.12))} stroke={C.lilac} strokeWidth={3} fill="none" />
            ))}
            {marks
              .filter((h) => h >= z0 && h <= z0 + 10)
              .map((h) => (
                <Circle key={`zm${h}`} cx={zx(h)} cy={yz} r={mini ? 6 : 9} fill={C.fill} stroke={C.fillEdge} strokeWidth={2} />
              ))}
          </Svg>
          <View style={{ position: "absolute", left: pad - 6, top: yz - (mini ? 30 : 42) }}>
            <Ionicons name="search" size={mini ? 14 : 20} color={C.lilac} />
          </View>
          {!mini && (
            <>
              <Text style={[lab, { left: zx(z0) - 25, width: 50, top: yz + 14, fontSize: fs }]}>{dec(z0)}</Text>
              <Text style={[lab, { left: zx(z0 + 10) - 25, width: 50, top: yz + 14, fontSize: fs }]}>{dec(z0 + 10)}</Text>
              {labels &&
                marks
                  .filter((h) => inZoom(h) && h % 10 !== 0 && !(onShown > 0 && onShown < 10 && h === z0 + onShown))
                  .map((h) => (
                    <Text key={`zl${h}`} style={[lab, { left: zx(h) - 25, width: 50, top: yz - 40, fontSize: fs, color: C.ink }]}>
                      {dec(h)}
                    </Text>
                  ))}
              {onShown > 0 && onShown < 10 && (
                <Text style={[lab, { left: zx(z0 + onShown) - 25, width: 50, top: yz + 14, fontSize: fs, color: C.lilac }]}>{dec(z0 + onShown)}</Text>
              )}
            </>
          )}
        </Animated.View>
      )}
      {zoom &&
        onTapStep &&
        Array.from({ length: 11 }, (_, k) => (
          <Pressable
            key={`s${k}`}
            testID={`step-${k}`}
            accessibilityRole="button"
            accessibilityLabel={dec(z0 + k)}
            onPress={() => onTapStep(z0 + k)}
            style={{ position: "absolute", left: zx(z0 + k) - zunit / 2, width: zunit, top: yz - 32, height: 64 }}
          />
        ))}
      <Text style={[lab, { left: x(0) - 20, width: 40, top: y + 14, fontSize: fs }]}>0</Text>
      <Text style={[lab, { left: x(100) - 20, width: 40, top: y + 14, fontSize: fs }]}>1</Text>
      {!mini &&
        Array.from({ length: tenthsShown }, (_, k) =>
          k + 1 < 10 ? (
            <Text key={`l${k}`} style={[lab, { left: x((k + 1) * 10) - 20, width: 40, top: y + 14, fontSize: fs - 2, color: C.teal }]}>
              {dec((k + 1) * 10)}
            </Text>
          ) : null,
        )}
      {!mini &&
        marks.filter((h) => h > 0 && h < 100 && labelled(h) && !(tenthsShown && h % 10 === 0 && h / 10 <= tenthsShown)).map((h) => (
          <Text key={`ml${h}`} style={[lab, { left: x(h) - 25, width: 50, top: y - 36, fontSize: fs, color: C.ink }]}>
            {dec(h)}
          </Text>
        ))}
    </View>
  );
}

export function DNum({ m, size = 64 }) {
  const n = dec(m.h, m.p);
  const text = m.unit === "R" ? `R${n}` : m.unit ? `${n} ${m.unit}` : n;
  return (
    <Text testID="dnum" style={{ fontFamily: "Fredoka_700Bold", fontSize: size, color: C.ink, textAlign: "center" }}>
      {text}
    </Text>
  );
}

export function Vs({ m, size = 64 }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28 }} testID="vs">
      <DNum m={m.a} size={size} />
      <View style={{ width: 2, height: size, backgroundColor: C.faint }} />
      <DNum m={m.b} size={size} />
    </View>
  );
}

/** The big picture on the board for a decimal model. */
export function DecPicture({ m, W, H, step, plan, motion, onTapColumn, shaded, locale, labels, onTapStep, placed }) {
  if (m.kind === "grid") return <Grid m={m} W={W} H={H} step={step} plan={plan} onTapColumn={onTapColumn} shaded={shaded} locale={locale} />;
  if (m.kind === "grids") return <Grids m={m} W={W} H={H} locale={locale} />;
  if (m.kind === "dline") return <DLine m={m} W={W} H={H} step={step} plan={plan} motion={motion} labels={labels} onTapStep={onTapStep} placed={placed} />;
  const size = Math.min(96, H * 0.4, W / 5);
  return (
    <View style={{ width: W, height: H, justifyContent: "center" }}>
      {m.kind === "vs" ? <Vs m={m} size={m.a.unit || m.b.unit ? size * 0.62 : size} /> : <DNum m={m} size={size * (m.unit ? 1 : 1.3)} />}
    </View>
  );
}

/** A small, still picture inside an answer card: never labelled with its value. */
export function DecMini({ m, w, h }) {
  if (m.kind === "grid") return <Grid m={{ ...m, label: undefined, light: undefined }} W={w} H={h} mini />;
  if (m.kind === "dline") return <DLine m={m} W={w} H={h} mini />;
  return <DNum m={m} size={Math.min(48, h * 0.55)} />;
}

const lab = { position: "absolute", textAlign: "center", fontFamily: "Fredoka_700Bold", color: C.ink };
