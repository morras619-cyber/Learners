/**
 * Draft lesson: what is an angle called (Grades 6 and 7)? First way: the corner of a sheet of paper
 * on the angle. Second way: an arm that opens, with all the names in turn, so that the lesson does
 * not point at the child's own name. AI-written, AI-checked only.
 *
 * CAPS: "Angles: right angles, angles smaller than right angles ..." (Intermediate Phase
 * Mathematics, Space 3.4; Senior Phase, Geometry 3.1).
 */
import { pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, disc, drawn, open, path, poly, text, type P, type Part } from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";

type Kind = "acute" | "right" | "obtuse" | "straight" | "reflex" | "revolution";
const TYPICAL: Record<Kind, number> = {
  acute: 45,
  right: 90,
  obtuse: 135,
  straight: 180,
  reflex: 250,
  revolution: 360,
};

const r1 = (x: number) => Math.round(x * 10) / 10;
const end = ([x, y]: P, r: number, deg: number): P => [
  r1(x + r * Math.cos((deg * Math.PI) / 180)),
  r1(y - r * Math.sin((deg * Math.PI) / 180)),
];
/** The opening itself, from the lying arm round to the other one. */
const arc = (c: P, r: number, deg: number, when = {}): Part => {
  if (deg >= 360) return disc("ring", c, r, when);
  const [sx, sy] = end(c, r, 0);
  const [ex, ey] = end(c, r, deg);
  return path("ring", `M${sx},${sy} A${r},${r} 0 ${deg > 180 ? 1 : 0} 0 ${ex},${ey}`, when);
};

export function howToAngle(s: Setting): HowTo | null {
  const { mq } = s.m;
  const params = s.params as { kinds?: Kind[]; showDegrees?: boolean } | null;
  const kinds = params?.kinds ?? (["acute", "right", "obtuse", "straight", "reflex"] as Kind[]);
  const degrees = !!params?.showDegrees;
  const others = (["acute", "right", "obtuse"] as Kind[]).filter(
    (k) => kinds.includes(k) && mq.angleName[k] !== s.own.answer,
  );
  const kind = pick(s.rng, others);
  if (!kind) return null;
  const deg =
    kind === "right"
      ? 90
      : 10 * (kind === "acute" ? randomInt(s.rng, 3, 7) : randomInt(s.rng, 11, 15));
  const w = words7(s).angle;
  const rule = (degrees ? mq.angleRule : mq.angleRuleWords)[kind];
  const c: P = [150, 126];
  const arms = [open("line", [end(c, 120, 0), c, end(c, 120, deg)]), disc("spot", c, 5)];
  const paper = poly("glow", [c, [c[0] + 88, c[1]], [c[0] + 88, c[1] - 88], [c[0], c[1] - 88]], {
    from: 1,
  });
  const label = degrees ? [text(end(c, 56, deg / 2), `${deg}°`, 20)] : [];
  const go = stepOn(
    drawn(150, w.alt, [paper, ...arms, arc(c, 30, deg), ...label], {
      taps: [[c[0] + 44, c[1] - 44]],
    }),
  );
  const sizes = [w.smaller, w.fits, w.bigger];
  const right = kind === "acute" ? 0 : kind === "right" ? 1 : 2;
  const steps: DoStep[] = [
    go(degrees ? w.cornerDegrees : w.corner, 0),
    go(w.laid, 1, { tap: w.tapCorner }),
    go(w.isIt(rule, mq.angleName[kind]), 1, {
      ...ask(
        s.rng,
        w.askSize,
        sizes[right],
        sizes.filter((_, i) => i !== right).map((x): [string, string] => [x, w.look]),
      ),
    }),
    show(w.yours),
  ];

  const all = (["acute", "right", "obtuse", "straight", "reflex", "revolution"] as Kind[]).filter(
    (k) => k !== "revolution" || kinds.includes("revolution"),
  );
  const m: P = [W / 2, 92];
  const door = stepOn(
    drawn(
      208,
      w.altDoor,
      [
        open("line", [m, end(m, 84, 0)]),
        open("line", [m, end(m, 84, 8)], { to: 0 }),
        ...all.flatMap((k, i): Part[] => {
          const when = { from: i + 1, to: i === all.length - 1 ? undefined : i + 1 };
          return [
            open("line", [m, end(m, 84, TYPICAL[k])], when),
            arc(m, 28, TYPICAL[k], when),
            text(
              [W / 2, 194],
              degrees ? `${mq.angleName[k]}: ${mq.angleRule[k]}` : mq.angleName[k],
              degrees ? 17 : 22,
              { ...when, ink: "good" },
            ),
          ];
        }),
        disc("spot", m, 5),
      ],
      { taps: upTo(0, all.length - 1).map((i): P => end(m, 70, i ? TYPICAL[all[i - 1]] : 8)) },
    ),
  );
  const n = mq.angleName;
  return {
    prompt: degrees ? w.promptDegrees(String(deg)) : w.prompt,
    answer: n[kind],
    steps,
    another: [
      door(w.door, 0),
      door(w.toRight(n.acute, n.right), 2, { tap: w.tapDoor }),
      door(w.toStraight(n.obtuse, n.straight), 4, { tap: w.tapDoor }),
      door(
        all.length > 5 ? w.fullTurn(n.reflex, n.revolution) : w.pastStraight(n.reflex),
        all.length,
        {
          tap: w.tapDoor,
        },
      ),
      show(w.yoursDoor),
    ],
  };
}
