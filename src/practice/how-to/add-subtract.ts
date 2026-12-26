/**
 * Add and subtract (Grades 1-6). Up to 20: jumps, starting in the right place. Two digits: break
 * up the second number and jump; then tens and ones with sticks (open a ten, make a ten). Three
 * digits and more: hundreds, tens and ones apart first, then the jumps.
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
  say,
  search,
  sticks,
  tok,
  upTo,
} from "./kit";
import { placesOf } from "../place-names";
import type { HowTo, Setting } from "./kit";

type Sum = { x: number; y: number; add: boolean; answer: number };

const text = (a: number, op: string, b: number) =>
  `${f(a)} ${op} ${f(b)} = ${f(op === "+" ? a + b : a - b)}`;
const partsOf = (n: number) =>
  [...String(n)].map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter((p) => p > 0);

/** Numbers that need a new ten (or an opened ten), and no part that is 0. */
function pickSum(s: Setting, digits: 1 | 2 | 3, add: boolean, max: number, taken: number[]) {
  return search<Sum>(() => {
    const top = Math.min(max, digits === 1 ? 20 : 10 ** digits - 1);
    const low = digits === 1 ? 1 : 10 ** (digits - 1) + 1;
    const total = randomInt(s.rng, digits === 1 ? Math.min(3, max) : 2 * low, top);
    const y = randomInt(s.rng, low, total - low);
    const x = add ? total - y : total;
    const answer = add ? total : total - y;
    if (f(answer) === s.own.answer || String(answer) === s.own.answer) return null;
    if (taken.includes(x) && taken.includes(y)) return null;
    if (digits === 1) return y <= 6 && (!add || y < x) ? { x, y, add, answer } : null;
    const [a, b] = [add ? answer : x, y];
    // The first number, the second and the answer are all written with every place filled.
    if ([x, y, answer].some((n) => String(n).includes("0"))) return null;
    if (a % 10 >= b % 10) return null;
    if (String(x).length !== digits || String(y).length !== digits) return null;
    if (digits === 3 && (String(answer).length !== 3 || a % 100 < b % 100)) return null;
    // Opening a ten must leave enough tens to work with.
    return !add && Math.floor((a % 100) / 10) - 1 < Math.floor((b % 100) / 10)
      ? null
      : { x, y, add, answer };
  }, 4000);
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

/** Break up the second number and jump, stopping at a round number on the way. */
function splitJumps(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.sum;
  const places = placesOf(s.m);
  const op = add ? "+" : "−";
  const dir = add ? 1 : -1;
  const parts = partsOf(y);
  const ones = y % 10;
  const stops = [x];
  parts.slice(0, -1).forEach((p) => stops.push(stops.at(-1)! + dir * p));
  const before = stops.at(-1)!;
  // How far to the round number, and what is then still left of the ones.
  const k = add ? 10 - (before % 10) : before % 10;
  const left = ones - k;
  stops.push(before + dir * k);
  if (left > 0) stops.push(answer);
  const steps = [say(h.split(f(y), parts.map(f).join(" + "), add), jumps(stops, 0))];
  parts
    .slice(0, -1)
    .forEach((p, i) =>
      steps.push(
        say(
          i === 0
            ? h.tensPart(places[String(p).length - 1], text(stops[i], op, p))
            : h.takeTens(text(stops[i], op, p)),
          jumps(stops, i + 1),
        ),
      ),
    );
  const at = parts.length - 1;
  steps.push(say(h.toRound(f(k), f(stops[at + 1]), text(before, op, k)), jumps(stops, at + 1)));
  if (left > 0)
    steps.push(say(h.rest(f(ones), f(k), f(left), text(stops[at + 1], op, left)), jumps(stops)));
  return [...steps, say(h.so(text(x, op, y)), jumps(stops)), say(h.yoursSplit, line(s.own.prompt))];
}

const TONES = ["units", "tens", "hundreds"] as const;
/** "300 + 40 + 2", coloured by place. */
const apart = (parts: number[], sign?: string): Token[] => [
  ...(sign ? [tok(`${sign} (`, "muted")] : []),
  ...parts.flatMap((p, i) => [
    ...(i ? [tok("+", "muted")] : []),
    tok(p, TONES[parts.length - 1 - i]),
  ]),
  ...(sign ? [tok(")", "muted")] : []),
];

/** Tens and ones apart: open a ten, or make a new one. */
function openTen(s: Setting, { x, y, add, answer }: Sum): Step[] {
  const h = s.h.sum;
  const [xo, yo] = [x % 10, y % 10];
  const [xt, yt] = [Math.floor((x % 100) / 10), Math.floor((y % 100) / 10)];
  const [xh, yh] = [Math.floor(x / 100), Math.floor(y / 100)];
  const big = x >= 100;
  const result = partsOf(answer);
  const together = say(
    h.together(result.map(f).join(" + "), f(answer)),
    line(text(x, add ? "+" : "−", y)),
  );
  if (add) {
    const ones = xo + yo;
    const tens = (xt + yt + 1) * 10;
    return [
      big
        ? say(h.apart(f(x), f(y)), lines(apart(partsOf(x)), apart(partsOf(y), "+")))
        : say(h.make(f(x), xt, xo), sticks(x)),
      say(h.addOnes(text(xo, "+", yo)), big ? line(text(xo, "+", yo)) : sticks(ones, 10)),
      say(
        h.makeTen(`${ones} = 10 + ${ones - 10}`),
        big ? line(`${ones} = 10 + ${ones - 10}`) : sticks(ones),
      ),
      say(
        h.addTens(`${xt * 10} + ${yt * 10} + 10 = ${tens}`),
        line(`${xt * 10} + ${yt * 10} + 10 = ${tens}`),
      ),
      ...(big
        ? [say(h.hundreds(text(xh * 100, "+", yh * 100)), line(text(xh * 100, "+", yh * 100)))]
        : []),
      together,
      say(h.yoursAdd, line(s.own.prompt)),
    ];
  }
  const opened = [...(big ? [xh * 100] : []), (xt - 1) * 10, xo + 10];
  const found = [...(big ? [(xh - yh) * 100] : []), (xt - 1 - yt) * 10, xo + 10 - yo];
  /** The work so far: the last `done` parts (ones first) have their answer under them. */
  const work = (top: number[], done: number) =>
    lines(
      apart(top),
      apart(partsOf(y), "−"),
      ...(done > 0
        ? [
            found.flatMap((p, i) => [
              tok(i ? "+" : "=", "muted"),
              i >= found.length - done ? tok(p, "answer") : tok("…", "muted"),
            ]),
          ]
        : []),
    );
  return [
    big ? say(h.apart(f(x), f(y)), work(partsOf(x), 0)) : say(h.make(f(x), xt, xo), sticks(x)),
    say(h.notEnough(f(yo), f(xo)), big ? work(partsOf(x), 0) : sticks(x)),
    big
      ? say(h.openLine(f((xt - 1) * 10), f(xo + 10)), work(opened, 0))
      : say(h.open(xt - 1, xo + 10, f(x)), sticks(x, 10)),
    say(h.takeOnes(text(xo + 10, "−", yo)), big ? work(opened, 1) : sticks(x - yo)),
    say(h.takeTens(text((xt - 1) * 10, "−", yt * 10)), big ? work(opened, 2) : sticks(answer)),
    ...(big ? [say(h.hundreds(text(xh * 100, "−", yh * 100)), work(opened, 3))] : []),
    together,
    say(h.yoursOpen, line(s.own.prompt)),
  ];
}

export function howToAddSubtract(s: Setting): HowTo | null {
  const add = s.own.prompt.includes("+");
  if (!add && !s.own.prompt.includes("−")) return null;
  const own = numbersIn(s.own.prompt);
  const big = Math.max(...own, Number(s.own.answer) || 0);
  // Never a bigger sum than the child's own (but enough room for tens and ones).
  const max = Math.min(biggest(s.params, 20), big <= 20 ? Math.max(10, big) : Math.max(60, big));
  const wanted = big <= 20 ? 1 : big <= 99 ? 2 : 3;
  let digits = wanted as 1 | 2 | 3;
  let picked = pickSum(s, digits, add, max, own);
  while (!picked && digits > 1) {
    digits = (digits - 1) as 1 | 2;
    picked = pickSum(s, digits, add, max, own);
  }
  if (!picked) return null;
  const { x, y, answer } = picked;
  const ways: [Step[], Step[]] =
    digits === 1
      ? [smallJumps(s, picked), smallSticks(s, picked)]
      : digits === 2
        ? [splitJumps(s, picked), openTen(s, picked)]
        : [openTen(s, picked), splitJumps(s, picked)];
  return {
    prompt: `${f(x)} ${add ? "+" : "−"} ${f(y)} = □`,
    answer: String(answer),
    steps: ways[0],
    another: ways[1],
  };
}
