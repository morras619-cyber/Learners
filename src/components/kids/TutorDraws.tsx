/**
 * Draws the small drawings of the draft lessons (src/practice/how-to/draw.ts): the shapes, objects
 * and pieces the questions already show, in the same colours, with what is counted lit up. Plain
 * SVG, nothing to download. The words for a child who listens come with the drawing (`alt`).
 */
import type { CSSProperties, ReactNode } from "react";
import type { Drawn, Ink, P, Part } from "@/practice/how-to/draw";
import { Spot, Tap, type Hit, type Spots } from "./TutorPics";

const INK: Record<Ink, { className: string; width: number; dash?: string }> = {
  shape: { className: "fill-sky-200 stroke-sky-800", width: 4 },
  solid: { className: "fill-amber-100 stroke-amber-900", width: 3 },
  hidden: { className: "fill-none stroke-amber-900", width: 2, dash: "6 5" },
  outline: { className: "fill-none stroke-sky-800", width: 4 },
  pale: { className: "fill-zinc-50 stroke-zinc-400", width: 2.5 },
  stick: { className: "fill-none stroke-amber-700", width: 2.6 },
  band: { className: "fill-none stroke-rose-500", width: 5 },
  fine: { className: "fill-none stroke-amber-600", width: 1.5 },
  a: { className: "fill-sky-300 stroke-sky-800", width: 2.5 },
  b: { className: "fill-amber-300 stroke-amber-800", width: 2.5 },
  c: { className: "fill-emerald-300 stroke-emerald-800", width: 2.5 },
  line: { className: "fill-none stroke-zinc-600", width: 4 },
  thin: { className: "fill-none stroke-zinc-400", width: 2 },
  lit: { className: "fill-none stroke-[#f97316]", width: 8 },
  spot: { className: "fill-[#f97316] stroke-white", width: 2.5 },
  glow: { className: "fill-[#fdba74]/70 stroke-[#ea580c]", width: 4 },
  fold: { className: "fill-none stroke-[#5b4fc4]", width: 4, dash: "9 7" },
  ring: { className: "fill-none stroke-[#006d70]", width: 4 },
  word: { className: "fill-zinc-900", width: 0 },
  soft: { className: "fill-zinc-600", width: 0 },
  good: { className: "fill-none stroke-green-600", width: 6 },
};

/** Words and numbers; "3/4" is drawn as a fraction. */
function Words({ part }: { part: Extract<Part, { is: "text" }> }) {
  const [x, y] = part.at;
  const size = part.size ?? 24;
  const fill =
    part.ink === "good"
      ? "fill-green-700"
      : part.ink === "lit"
        ? "fill-[#c2410c]"
        : part.ink === "soft"
          ? "fill-zinc-600"
          : "fill-zinc-900";
  const fraction = /^(\d+)\/(\d+)$/.exec(part.t);
  const common = { textAnchor: "middle" as const, fontWeight: 800, className: fill };
  if (!fraction)
    return (
      <text x={x} y={y + size * 0.36} fontSize={size} {...common}>
        {part.t}
      </text>
    );
  const wide = Math.max(fraction[1].length, fraction[2].length) * size * 0.6 + 6;
  return (
    <g>
      <text x={x} y={y - size * 0.18} fontSize={size} {...common}>
        {fraction[1]}
      </text>
      <line
        x1={x - wide / 2}
        x2={x + wide / 2}
        y1={y}
        y2={y}
        className="stroke-zinc-900"
        strokeWidth={2.5}
      />
      <text x={x} y={y + size * 0.92} fontSize={size} {...common}>
        {fraction[2]}
      </text>
    </g>
  );
}

function Arrow({ pts, className, width }: { pts: P[]; className: string; width: number }) {
  const [x, y] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2];
  const a = (Math.atan2(y - py, x - px) * 180) / Math.PI;
  return (
    <g className={className} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" />
      <path d="M-12,-9 L0,0 L-12,9" fill="none" transform={`translate(${x} ${y}) rotate(${a})`} />
    </g>
  );
}

function One({ part }: { part: Part }): ReactNode {
  const { className, width, dash } = INK[part.ink];
  const s = {
    className,
    strokeWidth: width,
    strokeDasharray: dash,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  switch (part.is) {
    case "poly": {
      const points = part.pts.map((p) => p.join(",")).join(" ");
      return part.open ? (
        <polyline points={points} {...s} fill="none" />
      ) : (
        <polygon points={points} {...s} />
      );
    }
    case "path":
      return <path d={part.d} {...s} />;
    case "circle":
      return <circle cx={part.at[0]} cy={part.at[1]} r={part.r} {...s} />;
    case "arrow":
      return <Arrow pts={part.pts} className={className} width={part.ink === "lit" ? 5 : width} />;
    case "count":
      return (
        <g>
          <circle
            cx={part.at[0]}
            cy={part.at[1]}
            r={part.t.length > 2 ? 18 : 14}
            className="fill-[#c2410c]"
          />
          <text
            x={part.at[0]}
            y={part.at[1] + 6}
            textAnchor="middle"
            fontSize={17}
            fontWeight={800}
            className="fill-white"
          >
            {part.t}
          </text>
        </g>
      );
    case "text":
      return <Words part={part} />;
  }
}

export function DrawnPicture({ pic, hit, spots }: { pic: Drawn; hit?: Hit; spots?: Spots }) {
  const { w, h, parts, lit, taps } = pic;
  const place = ([x, y]: P): CSSProperties => ({
    left: `${(x / w) * 100}%`,
    top: `${(y / h) * 100}%`,
  });
  const target = taps?.[Math.min(lit, taps.length - 1)] ?? [w / 2, h / 2];
  return (
    <div
      className="relative"
      style={{
        // Smaller on a low screen, and when answers stand under the picture: never a scroll.
        width: `min(100%, calc(var(--room, 34dvh) * ${w / h}))`,
        maxWidth: w,
        aspectRatio: `${w} / ${h}`,
      }}
      data-picture="drawn"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full overflow-visible" aria-hidden>
        {parts.map((p, i) =>
          lit >= (p.from ?? 0) && lit <= (p.to ?? Infinity) ? (
            <g key={i} className={p.from && p.from === lit ? "tutor-pop" : undefined}>
              <One part={p} />
            </g>
          ) : null,
        )}
      </svg>
      {spots &&
        pic.spots?.map((p, i) => (
          <span key={i} className="absolute -translate-1/2" style={place(p)}>
            <Spot spots={spots} i={i} clear>
              <span className="block h-14 w-14" />
            </Spot>
          </span>
        ))}
      {hit && (
        <Tap hit={hit} className="h-14 w-14 -translate-1/2 rounded-full" style={place(target)} />
      )}
    </div>
  );
}
