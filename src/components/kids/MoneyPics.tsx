/**
 * The pictures of the budget lesson (DRAFT, src/practice/subjects/money.ts): cards to sort, the plan
 * with its two columns, and blocks under a bar. The width of a block is its amount.
 */
import type { ReactNode } from "react";
import {
  outOf,
  placesOf,
  rand,
  sum,
  type BarScene,
  type CardsScene,
  type Entry,
  type MoneyScene,
  type SheetScene,
} from "@/practice/subjects/money";
import { INK, LOOK, SUN, TEAL, TEXT, WIRE, type Box } from "./PlacePic";

const W = 344;
const CARD = { w: 166, h: 60 };
const cardAt = (i: number, all: number) => ({
  x: all % 2 && i === all - 1 ? (W - CARD.w) / 2 : 3 + (i % 2) * (CARD.w + 6),
  y: 3 + Math.floor(i / 2) * (CARD.h + 7),
});
const FILL = ["#dff0fb", "#fde2d8", "#e6e2fb"];

const Cards = ({ scene }: { scene: CardsScene }) =>
  scene.cards.map((c, i) => {
    const { x, y } = cardAt(i, scene.cards.length);
    return (
      <g key={c.id} transform={`translate(${x} ${y})`}>
        <rect width={CARD.w} height={CARD.h} rx={12} fill="#fff8e1" />
        <text x={CARD.w / 2} y={25} fontSize={16} {...TEXT}>
          {c.name}
        </text>
        <text x={CARD.w / 2} y={48} fontSize={19} {...TEXT}>
          {rand(c.amount)}
        </text>
      </g>
    );
  });

const HEAD = 28;
const ROW = 24;
const COL = W / 2;
const rowsOf = (s: SheetScene) => Math.max(s.income.length, s.out.length);
function Sheet({ scene }: { scene: SheetScene }) {
  const end = HEAD + rowsOf(scene) * ROW + 8;
  const column = (i: number, list: Entry[], total: string, color: string) => (
    <g transform={`translate(${i * COL} 0)`}>
      <rect x={3} y={2} width={COL - 6} height={HEAD - 6} rx={6} fill={color} />
      <text x={COL / 2} y={19} fontSize={13} {...TEXT} fill="#fff">
        {scene.heads[i]}
      </text>
      {list.map((e, k) => {
        const y = HEAD + k * ROW + 18;
        const cut = e.id === scene.cut;
        return (
          <g key={e.id}>
            <text x={8} y={y} fontSize={15} {...TEXT} fontWeight={700} textAnchor="start">
              {e.name}
            </text>
            <text x={COL - 8} y={y} fontSize={16} {...TEXT} textAnchor="end">
              {rand(e.amount)}
            </text>
            {cut && (
              <path d={`M6 ${y - 5} H${COL - 6}`} stroke={LOOK} strokeWidth={3.5} fill="none" />
            )}
          </g>
        );
      })}
      <path d={`M6 ${end} H${COL - 6}`} stroke={INK} strokeWidth={2.5} />
      <text x={COL - 8} y={end + 24} fontSize={21} {...TEXT} textAnchor="end">
        {total}
      </text>
    </g>
  );
  return (
    <g>
      <path d={`M${COL} 4 V${end + 28}`} stroke="#c5ccda" strokeWidth={2} />
      {column(0, scene.income, scene.totals === "none" ? "?" : rand(sum(scene.income)), TEAL)}
      {column(1, scene.out, scene.totals === "both" ? rand(outOf(scene)) : "?", "#8a4b2a")}
    </g>
  );
}

const LEFT = 6;
const LONG = W - 2 * LEFT;
const TOP = 26;
const BAR = 38;
const BLOCK = { y: TOP + BAR + 6, h: 66 };
export const barX = (s: BarScene, amount: number) =>
  LEFT + (amount / Math.max(s.income * 1.12, sum(s.blocks))) * LONG;
function Bar({ scene }: { scene: BarScene }) {
  const x = (n: number) => barX(scene, n);
  const [used, end] = [sum(scene.blocks), x(scene.income)];
  const line = { stroke: INK, strokeWidth: 2 };
  return (
    <g>
      <text x={LEFT} y={17} fontSize={14} {...TEXT} textAnchor="start">
        {scene.head}
      </text>
      <rect x={LEFT} y={TOP} width={end - LEFT} height={BAR} fill={TEAL} {...line} />
      <text x={(LEFT + end) / 2} y={TOP + 26} fontSize={20} {...TEXT} fill="#fff">
        {rand(scene.income)}
      </text>
      {placesOf(scene).map((b, i) => (
        <g key={b.id}>
          <rect
            x={x(b.from)}
            y={BLOCK.y}
            width={x(b.to) - x(b.from)}
            height={BLOCK.h}
            fill={FILL[i]}
            {...line}
          />
          <text x={(x(b.from) + x(b.to)) / 2} y={BLOCK.y + 28} fontSize={14} {...TEXT}>
            {b.name}
          </text>
          <text x={(x(b.from) + x(b.to)) / 2} y={BLOCK.y + 50} fontSize={16} {...TEXT}>
            {rand(b.amount)}
          </text>
        </g>
      ))}
      {scene.free && (
        <g>
          <rect
            x={x(used) + 2}
            y={BLOCK.y + 1}
            width={end - x(used) - 3}
            height={BLOCK.h - 2}
            fill={scene.free === "shown" ? SUN : "#fff"}
            stroke={WIRE}
            strokeWidth={2}
            strokeDasharray="6 5"
          />
          <text x={(x(used) + end) / 2} y={BLOCK.y + 40} fontSize={16} {...TEXT}>
            {scene.free === "shown" ? rand(scene.income - used) : "?"}
          </text>
        </g>
      )}
      {/* Here the income ends. */}
      <path
        d={`M${end} ${TOP - 8} V${BLOCK.y + BLOCK.h + 12}`}
        stroke={LOOK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  );
}

export function moneySize(scene: MoneyScene): { w: number; h: number } {
  switch (scene.kind) {
    case "cards":
      return { w: W, h: 3 + Math.ceil(scene.cards.length / 2) * (CARD.h + 7) };
    case "sheet":
      return { w: W, h: HEAD + rowsOf(scene) * ROW + 36 };
    case "bar":
      return { w: W, h: BLOCK.y + BLOCK.h + 16 };
  }
}

export function moneySpot(scene: CardsScene | BarScene, id: string): Box {
  if (scene.kind === "cards") {
    const i = scene.cards.findIndex((c) => c.id === id);
    return { ...cardAt(i, scene.cards.length), ...CARD };
  }
  const b = placesOf(scene).find((p) => p.id === id)!;
  const x = barX(scene, b.from);
  return { x, y: BLOCK.y, w: barX(scene, b.to) - x, h: BLOCK.h };
}

export function MoneyPic({ scene }: { scene: MoneyScene }): ReactNode {
  switch (scene.kind) {
    case "cards":
      return <Cards scene={scene} />;
    case "sheet":
      return <Sheet scene={scene} />;
    case "bar":
      return <Bar scene={scene} />;
  }
}
