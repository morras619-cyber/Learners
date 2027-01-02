/**
 * Pictures for the hands-on lesson that show just what the step says: one hand of a clock with the
 * numbers it passes, one piece of a bar counted line by line, a bar whose two parts are both known.
 * Plain SVG and HTML; every number comes from the picture's data (src/practice/how-to/act.ts).
 */
import type { CSSProperties, ReactNode } from "react";
import type { Pic } from "@/practice/how-to/act";
import { formatNumber as f } from "@/practice/numbers";
import { INK, POINT, Under, wide } from "./LessonGraphs";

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
  ring = () => null,
  tight = false,
}: {
  pic: Extract<Pic, { kind: "clock" }>;
  /** The minute mark the child taps now. */
  next?: number;
  ring?: Ring;
  /** The face alone, as big as its box. */
  tight?: boolean;
}) {
  const { hour, minute, focus, rim, turns = 0, tally } = pic;
  const { mid, r, size } = FACE;
  // Both hands end before the numbers, so no hand covers the number that is spoken about.
  const [hx, hy] = spot(((hour % 12) + minute / 60) * 5, 32);
  const [mx, my] = spot(minute, 50);
  const lit = new Set(rim.map((x) => x.at));
  const last = rim[rim.length - 1];
  const hand = (which: "short" | "long") => (focus && focus !== which ? 0.18 : 1);
  return (
    <div
      className={`relative mx-auto aspect-square ${tight ? "h-full max-w-full" : "w-full max-w-[min(17.5rem,39dvh)]"}`}
    >
      <svg
        viewBox={
          tight ? `${mid - r - 3} ${mid - r - 3} ${2 * r + 6} ${2 * r + 6}` : `0 0 ${size} ${size}`
        }
        className="h-full w-full"
        aria-hidden
      >
        {/* Every round the long hand has made is one ring; half a round is half a ring. */}
        {times(Math.ceil(turns), (k) => {
          const far = r + 7 + k * 8;
          const [bx, by] = [mid, mid + far];
          const whole = k + 1 <= turns;
          return (
            <g key={k} className={k === Math.ceil(turns) - 1 && !tally ? "tutor-pop" : undefined}>
              <path
                d={`M${mid} ${mid - far} A${far} ${far} 0 0 1 ${bx} ${by}${whole ? ` A${far} ${far} 0 0 1 ${mid} ${mid - far}` : ""}`}
                fill="none"
                stroke={k % 2 ? "#0b7a75" : POINT}
                strokeWidth={4.5}
              />
            </g>
          );
        })}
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
        {tally &&
          times(Math.ceil(turns), (k) => {
            const y = mid - 22 + k * 24 - (Math.ceil(turns) - 1) * 12 + 22;
            return (
              <g key={k} className="tutor-pop">
                <circle cx={mid} cy={y} r={11.5} fill={k % 2 ? "#0b7a75" : POINT} />
                <text
                  x={mid}
                  y={y + 5}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={800}
                  fill="white"
                >
                  {k + 1 <= turns ? k + 1 : "½"}
                </text>
              </g>
            );
          })}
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

/** The whole on top, both parts below it, each with its number (a "?" while it is not known). */
export function Parts({ pic }: { pic: Extract<Pic, { kind: "parts" }> }) {
  const { total, part, open, ring } = pic;
  const share = Math.max(15, Math.min(85, (part / total) * 100));
  const box = "flex items-center justify-center rounded-lg border-4";
  const lit = (which: "part" | "rest") =>
    ring === which ? "ring-4 ring-[#c2410c] ring-offset-2" : ring ? "opacity-50" : "";
  return (
    <div aria-hidden className="mx-auto flex w-full max-w-xs flex-col gap-2 text-xl font-bold">
      <div className={`${box} h-14 border-zinc-700 bg-green-100`}>{f(total)}</div>
      <div className="flex h-14 gap-2">
        <span
          className={`${box} border-blue-500 bg-blue-100 ${lit("part")}`}
          style={{ width: `${share}%` }}
        >
          {f(part)}
        </span>
        <span
          className={`${box} flex-1 border-orange-400 bg-orange-50 ${open ? "border-dashed" : "tutor-pop"} ${lit("rest")}`}
        >
          {open ? "?" : f(total - part)}
        </span>
      </div>
    </div>
  );
}

/** Both amounts end to end: one long bar. */
export function Joined({ parts }: { parts: { n: number; label: string }[] }) {
  const total = parts.reduce((a, p) => a + p.n, 0);
  return (
    <div aria-hidden className="mx-auto w-full max-w-xs text-lg font-bold">
      <p className="text-center text-3xl font-extrabold text-[#c2410c]">?</p>
      <div className="mb-2 h-3 rounded-t-lg border-4 border-b-0 border-[#c2410c]" />
      <div className="flex">
        {parts.map((p, i) => (
          <span
            key={i}
            className="tutor-pop text-center"
            style={{ flex: Math.max(p.n / total, 0.2) }}
          >
            <span
              className={`block h-14 border-4 border-zinc-700 ${i ? "border-l-0 bg-orange-300" : "bg-sky-400"}`}
            />
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Stars in rows of five, with what the step counts. */
export function Stars({ pic }: { pic: Extract<Pic, { kind: "stars" }> }) {
  const { n, mark } = pic;
  const rows = Math.ceil(n / 5);
  const s = Math.min(46, 190 / rows);
  const w = 5 * s + 60;
  // The stars that are counted already stand in a ring; the rest get numbers.
  const done = mark?.on === "ten" ? 2 : mark?.on === "five" ? 1 : 0;
  const numbered = mark?.on === "count" || done > 0;
  return (
    <div className="mx-auto w-full" style={{ maxWidth: w * 1.05 }}>
      <svg viewBox={`-4 -4 ${w} ${rows * s + 8}`} className="block w-full" aria-hidden>
        {done > 0 && (
          <g>
            <rect
              x={-1}
              y={-1}
              width={5 * s + 2}
              height={done * s}
              rx={12}
              fill="#ffedd5"
              stroke={POINT}
              strokeWidth={3}
            />
            <text x={5 * s + 10} y={(done * s) / 2 + 8} fontSize={24} fontWeight={800} fill={POINT}>
              {5 * done}
            </text>
          </g>
        )}
        {times(n, (i) => {
          const [x, y] = [((i % 5) + 0.5) * s, (Math.floor(i / 5) + 0.5) * s];
          const k = i - 5 * done;
          return (
            <g key={i}>
              <text x={x} y={y + s * 0.27} textAnchor="middle" fontSize={s * 0.74}>
                ⭐
              </text>
              {numbered && k >= 0 && (
                <text
                  x={x}
                  y={y + s * 0.15}
                  textAnchor="middle"
                  fontSize={Math.max(13, s * 0.34)}
                  fontWeight={800}
                  fill={INK}
                >
                  {k + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <Under text={mark?.on === "all" ? mark.text : undefined} />
    </div>
  );
}

/** A bracket under a piece of a number line, with how long it is. */
export function Bracket({
  from,
  to,
  y,
  text,
}: {
  from: number;
  to: number;
  y: number;
  text: string;
}) {
  const [a, b] = from < to ? [from, to] : [to, from];
  const half = text === "1/2" ? "½" : text;
  return (
    <g className="tutor-pop">
      <path
        d={`M${a + 2} ${y - 7} V${y} H${b - 2} V${y - 7}`}
        fill="none"
        stroke={POINT}
        strokeWidth={3}
      />
      <text
        x={Math.max(wide(half, 20) / 2, (a + b) / 2)}
        y={y + 21}
        textAnchor="middle"
        fontSize={21}
        fontWeight={800}
        fill={POINT}
      >
        {half}
      </text>
    </g>
  );
}
