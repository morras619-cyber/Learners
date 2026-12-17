/**
 * Stage 37: the drawing kit for the children's animals. Every animal is a round, chubby body
 * (like the brand sheet's mascot) with big shiny eyes, pink cheeks and a face that changes
 * with the mood. Drawn by our own code as SVG: nothing is downloaded, and it looks the same
 * on every phone. All drawings use a 100 x 100 box.
 */
import type { ReactNode } from "react";

export type Mood = "idle" | "happy" | "thinking" | "cheering";
export const MOODS: readonly Mood[] = ["idle", "happy", "thinking", "cheering"];

const INK = "#1b2540";
const CHEEK = "#f59f95";
const MOUTH = "#8a3434";
const TONGUE = "#f2867a";

export type Look = {
  /** Body colour, its outline, and the lighter tummy/face patch (if any). */
  body: string;
  line: string;
  belly?: string;
  /** Arms and feet; defaults to the body colour. */
  limb?: string;
  /** Drawn behind the body: manes, ears, wings, shells, fins. */
  back?: ReactNode;
  /** Drawn on the body, under the face: stripes, spots, muzzles, horns, trunks. */
  front?: ReactNode;
  /** "beak" for birds; otherwise a mouth. */
  mouth?: "mouth" | "beak";
  /** Height of the eyes and the mouth (defaults 50 and 64). */
  eyeY?: number;
  mouthY?: number;
  /** Lighter circles behind the eyes (the owl's face discs). */
  eyeDisc?: string;
  /** No arms (the butterfly's wings do the waving). */
  noArms?: boolean;
};

function Eye({ x, y, mood }: { x: number; y: number; mood: Mood }) {
  if (mood === "happy" || mood === "cheering") {
    // Closed, smiling eyes: ^ ^
    return (
      <path
        d={`M${x - 5.5} ${y + 1.5} Q${x} ${y - 5.5} ${x + 5.5} ${y + 1.5}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    );
  }
  // Thinking: the eyes look up and to the side.
  const dx = mood === "thinking" ? 1.6 : 0.8;
  const dy = mood === "thinking" ? -2.2 : 0.8;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={6.6} ry={7.2} fill="#fff" stroke={INK} strokeWidth={0.8} />
      <circle cx={x + dx} cy={y + dy} r={4.6} fill={INK} />
      <circle cx={x + dx - 1.6} cy={y + dy - 1.8} r={1.6} fill="#fff" />
    </g>
  );
}

function Mouth({ y, mood, kind }: { y: number; mood: Mood; kind: "mouth" | "beak" }) {
  if (kind === "beak") {
    const open = mood === "happy" || mood === "cheering";
    return (
      <g stroke="#c9771e" strokeWidth={0.8} strokeLinejoin="round">
        <path d={`M44 ${y - 3} L56 ${y - 3} L50 ${y + (open ? 1 : 4)} Z`} fill="#ffb84d" />
        {open && <path d={`M46 ${y + 2.5} L54 ${y + 2.5} L50 ${y + 7} Z`} fill="#f4a03a" />}
      </g>
    );
  }
  if (mood === "thinking") return <circle cx={53} cy={y + 1} r={2.4} fill={MOUTH} />;
  if (mood === "idle") {
    return (
      <path
        d={`M44.5 ${y} Q50 ${y + 4.5} 55.5 ${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    );
  }
  const w = mood === "cheering" ? 8 : 6.5;
  const h = mood === "cheering" ? 12 : 9.5;
  return (
    <g>
      <path
        d={`M${50 - w} ${y - 1} Q50 ${y + h} ${50 + w} ${y - 1} Z`}
        fill={MOUTH}
        stroke={INK}
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <ellipse cx={50} cy={y + h * 0.45} rx={w * 0.5} ry={h * 0.2} fill={TONGUE} />
    </g>
  );
}

function Arms({ mood, fill, line }: { mood: Mood; fill: string; line: string }) {
  const up = mood === "cheering";
  const arm = (cx: number, cy: number, rot: number) => (
    <ellipse
      cx={cx}
      cy={cy}
      rx={6}
      ry={10}
      transform={`rotate(${rot} ${cx} ${cy})`}
      fill={fill}
      stroke={line}
      strokeWidth={1.2}
    />
  );
  return up ? (
    <g>
      {arm(15, 42, -40)}
      {arm(85, 42, 40)}
    </g>
  ) : (
    <g>
      {arm(22, 70, 28)}
      {arm(78, 70, -28)}
    </g>
  );
}

/** One animal in one mood, as an SVG. Decorative: the place it is shown names the animal. */
export function AnimalSvg({
  look,
  mood,
  className,
  style,
}: {
  look: Look;
  mood: Mood;
  className?: string;
  style?: React.CSSProperties;
}) {
  const eyeY = look.eyeY ?? 50;
  const mouthY = look.mouthY ?? 64;
  const limb = look.limb ?? look.body;
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
      data-mood={mood}
    >
      <ellipse cx={50} cy={94} rx={26} ry={3.2} fill="#000" opacity={0.08} />
      {look.back}
      <ellipse cx={39} cy={88} rx={8.5} ry={5.5} fill={limb} stroke={look.line} strokeWidth={1.2} />
      <ellipse cx={61} cy={88} rx={8.5} ry={5.5} fill={limb} stroke={look.line} strokeWidth={1.2} />
      <circle cx={50} cy={59} r={30} fill={look.body} stroke={look.line} strokeWidth={1.6} />
      {look.belly && <ellipse cx={50} cy={73} rx={16} ry={11} fill={look.belly} />}
      {look.front}
      {look.eyeDisc && (
        <g fill={look.eyeDisc}>
          <circle cx={39} cy={eyeY} r={10.5} />
          <circle cx={61} cy={eyeY} r={10.5} />
        </g>
      )}
      <ellipse cx={30} cy={eyeY + 11} rx={5} ry={3.2} fill={CHEEK} opacity={0.75} />
      <ellipse cx={70} cy={eyeY + 11} rx={5} ry={3.2} fill={CHEEK} opacity={0.75} />
      <Eye x={39} y={eyeY} mood={mood} />
      <Eye x={61} y={eyeY} mood={mood} />
      <Mouth y={mouthY} mood={mood} kind={look.mouth ?? "mouth"} />
      {!look.noArms && <Arms mood={mood} fill={limb} line={look.line} />}
    </svg>
  );
}
