/**
 * Pictures for the hands-on lesson that show just what the step says: one hand of a clock with the
 * numbers it passes, one piece of a bar counted line by line, a bar whose two parts are both known.
 * Plain SVG and HTML; every number comes from the picture's data (src/practice/how-to/act.ts).
 */
import type { CSSProperties, ReactNode } from "react";
import type { Pic } from "@/practice/how-to/act";
import { formatNumber as f } from "@/practice/numbers";
import { barGraphPlot, BarGraph } from "./MathsVisual";

/** The ring to tap, placed by the picture. */
type Ring = (className: string, style?: CSSProperties) => ReactNode;
const times = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));

// The numbers round the outside need room; the face itself is the one of the question.
const FACE = { mid: 118, r: 88, size: 236 };
const spot = (minutes: number, far: number) => {
  const turn = (2 * Math.PI * minutes) / 60;
  return [FACE.mid + far * Math.sin(turn), FACE.mid - far * Math.cos(turn)];
};

export function LessonClock({
  pic,
  next,
  ring,
}: {
  pic: Extract<Pic, { kind: "clock" }>;
  /** The minute mark the child taps now. */
  next?: number;
  ring: Ring;
}) {
  const { hour, minute, focus, rim } = pic;
  const { mid, r, size } = FACE;
  // Both hands end before the numbers, so no hand covers the number that is spoken about.
  const [hx, hy] = spot(((hour % 12) + minute / 60) * 5, 32);
  const [mx, my] = spot(minute, 50);
  const lit = new Set(rim.map((x) => x.at));
  const last = rim[rim.length - 1];
  const hand = (which: "short" | "long") => (focus && focus !== which ? 0.18 : 1);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(17.5rem,39dvh)]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" aria-hidden>
        <circle cx={mid} cy={mid} r={r} fill="white" stroke="#27272a" strokeWidth={4} />
        {times(60, (i) => {
          const five = i % 5 === 0;
          const [x1, y1] = spot(i, r - 3);
          const [x2, y2] = spot(i, five ? r - 12 : r - 7);
          const on = lit.has(i);
          return (
            <line
              key={i}
              {...{ x1, y1, x2, y2 }}
              stroke={on ? "#c2410c" : "#3f3f46"}
              strokeWidth={on ? 4.5 : five ? 2.5 : 1}
            />
          );
        })}
        {times(12, (i) => {
          const [x, y] = spot((i + 1) * 5, r - 26);
          return (
            <text
              key={i}
              x={x}
              y={y + 6}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill="#18181b"
            >
              {i + 1}
            </text>
          );
        })}
        <line
          x1={mid}
          y1={mid}
          x2={hx}
          y2={hy}
          stroke="#18181b"
          strokeWidth={8}
          strokeLinecap="round"
          opacity={hand("short")}
          data-hand="short"
        />
        <line
          x1={mid}
          y1={mid}
          x2={mx}
          y2={my}
          stroke="#e11d48"
          strokeWidth={4.5}
          strokeLinecap="round"
          opacity={hand("long")}
          data-hand="long"
        />
        <circle cx={mid} cy={mid} r={5} fill="#18181b" />
        {/* The fives are all printed; of the single minutes only the one where the counting stops. */}
        {rim
          .filter((x) => x.n % 5 === 0 || x === last)
          .map((x) => {
            const [tx, ty] = spot(x.at, r + 16);
            return (
              <text
                key={x.n}
                x={tx}
                y={ty + 5.5}
                textAnchor="middle"
                fontSize={16}
                fontWeight={800}
                fill="#c2410c"
                className={x === last ? "tutor-pop" : undefined}
              >
                {x.n}
              </text>
            );
          })}
      </svg>
      {next !== undefined &&
        ring("h-12 w-12 -translate-1/2 rounded-full", {
          left: `${(spot(next, r - 26)[0] / size) * 100}%`,
          top: `${(spot(next, r - 26)[1] / size) * 100}%`,
        })}
    </div>
  );
}

/** The whole on top, both parts below it, each with its number. */
export function Parts({ total, part }: { total: number; part: number }) {
  const share = Math.max(15, Math.min(85, (part / total) * 100));
  const box = "flex items-center justify-center rounded-lg border-4";
  return (
    <div aria-hidden className="mx-auto flex w-full max-w-xs flex-col gap-1 text-lg font-bold">
      <div className={`${box} h-12 border-zinc-700 bg-green-100`}>{f(total)}</div>
      <div className="flex h-12 gap-1">
        <span className={`${box} border-blue-500 bg-blue-100`} style={{ width: `${share}%` }}>
          {f(part)}
        </span>
        <span className={`${box} tutor-pop flex-1 border-orange-400 bg-orange-50`}>
          {f(total - part)}
        </span>
      </div>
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
  const { graph, bar, second, from, to, counted, worth } = pic;
  const { W, H, y, box } = barGraphPlot(graph.bars, graph.step);
  const { x, w } = box(bar, second);
  const top = (line: number) => y(line * graph.step);
  const high = top(0) - top(1);
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div aria-hidden>
        <BarGraph bars={graph.bars} step={graph.step} legend={graph.legend} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        {times(counted, (i) => (
          <g key={i} className={i === counted - 1 ? "tutor-pop" : undefined}>
            <rect
              x={x}
              y={top(from + i + 1)}
              width={w}
              height={high}
              fill="#ffedd5"
              stroke="#c2410c"
              strokeWidth={1.5}
            />
            <text
              x={x + w / 2}
              y={top(from + i + 1) + high / 2 + 4.5}
              textAnchor="middle"
              fontSize={13}
              fontWeight={800}
              fill="#18181b"
            >
              {f(worth ? (from + i + 1) * worth : i + 1)}
            </text>
          </g>
        ))}
        {/* The piece that is spoken about. */}
        <rect
          x={x - 2}
          y={top(to) - 2}
          width={w + 4}
          height={top(from) - top(to) + 4}
          rx={3}
          fill="none"
          stroke="#c2410c"
          strokeWidth={3}
          strokeDasharray="6 4"
        />
      </svg>
      {tapping &&
        ring("h-12 w-14 -translate-1/2", {
          left: `${((x + w / 2) / W) * 100}%`,
          top: `${((top(from + counted + 1) + high / 2) / H) * 100}%`,
        })}
    </div>
  );
}
