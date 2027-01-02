/**
 * Add and subtract (Grades 1-6). Up to 20: jumps, through the ten where the child's sum goes past
 * one. Two digits, and all of Grade 3: break up the second number and jump; then the places apart.
 * From 100 in Grade 4: counters that are swapped, with columns (exchange.ts). Numbers close
 * together: count up. The example has the same shape as the child's sum (shapeOf).
 */
import { placeWords } from "@/i18n/how-to";
import { pick, randomInt } from "../numbers";
import type { Step, Token } from "../tutor";
import type { DoStep } from "./act";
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
import { withCounters } from "./exchange";
import type { HowTo, Setting } from "./kit";

/** The same line, with a ring around the start, or around the place where the jumps end. */
const pointed = (words: string, scene: Step["scene"], on: "start" | "land"): DoStep => ({
  ...say(words, scene),
  draw: { ...scene, mark: { on } } as DoStep["draw"],
});
const landed = (words: string, stops: number[]) => pointed(words, jumps(stops), "land");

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

/** Does counting on or back go past a ten? 8 + 6 and 11 − 9 do; 6 + 4 and 13 − 3 only reach it. */
export const passesTen = (x: number, y: number, add: boolean) =>
  add ? (x % 10) + (y % 10) > 10 : x % 10 > 0 && y % 10 > x % 10;

/**
 * Grade 1 counts one by one, so every sum past ten counts through 11 (or back through 9). When that
 * is the child's own answer, the example stays on one side of ten.
 */
const counted = (s: Setting, add: boolean) =>
  s.grade === 1 && Number(s.own.answer) === (add ? 11 : 9);

/** Up to 20: past a ten when the child's sum goes past one, so the example shows what is hard. */
function pickSmall(s: Setting, add: boolean, max: number, own: number[]): Sum | null {
  const [ox, oy] = add ? [Math.max(...own), Math.min(...own)] : own;
  const passes = passesTen(ox, oy, add) && !counted(s, add);
  const swapped = add && own[1] > own[0];
  return search<Sum>(() => {
    const total = randomInt(s.rng, Math.min(3, max), max);
    const y = randomInt(s.rng, 1, Math.min(passes ? 9 : 6, total - 1));
    const x = add ? total - y : total;
    if (passesTen(x, y, add) !== passes || (add && (swapped ? x <= y : x < y))) return null;
    return { x, y, add, answer: add ? total : total - y };
  });
}

/** 403 − 398, 17 − 13: so close together that counting up is the short way. */
const isClose = (x: number, y: number) => y >= 7 && x > y && x - y < 10;
/** Another close pair of the same size, past a ten when the child's pair goes past one. */
function pickClose(s: Setting, max: number, [ox, oy]: number[]): Sum | null {
  const low = Math.max(7, 10 ** (Math.min(4, String(oy).length) - 1));
  const high = Math.min(max, 10 ** Math.min(4, String(ox).length) - 1);
  const ten = (n: number) => Math.floor((n - 1) / 10);
  const passes = (x: number, y: number) => ten(x) !== Math.floor(y / 10);
  const make = (like: boolean) => () => {
    const y = randomInt(s.rng, low, high);
    const x = y + randomInt(s.rng, 1, 9);
    if (x > high || (x === ox && y === oy) || (like && passes(x, y) !== passes(ox, oy)))
      return null;
    return { x, y, add: false, answer: x - y };
  };
  return (counted(s, false) ? null : search<Sum>(make(true))) ?? search<Sum>(make(false));
}
/** Count up from the smaller number; the jumps are the answer. */
function countUp(s: Setting, { x, y, answer }: Sum): Step[] {
  const h = s.h.sum;
  const start = (stops: number[]) => say(h.close(f(y), f(x)), jumps(stops, 0, true));
  const so = [
    say(h.closeSo(f(answer), text(x, "−", y)), line(text(x, "−", y))),
    say(h.yoursClose, line(s.own.prompt)),
  ];
  const ten = Math.ceil(y / 10) * 10;
  if (s.grade === 1 || ten === y || ten >= x) {
    const stops = upTo(y, x);
    return [
      start(stops),
      say(h.first(f(y), f(y + 1)), jumps(stops, 1, true)),
      ...(answer > 1 ? [say(h.closeOnes(answer, list(stops.slice(1))), jumps(stops))] : []),
      ...so,
    ];
  }
  const stops = [y, ten, x];
  const story = s.h.story;
  return [
    start(stops),
    say(story.jumpTo(f(ten - y), f(ten)), jumps(stops, 1, true)),
    say(story.jumpTo(f(x - ten), f(x)), jumps(stops)),
    say(
      story.jumpsMake(`${f(ten - y)} + ${f(x - ten)} = ${f(answer)}`),
      line(text(ten - y, "+", x - ten)),
    ),
    ...so,
  ];
}

/** 20, 40, 90: a second number that cannot be broken up into tens and ones. */
const onlyTens = (n: number) => n >= 10 && n < 100 && n % 10 === 0;
/** One zero in the way, not at the front: 105, 4 052. */
const oneZero = (n: number) => String(n).slice(0, -1).split("0").length === 2;

/**
 * Fresh numbers with the same shape and the same number of digits as the child's sum (three
 * digits at most, four in columns). No zeros, except where the child's own sum is about a zero:
 * 5 000 − 1 467 has to be opened from far, so there the example keeps every zero.
 */
function pickLike(s: Setting, add: boolean, max: number, own: number[], most = 3): Sum | null {
  const only = onlyTens(own[1]);
  const [ox, oy] = add && !only ? [Math.max(...own), Math.min(...own)] : own;
  const swapped = add && !only && own[1] > own[0];
  const biggestSum = 10 ** most - 1;
  const shape = shapeOf(ox, oy, add);
  const size = (n: number) => Math.min(most, String(n).length);
  const range = (n: number): [number, number] => [
    size(n) === 1 ? 2 : 10 ** (size(n) - 1),
    Math.min(max, 10 ** size(n) - 1),
  ];
  const [xs, ys] = [range(ox), range(oy)];
  if (xs[0] > xs[1] || ys[0] > ys[1]) return null;
  const shorter = String(ox - oy).length < String(ox).length;
  const zeros = (n: number) => String(n).includes("0");
  const far = most === 4 && shape === "zero" && /00/.test(String(ox));
  // 96 800 or 900 141: the example has four digits, so it takes four in a row with those zeros.
  const four = Array.from({ length: Math.max(1, String(ox).length - 3) }, (_, i) =>
    String(ox).slice(i, i + 4),
  ).filter((t) => /^[1-9].*00/.test(t));
  const sameZeros = () =>
    Number(
      [...(four.length > 0 ? pick(s.rng, four) : String(ox))]
        .map((d) => (d === "0" ? d : randomInt(s.rng, 1, 9)))
        .join(""),
    );
  const make = (shared: boolean) => () => {
    const x = far ? sameZeros() : randomInt(s.rng, ...xs);
    if (x > xs[1]) return null;
    const y = randomInt(s.rng, ...ys);
    const answer = add ? x + y : x - y;
    if (answer < 2 || answer > Math.min(max, biggestSum)) return null;
    if (add && !only && (swapped ? x <= y : x < y)) return null;
    if (shapeOf(x, y, add) !== shape || (only ? y % 10 !== 0 : zeros(y))) return null;
    // One zero in the way is enough to show what to do; no other zeros.
    if (shape === "zero" ? !far && !oneZero(x) : only && ox % 10 === 0 ? x % 10 !== 0 : zeros(x))
      return null;
    if (!only && shape !== "zero" && (x > 99 ? zeros(answer) : answer % 10 === 0)) return null;
    // In columns every place of the answer has something to write, unless the child's own has not.
    if (most === 4 && !add && !shorter && String(answer).length < String(x).length) return null;
    // 107 rather than 200, unless the child's own sum also has no ones to start with.
    if (shape === "zero" && ox % 10 > 0 && x % 10 === 0) return null;
    const same = [x, y].filter((n) => own.includes(n)).length;
    return same > (shared ? 1 : 0) ? null : { x, y, add, answer };
  };
  // None of the child's numbers; only where there is no other way (100 − 37 up to 100), one.
  return search<Sum>(make(false), 3000) ?? search<Sum>(make(true), 3000);
}

/** The child's second number is the bigger one: 3 + 9 is easier from the 9. */
function isSwapped(s: Setting, add: boolean): boolean {
  const own = numbersIn(s.own.prompt);
  // 16 + 30 jumps on in tens instead; up to 20 the bigger number still goes first (5 + 10).
  return add && own[1] > own[0] && !(onlyTens(own[1]) && own[0] + own[1] > 20);
}

function smallJumps(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.sum;
  const stops = upTo(x, answer);
  const swapped = isSwapped(s, add);
  return [
    say(swapped ? h.swap(f(x)) : add ? h.bigFirst(f(x)) : h.back(f(x)), jumps(stops, 0)),
    say(h.first(f(x), f(stops[1])), jumps(stops, 1)),
    ...(y > 1 ? [say(h.jumps(y, list(stops.slice(1))), jumps(stops))] : []),
    landed(h.so(text(x, add ? "+" : "−", y)), stops),
    say(swapped ? h.yoursSwap : h.yoursJump, line(s.own.prompt)),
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
  const swapped = isSwapped(s, add) && x > y;
  const steps: DoStep[] = swapped ? [pointed(h.swap(f(x)), jumps(stops, 0), "start")] : [];
  if (parts.length > 1)
    steps.push(say(h.split(f(y), parts.map(f).join(" + "), add), jumps(stops, 0)));
  else if (!swapped) steps.push(say(add ? h.bigFirst(f(x)) : h.back(f(x)), jumps(stops, 0)));
  const jumped = big.map((p, i) =>
    (i === 0 ? h.tensPart : h.thenPart)(places[String(p).length - 1], text(stops[i], op, p)),
  );
  // The biggest part first; the hundreds and the tens after it go the same way.
  if (big.length > 0) steps.push(say(jumped[0], jumps(stops, 1)));
  if (big.length > 1) steps.push(say(jumped.slice(1).join(" "), jumps(stops, big.length)));
  const at = big.length;
  if (left > 0)
    steps.push(
      // Why this jump first: it is a part of the ones that reaches the round number.
      say(h.firstBit(f(ones), f(k), f(left), text(before, op, k)), jumps(stops, at + 1)),
      say(h.otherBit(f(left), text(stops[at + 1], op, left)), jumps(stops)),
    );
  else if (ones > 0) steps.push(say(h.thenPart(places[0], text(before, op, ones)), jumps(stops)));
  const so = h.so(text(x, op, y));
  const last = steps[steps.length - 1];
  // Seven steps at most: then the last jump also says where we are.
  const end =
    steps.length > 5
      ? [...steps.slice(0, -1), say(`${last.say} ${so}`, last.scene)]
      : [...steps, landed(so, stops)];
  return [...end, say(yoursJumps(s, add, parts.length > 1), line(s.own.prompt))];
}
/** Only what the child's own numbers allow: 16 + 30 and 700 − 300 have nothing to break up. */
function yoursJumps(s: Setting, add: boolean, split: boolean): string {
  const h = s.h.sum;
  const second = numbersIn(s.own.prompt)[1];
  if (partsOf(second).length === 1 && second >= 10)
    return h.yoursOnly([...placeNames(s), ...s.h.bigPlaces][String(second).length - 1], add);
  if (isSwapped(s, add)) return split ? h.yoursSwapSplit : h.yoursSwap;
  return split ? h.yoursSplit : h.yoursRound;
}

/** The second number is only tens: 28 − 10, 16 + 30. Jump in tens. */
function tensJumps(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.near;
  const t = y / 10;
  const stops = Array.from({ length: t + 1 }, (_, i) => x + (add ? 10 : -10) * i);
  return [
    say(h.lineTens(f(x)), jumps(stops, 0)),
    say(h.runTens(f(y), t, list(stops.slice(1))), jumps(stops)),
    landed(s.h.sum.so(`${f(x)} ${add ? "+" : "−"} ${f(y)} = ${f(answer)}`), stops),
    say(yoursJumps(s, add, false), line(s.own.prompt)),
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

/** The same sticks as in the step before, now with a name under the tens (and the units). */
const named = (s: Setting, scene: Step["scene"], from = 0) =>
  ({
    ...scene,
    mark: { on: "called", names: placeNames(s).slice(from, 2).reverse() },
  }) as DoStep["draw"];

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
  const steps: DoStep[] = [
    big
      ? say(h.apart(f(x), f(y), true), work(0))
      : say(h.make(f(x), top[1] / 10, top[2]), sticks(x)),
  ];
  let noTens = false;
  if (top[2] < yo) {
    const have = f(top[2]);
    const few = h.notEnough(f(yo), have);
    if (top[1] === 0) {
      noTens = true;
      top[0] -= 100;
      top[1] += 100;
      steps.push(say(h.noTens, work(0)));
    } else if (!big) steps.push({ ...say(few, sticks(x)), draw: named(s, sticks(x)) });
    top[1] -= 10;
    top[2] += 10;
    if (!big) steps.push(say(h.opened(top[1] / 10, top[2], f(x)), sticks(x, 10)));
    else
      steps.push(
        say(
          noTens ? h.openLine(f(top[1]), f(top[2])) : h.fewOpen(f(yo), have, f(top[1]), f(top[2])),
          work(0),
        ),
      );
    found[2] = top[2] - yo;
    steps.push(say(h.takeOnes(text(top[2], "−", yo)), big ? work(1) : sticks(x - yo)));
  } else {
    found[2] = top[2] - yo;
    const ones = say(h.enoughOnes(text(top[2], "−", yo)), big ? work(1) : sticks(x - yo));
    // 65 − 20: no stick goes away here, so the picture gets the names instead.
    steps.push(big || yo > 0 ? ones : { ...ones, draw: named(s, ones.scene) });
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
  const parts = partsOf(answer);
  const whole = text(x, "−", y);
  const end =
    parts.length > 1 ? h.together(parts.map(f).join(" + "), f(answer)) : h.left(f(answer), whole);
  // The last part and the whole in one go.
  if (yh > 0) steps.push(say(`${h.hundreds(text(top[0], "−", yh))} ${end}`, work(3)));
  // The sticks that are left are in the picture already: now the sum.
  else steps.push(say(end, line(whole)));
  return [...steps, say(yours(s, false, noTens), line(s.own.prompt))];
}

/** Places apart: 10 or more in one place become one in the next. */
function addApart(s: Setting, { x, y, answer }: Sum): Step[] {
  const h = s.h.sum;
  const big = answer >= 100;
  const [[xh, xt, xo], [yh, yt, yo]] = [cut(x), cut(y)];
  const ones = xo + yo;
  const ten = ones >= 10 ? 10 : 0;
  /** Sums to 99 keep every stick of both numbers in the picture; bigger ones show the sum. */
  const show = (sum: string, tied = true) => (big ? line(sum) : sticks(answer, tied ? 0 : ten));
  const addOnes = say(h.addOnes(text(xo, "+", yo)), show(text(xo, "+", yo), false));
  const steps: DoStep[] = [
    big
      ? say(h.apart(f(x), f(y), x >= 100), lines(apart(cut(x)), apart(cut(y), "+")))
      : say(h.makeBoth(f(x), f(y)), show("", false)),
    // The same sticks as before: now with a name under each kind.
    big ? addOnes : { ...addOnes, draw: named(s, addOnes.scene) },
  ];
  if (ten) {
    const swap = ones > 10 ? `${ones} = 10 + ${ones - 10}` : "10";
    steps.push(say(h.makeTen(swap), show(swap)));
  }
  const tens = xt + yt + ten;
  const tensSum = total([xt, yt, ten]);
  if (yt + ten > 0) {
    const addTens = say(ten ? h.addTens(tensSum) : h.takeTens(tensSum), show(tensSum));
    steps.push(big ? addTens : { ...addTens, draw: named(s, addTens.scene, 1) });
  }
  const hundred = tens >= 100 ? 100 : 0;
  if (hundred) {
    const swap = tens > 100 ? `${tens} = 100 + ${tens - 100}` : "100";
    steps.push(say(h.makeHundred(swap), show(swap)));
  }
  const parts = partsOf(answer);
  // The last part and the whole in one go.
  const last = xh + yh > 0 ? [h.hundreds(total([xh, yh, hundred]))] : [];
  return [
    ...steps,
    say(
      [...last, h.together(parts.map(f).join(" + "), f(answer))].join(" "),
      line(text(x, "+", y)),
    ),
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

export function howToAddSubtract(own: Setting): HowTo | null {
  // "Ones" up to Grade 3, "units" from Grade 4.
  const { near, sum } = own.h;
  const h = { ...own.h, near: placeWords(near, own.grade), sum: placeWords(sum, own.grade) };
  return addSubtract({ ...own, h });
}
function addSubtract(s: Setting): HowTo | null {
  const add = s.own.prompt.includes("+");
  if (!add && !s.own.prompt.includes("−")) return null;
  const own = numbersIn(s.own.prompt);
  if (own.length !== 2) return null;
  const big = Math.max(...own, Number(s.own.answer) || 0);
  // Never a much bigger sum than the child's own, and never past the objective's limit.
  // Just past ten a little more room: 6 + 5 needs another sum past ten that is not 11 again.
  const room =
    big <= 10
      ? 10
      : big <= 20
        ? Math.min(20, Math.max(big, 14))
        : big <= 99
          ? Math.max(60, big)
          : big < 200
            ? 200
            : // 45 + 158 = 203: past the next hundred, without zeros, needs room as well.
              Math.max(Math.floor(big / 100) * 100 + 40, big);
  const max = Math.min(biggest(s.params, 20), room);
  const small = big <= 20;
  const close = !add && isClose(own[0], own[1]);
  // From 100 in Grade 4: counters in a place value table, with the digits in columns under them.
  const trades = !close && s.grade >= 4 && Math.max(big, ...own) >= 100;
  // CAPS Grade 3 takes away in parts along a line; opening a hundred comes with Grade 4.
  const fromJumps = (...nums: number[]) =>
    close || Math.max(...nums) < 100 || nums[1] < 10 || s.grade <= 3;
  /** The child's own numbers; the bigger one first where the lesson jumps from there. */
  const ownSum = (): Sum => {
    const [a, b] = own;
    const answer = add ? a + b : a - b;
    const swap = isSwapped(s, add) && fromJumps(b, a, answer);
    return { ...(swap ? { x: b, y: a } : { x: a, y: b }), add, answer };
  };
  const picked = s.exact
    ? ownSum()
    : close
      ? pickClose(s, max, own)
      : small
        ? pickSmall(s, add, max, own)
        : pickLike(s, add, max, own, trades ? 4 : 3);
  if (!picked) return null;
  const { x, y, answer } = picked;
  const passes = passesTen(x, y, add);
  const jumpsWay = () => {
    if (close) return countUp(s, picked);
    if (small) return passes && s.grade >= 2 ? splitJumps(s, picked) : smallJumps(s, picked);
    if (onlyTens(y)) return tensJumps(s, picked);
    return y < 10 && shapeOf(x, y, add) === "none" ? smallJumps(s, picked) : splitJumps(s, picked);
  };
  const apartWay = () =>
    close && x >= 1000
      ? splitJumps(s, picked)
      : small && y < 10
        ? smallSticks(s, picked)
        : trades
          ? withCounters(s, picked)
          : add
            ? addApart(s, picked)
            : takeApart(s, picked);
  const jumpsFirst = fromJumps(x, y, answer);
  const swapped = jumpsFirst && isSwapped(s, add);
  const [left, right] = swapped ? [y, x] : [x, y];
  return {
    prompt: `${f(left)} ${add ? "+" : "−"} ${f(right)} = □`,
    answer: String(answer),
    steps: jumpsFirst ? jumpsWay() : apartWay(),
    another: jumpsFirst ? apartWay() : jumpsWay(),
  };
}
