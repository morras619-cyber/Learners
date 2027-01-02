/**
 * What number goes in the box? (Grades 1-6.) The parts and the whole first; × and ÷ as equal
 * groups. Second way: another picture or another strategy. CAPS Intermediate Phase p. 41-44
 * (number sentences, inverse operations); Foundation Phase p. 62-65 (building up, number line).
 */
import { pick, randomInt } from "../numbers";
import type { Scene, Step } from "../tutor";
import { biggest, f, jumps, line, say, search, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import {
  bar,
  blocks,
  bothKnown,
  filledIn,
  gaps,
  hopsOf,
  openJumps,
  plus,
  point,
  upStops,
  words2,
  yours,
} from "./kit-2";

type Op = "+" | "−" | "×" | "÷";
export type Sentence = { x: number | null; op: Op; y: number | null; end: number };

/** "7 + □ = 12" → { x: 7, op: "+", y: null, end: 12 }. */
export function readSentence(prompt: string): Sentence | null {
  const n = "([\\d\\u00a0 ]+?|□)";
  const hit = new RegExp(`${n} ([+−×÷]) ${n} = ([\\d\\u00a0 ]+)$`).exec(prompt.split("\n").at(-1)!);
  if (!hit) return null;
  const num = (t: string) => (t === "□" ? null : Number(t.replace(/\D/g, "")));
  return { x: num(hit[1]), op: hit[2] as Op, y: num(hit[3]), end: num(hit[4])! };
}
/** The number that belongs in the box. */
export function inTheBox({ x, op, y, end }: Sentence): number {
  if (op === "+") return end - (x ?? y)!;
  if (op === "−") return x === null ? end + y! : x - end;
  if (op === "×") return end / (x ?? y)!;
  return x === null ? end * y! : x / end;
}
const write = (s: Sentence, box: string) =>
  `${s.x === null ? box : f(s.x)} ${s.op} ${s.y === null ? box : f(s.y)} = ${f(s.end)}`;

/** Adding or taking away: a whole and two parts. */
function parts(s: Setting, own: Sentence): HowTo | null {
  const w = words2(s).box;
  const mine = inTheBox(own);
  const wholeOf = (q: Sentence) => (q.op === "+" ? q.end : (q.x ?? inTheBox(q)));
  const whole = wholeOf(own);
  const known = own.op === "+" ? (own.x ?? own.y)! : own.x === null ? own.y! : own.end;
  const small = whole <= 20;
  /** Does the jump go past a full ten? */
  const crosses = (a: number, b: number) => (a % 10) + (b % 10) > 10;
  const max = biggest(s.params, 10);
  // As big as the child's (up to 20), or a smaller number of the same shape.
  const [from, to] =
    whole <= 10
      ? [Math.min(4, max - 1), 10]
      : small
        ? [11, 20]
        : whole < 200
          ? [24, 99]
          : [110, 399];
  const ownParts = () =>
    known > 0 && whole > known ? { a: known, b: whole - known, c: whole } : null;
  const picked = ownOr(s, ownParts, () => {
    const c = randomInt(s.rng, from, Math.min(max, to));
    const a = randomInt(s.rng, small ? 1 : Math.ceil(c / 5), c - 1);
    const b = c - a;
    // Different parts, so it is always clear which one is meant (up to 5 there are too few).
    if ([a, b, c].includes(mine) || (max > 6 && (a === b || a === known || b < 2))) return null;
    if (whole > 10 && crosses(a, b) !== crosses(known, whole - known)) return null;
    if (small && !crosses(a, b) && b > 6) return null; // few enough to count one by one
    // Close together stays close together: 61 + □ = 63 is not a long way.
    if (!small && whole - known <= 10 !== b <= 10) return null;
    return small || upStops(a, c).length <= 4 ? { a, b, c } : null;
  });
  if (!picked) return null;
  // a = the part we know, b = the part we look for, c = the whole.
  const { a, b, c } = picked;
  const startLost = own.op === "−" && own.x === null;
  const q: Sentence =
    own.op === "+"
      ? { ...own, x: own.x === null ? null : a, y: own.y === null ? null : a, end: c }
      : startLost
        ? { ...own, y: a, end: b }
        : { ...own, x: c, end: a };
  const answer = startLost ? c : b;
  const prompt = s.m.mq.fillBox(write(q, "□"));
  const check = filledIn(w.check(write(q, f(answer))), write(q, "□"), answer);
  const out = (steps: Step[], another: Step[]): HowTo => ({
    prompt,
    answer: f(answer),
    steps,
    another,
  });

  /** The first jump goes to a full ten: say why it stops there. */
  const hopWords = (stops: number[], i: number) =>
    (i === 0 && stops.length > 2 && stops[1] % 10 === 0 ? w.toTen : w.jump)(
      f(stops[i + 1] - stops[i]),
      f(stops[i + 1]),
    );

  /** Every jump its own step; more than two: the first, and then the others together. */
  const hopSteps = (stops: number[], scene: (shown: number) => Scene) => {
    const n = stops.length - 1;
    if (n <= 2) return upTo(1, n).map((i) => say(hopWords(stops, i - 1), scene(i)));
    return [say(hopWords(stops, 0), scene(1)), say(w.more(hopsOf(stops).slice(1)), scene(n))];
  };

  if (startLost) {
    // Something went away and something is left: together that was the start.
    const picture = small ? blocks(c, a, b) : bar(c, a);
    const ones = small && !crosses(a, b) && a <= 6;
    const stops = ones ? upTo(b, c) : upStops(b, c);
    return out(
      [
        say(w.startLost(f(a), f(b)), small ? picture : jumps([b, c], 0)),
        small
          ? point(say(w.putBack(`${f(a)} + ${f(b)} = ${f(c)}`), picture), {
              on: "all",
              text: `${f(a)} + ${f(b)} = ${f(c)}`,
            })
          : bothKnown(say(w.putBack(`${f(a)} + ${f(b)} = ${f(c)}`), picture)),
        check,
        yours(w.yoursBack),
      ],
      [
        point(say(w.wentBack(f(a), f(b)), jumps(stops, 0)), { on: "far", text: `+${f(a)}` }),
        ...(!ones
          ? hopSteps(stops, (shown) => jumps(stops, shown))
          : [say(w.jumps(stops.length - 1, stops.slice(1).map(f).join(", ")), jumps(stops))]),
        point(say(w.landed(f(c)), jumps(stops)), { on: "land" }),
        check,
        yours(w.yoursForward),
      ],
    );
  }

  const add = own.op === "+";
  const swap = add && own.x === null;
  const single = !crosses(a, b) && b <= 6;
  const stops = single ? upTo(a, c) : upStops(a, c);
  const hops = gaps(stops);
  const byJumps = [
    ...(swap ? [say(w.swap(f(a), f(c)), line(`${f(a)} + □ = ${f(c)}`))] : []),
    point(say(add ? w.from(f(a), f(c)) : w.upAgain(f(a), f(c)), openJumps(stops, 0)), {
      on: "far",
      text: "?",
    }),
    ...(single
      ? [say(w.jumps(b, stops.slice(1).map(f).join(", ")), openJumps(stops))]
      : hopSteps(stops, (shown) => openJumps(stops, shown))),
    ...(!single && hops.length > 1
      ? [
          point(say(w.together(`${plus(hops)} = ${f(b)}`), openJumps(stops)), {
            on: "span",
            text: f(b),
          }),
        ]
      : [point(say(w.oneJump(f(b)), openJumps(stops)), { on: "span", text: f(b) })]),
    check,
    yours(add ? w.yoursJump : w.yoursGone),
  ];
  if (small)
    return out(
      [
        say(add ? w.whole(f(c)) : w.someGone(f(c), f(a)), blocks(c)),
        say(add ? w.known(f(a)) : w.knownLeft(f(a)), blocks(c, a)),
        point(say(w.rest(f(b)), blocks(c, a, 0)), { on: "rest" }),
        check,
        yours(add ? w.yoursBlocks : w.yoursGone),
      ],
      byJumps,
    );
  const minus = `${f(c)} − ${f(a)} = ${f(b)}`;
  return out(byJumps, [
    say(add ? w.partWhole(f(c), f(a)) : w.someGone(f(c), f(a)), bar(c, a)),
    bothKnown(say(add ? w.takeKnown(minus) : w.gone(minus), bar(c, a))),
    check,
    yours(add ? w.yoursBar : w.yoursGone),
  ]);
}

const DOUBLES = [1, 2, 4, 8, 16];

/** Multiplying or dividing: equal groups. */
function groups(s: Setting, own: Sentence): HowTo | null {
  const w = words2(s).box;
  const mine = inTheBox(own);
  // `size` in every group (known) and `count` groups; a lost start (□ ÷ b = a) knows both.
  const lost = own.op === "÷" && own.x === null;
  const size = own.op === "×" ? (own.x ?? own.y)! : own.end;
  const count = lost ? own.y! : mine;
  const bigCount = count > 12;
  const bigSize = !bigCount && size > 12;
  const max = biggest(s.params, 100);
  const ownGroups = () => (size > 0 && count > 0 ? { u: size, k: count, c: size * count } : null);
  const picked = ownOr(s, ownGroups, () => {
    const u = bigSize
      ? pick(s.rng, [15, 20, 25, 30, 40, 50])
      : randomInt(s.rng, bigCount ? 3 : 2, bigCount ? 9 : 10);
    const k = bigCount
      ? pick(s.rng, [12, 17, 18])
      : bigSize
        ? pick(s.rng, [4, 6])
        : randomInt(s.rng, 3, 6);
    const c = u * k;
    const free = ![u, k, c].includes(mine) && u !== size && u !== k && c <= Math.max(max, 100);
    return free ? { u, k, c } : null;
  });
  if (!picked) return null;
  const { u, k, c } = picked;
  const q: Sentence =
    own.op === "×"
      ? { ...own, x: own.x === null ? null : u, y: own.y === null ? null : u, end: c }
      : lost
        ? { ...own, y: k, end: u }
        : { ...own, x: c, end: u };
  const answer = lost ? c : k;
  const prompt = s.m.mq.fillBox(write(q, "□"));
  const full = write(q, f(answer));
  const check = filledIn(w.check(full), write(q, "□"), answer);
  const sum = `${f(k)} × ${f(u)} = ${f(c)}`;
  const start = own.op === "×" && own.x !== null ? w.swapTimes(f(u), f(c)) : w.groups(f(c), f(u));
  const runTo = Array.from({ length: k + 1 }, (_, i) => i * u);
  const run = runTo.slice(1).map(f).join(", ");
  const counted = openJumps(runTo);
  const dots: Scene = { kind: "dots", rows: k, cols: u };
  const out = (steps: Step[], another: Step[]): HowTo => ({
    prompt,
    answer: f(answer),
    steps,
    another,
  });

  const r = k - 10;
  const area = (filled: number): Scene => ({
    kind: "area",
    rowParts: [u],
    colParts: [10, r],
    filled,
  });
  // Doubling: 1, 2, 4, 8 (and 16) groups; two of them make the number of groups.
  const hi = [...DOUBLES].reverse().find((d) => d <= k)!;
  const lo = k - hi;
  /** 15 is not two of these numbers together: then there is no such second way. */
  const twoOnly = DOUBLES.includes(lo);
  const table = (upToHere: number): Scene => ({
    kind: "visual",
    visual: {
      kind: "table",
      top: w.groupsRow,
      bottom: w.totalRow,
      columns: DOUBLES.filter((d) => d <= upToHere).map((d) => [f(d), f(d * u)]),
    },
  });
  const doubling = [
    say(w.double(f(u)), table(2)),
    point(
      say(
        lost
          ? w.findTotal(f(k), f(hi), lo, `${f(hi * u)} + ${f(lo * u)} = ${f(c)}`)
          : w.findGroups(f(c), f(hi), f(hi * u), f(lo * u), lo),
        table(hi),
      ),
      { on: "cols", cols: (lost ? [hi, lo] : [hi]).map((d) => DOUBLES.indexOf(d)) },
    ),
  ];

  if (lost) {
    const shared = w.shared(f(k), f(u));
    if (bigCount)
      return out(
        [
          say(shared, area(0)),
          say(
            w.breakGroups(
              f(k),
              f(r),
              `10 × ${f(u)} = ${f(10 * u)}, ${f(r)} × ${f(u)} = ${f(r * u)}`,
            ),
            area(2),
          ),
          point(say(w.backTimes(`${f(10 * u)} + ${f(r * u)} = ${f(c)}`), area(2)), {
            on: "all",
            text: `${f(10 * u)} + ${f(r * u)} = ${f(c)}`,
          }),
          check,
          yours(w.yoursShared),
        ],
        twoOnly ? [...doubling, check, yours(w.yoursDouble)] : [],
      );
    return out(
      [
        point(say(shared, dots), { on: "rows" }),
        point(say(w.backTimes(sum), dots), { on: "all", text: sum }),
        check,
        yours(w.yoursShared),
      ],
      [
        say(w.jumpGroups(f(u), f(k)), jumps(runTo, 0)),
        say(w.countIn(f(u), run, f(c)), jumps(runTo)),
        check,
        yours(w.yoursShared),
      ],
    );
  }
  if (bigCount)
    return out(
      [
        say(start, line(write(q, "□"))),
        say(w.tryTen(f(u), f(10 * u), f(c)), area(1)),
        point(say(w.leftOver(`${f(c)} − ${f(10 * u)} = ${f(r * u)}`), area(1)), {
          on: "open",
          text: f(r * u),
        }),
        say(w.restFits(f(u), f(r), f(r * u), f(k)), area(2)),
        check,
        yours(w.yoursTen),
      ],
      twoOnly
        ? [
            ...doubling,
            point(say(w.addGroups(`${f(hi)} + ${f(lo)} = ${f(k)}`), table(hi)), {
              on: "cols",
              cols: [hi, lo].map((d) => DOUBLES.indexOf(d)),
              text: `${f(hi)} + ${f(lo)} = ${f(k)}`,
            }),
            check,
            yours(w.yoursDouble),
          ]
        : [],
    );
  const counting = [
    say(start, openJumps(runTo, 0)),
    say(w.countIn(f(u), run, f(c)), counted),
    point(say(w.groupsAre(f(k), sum), counted), { on: "count" }),
    check,
    yours(w.yoursCountIn),
  ];
  // One more or one less than half of ten groups.
  if (bigSize && (k === 4 || k === 6)) {
    const near = openJumps([0, 5 * u]);
    const byHalf = [
      say(start, line(write(q, "□"))),
      say(w.half(f(u), f(10 * u), f(5 * u)), near),
      say(
        w.oneOff(k > 5, f(c), `${f(5 * u)} ${k > 5 ? "+" : "−"} ${f(u)} = ${f(c)}`),
        openJumps([0, 5 * u, c]),
      ),
      say(w.soGroups(f(k), sum), counted),
      check,
      yours(w.yoursHalf),
    ];
    // Only a few big groups: counting them is quicker than working out ten.
    return mine <= 4 ? out(counting, byHalf) : out(byHalf, counting);
  }
  return out(counting, [
    say(w.rows(f(u), f(c)), dots),
    point(say(w.rowsAre(f(k)), dots), { on: "rows" }),
    point(
      say(
        (s.grade <= 3 ? w.undo : w.inverse)(
          `${f(k)} × ${f(u)} = ${f(c)}`,
          `${f(c)} ÷ ${f(u)} = ${f(k)}`,
        ),
        dots,
      ),
      { on: "all", text: `${f(c)} ÷ ${f(u)} = ${f(k)}` },
    ),
    check,
    yours(w.yoursRows),
  ]);
}

export function howToMissing(s: Setting): HowTo | null {
  const own = readSentence(s.own.prompt);
  if (!own) return null;
  return own.op === "+" || own.op === "−" ? parts(s, own) : groups(s, own);
}
