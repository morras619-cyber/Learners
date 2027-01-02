/**
 * The pictures of the food chain lesson (DRAFT, src/practice/subjects/food.ts): places for the chain
 * on top, loose cards under it. The drawings are not to scale: a snail is as big as a duck here.
 */
import type { ReactNode } from "react";
import type { FoodScene, Living } from "@/practice/subjects/food";
import { INK, LOOK, SUN, TEAL, TEXT, WIRE, type Box } from "./PlacePic";

const W = 344;
const TALL = 92;
/** The arrows and the sun need room; the cards of one row are as wide as the row lets them be. */
const gapOf = (all: number) => (all > 3 ? 8 : 22);
const SKY = 34;
const line = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round" as const };
const LEAF = "#4d9a4a";
const eye = (x: number, y: number) => <circle cx={x} cy={y} r={2.2} fill={INK} />;

/** Each fits in about 60 by 50, around the middle. */
const DRAWN: Record<Living, () => ReactNode> = {
  rose: () => (
    <g>
      <path d="M0 26 V4 M0 14 L-16 4 M0 10 L16 0" stroke="#6b4a2f" strokeWidth={4} fill="none" />
      <g fill={LEAF} {...line}>
        <circle cx={-15} cy={2} r={12} />
        <circle cx={15} cy={0} r={12} />
        <circle cx={0} cy={-10} r={14} />
      </g>
      {[
        [-15, 0],
        [15, -3],
        [0, -14],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={6} fill="#d9486e" stroke={INK} strokeWidth={1.5} />
          <circle cx={x} cy={y} r={2} fill="#ffd1dc" />
        </g>
      ))}
    </g>
  ),
  aphid: () => (
    <g>
      <path
        d="M-10 10 L-16 22 M0 12 V24 M10 10 L16 22 M20 -6 L30 -18 M22 -2 L34 -8"
        stroke={INK}
        strokeWidth={2.5}
        fill="none"
      />
      <ellipse cx={-4} cy={0} rx={20} ry={14} fill="#a8d46f" {...line} />
      <circle cx={18} cy={2} r={9} fill="#a8d46f" {...line} />
      <path d="M-20 -8 L-28 -14 M-12 -12 L-16 -22" stroke={INK} strokeWidth={2.5} />
      {eye(21, 0)}
    </g>
  ),
  spider: () => (
    <g>
      <path
        d="M-8 -2 L-22 -16 L-30 -4 M-9 2 L-26 0 L-32 14 M-8 6 L-20 14 L-22 26 M8 -2 L22 -16 L30 -4 M9 2 L26 0 L32 14 M8 6 L20 14 L22 26"
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <ellipse cy={-8} rx={14} ry={13} fill="#7a5a8c" {...line} />
      <circle cy={9} r={9} fill="#7a5a8c" {...line} />
      <circle cx={-3} cy={10} r={2.4} fill="#fff" />
      <circle cx={4} cy={10} r={2.4} fill="#fff" />
    </g>
  ),
  reed: () => (
    <g>
      <path
        d="M-16 26 V-12 M0 26 V-22 M16 26 V-8 M-16 14 Q-28 6 -30 -8 M0 10 Q10 0 10 -12 M16 16 Q28 8 30 -4"
        fill="none"
        stroke={LEAF}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <g fill="#c9a24b" {...line}>
        <ellipse cx={-16} cy={-14} rx={4.5} ry={10} />
        <ellipse cx={0} cy={-20} rx={4.5} ry={10} />
        <ellipse cx={16} cy={-10} rx={4.5} ry={10} />
      </g>
    </g>
  ),
  caneRat: () => (
    <g>
      <path d="M-24 12 Q-34 14 -34 4" fill="none" stroke={INK} strokeWidth={3} />
      <path
        d="M-26 16 Q-28 -12 -2 -14 Q16 -14 24 -2 Q34 4 30 10 Q24 18 10 17 Z"
        fill="#9a7048"
        {...line}
      />
      <path
        d="M-14 -4 L-10 -9 M-6 -6 L-2 -11 M-12 6 L-8 1 M-2 4 L2 -1"
        stroke={INK}
        strokeWidth={1.5}
      />
      <circle cx={13} cy={-10} r={5} fill="#c79a6c" {...line} />
      <path d="M-14 17 V23 M8 17 V23" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {eye(21, 1)}
    </g>
  ),
  python: () => (
    <g>
      <path
        d="M-28 20 H14 Q28 20 26 8 Q24 -2 8 0 H-8 Q-20 0 -18 -10 Q-16 -18 0 -16 H14"
        fill="none"
        stroke={INK}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d="M-28 20 H14 Q28 20 26 8 Q24 -2 8 0 H-8 Q-20 0 -18 -10 Q-16 -18 0 -16 H14"
        fill="none"
        stroke="#c2a15a"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path d="M-24 20 H12 M-6 0 H8" stroke="#6b4a2f" strokeWidth={5} strokeDasharray="6 7" />
      <path d="M21 -16 H30 M30 -16 L34 -19 M30 -16 L34 -13" stroke={LOOK} strokeWidth={2} />
      {eye(14, -18)}
    </g>
  ),
  lettuce: () => (
    <g fill="#8fcf6b" {...line}>
      <path d="M0 24 Q-34 22 -30 -4 Q-24 -10 -18 -4 Q-20 -22 -4 -20 Q0 -26 6 -20 Q22 -22 18 -4 Q26 -10 30 -2 Q34 22 0 24 Z" />
      <path d="M0 22 V-8 M0 10 L-14 -2 M0 10 L14 -2" fill="none" stroke="#4d9a4a" strokeWidth={3} />
    </g>
  ),
  snail: () => (
    <g>
      <path
        d="M-28 20 H22 Q32 18 30 4 L28 -8 M22 6 L18 -8"
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M-30 20 Q-14 10 14 12 Q18 2 26 4 Q34 8 28 18 Q24 22 14 21 Z"
        fill="#d8b98a"
        {...line}
      />
      <circle cx={-3} cy={0} r={18} fill="#b8763f" {...line} />
      <path
        d="M-3 0 Q3 -4 5 2 Q4 10 -5 9 Q-14 6 -12 -4 Q-7 -13 4 -11"
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      {eye(28, -10)}
      {eye(18, -10)}
    </g>
  ),
  duck: () => (
    <g>
      <path d="M-4 18 V25 H4 M6 18 V25 H14" fill="none" stroke="#e08a2c" strokeWidth={3} />
      <path
        d="M-30 -2 Q-24 6 -10 0 Q4 -4 10 -8 Q6 -24 18 -24 Q30 -22 26 -8 Q28 18 2 19 Q-24 20 -30 -2 Z"
        fill="#fff"
        {...line}
      />
      <path d="M27 -17 L38 -13 L27 -10 Z" fill="#e08a2c" {...line} />
      <path d="M-14 6 Q0 12 10 4" fill="none" stroke={INK} strokeWidth={2} />
      {eye(20, -16)}
    </g>
  ),
  caracal: () => (
    <g>
      <path
        d="M-26 6 Q-36 2 -34 -8"
        fill="none"
        stroke="#c4763a"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path d="M-28 24 V4 Q-26 -6 -10 -5 H10 V24 H4 V12 H-18 V24 Z" fill="#d08a4c" {...line} />
      <path
        d="M8 -12 L6 -27 L15 -19 H23 L32 -27 L30 -12 Q30 4 19 5 Q8 4 8 -12 Z"
        fill="#d08a4c"
        {...line}
      />
      <path
        d="M6 -27 L3 -33 M32 -27 L35 -33"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path d="M19 -4 V0 M15 2 H23" stroke={INK} strokeWidth={1.5} />
      {eye(14, -9)}
      {eye(24, -9)}
    </g>
  ),
};

const boxAt = (i: number, all: number, y: number): Box => {
  const gap = gapOf(all);
  const w = (W - 4 - gap * (all - 1)) / all;
  return { x: 2 + i * (w + gap), y, w, h: TALL - 4 };
};
const top = (s: FoodScene) => (s.sun ? SKY : 2);
const under = (s: FoodScene) => (s.places ? top(s) + TALL + 6 : 2);

const Card = ({ box, x, name, faded }: { box: Box; x: Living; name: string; faded?: boolean }) => {
  const Draw = DRAWN[x];
  const mid = box.x + box.w / 2;
  return (
    <g>
      <g opacity={faded ? 0.25 : 1}>
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          rx={12}
          fill="#f4f9ec"
          stroke={TEAL}
          strokeWidth={2}
        />
        <g transform={`translate(${mid} ${box.y + 36}) scale(${box.w < 80 ? 0.92 : 1})`}>
          <Draw />
        </g>
      </g>
      {faded && (
        <path
          d={`M${mid - 24} ${box.y + 14} L${mid + 24} ${box.y + 58} M${mid + 24} ${box.y + 14} L${mid - 24} ${box.y + 58}`}
          stroke={LOOK}
          strokeWidth={5}
          strokeLinecap="round"
        />
      )}
      <text x={mid} y={box.y + 81} fontSize={box.w < 80 ? 14 : 16} {...TEXT}>
        {name}
      </text>
    </g>
  );
};

export const foodSize = (s: FoodScene) => ({
  w: W,
  h: (s.places ? top(s) + TALL : 0) + (s.loose.length ? TALL + (s.places ? 4 : 0) : 0),
});
export function foodSpot(s: FoodScene, id: string): Box & { quiet?: true } {
  const at = s.loose.indexOf(id as Living);
  return at >= 0
    ? boxAt(at, s.loose.length, under(s))
    : boxAt(s.chain.indexOf(id as Living), s.places, top(s));
}

export function FoodPic({ scene }: { scene: FoodScene }) {
  return (
    <g>
      {scene.sun && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g transform="translate(26 16)" stroke={SUN} strokeWidth={4}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M12 0 H15" />
            ))}
            <circle r={8} fill={SUN} />
          </g>
          <path d="M56 4 V28 M49 21 L56 28 L63 21" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {Array.from({ length: scene.places }, (_, i) => {
        const box = boxAt(i, scene.places, top(scene));
        const x = scene.chain[i];
        const y = box.y + box.h / 2;
        const from = box.x + box.w + 3;
        return (
          <g key={i}>
            {x ? (
              <Card box={box} x={x} name={scene.names[x]} faded={scene.gone === x} />
            ) : (
              <g>
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx={12}
                  fill="#fff"
                  stroke={WIRE}
                  strokeWidth={2}
                  strokeDasharray="7 6"
                />
                <text x={box.x + box.w / 2} y={y + 9} fontSize={26} {...TEXT} fill={WIRE}>
                  {i + 1}
                </text>
              </g>
            )}
            {scene.arrows && i < scene.places - 1 && (
              <path
                d={`M${from} ${y} H${from + 15} M${from + 7} ${y - 8} L${from + 15} ${y} L${from + 7} ${y + 8}`}
                fill="none"
                stroke={scene.lit === i ? LOOK : INK}
                strokeWidth={scene.lit === i ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        );
      })}
      {scene.loose.map(
        (x, i) =>
          x && (
            <Card
              key={x}
              box={boxAt(i, scene.loose.length, under(scene))}
              x={x}
              name={scene.names[x]}
            />
          ),
      )}
    </g>
  );
}
