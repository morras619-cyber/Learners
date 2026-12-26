/**
 * Add and subtract (Grades 1-6). Up to 20: jumps, starting in the right place. Two digits: break
 * up the second number and jump; then tens and ones with sticks. From 100: hundreds, tens and ones
 * apart first, then the jumps. The example has the same shape as the child's sum (shapeOf).
 */
import { randomInt } from "../numbers";
import type { Step, Token } from "../tutor";
import {
  biggest,
  f,
  jumps,
  line,
  lines,
  list,
  numbersIn,
  placeNames,
  say,
  search,
  sticks,
  tok,
  upTo,
} from "./kit";
import type { HowTo, Setting } from "./kit";

type Sum = { x: number; y: number; add: boolean; answer: number };

const text = (a: number, op: string, b: number) =>
  `${f(a)} ${op} ${f(b)} = ${f(op === "+" ? a + b : a - b)}`;
const partsOf = (n: number) =>
  [...String(n)].map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter((p) => p > 0);

/**
 * What has to be opened (or swapped) in a sum: nothing, a ten, a hundred, both, or a hundred
 * first because there are no tens ("zero", 105 − 59). Bigger places count the same way.
 */
export type Shape = "none" | "ten" | "hundred" | "both" | "zero";
export function shapeOf(x: number, y: number, add: boolean): Shape {
  const at = (n: number, i: number) => Math.floor(n / 10 ** i) % 10;
  const places = String(Math.max(x, y)).length;
  let carry = 0;
  let zero = false;
  const moved: number[] = [];
  for (let i = 0; i < places; i++) {
    const [a, b] = [at(x, i), at(y, i)];
    if (!add && a === 0 && carry) zero = true;
    const next = add ? (a + b + carry >= 10 ? 1 : 0) : a - carry < b ? 1 : 0;
    if (next) moved.push(i);
    carry = next;
  }
  if (moved.length === 0) return "none";
  if (zero) return "zero";
  return moved.length > 1 ? "both" : moved[0] === 0 ? "ten" : "hundred";
}

/** Up to 20: small jumps are enough. */
function pickSmall(s: Setting, add: boolean, max: number): Sum | null {
  return search<Sum>(() => {
    const total = randomInt(s.rng, Math.min(3, max), max);
    const y = randomInt(s.rng, 1, Math.min(6, total - 1));
    const x = add ? total - y : total;
    return !add || y < x ? { x, y, add, answer: add ? total : total - y } : null;
  });
}

/**
 * Fresh numbers with the same shape and the same number of digits as the child's sum (three
 * digits at most). No zeros, except where the child's own sum is about a zero.
 */
function pickLike(s: Setting, add: boolean, max: number, own: number[]): Sum | null {
  const [ox, oy] = add ? [Math.max(...own), Math.min(...own)] : own;
  const shape = shapeOf(ox, oy, add);
  const size = (n: number) => Math.min(3, String(n).length);
  const range = (n: number): [number, number] => [
    size(n) === 1 ? 2 : 10 ** (size(n) - 1),
    Math.min(max, 10 ** size(n) - 1),
  ];
  const [xs, ys] = [range(ox), range(oy)];
  if (xs[0] > xs[1] || ys[0] > ys[1]) return null;
  const zeros = (n: number) => String(n).includes("0");
  const make = (shared: boolean) => () => {
    const x = randomInt(s.rng, ...xs);
    const y = randomInt(s.rng, ...ys);
    const answer = add ? x + y : x - y;
    if (answer < 2 || answer > Math.min(max, 999) || (add && x < y)) return null;
    if (shapeOf(x, y, add) !== shape || zeros(y)) return null;
    if (shape === "zero" ? Math.floor(x / 10) % 10 !== 0 : zeros(x)) return null;
    if (x > 99 && shape !== "zero" && zeros(answer)) return null;
    // 107 rather than 200, unless the child's own sum also has no ones to start with.
    if (shape === "zero" && ox % 10 > 0 && x % 10 === 0) return null;
    const same = [x, y].filter((n) => own.includes(n)).length;
    return same > (shared ? 1 : 0) ? null : { x, y, add, answer };
  };
  // None of the child's numbers; only where there is no other way (100 − 37 up to 100), one.
  return search<Sum>(make(false), 3000) ?? search<Sum>(make(true), 3000);
}

function smallJumps(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.sum;
  const stops = upTo(x, answer);
  return [
    say(add ? h.bigFirst(f(x)) : h.back(f(x)), jumps(stops, 0)),
    say(h.first(f(x), f(stops[1])), jumps(stops, 1)),
    ...(y > 1 ? [say(h.jumps(y, list(stops.slice(1))), jumps(stops))] : []),
    say(h.so(text(x, add ? "+" : "−", y)), jumps(stops)),
    say(h.yoursJump, line(s.own.prompt)),
  ];
}

function smallSticks(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.near;
  const parts = (n: number) => h.tensOnes(Math.floor(n / 10), n % 10);
  const ones = x % 10;
  return [
    say(h.make(f(x), parts(x)), sticks(x)),
    ...(add
      ? [
          say(h.addOnes(y), sticks(answer, ones + y >= 10 ? 10 : 0)),
          ...(ones + y >= 10 ? [say(h.newTen, sticks(answer))] : []),
        ]
      : [...(ones < y ? [say(h.openTen, sticks(x, 10))] : []), say(h.takeOnes(y), sticks(answer))]),
    say(h.now(parts(answer), f(answer)), sticks(answer)),
    say(x < 10 ? h.yoursFingers : h.yoursSticks, line(s.own.prompt)),
  ];
}

/** Break up the second number and jump, stopping at a round number where that helps. */
function splitJumps(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.sum;
  const places = placeNames(s);
  const op = add ? "+" : "−";
  const dir = add ? 1 : -1;
  const parts = partsOf(y);
  const ones = y % 10;
  const big = parts.filter((p) => p >= 10);
  const stops = [x];
  big.forEach((p) => stops.push(stops[stops.length - 1] + dir * p));
  const before = stops[stops.length - 1];
  // How far to the round number, and what is then still left of the ones.
  const k = add ? 10 - (before % 10) : before % 10;
  const left = ones > k && k > 0 ? ones - k : 0;
  if (left > 0) stops.push(before + dir * k);
  if (ones > 0) stops.push(answer);
  const start = parts.length > 1 ? h.split(f(y), parts.map(f).join(" + "), add) : null;
  const steps = [say(start ?? (add ? h.bigFirst(f(x)) : h.back(f(x))), jumps(stops, 0))];
  big.forEach((p, i) => {
    const sum = text(stops[i], op, p);
    steps.push(
      say(
        i === 0 ? h.tensPart(places[String(p).length - 1], sum) : h.takeTens(sum),
        jumps(stops, i + 1),
      ),
    );
  });
  const at = big.length;
  if (left > 0)
    steps.push(
      say(h.toRound(f(k), f(stops[at + 1]), text(before, op, k)), jumps(stops, at + 1)),
      say(h.rest(f(ones), f(k), f(left), text(stops[at + 1], op, left)), jumps(stops)),
    );
  else if (ones > 0) steps.push(say(h.onesPart(text(before, op, ones)), jumps(stops)));
  return [
    ...steps,
    say(h.so(text(x, op, y)), jumps(stops)),
    say(parts.length > 1 ? h.yoursSplit : h.yoursRound, line(s.own.prompt)),
  ];
}

const TONES = ["units", "tens", "hundreds"] as const;
type Parts = [hundreds: number, tens: number, ones: number];
const cut = (n: number): Parts => [
  Math.floor(n / 100) * 100,
  Math.floor((n % 100) / 10) * 10,
  n % 10,
];
/**
 * "300 + 40 + 2", coloured by place. A zero after the first place stays ("100 + 0 + 5"); `from`
 * keeps an emptied first place too, so a child sees that the hundred has moved ("0 + 100 + 5").
 */
const apart = (parts: Parts, sign?: string, from = parts.findIndex((p) => p > 0)): Token[] => {
  const shown = parts.slice(from);
  const wrap = sign && shown.length > 1;
  return [
    ...(sign ? [tok(wrap ? `${sign} (` : sign, "muted")] : []),
    ...shown.flatMap((p, i) => [...(i ? [tok("+", "muted")] : []), tok(p, TONES[2 - from - i])]),
    ...(wrap ? [tok(")", "muted")] : []),
  ];
};
/** "200 + 100 + 100 = 400", or only "100" when there is one part. */
const total = (ps: number[]) => {
  const some = ps.filter((p) => p > 0);
  const all = f(some.reduce((a, b) => a + b, 0));
  return some.length > 1 ? `${some.map(f).join(" + ")} = ${all}` : all;
};

/** Places apart: open a ten or a hundred where there is not enough. */
function takeApart(s: Setting, { x, y, answer }: Sum): Step[] {
  const h = s.h.sum;
  const big = x >= 100;
  const [yh, yt, yo] = cut(y);
  const top = cut(x);
  const found: Parts = [0, 0, 0];
  /** The work so far: the last `done` places have their answer under them. */
  const from = top.findIndex((p) => p > 0);
  const work = (done: number) => {
    return lines(
      apart([...top], undefined, from),
      apart([yh, yt, yo], "−"),
      ...(done > 0
        ? [
            found
              .slice(from)
              .flatMap((p, i) => [
                tok(i ? "+" : "=", "muted"),
                i + from >= 3 - done ? tok(p, "answer") : tok("…", "muted"),
              ]),
          ]
        : []),
    );
  };
  const steps: Step[] = [
    big
      ? say(h.apart(f(x), f(y), true), work(0))
      : say(h.make(f(x), top[1] / 10, top[2]), sticks(x)),
  ];
  let noTens = false;
  if (top[2] < yo) {
    steps.push(say(h.notEnough(f(yo), f(top[2])), big ? work(0) : sticks(x)));
    if (top[1] === 0) {
      noTens = true;
      top[0] -= 100;
      top[1] += 100;
      steps.push(say(h.noTens, work(0)));
    }
    top[1] -= 10;
    top[2] += 10;
    if (big) steps.push(say(h.openLine(f(top[1]), f(top[2])), work(0)));
    else
      steps.push(
        say(h.open, sticks(x, 10)),
        say(h.opened(top[1] / 10, top[2], f(x)), sticks(x, 10)),
      );
    found[2] = top[2] - yo;
    steps.push(say(h.takeOnes(text(top[2], "−", yo)), big ? work(1) : sticks(x - yo)));
  } else {
    found[2] = top[2] - yo;
    steps.push(say(h.enoughOnes(text(top[2], "−", yo)), big ? work(1) : sticks(x - yo)));
  }
  if (top[1] < yt) {
    const have = top[1];
    top[0] -= 100;
    top[1] += 100;
    steps.push(say(h.openHundred(f(yt), f(have), f(top[1])), work(1)));
  }
  found[1] = top[1] - yt;
  if (yt > 0) steps.push(say(h.takeTens(text(top[1], "−", yt)), big ? work(2) : sticks(answer)));
  found[0] = top[0] - yh;
  if (yh > 0) steps.push(say(h.hundreds(text(top[0], "−", yh)), work(3)));
  const parts = partsOf(answer);
  if (parts.length > 1)
    steps.push(say(h.together(parts.map(f).join(" + "), f(answer)), line(text(x, "−", y))));
  else steps.push(say(h.so(text(x, "−", y)), line(text(x, "−", y))));
  return [...steps, say(yours(s, false, noTens), line(s.own.prompt))];
}

/** Places apart: 10 or more in one place become one in the next. */
function addApart(s: Setting, { x, y, answer }: Sum): Step[] {
  const h = s.h.sum;
  const big = answer >= 100;
  const [[xh, xt, xo], [yh, yt, yo]] = [cut(x), cut(y)];
  const show = (sum: string) => line(sum);
  const ones = xo + yo;
  const steps: Step[] = [
    big
      ? say(h.apart(f(x), f(y), x >= 100), lines(apart(cut(x)), apart(cut(y), "+")))
      : say(h.make(f(x), xt / 10, xo), sticks(x)),
    say(
      h.addOnes(text(xo, "+", yo)),
      big ? show(text(xo, "+", yo)) : sticks(ones, ones >= 10 ? 10 : 0),
    ),
  ];
  const ten = ones >= 10 ? 10 : 0;
  if (ten) {
    const swap = ones > 10 ? `${ones} = 10 + ${ones - 10}` : "10";
    steps.push(say(h.makeTen(swap), big ? show(swap) : sticks(ones)));
  }
  const tens = xt + yt + ten;
  const tensSum = total([xt, yt, ten]);
  if (yt + ten > 0) steps.push(say(ten ? h.addTens(tensSum) : h.takeTens(tensSum), show(tensSum)));
  const hundred = tens >= 100 ? 100 : 0;
  if (hundred) {
    const swap = tens > 100 ? `${tens} = 100 + ${tens - 100}` : "100";
    steps.push(say(h.makeHundred(swap), show(swap)));
  }
  if (xh + yh > 0)
    steps.push(say(h.hundreds(total([xh, yh, hundred])), show(total([xh, yh, hundred]))));
  const parts = partsOf(answer);
  return [
    ...steps,
    say(h.together(parts.map(f).join(" + "), f(answer)), line(text(x, "+", y))),
    say(yours(s, true, false), line(s.own.prompt)),
  ];
}

/** Back to the child's sum: how to start, in words that fit its shape. */
function yours(s: Setting, add: boolean, noTens: boolean): string {
  const h = s.h.sum;
  const own = numbersIn(s.own.prompt);
  const big = Math.max(...own) >= 1000;
  const shape = shapeOf(own[0], own[1], add);
  if (shape === "none") return h.yoursEnough;
  if (big || shape === "hundred" || shape === "both") return add ? h.addBig : h.yoursBig;
  return add ? h.yoursAdd : noTens ? h.yoursNoTens : h.yoursOpen;
}

export function howToAddSubtract(s: Setting): HowTo | null {
  const add = s.own.prompt.includes("+");
  if (!add && !s.own.prompt.includes("−")) return null;
  const own = numbersIn(s.own.prompt);
  if (own.length !== 2) return null;
  const big = Math.max(...own, Number(s.own.answer) || 0);
  // Never a much bigger sum than the child's own, and never past the objective's limit.
  const room = big <= 20 ? Math.max(10, big) : big <= 99 ? Math.max(60, big) : Math.max(200, big);
  const max = Math.min(biggest(s.params, 20), room);
  const small = big <= 20;
  const picked = small ? pickSmall(s, add, max) : pickLike(s, add, max, own);
  if (!picked) return null;
  const { x, y, answer } = picked;
  const jumpsWay = () =>
    small || (y < 10 && shapeOf(x, y, add) === "none")
      ? smallJumps(s, picked)
      : splitJumps(s, picked);
  const apartWay = () =>
    small ? smallSticks(s, picked) : add ? addApart(s, picked) : takeApart(s, picked);
  const jumpsFirst = Math.max(x, y, answer) < 100;
  return {
    prompt: `${f(x)} ${add ? "+" : "−"} ${f(y)} = □`,
    answer: String(answer),
    steps: jumpsFirst ? jumpsWay() : apartWay(),
    another: jumpsFirst ? apartWay() : jumpsWay(),
  };
}
