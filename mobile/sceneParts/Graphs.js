/**
 * Graphs and tables that point at what the step says: one bar bright and the others pale, a dotted
 * line from the top to the side, a number under each picture, one column of a table. The same
 * drawings as the website (src/components/kids/LessonGraphs.tsx); every number comes from the data.
 */
import React from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, G, Line, Path, Rect } from "react-native-svg";
import { things } from "../PracticeVisual";
import { LAVENDER, POINT, range, Tap } from "./kit";
import { DARK, Emoji, Label, Under, underRoom, wide } from "./Pointing";
const { num } = require("./lessonState.cjs");

const TEXT = 13;
const COLOURS = ["#0ea5e9", "#fbbf24"];
/** `gutter`: room on the left for the jumps from line to line. */
function plot(graph, { w, h }, gutter = 0) {
  const { bars, step, legend } = graph;
  const steps = Math.max(1, ...bars.map((b) => Math.ceil(Math.max(b.value, b.value2 ?? 0) / step)));
  const left = gutter + wide(num(steps * step), TEXT) + 10;
  const slot = (w - left - 4) / bars.length;
  // Names that do not fit next to each other stand on two levels.
  const two = bars.some((b) => wide(b.label, TEXT) > slot);
  const bottom = 20 + (two ? 16 : 0) + (legend ? 20 : 0);
  const top = 18;
  const y = (line) => h - bottom - ((h - bottom - top) * line) / steps;
  const box = (bar, second = false) => {
    const one = bars[bar].value2 === undefined;
    const width = slot * (one ? 0.62 : 0.38);
    const x = left + bar * slot + slot * (one ? 0.19 : 0.12);
    return { x: x + (second ? width : 0), width };
  };
  return { left, slot, two, bottom, steps, y, box };
}

/** One line of a bar, with the number the child says there. */
const CountedLine = ({ x, y, w, h, text }) => (
  <G>
    <Rect x={x} y={y} width={w} height={h} fill="#ffedd5" stroke={POINT} strokeWidth={1.5} />
    <Label x={x + w / 2} y={y + h / 2 + 4.5} size={Math.min(TEXT, h)}>{text}</Label>
  </G>
);
/** From the top of a bar straight across to its number on the side. */
function Guide({ from, to, at, n }) {
  const y = to.y(at);
  const width = wide(n, TEXT + 2) + 8;
  return (
    <G>
      <Line x1={from} x2={to.left} y1={y} y2={y} stroke={POINT} strokeWidth={3.5} strokeDasharray="1 7" strokeLinecap="round" />
      <Rect x={to.left - width - 2} y={y - 11} width={width} height={21} rx={9} fill="none" stroke={POINT} strokeWidth={2.5} />
    </G>
  );
}

/** `size`: the drawing; `px`: how wide it is on the screen. */
export function BarGraph({ graph, size, px, gutter = 0, look = {}, children }) {
  const { w, h } = size;
  const { bars, step, legend } = graph;
  const p = plot(graph, size, gutter);
  const { lit, side = 0, guides, tops, boxes, key: ringKey } = look;
  const every = (p.y(0) - p.y(1)) * 1.02 < TEXT ? 2 : 1;
  const bright = (bar, second) => !lit || lit.some((x) => x.bar === bar && x.second === second);
  const linesOf = (bar, second) => ((second ? bars[bar].value2 : bars[bar].value) ?? 0) / step;
  const read = guides ? (lit ?? []) : [];
  const ringed = new Set([...read.map((x) => linesOf(x.bar, x.second)), ...range(side ? side + 1 : 0)]);
  return (
    <Svg width={px} height={(px * h) / w} viewBox={`0 0 ${w} ${h}`}>
      {range(p.steps + 1).map((i) => (
        <G key={i}>
          <Line x1={p.left} x2={w - 2} y1={p.y(i)} y2={p.y(i)} stroke="#d4d4d8" strokeWidth={1} />
          {(i % every === 0 || ringed.has(i)) && (
            <Label
              x={p.left - 6}
              y={p.y(i) + 4.5}
              textAnchor="end"
              size={ringed.has(i) ? TEXT + 2 : TEXT}
              weight={ringed.has(i) ? "800" : "700"}
              fill={ringed.has(i) ? POINT : DARK}
            >
              {num(i * step)}
            </Label>
          )}
        </G>
      ))}
      {bars.map((b, i) =>
        [false, true].map((second) => {
          const value = second ? b.value2 : b.value;
          if (value === undefined) return null;
          const { x, width } = p.box(i, second);
          const n = value / step;
          const on = bright(i, second);
          return (
            <G key={`${b.label}-${second}`}>
              <Rect x={x} y={p.y(n)} width={width} height={p.y(0) - p.y(n)} fill={COLOURS[second ? 1 : 0]} opacity={on ? 1 : 0.22} />
              {!!boxes && on &&
                range(Math.round(n)).map((k) => (
                  <CountedLine key={k} x={x} y={p.y(k + 1)} w={width} h={p.y(k) - p.y(k + 1)} text={num(k + 1)} />
                ))}
              {!!tops && on && <Label x={x + width / 2} y={p.y(n) - 4} size={14} fill={POINT}>{num(value)}</Label>}
            </G>
          );
        }),
      )}
      {bars.map((b, i) => {
        const named = !lit || lit.some((x) => x.bar === i);
        return (
          <Label
            key={b.label}
            x={p.left + (i + 0.5) * p.slot}
            y={p.y(0) + 15 + (p.two && i % 2 ? 16 : 0)}
            size={TEXT}
            weight={lit && named ? "800" : "700"}
            opacity={named ? 1 : 0.5}
          >
            {b.label}
          </Label>
        );
      })}
      <Path d={`M${p.left},${p.y(p.steps) - 6} V${p.y(0)} H${w - 2}`} fill="none" stroke={DARK} strokeWidth={2} />
      {!!legend && !!ringKey && (
        <Rect x={w / 2 - 105} y={h - 20} width={210} height={20} rx={8} fill="#ffedd5" stroke={POINT} strokeWidth={2} />
      )}
      {legend?.map((name, i) => {
        const x = w / 2 - 92 + i * 100;
        return (
          <G key={name}>
            <Rect x={x} y={h - 16} width={12} height={12} fill={COLOURS[i]} />
            <Label x={x + 17} y={h - 5} textAnchor="start" size={TEXT} weight="700">{name}</Label>
          </G>
        );
      })}
      {range(side).map((i) => {
        // From one line to the next: how much more?
        const x = p.left - wide(num(p.steps * step), TEXT) - 12;
        const [a, b] = [p.y(i), p.y(i + 1)];
        return (
          <G key={i}>
            <Path d={`M${x} ${a} Q${x - 14} ${(a + b) / 2} ${x} ${b}`} fill="none" stroke={POINT} strokeWidth={2.5} />
            <Path d={`M${x - 6} ${b + 1} L${x + 1} ${b - 0.5} L${x - 2} ${b + 6}`} fill={POINT} />
            <Label x={x - 9} y={(a + b) / 2 + 4.5} textAnchor="end" size={TEXT} fill={POINT}>{`+${num(step)}`}</Label>
          </G>
        );
      })}
      {read.map((x) => {
        const n = linesOf(x.bar, x.second);
        return <Guide key={`${x.bar}-${x.second}`} from={p.box(x.bar, x.second).x} to={p} at={n} n={num(n * step)} />;
      })}
      {children}
    </Svg>
  );
}

const GUTTER = 42;
/** As wide as the room and not too low: letters keep their size. */
const graphSize = (room, high) => {
  const w = Math.max(300, Math.min(340, room));
  return { w, h: Math.max(190, Math.min(250, (high * w) / room)) };
};
const at = (k, x, y, w = 48) => ({ position: "absolute", width: w, height: 48, left: x * k - w / 2, top: y * k - 24 });

export function LessonGraph({ pic, hit, spots, room, high }) {
  const text = pic.mark?.on === "all" ? pic.mark.text : undefined;
  const size = graphSize(room, high - underRoom(text));
  const px = Math.min(room, 440);
  const k = px / size.w;
  const p = plot(pic.graph, size, GUTTER);
  return (
    <View>
      <View style={{ width: px, height: size.h * k }}>
        <BarGraph graph={pic.graph} size={size} px={px} gutter={GUTTER} look={pic} />
        {/* The child taps the bar that is asked: a button over every bar and its name. */}
        {!!spots &&
          pic.graph.bars.map((_, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={spots.labels[i]}
              accessibilityState={{ disabled: spots.tried.includes(i) }}
              disabled={spots.tried.includes(i)}
              onPress={() => spots.onPick(i)}
              style={[
                {
                  position: "absolute", left: (p.left + i * p.slot) * k, top: 6 * k, width: p.slot * k, height: (size.h - 6) * k,
                  minWidth: Math.min(48, p.slot * k), borderRadius: 16, borderWidth: 2, borderColor: LAVENDER,
                },
                spots.tried.includes(i) && { backgroundColor: "rgba(255,255,255,0.7)" },
              ]}
            />
          ))}
        {!!hit && <Tap hit={hit} round={24} style={at(k, p.left - 14, p.y(Math.min((pic.side ?? 0) + 1, p.steps)))} />}
      </View>
      <Under text={text} />
    </View>
  );
}

/** One piece of a bar, counted line by line. */
export function GraphPiece({ pic, hit, room, high }) {
  const { graph, bar, second, from, to, counted, worth, guide } = pic;
  const size = graphSize(room, high);
  const px = Math.min(room, 440);
  const k = px / size.w;
  const p = plot(graph, size, GUTTER);
  const { x, width } = p.box(bar, second);
  return (
    <View style={{ width: px, height: size.h * k }}>
      <BarGraph graph={graph} size={size} px={px} gutter={GUTTER} look={{ lit: [{ bar, second }], guides: guide }}>
        {range(counted).map((i) => (
          <CountedLine
            key={i}
            x={x}
            y={p.y(from + i + 1)}
            w={width}
            h={p.y(0) - p.y(1)}
            text={num(worth ? (from + i + 1) * worth : i + 1)}
          />
        ))}
        {/* The piece that is spoken about. */}
        <Rect
          x={x - 2} y={p.y(to) - 2} width={width + 4} height={p.y(from) - p.y(to) + 4} rx={3}
          fill="none" stroke={POINT} strokeWidth={3} strokeDasharray="6 4"
        />
      </BarGraph>
      {!!hit && <Tap hit={hit} style={at(k, x + width / 2, p.y(Math.min(from + counted + 0.5, to)), 56)} />}
    </View>
  );
}

// ---------- Pictographs ----------

export function Picto({ graph, look = {}, room, high }) {
  const { lit, showKey, key: ringKey, from, under, totals } = look;
  const emoji = things[graph.thing];
  const counts = graph.rows.map((r) => Math.round(r.count / graph.per));
  // Two rows named by their own number ("4 and 3"): big, and in the middle of the picture.
  const big = graph.rows.length === 2 && graph.rows.every((r) => r.label === num(r.count));
  const text = big ? 28 : 15;
  const left = Math.max(...graph.rows.map((r) => wide(r.label, text))) + 20;
  const right = totals ? 42 : 4;
  const most = Math.max(1, ...counts);
  const top = showKey ? 40 : 4;
  const cell = Math.min(
    big ? 56 : 38,
    (Math.min(room, 440) - left - right - 6) / most,
    Math.max(18, (high - top) / counts.length - (under ? 24 : 8)),
  );
  const w = big ? left + right + most * cell + 6 : Math.min(room, 440);
  const row = Math.min(big ? 80 : 66, Math.max(cell + (under ? 24 : 8), (high - top) / counts.length));
  const h = top + row * counts.length;
  const number = (k) => (under === "each" ? graph.per : under === "worth" ? (k + 1) * graph.per : k + 1);
  const on = (i) => !lit || lit.includes(i);
  const middle = (i) => top + i * row + row / 2 - (under ? 7 : 0);
  const alone = (i, k) => from !== undefined && on(i) && k >= from;
  const seen = (i, k) => on(i) && (from === undefined || alone(i, k));
  const x = (k) => left + (k + 0.5) * cell;
  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {!!showKey && (
          <>
            <Rect
              x={w / 2 - 52} y={2} width={104} height={30} rx={12}
              fill={ringKey ? "#ffedd5" : "#f4f4f5"} stroke={ringKey ? POINT : "#d4d4d8"} strokeWidth={ringKey ? 3 : 1.5}
            />
            <Label x={w / 2 - 6} y={24} textAnchor="start" size={20}>{`= ${num(graph.per)}`}</Label>
          </>
        )}
        {graph.rows.map((r, i) => (
          <G key={r.label}>
            {!!lit && on(i) && (
              <Rect x={1} y={top + i * row + 1} width={w - 2} height={row - 2} rx={10} fill="#fff7ed" stroke={POINT} strokeWidth={2.5} />
            )}
            <Label
              x={left - 6} y={middle(i) + text / 3} textAnchor="end" size={text}
              weight={lit && on(i) ? "800" : "700"} opacity={on(i) ? 1 : 0.5}
            >
              {r.label}
            </Label>
            {range(counts[i]).map((k) => (
              <G key={k}>
                {alone(i, k) && <Circle cx={x(k)} cy={middle(i)} r={cell * 0.48} fill="none" stroke={POINT} strokeWidth={2.5} />}
                {!!under && seen(i, k) && (
                  <Label x={x(k)} y={middle(i) + cell * 0.48 + 14} size={14} fill={POINT}>
                    {num(number(from === undefined ? k : k - from))}
                  </Label>
                )}
              </G>
            ))}
            {!!totals && on(i) && (
              <Label x={w - 8} y={middle(i) + 7} textAnchor="end" size={20} fill={POINT}>
                {num(totals === "count" ? counts[i] : r.count)}
              </Label>
            )}
          </G>
        ))}
      </Svg>
      {!!showKey && <Emoji x={w / 2 - 24} y={17} size={20}>{emoji}</Emoji>}
      {graph.rows.map((r, i) =>
        range(counts[i]).map((k) => (
          <Emoji key={`${i}-${k}`} x={x(k)} y={middle(i)} size={cell * 0.72} opacity={seen(i, k) ? 1 : 0.35}>
            {emoji}
          </Emoji>
        )),
      )}
    </View>
  );
}

// ---------- Tables ----------

export function Table({ table, mark, room, high }) {
  const { top, bottom, columns } = table;
  const show = mark?.on === "cols" ? mark : null;
  const size = 19;
  const heads = Math.max(wide(top, 16), wide(bottom, 16)) + 14;
  const cols = columns.map((c) => Math.max(38, ...c.map((x) => wide(x ?? "?", size) + 16)));
  const w = heads + cols.reduce((a, b) => a + b, 0) + 4;
  const row = 44;
  const jumps = show?.jumps ?? [];
  const over = jumps.some((j) => j.row === "top") ? 48 : 6;
  const under = jumps.some((j) => j.row === "bottom") ? 48 : 6;
  const h = over + 2 * row + under;
  const x = (i) => 2 + heads + cols.slice(0, i).reduce((a, b) => a + b, 0);
  const middle = (i) => x(i) + cols[i] / 2;
  const k = Math.min(1.4, room / w, (high - underRoom(show?.text)) / h);
  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}>
        {[top, bottom].map((head, r) => {
          const y = over + r * row;
          return (
            <G key={r}>
              <Rect x={2} y={y} width={heads} height={row} fill="#f4f4f5" stroke="#3f3f46" strokeWidth={2} />
              <Label x={9} y={y + 28} textAnchor="start" size={16} weight="700">{head}</Label>
              {columns.map((c, i) => {
                const on = !show || show.cols.includes(i);
                return (
                  <G key={i} opacity={on ? 1 : 0.35}>
                    <Rect
                      x={x(i)} y={y} width={cols[i]} height={row} stroke="#3f3f46" strokeWidth={2}
                      fill={show && on ? "#fef08a" : c[r] === null ? "#fff1f2" : "white"}
                    />
                    <Label x={middle(i)} y={y + 29} size={size}>{c[r] ?? "?"}</Label>
                  </G>
                );
              })}
            </G>
          );
        })}
        {jumps.map((j) => {
          const up = j.row === "top";
          const y = up ? over - 3 : over + 2 * row + 3;
          const far = up ? y - 34 : y + 34;
          const [a, b] = [middle(j.from), middle(j.to)];
          const tip = up ? -1 : 1;
          return (
            <G key={j.row}>
              <Path d={`M${a} ${y} Q${(a + b) / 2} ${far} ${b} ${y}`} fill="none" stroke={POINT} strokeWidth={3} />
              <Path d={`M${b - 7} ${y + 6 * tip} L${b + 1} ${y} L${b + 3} ${y + 9 * tip}`} fill={POINT} />
              <Label x={(a + b) / 2} y={up ? y - 24 : y + 38} size={18} fill={POINT}>{j.text}</Label>
            </G>
          );
        })}
      </Svg>
      <Under text={show?.text} />
    </View>
  );
}
