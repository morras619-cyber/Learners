/** Number lines: jumps along a line, and a line with places marked on it. */
import React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { BOLD, Box, Pop, range, Spot, T, Tap, toneOf, Words } from "./kit";
const { num } = require("./lessonState.cjs");

/** Everything is placed on a drawing of 340 by 240, made as big as the room allows. */
const LINE = 340;
const HIGH = 240;
const GREY = "#52525b";
const fit = (room, high) => Math.min(room / LINE, high / HIGH);
const ring = (k, x, y) => ({ width: 56, height: 56, left: x * k - 28, top: y * k - 28 });
const Label = ({ size, fill, ...props }) => (
  <SvgText textAnchor="middle" fontFamily={BOLD} fontWeight="800" fontSize={size} fill={fill} {...props} />
);

export function Jumps({ pic, hit, room, high }) {
  const { stops, labels, shown } = pic;
  const last = stops.length - 1;
  const back = stops[last] < stops[0];
  const whole = Math.abs(stops[last] - stops[0]) || 1;
  const pad = 26;
  const wide = LINE - 2 * pad;
  const sizes = stops.slice(1).map((s, i) => Math.abs(s - stops[i]));
  // True distances where they can be seen; else equal ones, with a break in the long jumps.
  const real = Math.min(...sizes) / whole >= 40 / wide || new Set(sizes).size === 1;
  const share = (i) => (real ? Math.abs(stops[i] - stops[0]) / whole : i / last);
  const x = (i) => pad + wide * (back ? 1 - share(i) : share(i));
  const middle = (i) => (x(i) + x(i + 1)) / 2;
  const longest = Math.max(...stops.map((s) => num(s).length));
  const gap = Math.min(...sizes.map((_, i) => Math.abs(x(i + 1) - x(i))));
  const size = Math.min(28, Math.max(15, (gap - 10) / (longest * 0.6)));
  // Long numbers close together stand on two levels.
  const two = longest * size * 0.6 > gap - 6;
  const tall = Math.min(105, Math.max(44, gap * 0.8));
  const Y = 145;
  const letters = Math.max(...labels.map((l) => l.length));
  const small = Math.min(26, Math.max(12, Math.min(gap * 0.42, (gap - 6) / (letters * 0.62))));
  const next = hit ? shown + 1 : -1;
  const k = fit(room, high);
  return (
    <View style={{ width: LINE * k, height: HIGH * k }}>
      <Svg width={LINE * k} height={HIGH * k} viewBox={`0 0 ${LINE} ${HIGH}`}>
        <Line x1={4} y1={Y} x2={LINE - 4} y2={Y} stroke={GREY} strokeWidth={4} strokeLinecap="round" />
        {!real &&
          sizes.map((s, i) =>
            s > 2 * Math.min(...sizes) ? (
              <G key={i} x={middle(i)} y={Y}>
                <Rect x={-5} y={-6} width={10} height={12} fill="white" />
                <Path d="M-7 8 L-1 -8 M1 8 L7 -8" stroke={GREY} strokeWidth={2.5} />
              </G>
            ) : null,
          )}
        {stops.map((s, i) => (
          <G key={i} opacity={i <= shown || i === last || i === next ? 1 : 0.25}>
            <Line x1={x(i)} y1={Y - 9} x2={x(i)} y2={Y + 9} stroke={GREY} strokeWidth={3} />
            <Label
              x={x(i)}
              y={Y + 50 + (two && i % 2 ? size + 4 : 0)}
              size={size}
              fill={i === shown && i > 0 ? "#1d4ed8" : "#18181b"}
            >
              {i <= shown ? num(s) : i === last || i === next ? "?" : ""}
            </Label>
          </G>
        ))}
        {labels.slice(0, Math.max(shown, next)).map((label, i) => {
          const ghost = i >= shown;
          return (
            <G key={`${i}-${ghost}`}>
              <Path
                d={`M ${x(i)} ${Y - 5} Q ${middle(i)} ${Y - 2 * tall} ${x(i + 1)} ${Y - 5}`}
                fill="none"
                stroke={ghost ? "#fdba74" : "#f97316"}
                strokeWidth={5}
                strokeLinecap="round"
                {...(ghost && { strokeDasharray: "2 10" })}
              />
              <Label x={middle(i)} y={Y - tall - 8} size={small} fill="#c2410c">
                {label}
              </Label>
            </G>
          );
        })}
        {/* Where the child is now. */}
        <Circle r={9} cx={x(shown)} cy={Y} fill="#f97316" stroke="white" strokeWidth={3} />
      </Svg>
      {hit && next <= last && <Tap hit={hit} under={28 + 58 * k} round={28} style={ring(k, x(next), Y)} />}
    </View>
  );
}

/** The place that is still open: a gap that gets its number, or a mark that is not there yet. */
export const openMark = (pic, last) =>
  last?.kind === "ruler"
    ? last.marks.find((m) => !pic.marks.some((p) => p.at === m.at && p.label === m.label))?.at
    : undefined;

export function Ruler({ pic, last, hit, spots, room, high }) {
  const pad = 34;
  const span = pic.to - pic.from;
  const x = (at) => pad + ((LINE - 2 * pad) * (at - pic.from)) / span;
  const Y = 115;
  const end = (at) => at === pic.from || at === pic.to;
  const k = fit(room, high);
  const target = hit ? openMark(pic, last) : undefined;
  const pieces = span <= 12 && Number.isInteger(span) ? range(span + 1).map((i) => pic.from + i) : [];
  const ticks = [...pieces, ...pic.marks.filter((m) => m.label === "").map((m) => m.at)];
  return (
    <View style={{ width: LINE * k, height: HIGH * k }}>
      <Svg width={LINE * k} height={HIGH * k} viewBox={`0 0 ${LINE} ${HIGH}`}>
        <Line x1={pad} y1={Y} x2={LINE - pad} y2={Y} stroke={GREY} strokeWidth={5} strokeLinecap="round" />
        {ticks.map((at, i) => (
          <Line key={i} x1={x(at)} x2={x(at)} y1={Y - 10} y2={Y + 10} stroke={GREY} strokeWidth={3} />
        ))}
      </Svg>
      {pic.marks
        .filter((m) => m.label !== "")
        .map((m, i, all) => {
          // Two names for one place ("10" and "start"): the second stands above the line.
          const second = all.slice(0, i).some((o) => o.at === m.at);
          const below = !second && (m.tone === "muted" || end(m.at));
          const label = m.label === "□" ? <Box size={24} /> : (
            <Words text={m.label} size={24} color={toneOf(m.tone)} align="center" scale={1} />
          );
          return (
            <View
              key={`${m.at}-${m.tone}-${m.label}`}
              pointerEvents="box-none"
              style={{
                position: "absolute", width: end(m.at) ? 84 : 160, left: x(m.at) * k - (end(m.at) ? 42 : 80), alignItems: "center",
                ...(below ? { top: (Y + 8) * k } : { bottom: (HIGH - Y + 8) * k }),
              }}
            >
              {below && !end(m.at) && <T size={16} color="#71717a">▲</T>}
              {below && end(m.at) && <View style={{ height: 14 }} />}
              {spots && end(m.at) ? (
                <Spot spots={spots} i={m.at === pic.from ? 0 : 1} style={{ paddingHorizontal: 8 }}>
                  {label}
                </Spot>
              ) : (
                <Pop style={m.tone === "answer" && { backgroundColor: "#fef08a", borderRadius: 10, paddingHorizontal: 6 }}>
                  {label}
                </Pop>
              )}
              {!below && <T size={16} color={GREY}>▼</T>}
            </View>
          );
        })}
      {hit && target !== undefined && <Tap hit={hit} under={28 + 58 * k} round={28} style={ring(k, x(target), Y)} />}
    </View>
  );
}
