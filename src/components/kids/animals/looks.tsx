/**
 * Stage 37: code drawings of the animals (colours and features), drawn on the shared round
 * body from ./kit. Since 11 December 2026 the founder's pictures (public/characters) replace
 * them; these remain only as a stand-in if a picture is ever missing. Coordinates are in the kit's 100 x 100 box: the body is a
 * circle at (50, 59) with radius 30; the eyes sit at y = 50.
 */
import type { AvatarKey } from "@/lib/avatars";
import type { Look } from "./kit";

const round = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Small round ears on top of the head. */
function Ears({
  fill,
  inner,
  line,
  y = 34,
}: {
  fill: string;
  inner: string;
  line: string;
  y?: number;
}) {
  return (
    <g>
      {[31, 69].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={8} fill={fill} stroke={line} strokeWidth={1.4} />
          <circle cx={x} cy={y} r={4.2} fill={inner} />
        </g>
      ))}
    </g>
  );
}

/** A light muzzle patch with a small nose. */
function Muzzle({
  fill,
  nose,
  rx = 11,
  ry = 8,
  y = 64,
}: {
  fill: string;
  nose: string;
  rx?: number;
  ry?: number;
  y?: number;
}) {
  return (
    <g>
      <ellipse cx={50} cy={y} rx={rx} ry={ry} fill={fill} />
      <ellipse cx={50} cy={y - ry + 3.5} rx={3.6} ry={2.4} fill={nose} />
    </g>
  );
}

const lionMane = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return { x: 50 + Math.cos(a) * 31, y: 57 + Math.sin(a) * 31 };
});

export const LOOKS: Partial<Record<AvatarKey, Look>> & { lion: Look } = {
  lion: {
    body: "#f6c453",
    line: "#c9771e",
    belly: "#fde7b0",
    back: (
      <g fill="#c8642a" stroke="#9c4a1e" strokeWidth={1.2}>
        {lionMane.map((m, i) => (
          <circle key={i} cx={m.x} cy={m.y} r={10} />
        ))}
        <circle cx={50} cy={57} r={31} />
      </g>
    ),
    front: <Muzzle fill="#fde7b0" nose="#8a4b1c" />,
  },
  giraffe: {
    body: "#f6c453",
    line: "#c9771e",
    belly: "#fde7b0",
    back: (
      <g stroke="#c9771e" strokeWidth={1.4} {...round}>
        <path d="M41 33 L39 18" stroke="#c9771e" strokeWidth={4} />
        <path d="M59 33 L61 18" stroke="#c9771e" strokeWidth={4} />
        <circle cx={39} cy={17} r={4} fill="#8a4b1c" />
        <circle cx={61} cy={17} r={4} fill="#8a4b1c" />
        <ellipse cx={24} cy={40} rx={8} ry={4.5} transform="rotate(-25 24 40)" fill="#f6c453" />
        <ellipse cx={76} cy={40} rx={8} ry={4.5} transform="rotate(25 76 40)" fill="#f6c453" />
      </g>
    ),
    front: (
      <g>
        <g fill="#d9822b" opacity={0.85}>
          <ellipse cx={30} cy={70} rx={5} ry={4} />
          <ellipse cx={70} cy={71} rx={4.5} ry={5} />
          <ellipse cx={37} cy={82} rx={4} ry={3.5} />
          <ellipse cx={64} cy={83} rx={4.5} ry={3.5} />
          <ellipse cx={50} cy={34} rx={4.5} ry={3} />
          <ellipse cx={27} cy={55} rx={3.5} ry={4} />
          <ellipse cx={73} cy={55} rx={3.5} ry={4} />
        </g>
        <Muzzle fill="#fde7b0" nose="#8a4b1c" />
      </g>
    ),
  },
  elephant: {
    body: "#a9b6c6",
    line: "#6e7d90",
    mouthY: 77,
    back: (
      <g stroke="#6e7d90" strokeWidth={1.4}>
        <ellipse cx={20} cy={54} rx={15} ry={19} fill="#a9b6c6" />
        <ellipse cx={80} cy={54} rx={15} ry={19} fill="#a9b6c6" />
        <ellipse cx={21} cy={55} rx={9} ry={12} fill="#f2c4c9" stroke="none" />
        <ellipse cx={79} cy={55} rx={9} ry={12} fill="#f2c4c9" stroke="none" />
      </g>
    ),
    front: (
      <path
        d="M45 56 Q44 70 47 74 Q50 78 55 75"
        fill="none"
        stroke="#8d9bad"
        strokeWidth={9}
        {...round}
      />
    ),
  },
  zebra: {
    body: "#f7f7f2",
    line: "#2e3440",
    back: (
      <g stroke="#2e3440" strokeWidth={1.4} {...round}>
        <path d="M27 40 L24 23 L37 33 Z" fill="#f7f7f2" />
        <path d="M73 40 L76 23 L63 33 Z" fill="#f7f7f2" />
        <path d="M42 31 L44 21 L48 30 L51 20 L54 30 L57 21 L58 31 Z" fill="#2e3440" />
      </g>
    ),
    front: (
      <g>
        <g fill="none" stroke="#2e3440" strokeWidth={3} {...round}>
          <path d="M22 54 Q28 56 31 52" />
          <path d="M22 64 Q29 66 32 62" />
          <path d="M25 75 Q31 76 34 72" />
          <path d="M78 54 Q72 56 69 52" />
          <path d="M78 64 Q71 66 68 62" />
          <path d="M75 75 Q69 76 66 72" />
          <path d="M44 34 Q50 37 56 34" />
        </g>
        <ellipse cx={50} cy={67} rx={12} ry={8.5} fill="#b9bec8" />
        <circle cx={46} cy={64} r={1.5} fill="#2e3440" />
        <circle cx={54} cy={64} r={1.5} fill="#2e3440" />
      </g>
    ),
    mouthY: 69,
  },
  rhino: {
    body: "#9aa5b1",
    line: "#5f6b78",
    back: <Ears fill="#9aa5b1" inner="#d7a7ad" line="#5f6b78" y={33} />,
    front: (
      <g>
        <ellipse cx={50} cy={67} rx={14} ry={9} fill="#b7c0ca" />
        <path
          d="M44 62 L52 45 L56 62 Z"
          fill="#f3ead8"
          stroke="#b9a98a"
          strokeWidth={1.2}
          {...round}
        />
      </g>
    ),
    mouthY: 69,
  },
  penguin: {
    body: "#34405a",
    line: "#1f2738",
    limb: "#34405a",
    mouth: "beak",
    mouthY: 60,
    front: <ellipse cx={50} cy={64} rx={22} ry={24} fill="#fbfaf5" />,
    back: (
      <g fill="#ffb84d" stroke="#c9771e" strokeWidth={1.2}>
        <ellipse cx={39} cy={91} rx={9} ry={4} />
        <ellipse cx={61} cy={91} rx={9} ry={4} />
      </g>
    ),
  },
  owl: {
    body: "#a57c55",
    line: "#6f4f33",
    belly: "#e8d3b4",
    limb: "#8c6643",
    mouth: "beak",
    mouthY: 60,
    eyeDisc: "#f1e2c8",
    back: (
      <g fill="#a57c55" stroke="#6f4f33" strokeWidth={1.4} strokeLinejoin="round">
        <path d="M27 40 L25 22 L40 33 Z" />
        <path d="M73 40 L75 22 L60 33 Z" />
      </g>
    ),
    front: (
      <g fill="none" stroke="#a57c55" strokeWidth={1.6} {...round}>
        <path d="M43 72 l3 3 l3 -3 M51 72 l3 3 l3 -3 M47 79 l3 3 l3 -3" />
      </g>
    ),
  },
};
