/**
 * Draft lesson: what comes out of a flow diagram, with one box or two (Grades 4 to 7)? First way:
 * what the box does, one box at a time, and back again as a check. Second way: counters go through
 * the boxes, and one counter more goes in. What a child may think: every box works on the number at
 * the start; or "× 3" is 3 more. AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase p. 51 (PDF page): "flow diagrams ... function machines"; every input
 * gives its own output. Senior Phase p. 57 to 58.
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { arrow, box, disc, drawn, text, upToLit, type P, type Part } from "./draw";
import { f, numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words9 } from "./kit-9";
import type { HowTo9Messages } from "@/i18n/how-to-9-en";

type Sign = "+" | "−" | "×";
type Op = { sign: Sign; k: number };
type Words = HowTo9Messages["flow"];
const does = (n: number, { sign, k }: Op) => (sign === "+" ? n + k : sign === "−" ? n - k : n * k);
/** "+ 5" stays on one line. */
const label = ({ sign, k }: Op) => `${sign}\u00a0${f(k)}`;
const work = (n: number, op: Op) => `${f(n)} ${label(op)}`;
const sum = (n: number, op: Op) => `${work(n, op)} = ${f(does(n, op))}`;
const undo = (n: number, op: Op) =>
  `${f(does(n, op))} ${op.sign === "+" ? "−" : op.sign === "−" ? "+" : "÷"} ${f(op.k)} = ${f(n)}`;
const undoLabel = (op: Op) => `${op.sign === "+" ? "−" : op.sign === "−" ? "+" : "÷"} ${f(op.k)}`;

export function howToFlow(s: Setting): HowTo | null {
  const v = s.own.visual;
  if (v?.kind !== "flow" || v.input === null || v.output !== null) return null;
  const signs = v.ops.map((op) => op[0]);
  if (signs.length > 2 || !signs.every((x): x is Sign => "+−×".includes(x))) return null;
  const w = words9(s).flow;
  const ownBoxes = () => {
    const n = numbersIn(v.input!)[0];
    const ops = signs.map((sign, i): Op => ({ sign, k: numbersIn(v.ops[i])[0] }));
    return ops.reduce(does, n) >= 0 ? { n, ops } : null;
  };
  const made = ownOr(s, ownBoxes, () => {
    const two = signs.length === 2;
    const n = !two
      ? signs[0] === "−"
        ? randomInt(s.rng, 7, 15)
        : randomInt(s.rng, 4, 9)
      : signs.join("") === "××"
        ? randomInt(s.rng, 2, 3)
        : signs[0] === "×"
          ? randomInt(s.rng, 3, 6)
          : randomInt(s.rng, 4, 8);
    const ops = signs.map((sign): Op => ({
      sign,
      k: sign === "×" ? randomInt(s.rng, 2, two ? 3 : 5) : randomInt(s.rng, 2, two ? 6 : 9),
    }));
    const [one, second] = ops;
    const mid = does(n, one);
    const out = second ? does(mid, second) : mid;
    if (String(n) === v.input || n === one.k || mid < 2 || out < 2 || out > 45) return null;
    // Before three rows of it, one row must fit on a phone.
    if (second?.sign === "×" && one.sign !== "×" && Math.max(n, mid) > 9) return null;
    if (second && (second.k === one.k || new Set([n, mid, out]).size < 3)) return null;
    // 2 × 2 is 2 + 2: then a wrong answer would be right.
    if (new Set((["+", "−", "×"] as const).map((sign) => does(n, { sign, k: one.k }))).size < 3)
      return null;
    if (second && does(n, second) === out) return null;
    return { n, ops };
  });
  if (!made) return null;
  const { n, ops } = made;
  const out = ops.reduce(does, n);
  // Counters only where a child can still see them all: one row of at most ten, and few of them.
  const few = n > 0 && Math.max(n, does(n, ops[0]), out) <= 45 && (signs[0] !== "×" || n <= 9);
  return {
    prompt: w.prompt(f(n), ops.map(label)),
    answer: f(out),
    steps: ops.length === 1 ? oneBox(s, w, n, ops[0]) : twoBoxes(s, w, n, ops as [Op, Op]),
    another: few ? withCounters(s, w, n, ops) : [],
  };
}

/** Arrows from the number that goes in to the one that comes out; under it the way back. */
function machine(w: Words, n: number, ops: Op[]) {
  const y = 46;
  const wide = ops.length === 1 ? 92 : 54;
  const boxAt = ops.length === 1 ? [124] : [52, 202];
  const stops = ops.length === 1 ? [46, 292] : [n > 9 ? 20 : 14, 154, 320];
  // Long numbers are written smaller, so that they stay inside the picture.
  const size = (x: number) => [30, 30, 30, 22][String(x).length] ?? 17;
  const numbers = ops.reduce((all, op) => [...all, does(all.at(-1)!, op)], [n]);
  // A box shows its sum when it has worked; the number comes out with it.
  const at = (i: number) => (ops.length === 1 ? 2 : i ? 3 : 1);
  const back = ops.length === 1 ? 3 : 4;
  const parts: Part[] = [
    text([stops[0], y], f(n), size(n)),
    ...ops.flatMap((op, i): Part[] => [
      arrow(
        [
          [stops[i] + (i ? 21 : 14 + 4 * String(n).length), y],
          [boxAt[i] - 3, y],
        ],
        { ink: "line" },
      ),
      box("a", boxAt[i], y - 26, wide, 52),
      text([boxAt[i] + wide / 2, y], label(op), 25),
      arrow(
        [
          [boxAt[i] + wide + 2, y],
          [stops[i + 1] - 21, y],
        ],
        { ink: "line" },
      ),
      text([stops[i + 1], y], "?", 30, { to: at(i) - 1, ink: "soft" }),
      text([stops[i + 1], y], f(numbers[i + 1]), size(numbers[i + 1]), {
        from: at(i),
        ink: "good",
      }),
      text([boxAt[i] + wide / 2, y + 44], work(numbers[i], op), 19, {
        from: ops.length === 1 ? 1 : at(i),
        ink: "soft",
      }),
      arrow(
        [
          [stops[i + 1] - 16, 132],
          [boxAt[i] + wide + 2, 132],
        ],
        { from: back },
      ),
      text([boxAt[i] + wide / 2, 132], undoLabel(op), 22, { from: back }),
      arrow(
        [
          [boxAt[i] - 3, 132],
          [stops[i] + 16, 132],
        ],
        { from: back },
      ),
      text([stops[i], 132], f(numbers[i]), Math.min(22, size(numbers[i])), { from: back }),
    ]),
    text([stops.at(-1)!, 132], f(numbers.at(-1)!), Math.min(22, size(numbers.at(-1)!)), {
      from: back,
    }),
    ...(ops.length === 2 ? [disc("ring", [stops[1], y], 21, { from: 2, to: 2 })] : []),
  ];
  return drawn(152, w.altFlow(f(n), ops.map(label).join(", ")), parts, {
    taps: [[boxAt[0] + wide / 2, y]],
  });
}

function oneBox(s: Setting, w: Words, n: number, op: Op): DoStep[] {
  const d = machine(w, n, [op]);
  const go = stepOn(d);
  const { sign, k } = op;
  const N = f(n);
  const others = (["×", "+", "−"] as const).filter((x) => x !== sign && !(x === "−" && k >= n));
  const count: [string, string] =
    sign === "+"
      ? [f(n + k - 1), w.countOn(N, f(n + 1))]
      : sign === "−"
        ? [f(n - k + 1), w.countBack(N, f(n - 1))]
        : [f(n * (k + 1)), w.otherSum(sum(n, { sign, k: k + 1 }).split(" = ")[0], label(op))];
  const wrongSign: Op = { sign: sign === "+" ? "×" : "+", k };
  return [
    go(w.start(N, label(op)), 0),
    go(w.does(w.makes(sign, f(k), N), work(n, op)), 1, {
      before: d,
      ...ask(
        s.rng,
        w.askDo(N, label(op)),
        w.makes(sign, f(k), N),
        others.map((x) => {
          const meaning = w.makes(x, f(k), N);
          return [meaning, w.other(meaning, work(n, { sign: x, k }), label(op))];
        }),
      ),
    }),
    go(w.out(sum(n, op)), 2, {
      before: upToLit(d, 1),
      ...ask(s.rng, w.askOut, f(does(n, op)), [
        [f(does(n, wrongSign)), w.otherSum(work(n, wrongSign), label(op))],
        count,
      ]),
    }),
    go(w.back(undo(n, op), N), 3),
    show(w.yours),
  ];
}

function twoBoxes(s: Setting, w: Words, n: number, [one, two]: [Op, Op]): DoStep[] {
  const d = machine(w, n, [one, two]);
  const go = stepOn(d);
  const mid = does(n, one);
  const skipped = does(n, two);
  return [
    go(w.startTwo(f(n)), 0),
    go(w.first(sum(n, one)), 1, { tap: w.tapFirst(f(n)) }),
    go(w.next(f(mid)), 2, {
      before: upToLit(d, 1),
      ...ask(s.rng, w.askNext, f(mid), [[f(n), w.changed(f(n), f(mid))]]),
    }),
    go(w.end(sum(mid, two)), 3, {
      before: upToLit(d, 2),
      ...ask(s.rng, w.askEnd, f(does(mid, two)), [
        ...(skipped > 0 ? [[f(skipped), w.skipped(work(n, two))] as [string, string]] : []),
        [f(mid), w.halfWay(f(mid))],
      ]),
    }),
    go(w.backTwo(undo(mid, two), undo(n, one)), 4),
    show(w.yoursTwo),
  ];
}

type Dot = { col: number; row: number; x?: number };

/** Every box does something to the counters; then one counter more goes in. */
function withCounters(s: Setting, w: Words, n: number, ops: Op[]): DoStep[] {
  const [one] = ops;
  const grid = one.sign === "×";
  // Blocks of rows stand side by side: then the counters are smaller.
  const GAP = grid && ops[1]?.sign === "×" ? 24 : 30;
  const R = GAP * 0.42;
  const parts: Part[] = [];
  const at = ({ col, row, x = 0 }: Dot): P => [22 + col * GAP + x, 20 + row * GAP];
  const put = (dots: Dot[], ink: "a" | "b" | "c", from: number, to?: number) =>
    dots.forEach((d) =>
      parts.push(disc(ink, at(d), R, { from, ...(to === undefined ? {} : { to }) })),
    );
  const perRow = grid ? n : 10;
  const cell = (i: number, row = 0): Dot => ({
    col: i % perRow,
    row: row + Math.floor(i / perRow),
  });
  // `gone`: from when a counter is only an empty ring.
  const taps: P[] = [];
  type Lived = Dot & { ink: "a" | "b"; from: number; gone?: number };
  let lived: Lived[] = upTo(0, n - 1).map((i) => ({ ...cell(i), ink: "a", from: 0 }));
  let lit = 0;
  const lits: number[] = [];
  /** The green counters: what one counter more would become. */
  let extra: Dot[] = s.exact ? [] : [grid ? { col: n, row: 0 } : cell(n)];
  let rows = grid ? 1 : Math.ceil(n / perRow);
  ops.forEach((op, i) => {
    const alive = lived.filter((d) => d.gone === undefined);
    if (op.sign === "+") {
      // Under the rows of a × box; else simply on in the row.
      const fresh = upTo(0, op.k - 1).map((j) =>
        i && grid ? { col: j % 10, row: rows + Math.floor(j / 10) } : cell(lived.length + j),
      );
      lived.push(...fresh.map((d): Lived => ({ ...d, ink: "b", from: lit + 1 })));
      taps.push(at(fresh[0]));
      if (!grid && !s.exact) extra = [cell(lived.length)];
      lit++;
    } else if (op.sign === "−") {
      const away = alive.slice(-op.k);
      away.forEach((d) => (d.gone = lit + 1));
      taps.push(at(away[0]));
      if (!grid && !s.exact) extra = [cell(lived.length)];
      lit++;
    } else {
      const copies = upTo(1, op.k - 1);
      const sideways = i > 0 && grid;
      const moved = (d: Dot, c: number): Dot =>
        sideways ? { ...d, x: c * ((n + 1) * GAP + 12) } : { ...d, row: d.row + c * rows };
      // What went away does not come back in the copies.
      const row = alive.map((d) => ({ ...d }));
      for (const c of copies) {
        const next = row.map((d): Lived => ({ ...moved(d, c), ink: d.ink, from: lit + c }));
        taps.push(at(next[0]));
        lived = [...lived, ...next];
      }
      extra = [extra, ...copies.map((c) => extra.map((d) => moved(d, c)))].flat();
      if (!sideways) rows *= op.k;
      lit += copies.length;
    }
    rows = Math.max(rows, ...lived.map((d) => d.row + 1));
    lits.push(lit);
  });
  for (const d of lived) {
    put([d], d.ink, d.from, d.gone === undefined ? undefined : d.gone - 1);
    if (d.gone !== undefined) parts.push(disc("pale", at(d), R, { from: d.gone }));
  }
  put(extra, "c", lit + 1);
  const height = Math.max(...[...lived, ...extra].map((d) => at(d)[1])) + 20;
  const d = drawn(height, w.altDots(f(n), ops.map(label).join(", ")), parts, { taps });
  const go = stepOn(d);
  const scale = ops.reduce((x, op) => (op.sign === "×" ? x * op.k : x), 1);
  const said = (op: Op, total: string) =>
    w[op.sign === "×" ? "lay" : op.sign === "+" ? "add" : "take"](label(op), f(op.k), total);
  const totals = ops.map((_, i) => f(ops.slice(0, i + 1).reduce(does, n)));
  const plain = ops.find((op) => op.sign !== "×");
  const times = ops.filter((op) => op.sign === "×");
  const wrong: [string, string][] = [
    ...(scale > 1 ? [["1", w.timesToo(label(times[0]), f(times[0].k))] as [string, string]] : []),
    ...(plain
      ? [
          [f(plain.k), (plain.sign === "+" ? w.addAnyway : w.takeAnyway)(f(plain.k))] as [
            string,
            string,
          ],
        ]
      : [["0", w.comesToo] as [string, string]]),
  ];
  return [
    go(w.dots(f(n)), 0),
    ...ops.map((op, i) => go(said(op, totals[i]), lits[i], { tap: w.tapDo(label(op)) })),
    // One counter more is a question for the lesson; the child's own sum is done here.
    ...(s.exact
      ? []
      : [
          go(scale > 1 ? w.extraTimes(f(scale)) : w.extraOne, lit + 1, {
            before: upToLit(d, lit),
            ...ask(s.rng, w.askExtra, f(scale), wrong),
          }),
        ]),
    show(w.yoursDots),
  ];
}
