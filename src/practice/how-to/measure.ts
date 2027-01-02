/**
 * Stories about length, mass and capacity (Grades 2-6). First way: draw it, so the child sees why
 * we add, take away, multiply or divide. Second way: along the scale, or in easy parts. CAPS
 * Foundation Phase p. 36-37, 63-65, 75-76; Intermediate Phase p. 19-25 (building up and breaking down, number
 * line), p. 30-32 (measuring problems).
 */
import type { MeasureKind } from "@/i18n/how-to-2-en";
import { pick, randomInt } from "../numbers";
import { type Scene, type Step } from "../tutor";
import { biggest, f, jumps, line, lines, numbersIn, say, search, tok, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import {
  bar,
  bothKnown,
  drawn,
  fewStops,
  forward,
  gaps,
  openJumps,
  openParts,
  partsOf,
  passesTen,
  plus,
  point,
  takeInParts,
  words2,
  yours,
} from "./kit-2";

type Op = "+" | "−" | "×" | "÷";
const KINDS: MeasureKind[] = ["length", "mass", "capacity"];
const UNITS = ["cm", "m", "g", "kg", "mℓ", "ℓ"];
export type Story = { kind: MeasureKind; op: Op; x: number; y: number; unit: string };

/** The child's story, found by writing every possible story again. */
export function readStory(s: Setting): Story | null {
  const [x, y] = numbersIn(s.own.prompt);
  if (x === undefined || y === undefined) return null;
  for (const kind of KINDS)
    for (const op of ["+", "−", "×", "÷"] as const)
      for (const unit of UNITS)
        if (s.own.prompt === s.m.mq.measureStory(kind, op, f(x), f(y), unit))
          return { kind, op, x, y, unit };
  return null;
}

const sums = (...texts: string[]): Scene => lines(...texts.map((t) => [tok(t)]));
function join(s: Setting, own: Story): HowTo | null {
  const w = words2(s).measure;
  const box = words2(s).box;
  const { kind, op, unit } = own;
  const add = op === "+";
  const total = add ? own.x + own.y : own.x;
  const part = own.y;
  const rest = total - part;
  const mine = Number(s.own.answer);
  const max = biggest(s.params, 100);
  const q = (n: number) => `${f(n)} ${unit}`;
  const [from, to] = total <= 20 ? [7, 20] : total <= 99 ? [31, 99] : [210, 699];
  const close = !add && total > 20 && rest <= 10;
  const picked = ownOr(
    s,
    () => ({ t: total, p: part, r: rest }),
    () => {
      const t = randomInt(s.rng, from, Math.min(to, max));
      const p = close ? t - randomInt(s.rng, 3, 9) : randomInt(s.rng, 2, t - 2);
      const r = t - p;
      if (
        [t, p, r].includes(mine) ||
        p === r ||
        (add && p > r !== part > rest) ||
        p === part ||
        t === total
      )
        return null;
      // A ten is passed (or not) like in the child's story; no part too small to be worth a bar.
      if (total > 10 && passesTen(r, p) !== passesTen(rest, part)) return null;
      if (total > 20 && !close && Math.min(p, r) < t / 6) return null;
      if (total <= 20 && !passesTen(r, p) && p > 5) return null;
      if (total > 99 && !close && [r, p].some((n) => String(n).includes("0") || n < 100))
        return null;
      return { t, p, r };
    },
  );
  if (!picked) return null;
  const { t, p, r } = picked;
  const prompt = s.m.mq.measureStory(kind, op, f(add ? r : t), f(p), unit);
  const small = (n: number) => n <= 9;

  if (add) {
    const longest = Math.max(r, p);
    const two: Scene = {
      kind: "visual",
      visual: {
        kind: "bars",
        bars: [r, p].map((n) => ({ label: q(n), length: Math.max(1, (6 * n) / longest) })),
      },
    };
    const [a, b] = [partsOf(r), partsOf(p)];
    const place = (parts: number[], digits: number) =>
      parts.find((v) => String(v).length === digits) ?? 0;
    const pairs = [3, 2, 1]
      .map((d) => [place(a, d), place(b, d)])
      .filter(([m, n]) => m > 0 && n > 0);
    const alone = [...a, ...b].filter((v) => !pairs.flat().includes(v) || pairs.length === 0);
    const each = pairs.map(([m, n]) => `${f(m)} + ${f(n)} = ${f(m + n)}`);
    const results = [
      ...pairs.map(([m, n]) => m + n),
      ...alone.filter((v) => !pairs.some((x) => x.includes(v))),
    ].sort((m, n) => n - m);
    // Through the next ten when the ones pass it: 8 + 5 is 8 + 2, then + 3.
    const [more, less] = [Math.max(r, p), Math.min(r, p)];
    const path = forward(more, less);
    const steps = gaps(path).map((g, i) => `${f(path[i])} + ${f(g)} = ${f(path[i + 1])}`);
    const byPlace =
      small(r) || small(p) || each.length < 2
        ? [say(steps.length > 1 ? w.byPlace(steps.join(", ")) : w.addIt(steps[0]), sums(...steps))]
        : [
            say(w.byPlace(each.join(", ")), sums(...each)),
            say(w.joinParts(`${plus(results)} = ${f(t)}`), sums(`${plus(results)} = ${f(t)}`)),
          ];
    const one = less <= 6 && !passesTen(r, p);
    const stops = one ? upTo(more, t) : path;
    return {
      prompt,
      answer: f(t),
      steps: [
        say(w.twoParts(q(r), q(p)), two),
        drawn(say(w.join[kind], two), {
          kind: "joined",
          parts: [r, p].map((n) => ({ n, label: q(n) })),
        }),
        ...byPlace,
        bothKnown(say(w.sameUnit(unit, q(t)), bar(t, r))),
        yours(w.yoursJoin),
      ],
      another: [
        point(say(more === r ? w.scale[kind](q(r)) : w.bigger(q(more)), jumps(stops, 0)), {
          on: "start",
        }),
        point(
          say(
            one
              ? w.moveOnes(q(less))
              : w.moveOn(q(less), stops.length > 2 ? plus(gaps(stops)) : undefined),
            jumps(stops, 0),
          ),
          { on: "far", text: `+${f(less)}` },
        ),
        ...(one
          ? [say(box.jumps(less, stops.slice(1).map(f).join(", ")), jumps(stops))]
          : stops
              .slice(1)
              .map((x, i) => say(box.jump(f(x - stops[i]), f(x)), jumps(stops, i + 1)))),
        point(say(w.landed(q(t)), jumps(stops)), { on: "land" }),
        yours(w.yoursScale),
      ],
    };
  }

  // Taking away: the whole and the part that goes; or how far it is from the part to the whole.
  const one = r <= 6 && !passesTen(p, r);
  const up = one ? upTo(p, t) : fewStops(p, t);
  const back = `${f(r)} + ${f(p)} = ${f(t)}`;
  const down = takeInParts(t, p);
  const byBar = [
    openParts(w.whole(q(t), q(p)), t, p, "part"),
    openParts(w.leftOver, t, p, "rest"),
    say(down.length > 1 ? w.takeParts(down.join(", ")) : w.takeIt(down[0]), sums(...down)),
    bothKnown(say(w.checkBack(q(r), back), bar(t, p))),
    yours(w.yoursJoin),
  ];
  const few = p <= 6 && t % 10 >= p;
  const downTo = upTo(t, r);
  const byScale = few
    ? [
        point(say(w.scale[kind](q(t)), jumps(downTo, 0)), { on: "start" }),
        point(say(w.moveBack(q(p)), jumps(downTo, 0)), { on: "far", text: `−${f(p)}` }),
        say(box.jumps(p, downTo.slice(1).map(f).join(", ")), jumps(downTo)),
        point(say(w.checkBack(q(r), back), jumps(downTo)), { on: "land" }),
        yours(w.yoursScale),
      ]
    : [
        say(w.upTo(q(p), q(t)), openJumps(up, 0)),
        ...(one
          ? [say(box.jumps(r, up.slice(1).map(f).join(", ")), openJumps(up))]
          : up.slice(1).map((x, i) => say(box.jump(f(x - up[i]), f(x)), openJumps(up, i + 1)))),
        ...(one || up.length < 3
          ? [point(say(w.checkBack(q(r), back), openJumps(up)), { on: "span", text: f(r) })]
          : [
              point(say(w.jumpsMake(`${plus(gaps(up))} = ${f(r)}`, q(r)), openJumps(up)), {
                on: "span",
                text: f(r),
              }),
              bothKnown(say(w.putBack(back), bar(t, p))),
            ]),
        yours(w.yoursScale),
      ];
  // Two numbers close together: counting up is the short way.
  return {
    prompt,
    answer: f(r),
    ...(close ? { steps: byScale, another: byBar } : { steps: byBar, another: byScale }),
  };
}

function equal(s: Setting, own: Story): HowTo | null {
  const w = words2(s).measure;
  const { kind, op, unit } = own;
  const times = op === "×";
  // k equal parts (or things) of e each, n altogether.
  const [ownK, ownE] = times ? [own.x, own.y] : [own.y, own.x / own.y];
  const mine = Number(s.own.answer);
  const big = ownE > 10;
  const q = (n: number) => `${f(n)} ${unit}`;
  const ownParts = () => (Number.isInteger(ownE) ? { k: ownK, e: ownE, n: ownK * ownE } : null);
  const picked = ownOr(s, ownParts, () => {
    const k = big
      ? times
        ? randomInt(s.rng, 3, 4)
        : pick(s.rng, [4, 8])
      : randomInt(s.rng, times ? 4 : 3, times ? 6 : 5);
    const e = big ? randomInt(s.rng, times ? 21 : 12, times ? 49 : 19) : randomInt(s.rng, 2, 8);
    const n = k * e;
    const ok =
      ![k, e, n].includes(mine) &&
      k !== e &&
      e !== ownE &&
      (!big || e % 10 !== 0) &&
      !(k === ownK && k !== 4 && k !== 8);
    return ok ? { k, e, n } : null;
  });
  if (!picked) return null;
  const { k, e, n } = picked;
  const prompt = s.m.mq.measureStory(kind, op, f(times ? k : n), f(times ? e : k), unit);
  const run = upTo(1, k).map((i) => i * e);
  const whole = `${f(k)} × ${f(e)} = ${f(n)}`;

  if (times) {
    const row = [
      say(w.each(f(k), q(e)), jumps([0, ...run], 0)),
      say(w.row(run.map(f).join(", ")), jumps([0, ...run])),
      point(say(w.timesSo(whole, q(n)), jumps([0, ...run])), { on: "count" }),
      yours(w.yoursEach),
    ];
    if (!big) {
      const k1 = Math.floor(k / 2);
      const parts = [k1, k - k1].map((x) => x * e);
      const dots: Scene = { kind: "dots", rows: k, cols: e };
      return {
        prompt,
        answer: f(n),
        steps: row,
        another: [
          say(w.eachRow(f(k), f(e)), dots),
          point(
            say(
              w.splitRows(
                f(k1),
                f(k - k1),
                `${f(k1)} × ${f(e)} = ${f(parts[0])}, ${f(k - k1)} × ${f(e)} = ${f(parts[1])}`,
              ),
              dots,
            ),
            { on: "split", n: k1 },
          ),
          point(say(w.addUp(`${plus(parts)} = ${f(n)}`, q(n)), dots), {
            on: "all",
            text: `${plus(parts)} = ${f(n)}`,
          }),
          yours(w.yoursSplit),
        ],
      };
    }
    const colParts = partsOf(e);
    const area = (filled: number): Scene => ({ kind: "area", rowParts: [k], colParts, filled });
    return {
      prompt,
      answer: f(n),
      steps: [
        say(w.each(f(k), q(e)), { kind: "area", rowParts: [k], colParts: [e], filled: 0 }),
        say(w.breakUp(f(e), plus(colParts)), area(0)),
        say(
          w.timesPart(colParts.map((v) => `${f(k)} × ${f(v)} = ${f(k * v)}`).join(", ")),
          area(colParts.length),
        ),
        point(
          say(
            w.addUp(`${plus(colParts.map((v) => k * v))} = ${f(n)}`, q(n)),
            area(colParts.length),
          ),
          { on: "all", text: `${plus(colParts.map((v) => k * v))} = ${f(n)}` },
        ),
        yours(w.yoursBreak),
      ],
      another: row,
    };
  }

  const strip = (d: number, label: number): Scene => ({
    kind: "visual",
    visual: { kind: "fractionStrips", strips: [{ n: 0, d, label: q(label) }] },
  });
  const check = (scene: Scene) =>
    point(say(w.checkTimes(whole), scene), {
      on: scene.kind === "jumps" ? "span" : "all",
      text: whole,
    });
  if (!big) {
    const count = upTo(1, e).map((i) => i * k);
    const dots: Scene = { kind: "dots", rows: k, cols: e };
    return {
      prompt,
      answer: f(e),
      steps: [
        say(w.equalParts(q(n), f(k)), strip(k, n)),
        point(say(w.oneEach(f(k), unit), strip(k, n)), { on: "each", text: "1" }),
        say(w.countTo(f(k), f(n), count.map(f).join(", ")), openJumps([0, ...count])),
        point(say(w.turns(f(e), q(e)), openJumps([0, ...count])), { on: "count" }),
        check(openJumps([0, ...count])),
        yours(w.yoursEqual),
      ],
      another: [
        say(w.dotRows(f(n), f(k)), dots),
        point(say(w.dotsEach(f(e), q(e)), dots), { on: "row", text: f(e) }),
        check(dots),
        yours(w.yoursRows),
      ],
    };
  }
  const r = e - 10;
  const area = (filled: number): Scene => ({
    kind: "area",
    rowParts: [k],
    colParts: [10, r],
    filled,
  });
  const halves: Step[] = [];
  for (let parts = 2; parts <= k; parts *= 2) {
    const [before, after] = [n / (parts / 2), n / parts];
    halves.push(
      say(
        parts === 2 ? w.halve(f(before), f(after)) : w.halveAgain(f(before), f(after), f(parts)),
        strip(parts, n),
      ),
    );
  }
  return {
    prompt,
    answer: f(e),
    steps: [
      say(w.equalParts(q(n), f(k)), strip(k, n)),
      say(w.tenEach(f(k * 10), f(k * r)), area(1)),
      say(w.moreEach(f(r), `${f(k)} × ${f(r)} = ${f(k * r)}`), area(2)),
      point(say(w.eachGets(`10 + ${f(r)} = ${f(e)}`, q(e)), area(2)), {
        on: "heads",
        text: f(e),
      }),
      check(area(2)),
      yours(w.yoursEqual),
    ],
    another: [...halves, say(w.soEach(q(e)), line(q(e))), yours(w.yoursHalve)],
  };
}

export function howToMeasure(s: Setting): HowTo | null {
  const own = readStory(s);
  if (!own) return null;
  return own.op === "+" || own.op === "−" ? join(s, own) : equal(s, own);
}
