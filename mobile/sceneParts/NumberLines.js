/** Number lines: jumps along a line, and a line with places marked on it. */
import React from "react";
import { View } from "react-native";
import Svg, { Circle, G, Line, Path, Rect } from "react-native-svg";
import { Box, POINT, Pop, range, Spot, T, Tap, toneOf, Words } from "./kit";
import { Bracket, Label, wide as widthOf } from "./Pointing";
const { num } = require("./lessonState.cjs");

/** Everything is placed on a drawing of 340 by 240, made as big as the room allows. */
const LINE = 340;
const HIGH = 240;
const GREY = "#52525b";
const fit = (room, high, tall = HIGH) => Math.min(room / LINE, high / tall);
const ring = (k, x, y) => ({ width: 56, height: 56, left: x * k - 28, top: y * k - 28 });
/** A ring round one number of the line. */
function NumberRing({ x, y, text, size }) {
  const w = Math.max(size * 1.2, widthOf(text, size)) + 12;
  return (
    <Rect x={x - w / 2} y={y - size * 1.02} width={w} height={size * 1.4} rx={12} fill="none" stroke={POINT} strokeWidth={3} />
  );
}

export function Jumps({ pic, hit, room, high }) {
  const { stops, labels, shown, notes, hideLast, mark } = pic;
  const last = stops.length - 1;
  const back = stops[last] < stops[0];
  const [low, top] = [Math.min(...stops), Math.max(...stops)];
  const whole = top - low || 1;
  // A jump too far and then back again ("125, that is 25 too much"): only true distances work.
  const turns = low < Math.min(stops[0], stops[last]) || top > Math.max(stops[0], stops[last]);
  const pad = 26;
  const wide = LINE - 2 * pad;
  const sizes = stops.slice(1).map((s, i) => Math.abs(s - stops[i]));
  // True distances where they can be seen; else equal ones, with a break in the long jumps.
  const real = turns || Math.min(...sizes) / whole >= 40 / wide || new Set(sizes).size === 1;
  const share = (i) => (real ? (stops[i] - low) / whole : back ? 1 - i / last : i / last);
  const x = (i) => pad + wide * share(i);
  const middle = (i) => (x(i) + x(i + 1)) / 2;
  const longest = Math.max(...stops.map((s) => num(s).length));
  const gap = Math.min(...sizes.map((_, i) => Math.abs(x(i + 1) - x(i))));
  const size = Math.min(28, Math.max(15, (gap - 10) / (longest * 0.6)));
  // Long numbers close together stand on two levels.
  const two = longest * size * 0.6 > gap - 6;
  const tall = Math.min(105, Math.max(44, gap * 0.8));
  const Y = 145;
  const letters = Math.max(...labels.map((l) => l.length));
  const small = Math.min(26, Math.max(15, Math.min(gap * 0.42, (gap - 6) / (letters * 0.62))));
  // Long ones over short jumps stand on two levels too, rather than smaller than can be read.
  const up = letters * small * 0.62 > gap - 2;
  const next = hit ? shown + 1 : -1;
  const below = (i) => Y + 50 + (two && i % 2 ? size + 4 : 0);
  const spanY = Y + 66 + (two ? size + 4 : 0) + (notes ? 18 : 0);
  const tallest = mark?.on === "span" ? Math.max(HIGH, spanY + 28) : HIGH;
  const k = fit(room, high, tallest);
  const ringed = mark?.on === "start" ? 0 : mark?.on === "land" ? shown : -1;
  return (
    <View style={{ width: LINE * k, height: tallest * k }}>
      <Svg width={LINE * k} height={tallest * k} viewBox={`0 0 ${LINE} ${tallest}`}>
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
              y={below(i)}
              size={size}
              fill={i === shown && i > 0 ? "#1d4ed8" : "#18181b"}
            >
              {i <= shown || (i === last && !hideLast) ? num(s) : i === last || i === next ? "?" : ""}
            </Label>
            {!!notes && (
              <Label x={x(i)} y={Y + 74} size={Math.min(18, Math.max(14, gap / 3))} weight="700" fill="#006d70">
                {i <= shown || i === last ? notes[i] : ""}
              </Label>
            )}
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
              <Label x={middle(i)} y={Y - tall - 8 - (up && i % 2 ? small + 3 : 0)} size={small} fill="#c2410c">
                {label}
              </Label>
            </G>
          );
        })}
        {mark?.on === "count" &&
          range(shown).map((i) => {
            const r = Math.max(9, Math.min(13, gap * 0.42));
            return (
              <G key={i}>
                <Circle cx={middle(i)} cy={Y - tall * 0.42} r={r} fill={POINT} />
                <Label x={middle(i)} y={Y - tall * 0.42 + 4.8} size={Math.max(12, r * 1.2)} fill="white">{i + 1}</Label>
              </G>
            );
          })}
        {ringed >= 0 && <NumberRing x={x(ringed)} y={below(ringed)} text={num(stops[ringed])} size={size} />}
        {mark?.on === "far" && (
          <G>
            <Path
              d={`M${x(shown)} ${Y - 26} H${x(last) + (back ? 12 : -12)}`}
              stroke={POINT} strokeWidth={3.5} strokeDasharray="1 8" strokeLinecap="round" fill="none"
            />
            <Path d={`M${x(last)} ${Y - 26} l${back ? 12 : -12} -7 v14 Z`} fill={POINT} />
            <Label x={(x(shown) + x(last)) / 2} y={Y - 38} size={26} fill={POINT}>{mark.text}</Label>
          </G>
        )}
        {mark?.on === "span" && <Bracket from={x(0)} to={x(shown)} y={spanY} text={mark.text} />}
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
  const small = pic.marks.filter((m) => m.label === "" && !pieces.includes(m.at));
  const named = pic.marks.filter((m) => m.label !== "");
  // "563 300" at both ends must stay on the board.
  const size = Math.max(0, ...named.map((m) => m.label.length)) > 6 ? 19 : 24;
  // Two numbers close together, 3 228 and 3 251: the second one stands higher, on a stem.
  const wide = (label) => label.replace(/\/.*/, "").length * size * 0.55 + 12;
  const above = named.filter((m) => m.tone !== "muted" && !end(m.at));
  const lifted = new Set();
  above.forEach((m, i) => {
    const near = (o) => !lifted.has(o) && Math.abs(x(o.at) - x(m.at)) < (wide(o.label) + wide(m.label)) / 2;
    if (above.slice(0, i).some(near)) lifted.add(m);
  });
  const LIFT = 34;
  return (
    <View style={{ width: LINE * k, height: HIGH * k }}>
      <Svg width={LINE * k} height={HIGH * k} viewBox={`0 0 ${LINE} ${HIGH}`}>
        <Line x1={pad} y1={Y} x2={LINE - pad} y2={Y} stroke={GREY} strokeWidth={5} strokeLinecap="round" />
        {pieces.map((at) => (
          <Line key={at} x1={x(at)} x2={x(at)} y1={Y - 10} y2={Y + 10} stroke={GREY} strokeWidth={3} />
        ))}
        {pic.mark?.on === "spans" &&
          pic.mark.spans.map((s) => <Bracket key={s.from} from={x(s.from)} to={x(s.to)} y={Y + 64} text={s.text} />)}
        {[...lifted].map((m) => (
          <Line key={`stem-${m.at}`} x1={x(m.at)} x2={x(m.at)} y1={Y - 8} y2={Y - 14 - LIFT} stroke={GREY} strokeWidth={2} />
        ))}
        {/* A mark without a label is only a small line. */}
        {small.map((m) => (
          <Line key={m.at} x1={x(m.at)} x2={x(m.at)} y1={Y - 7} y2={Y + 7} stroke="#71717a" strokeWidth={2} />
        ))}
      </Svg>
      {named.map((m) => {
          // Where two marks stand in one place ("4" and "end"), the plain one goes below.
          const below =
            m.tone === "muted" ||
            (end(m.at) && !named.some((o) => o !== m && o.at === m.at && o.tone === "muted"));
          const label = m.label === "□" ? <Box size={24} /> : (
            <Words text={m.label} size={size} color={toneOf(m.tone)} align="center" scale={1} />
          );
          return (
            <View
              key={`${m.at}-${m.tone}-${m.label}`}
              pointerEvents="box-none"
              style={{
                position: "absolute", width: end(m.at) ? 84 : 160, left: x(m.at) * k - (end(m.at) ? 42 : 80), alignItems: "center",
                ...(below ? { top: (Y + 8) * k } : { bottom: (HIGH - Y + 8 + (lifted.has(m) ? LIFT : 0)) * k }),
              }}
            >
              {below && !end(m.at) && <T size={16} color="#71717a">▲</T>}
              {below && end(m.at) && <View style={{ height: 14 }} />}
              {spots && end(m.at) ? (
                <Spot spots={spots} i={m.at === pic.from ? 0 : 1} style={{ paddingHorizontal: 6 }}>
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
