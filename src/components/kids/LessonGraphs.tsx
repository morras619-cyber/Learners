/**
 * Graphs and tables for the hands-on lesson that point at what the step says: one bar bright and the
 * others pale, a dotted line from the top to the side, a number under each picture, one column of a
 * table. The same drawings show the child's own graph or table, as big as fits (OwnPicture.tsx).
 * Plain SVG; every number comes from the data. Letters stay 12 px or more on a small phone.
 */
import type { CSSProperties, ReactNode } from "react";
import type { Mark, Pic } from "@/practice/how-to/act";
import { formatNumber as f } from "@/practice/numbers";
import type { Visual } from "@/practice/visuals";
import { FractionText } from "./ui";

export type Ring = (className: string, style?: CSSProperties) => ReactNode;
export type Size = { w: number; h: number };
type Of<K> = Extract<Visual, { kind: K }>;
const times = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));

export const INK = "#18181b";
export const POINT = "#c2410c";
/** About how wide a word is in Nunito Sans; a bit more than it really is. */
export const wide = (text: string, size: number) => text.length * size * 0.58;
const share = (x: number, y: number, { w, h }: Size): CSSProperties => ({
  left: `${(x / w) * 100}%`,
  top: `${(y / h) * 100}%`,
});

// ---------- Bar graphs ----------

const TEXT = 14.5;
/** `gutter`: room on the left for the jumps from line to line. */
export function plot(graph: Of<"barGraph">, { w, h }: Size, gutter = 0) {
  const { bars, step, legend } = graph;
  const steps = Math.max(1, ...bars.map((b) => Math.ceil(Math.max(b.value, b.value2 ?? 0) / step)));
  const left = gutter + wide(f(steps * step), TEXT) + 10;
  const slot = (w - left - 4) / bars.length;
  // Names that do not fit next to each other stand on two levels.
  const two = bars.some((b) => wide(b.label, TEXT) > slot);
  const bottom = 20 + (two ? 16 : 0) + (legend ? 20 : 0);
  const top = 18;
  const y = (line: number) => h - bottom - ((h - bottom - top) * line) / steps;
  const box = (bar: number, second = false) => {
    const width = slot * (bars[bar].value2 === undefined ? 0.62 : 0.38);
    const x = left + bar * slot + slot * (bars[bar].value2 === undefined ? 0.19 : 0.12);
    return { x: x + (second ? width : 0), width };
  };
  return { left, slot, two, bottom, steps, y, box };
}
type Look = Partial<Omit<Extract<Pic, { kind: "graph" }>, "kind" | "graph">>;

export function BarGraphSvg({
  graph,
  size,
  gutter = 0,
  look = {},
  children,
}: {
  graph: Of<"barGraph">;
  size: Size;
  gutter?: number;
  look?: Look;
  children?: ReactNode;
}) {
  const { w, h } = size;
  const { bars, step, legend } = graph;
  const p = plot(graph, size, gutter);
  const { lit, side = 0, guides, tops, boxes, key } = look;
  const every = (p.y(0) - p.y(1)) * 1.02 < TEXT ? 2 : 1;
  const bright = (bar: number, second: boolean) =>
    !lit || lit.some((x) => x.bar === bar && x.second === second);
  const linesOf = (bar: number, second: boolean) =>
    ((second ? bars[bar].value2 : bars[bar].value) ?? 0) / step;
  const read = guides ? (lit ?? []) : [];
  const ringed = new Set([
    ...read.map((x) => linesOf(x.bar, x.second)),
    ...times(side ? side + 1 : 0, (i) => i),
  ]);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" aria-hidden>
      {times(p.steps + 1, (i) => (
        <g key={i}>
          <line x1={p.left} x2={w - 2} y1={p.y(i)} y2={p.y(i)} stroke="#d4d4d8" />
          {(i % every === 0 || ringed.has(i)) && (
            <text
              x={p.left - 6}
              y={p.y(i) + 4.5}
              textAnchor="end"
              fontSize={ringed.has(i) ? TEXT + 2 : TEXT}
              fontWeight={ringed.has(i) ? 800 : 600}
              fill={ringed.has(i) ? POINT : INK}
            >
              {f(i * step)}
            </text>
          )}
        </g>
      ))}
      {bars.map((b, i) =>
        [false, true].map((second) => {
          const value = second ? b.value2 : b.value;
          if (value === undefined) return null;
          const { x, width } = p.box(i, second);
          const n = value / step;
          const on = bright(i, second);
          return (
            <g key={`${b.label}-${second}`}>
              <rect
                x={x}
                y={p.y(n)}
                width={width}
                height={p.y(0) - p.y(n)}
                fill={second ? "#fbbf24" : "#0ea5e9"}
                opacity={on ? 1 : 0.22}
                data-bar={on ? "bright" : "pale"}
              />
              {boxes &&
                on &&
                times(Math.round(n), (k) => (
                  <CountedLine
                    key={k}
                    x={x}
                    y={p.y(k + 1)}
                    w={width}
                    h={p.y(k) - p.y(k + 1)}
                    text={f(k + 1)}
                  />
                ))}
              {tops && on && (
                <text
                  x={x + width / 2}
                  y={p.y(n) - 4}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={800}
                  fill={POINT}
                  className="tutor-pop"
                >
                  {f(value)}
                </text>
              )}
            </g>
          );
        }),
      )}
      {bars.map((b, i) => {
        const named = !lit || lit.some((x) => x.bar === i);
        return (
          <text
            key={b.label}
            x={p.left + (i + 0.5) * p.slot}
            y={p.y(0) + 15 + (p.two && i % 2 ? 16 : 0)}
            textAnchor="middle"
            fontSize={TEXT}
            fontWeight={lit && named ? 800 : 600}
            fill={INK}
            opacity={named ? 1 : 0.5}
          >
            {b.label}
          </text>
        );
      })}
      <path
        d={`M${p.left},${p.y(p.steps) - 6} V${p.y(0)} H${w - 2}`}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      {legend && (
        <g>
          {key && (
            <rect
              x={w / 2 - 105}
              y={h - 20}
              width={210}
              height={20}
              rx={8}
              fill="#ffedd5"
              stroke={POINT}
              strokeWidth={2}
            />
          )}
          {legend.map((name, i) => (
            <g key={name} transform={`translate(${w / 2 - 92 + i * 100} ${h - 5})`}>
              <rect y={-11} width={12} height={12} fill={i ? "#fbbf24" : "#0ea5e9"} />
              <text x={17} fontSize={TEXT} fontWeight={700} fill={INK}>
                {name}
              </text>
            </g>
          ))}
        </g>
      )}
      {times(side, (i) => {
        // From one line to the next: how much more?
        const x = p.left - wide(f(p.steps * step), TEXT) - 12;
        const [a, b] = [p.y(i), p.y(i + 1)];
        return (
          <g key={i} className="tutor-pop">
            <path
              d={`M${x} ${a} Q${x - 14} ${(a + b) / 2} ${x} ${b}`}
              fill="none"
              stroke={POINT}
              strokeWidth={2.5}
            />
            <path d={`M${x - 6} ${b + 1} L${x + 1} ${b - 0.5} L${x - 2} ${b + 6}`} fill={POINT} />
            <text
              x={x - 9}
              y={(a + b) / 2 + 4.5}
              textAnchor="end"
              fontSize={TEXT}
              fontWeight={800}
              fill={POINT}
            >
              +{f(step)}
            </text>
          </g>
        );
      })}
      {read.map((x) => {
        const n = linesOf(x.bar, x.second);
        return (
          <Guide
            key={`${x.bar}-${x.second}`}
            from={p.box(x.bar, x.second).x}
            to={p}
            at={n}
            n={f(n * step)}
          />
        );
      })}
      {children}
    </svg>
  );
}
/** From the top of a bar straight across to its number on the side. */
function Guide({
  from,
  to,
  at,
  n,
}: {
  from: number;
  to: ReturnType<typeof plot>;
  at: number;
  n: string;
}) {
  const y = to.y(at);
  const width = wide(n, TEXT + 2) + 8;
  return (
    <g data-guide={n}>
      <line
        x1={from}
        x2={to.left}
        y1={y}
        y2={y}
        stroke={POINT}
        strokeWidth={3.5}
        strokeDasharray="1 7"
        strokeLinecap="round"
        className="tutor-grow"
        style={{ transformOrigin: `${from}px ${y}px` }}
      />
      <rect
        x={to.left - width - 2}
        y={y - 11}
        width={width}
        height={21}
        rx={9}
        fill="none"
        stroke={POINT}
        strokeWidth={2.5}
        className="tutor-pop"
      />
    </g>
  );
}
function CountedLine(b: { x: number; y: number; w: number; h: number; text: string }) {
  return (
    <>
      <rect
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
        fill="#ffedd5"
        stroke={POINT}
        strokeWidth={1.5}
      />
      <text
        x={b.x + b.w / 2}
        y={b.y + b.h / 2 + 4.5}
        textAnchor="middle"
        fontSize={Math.min(TEXT, b.h)}
        fontWeight={800}
        fill={INK}
      >
        {b.text}
      </text>
    </>
  );
}

const GRAPH: Size = { w: 340, h: 236 };
const GUTTER = 42;
/** A caption under a picture: what all of it is together. */
export const Under = ({ text }: { text?: string }) =>
  text ? (
    <p
      aria-hidden
      className={`tutor-pop mt-1 text-center font-extrabold text-[#c2410c] ${text.length > 24 ? "text-lg" : "text-2xl"}`}
    >
      <FractionText text={text} />
    </p>
  ) : null;

export function LessonGraph({
  pic,
  ring,
  spot,
}: {
  pic: Extract<Pic, { kind: "graph" }>;
  ring: Ring;
  /** The child taps the bar that is asked: a button over every bar and its name. */
  spot?: (bar: number, style: CSSProperties) => ReactNode;
}) {
  const p = plot(pic.graph, GRAPH, GUTTER);
  const next = pic.side ?? 0;
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative">
        <BarGraphSvg graph={pic.graph} size={GRAPH} gutter={GUTTER} look={pic} />
        {spot &&
          pic.graph.bars.map((_, i) =>
            spot(i, {
              ...share(p.left + i * p.slot, 6, GRAPH),
              width: `${(p.slot / GRAPH.w) * 100}%`,
              height: `${((GRAPH.h - 6) / GRAPH.h) * 100}%`,
            }),
          )}
        {!spot &&
          ring(
            "h-12 w-12 -translate-1/2 rounded-full",
            share(p.left - 14, p.y(Math.min(next + 1, p.steps)), GRAPH),
          )}
      </div>
      <Under text={pic.mark?.on === "all" ? pic.mark.text : undefined} />
    </div>
  );
}

export function GraphPiece({
  pic,
  tapping,
  ring,
}: {
  pic: Extract<Pic, { kind: "graphPiece" }>;
  tapping: boolean;
  ring: Ring;
}) {
  const { graph, bar, second, from, to, counted, worth, guide } = pic;
  const p = plot(graph, GRAPH, GUTTER);
  const { x, width } = p.box(bar, second);
  const lit = [{ bar, second }];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <BarGraphSvg graph={graph} size={GRAPH} gutter={GUTTER} look={{ lit, guides: guide }}>
        {times(counted, (i) => (
          <g key={i} className={i === counted - 1 && !guide ? "tutor-pop" : undefined}>
            <CountedLine
              x={x}
              y={p.y(from + i + 1)}
              w={width}
              h={p.y(0) - p.y(1)}
              text={f(worth ? (from + i + 1) * worth : i + 1)}
            />
          </g>
        ))}
        {/* The piece that is spoken about. */}
        <rect
          x={x - 2}
          y={p.y(to) - 2}
          width={width + 4}
          height={p.y(from) - p.y(to) + 4}
          rx={3}
          fill="none"
          stroke={POINT}
          strokeWidth={3}
          strokeDasharray="6 4"
        />
      </BarGraphSvg>
      {tapping &&
        ring(
          "h-12 w-14 -translate-1/2",
          share(x + width / 2, p.y(Math.min(from + counted + 0.5, to)), GRAPH),
        )}
    </div>
  );
}

// ---------- Pictographs ----------

export function PictoSvg({
  graph,
  emoji,
  size,
  look = {},
  low,
}: {
  graph: Of<"pictograph">;
  emoji: string;
  /** `h` is only a wish: the rows are never higher than they need to be. */
  size: Size;
  look?: Partial<Omit<Extract<Pic, { kind: "picto" }>, "kind" | "graph">>;
  /** Little room: smaller pictures, so that the names stay big enough to read. */
  low?: boolean;
}) {
  const { lit, showKey, key, from, under, totals } = look;
  const counts = graph.rows.map((r) => Math.round(r.count / graph.per));
  // Two rows named by their own number ("4 and 3"): big, and in the middle of the picture.
  const rows = graph.rows.length === 2 && graph.rows.every((r) => r.label === f(r.count));
  const text = rows ? 28 : 15;
  const left = Math.max(...graph.rows.map((r) => wide(r.label, text))) + 20;
  const right = totals ? 38 : 4;
  const most = Math.max(1, ...counts);
  const cell = Math.min(
    rows ? 56 : 38,
    (size.w - left - right) / most,
    low ? Math.max(20, (size.h - 4) / counts.length - 8) : Infinity,
  );
  const w = rows ? left + right + most * cell + 6 : size.w;
  const top = showKey ? 40 : 4;
  const row = Math.min(
    rows ? 80 : 66,
    Math.max(cell + (under ? 24 : 8), (size.h - top) / counts.length),
  );
  const h = top + row * counts.length;
  const number = (k: number) =>
    under === "each" ? graph.per : under === "worth" ? (k + 1) * graph.per : k + 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto block w-full max-w-md" aria-hidden>
      {showKey && (
        <g transform={`translate(${w / 2} 0)`}>
          <rect
            x={-52}
            y={2}
            width={104}
            height={30}
            rx={12}
            fill={key ? "#ffedd5" : "#f4f4f5"}
            stroke={key ? POINT : "#d4d4d8"}
            strokeWidth={key ? 3 : 1.5}
          />
          <text textAnchor="middle" y={24} fontSize={20} fontWeight={800} fill={INK}>
            {emoji} = {f(graph.per)}
          </text>
        </g>
      )}
      {graph.rows.map((r, i) => {
        const on = !lit || lit.includes(i);
        const y = top + i * row;
        const middle = y + row / 2 - (under ? 7 : 0);
        return (
          <g key={r.label} data-row={on ? "bright" : "pale"}>
            {lit && on && (
              <rect
                x={1}
                y={y + 1}
                width={w - 2}
                height={row - 2}
                rx={10}
                fill="#fff7ed"
                stroke={POINT}
                strokeWidth={2.5}
              />
            )}
            <text
              x={left - 6}
              y={middle + text / 3}
              textAnchor="end"
              fontSize={text}
              fontWeight={lit && on ? 800 : 600}
              fill={INK}
              opacity={on ? 1 : 0.5}
            >
              {r.label}
            </text>
            {times(counts[i], (k) => {
              const x = left + (k + 0.5) * cell;
              const alone = from !== undefined && on && k >= from;
              return (
                <g key={k} opacity={on && (from === undefined || alone) ? 1 : 0.35}>
                  <text x={x} y={middle + cell * 0.28} textAnchor="middle" fontSize={cell * 0.76}>
                    {emoji}
                  </text>
                  {alone && (
                    <circle
                      cx={x}
                      cy={middle}
                      r={cell * 0.48}
                      fill="none"
                      stroke={POINT}
                      strokeWidth={2.5}
                    />
                  )}
                  {under && on && (from === undefined || alone) && (
                    <text
                      x={x}
                      y={middle + cell * 0.48 + 14}
                      textAnchor="middle"
                      fontSize={14}
                      fontWeight={800}
                      fill={POINT}
                    >
                      {f(number(from === undefined ? k : k - from))}
                    </text>
                  )}
                </g>
              );
            })}
            {totals && on && (
              <text
                x={w - 8}
                y={middle + 7}
                textAnchor="end"
                fontSize={20}
                fontWeight={800}
                fill={POINT}
                className="tutor-pop"
              >
                {f(totals === "count" ? counts[i] : r.count)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Tables ----------

export function TableSvg({ table, mark }: { table: Of<"table">; mark?: Mark }) {
  const { top, bottom, columns } = table;
  const show = mark?.on === "cols" ? mark : null;
  const size = 19;
  const heads = Math.max(wide(top, 16), wide(bottom, 16)) + 14;
  const cols = columns.map((c) => Math.max(38, ...c.map((x) => wide(x ?? "?", size) + 16)));
  const w = heads + cols.reduce((a, b) => a + b, 0) + 4;
  const row = 44;
  const jumps = show?.jumps ?? [];
  const high = jumps.some((j) => j.row === "top") ? 48 : 6;
  const low = jumps.some((j) => j.row === "bottom") ? 48 : 6;
  const h = high + 2 * row + low;
  const x = (i: number) => 2 + heads + cols.slice(0, i).reduce((a, b) => a + b, 0);
  const middle = (i: number) => x(i) + cols[i] / 2;
  return (
    <div className="mx-auto w-full" style={{ maxWidth: Math.max(w * 1.25, 240) }}>
      <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" aria-hidden>
        {[top, bottom].map((head, r) => (
          <g key={r} transform={`translate(0 ${high + r * row})`}>
            <rect
              x={2}
              width={heads}
              height={row}
              fill="#f4f4f5"
              stroke="#3f3f46"
              strokeWidth={2}
            />
            <text x={9} y={28} fontSize={16} fontWeight={700} fill={INK}>
              {head}
            </text>
            {columns.map((c, i) => {
              const on = !show || show.cols.includes(i);
              return (
                <g key={i} opacity={on ? 1 : 0.35} data-col={on ? "bright" : "pale"}>
                  <rect
                    x={x(i)}
                    width={cols[i]}
                    height={row}
                    fill={show && on ? "#fef08a" : c[r] === null ? "#fff1f2" : "white"}
                    stroke="#3f3f46"
                    strokeWidth={2}
                  />
                  <text
                    x={middle(i)}
                    y={29}
                    textAnchor="middle"
                    fontSize={size}
                    fontWeight={800}
                    fill={INK}
                  >
                    {c[r] ?? "?"}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        {jumps.map((j) => {
          const up = j.row === "top";
          const y = up ? high - 3 : high + 2 * row + 3;
          const far = up ? y - 34 : y + 34;
          const [a, b] = [middle(j.from), middle(j.to)];
          const tip = up ? -1 : 1;
          return (
            <g key={j.row} className="tutor-pop">
              <path
                d={`M${a} ${y} Q${(a + b) / 2} ${far} ${b} ${y}`}
                fill="none"
                stroke={POINT}
                strokeWidth={3}
              />
              <path
                d={`M${b - 7} ${y + 6 * tip} L${b + 1} ${y} L${b + 3} ${y + 9 * tip}`}
                fill={POINT}
              />
              <text
                x={(a + b) / 2}
                y={up ? y - 24 : y + 38}
                textAnchor="middle"
                fontSize={18}
                fontWeight={800}
                fill={POINT}
              >
                {j.text}
              </text>
            </g>
          );
        })}
      </svg>
      <Under text={show?.text} />
    </div>
  );
}
