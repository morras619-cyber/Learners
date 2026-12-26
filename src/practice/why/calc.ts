/**
 * The working behind an answer, in a few short sentences that say WHY: how the numbers can be taken
 * apart so that a child can do each piece. Everything is worked out here from the numbers.
 */
import type { WhyMessages } from "@/i18n/why-en";
import { formatNumber as f } from "../numbers";
import { placeParts } from "../tutor";

export type W = WhyMessages;
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
export const list = (nums: number[]) => nums.map(f).join(", ");
export const plus = (nums: number[]) => nums.map(f).join(" + ");
const parts = (n: number) => placeParts(n).map((p) => p.value);
export const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);
/** Only one digit that is not 0: 300, 7, 4 000. */
const round = (n: number) => parts(n).length === 1;
const size = (n: number) => 10 ** (String(n).length - 1);

export function addWhy(w: W, a: number, b: number): string[] {
  const [big, small] = a >= b ? [a, b] : [b, a];
  if (small === 0) return [w.addNothing(f(big))];
  const turned = a < b ? [w.biggerFirst(f(big))] : [];
  if (small <= 5) {
    const run = list(upTo(small).map((i) => big + i));
    return a < b ? [...turned, w.countMore(f(small), run)] : [w.countOn(f(big), f(small), run)];
  }
  const to = (10 - (big % 10)) % 10;
  if (small <= 9 && to > 0 && to <= small) {
    const ten = big + to;
    const first = w.tenFirst(`${f(big)} + ${f(to)} = ${f(ten)}`);
    if (to === small) return [...turned, first];
    return [
      ...turned,
      first,
      w.addRest(f(small - to), `${f(ten)} + ${f(small - to)} = ${f(a + b)}`),
    ];
  }
  if (round(small) && big % size(small) === 0 && small >= 10) {
    const [p, k] = [size(small), small / size(small)];
    const run =
      k === 1 ? `${f(big)} + ${f(p)} = ${f(big + p)}` : list(upTo(k).map((i) => big + i * p));
    return [...(k === 1 ? turned : []), w.stepsOf(f(big), f(small), f(k), f(p), run, true)];
  }
  const top = Math.max(String(a).length, String(b).length);
  const places = upTo(top).map((i) => 10 ** (top - i));
  const digit = (n: number, p: number) => (Math.floor(n / p) % 10) * p;
  const both = places
    .map((p) => [digit(a, p), digit(b, p)])
    .filter(([x, y]) => x > 0 && y > 0)
    .map(([x, y]) => `${f(x)} + ${f(y)} = ${f(x + y)}`);
  const alone = places
    .filter((p) => !digit(a, p) !== !digit(b, p))
    .map((p) => digit(a, p) + digit(b, p));
  const sums = places.map((p) => digit(a, p) + digit(b, p)).filter((x) => x > 0);
  return [
    // Six sums in one sentence is a wall: the big places first, then the rest.
    ...(both.length ? [w.samePlaces(both.slice(0, both.length > 4 ? 3 : 4).join(", "))] : []),
    ...(both.length > 4 ? [w.samePlacesOn(both.slice(3).join(", "))] : []),
    ...(both.length && alone.length ? [w.onlyOne(alone.map(f))] : []),
    ...(sums.length > 1 ? [w.together(`${plus(sums)} = ${f(a + b)}`)] : []),
  ];
}

/** Grades 1 to 3: "First the tens: 20 + 10 = 30. Then the ones: 8 + 7 = 15." `names` from ones up. */
export function addYoung(w: W, a: number, b: number, names: readonly string[]): string[] {
  const [big, small] = a >= b ? [a, b] : [b, a];
  const to = (10 - (big % 10)) % 10;
  // Counting on, by way of the ten, or in tens: that is short already.
  if (small <= 5 || (small <= 9 && to > 0 && to <= small)) return addWhy(w, a, b);
  if (round(small) && big % size(small) === 0) return addWhy(w, a, b);
  if (round(small) && small === size(small))
    return [
      w.stepsOf(f(big), f(small), "1", f(small), `${f(big)} + ${f(small)} = ${f(a + b)}`, true),
    ];
  const digit = (n: number, i: number) => Math.floor(n / 10 ** i) % 10;
  const at = Array.from({ length: String(big).length }, (_, i) => String(big).length - 1 - i);
  const sums = at.filter((i) => digit(a, i) && digit(b, i));
  const each = sums.map((i) => {
    const [x, y] = [digit(a, i) * 10 ** i, digit(b, i) * 10 ** i];
    return { place: names[i], text: `${f(x)} + ${f(y)} = ${f(x + y)}` };
  });
  const pieces = at.map((i) => (digit(a, i) + digit(b, i)) * 10 ** i).filter((x) => x > 0);
  return [
    ...each.map((x, k) => (k ? w.young.thenPlace : w.young.firstPlace)(x.place, x.text)),
    ...(pieces.length > 1 ? [w.together(`${plus(pieces)} = ${f(a + b)}`)] : []),
  ];
}

export function subWhy(w: W, a: number, b: number): string[] {
  if (b === 0) return [w.takeNothing(f(a))];
  if (a === b) return [w.takeAll(f(a))];
  if (b <= 5) return [w.countBack(f(a), f(b), list(upTo(b).map((i) => a - i)))];
  if (a - b <= 5) return [w.close(f(b), f(a), list(upTo(a - b).map((i) => b + i)), a - b)];
  const ones = a % 10;
  if (b <= 9 && ones > 0 && ones < b) {
    const ten = a - ones;
    return [
      w.backToTen(`${f(a)} − ${f(ones)} = ${f(ten)}`),
      w.takeRest(f(b - ones), `${f(ten)} − ${f(b - ones)} = ${f(a - b)}`),
    ];
  }
  if (b <= 9) return [w.countBack(f(a), f(b), list(upTo(b).map((i) => a - i)))];
  if (round(b)) {
    const p = size(b);
    const k = b / p;
    const run = k === 1 ? `${f(a)} − ${f(p)} = ${f(a - p)}` : list(upTo(k).map((i) => a - i * p));
    return [w.stepsOf(f(a), f(b), f(k), f(p), run, false)];
  }
  let at = a;
  const sums = parts(b).map((x) => {
    const text = `${f(at)} − ${f(x)} = ${f(at - x)}`;
    at -= x;
    return text;
  });
  const first = sums.length > 4 ? 3 : 4;
  return [
    w.inParts(f(b), sums.slice(0, first).join(", ")),
    ...(sums.length > 4 ? [w.inPartsOn(sums.slice(first).join(", "))] : []),
  ];
}

/** a × b, seen as a groups of b. */
export function mulWhy(w: W, a: number, b: number): string[] {
  const ans = f(a * b);
  if (a === 0 || b === 0) return [w.noGroups];
  if (a === 1) return [w.oneGroup(f(b))];
  if (b === 1) return [w.onesEach(f(a))];
  if (a <= 10 && b <= 10) {
    if (a === 10) return [w.tensMake(f(b), ans)];
    if (b === 10) return [w.turnRound(f(a), f(b)), w.tensMake(f(a), ans)];
    const count = (groups: number, n: number) =>
      w.countIn(f(n), f(groups), list(upTo(groups).map((i) => i * n)));
    // Counting in 2s and 5s comes first in the lower grades.
    if (a <= 5 || b === 2 || b === 5) return [w.groupsMean(f(a), f(b)), count(a, b)];
    if (b <= 5) return [w.turnRound(f(a), f(b)), count(b, a)];
    const more = a - 5;
    return [
      w.firstGroups(`5 × ${f(b)} = ${f(5 * b)}`),
      w.moreGroups(f(more), `${f(more)} × ${f(b)} = ${f(more * b)}`),
      w.together(`${f(5 * b)} + ${f(more * b)} = ${ans}`),
    ];
  }
  const [x, y] = !round(a) ? [a, b] : !round(b) ? [b, a] : [0, 0];
  if (x) {
    const pieces = parts(x);
    return [
      w.breakUp(f(x), plus(pieces)),
      w.eachPart(f(y), pieces.map((p) => `${f(p)} × ${f(y)} = ${f(p * y)}`).join(", ")),
      w.together(`${plus(pieces.map((p) => p * y))} = ${ans}`),
    ];
  }
  const [p, q] = [size(a), size(b)];
  const small = `${f(a / p)} × ${f(b / q)}`;
  return [
    w.noZeros(`${small} = ${f((a / p) * (b / q))}`),
    w.timesBig(`${f(a)} × ${f(b)}`, f(p * q), ans),
  ];
}

/** How many groups of d fit into n, and what is left. */
export function divWhy(w: W, n: number, d: number): string[] {
  const q = Math.floor(n / d);
  const r = n - q * d;
  const head = w.howManyGroups(f(d), f(n));
  const rest = r > 0 ? [w.leftOver(f(r), f(d))] : [];
  if (d === 1) return [head, w.groupsOfOne(f(n))];
  if (n === d) return [head, w.exactlyOne(f(n))];
  if (q <= 5)
    return [head, ...(q ? [w.countGroups(f(d), list(upTo(q).map((i) => i * d)), q)] : []), ...rest];
  const pieces = q < 10 ? [5, q - 5] : parts(q);
  let left = n;
  const steps = pieces.flatMap((p, i) => {
    const text = `${f(p)} × ${f(d)} = ${f(p * d)}`;
    left -= p * d;
    const more = i < pieces.length - 1 ? [w.stillLeft(f(left))] : [];
    return [i ? w.moreFit(f(p), text) : w.groupsMake(f(p), text), ...more];
  });
  return [
    head,
    ...steps,
    ...(pieces.length > 1 ? [w.groupsTogether(`${plus(pieces)} = ${f(q)}`)] : []),
    ...rest,
  ];
}

export function opWhy(w: W, a: number, op: string, b: number): string[] {
  if (op === "+") return addWhy(w, a, b);
  if (op === "−") return subWhy(w, a, b);
  return op === "×" ? mulWhy(w, a, b) : divWhy(w, a, b);
}

// ---------- A calculation with more than one sign ----------

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const NUM = String.raw`\d+(?:[ \u00a0]\d{3})*`;
const value = (text: string) => Number(text.replace(/\D/g, ""));
const work = (a: number, op: string, b: number) =>
  op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;

/**
 * Works a calculation out one sum at a time, in the right order, with the reason for each. Null when
 * a piece is not a whole number of 0 or more (then the stored words stay).
 */
export function orderWhy(w: W, expression: string): { steps: string[]; answer: number } | null {
  let at = expression.trim();
  const steps: string[] = [];
  const said = new Set<string>();
  const tell = (
    why: "brackets" | "powersFirst" | "powersThen" | "timesFirst" | "leftToRight",
    sums: string,
  ) => {
    steps.push(said.has(why) ? w.then(sums) : w[why](sums));
    said.add(why);
  };
  const swap = (from: string, to: number) => (at = at.replace(from, f(to)));
  const powers = () => {
    const sums: string[] = [];
    for (;;) {
      const p = new RegExp(`(${NUM})([${SUP}]+)`).exec(at);
      const r = new RegExp(`([√∛])(${NUM})`).exec(at);
      if (p && !(r && r.index < p.index)) {
        const e = Number([...p[2]].map((c) => SUP.indexOf(c)).join(""));
        const n = value(p[1]);
        sums.push(`${p[0]} = ${Array(e).fill(f(n)).join(" × ")} = ${f(n ** e)}`);
        swap(p[0], n ** e);
      } else if (r) {
        const n = value(r[2]);
        const root = Math.round(r[1] === "√" ? Math.sqrt(n) : Math.cbrt(n));
        sums.push(
          w.because(
            `${r[0]} = ${f(root)}`,
            `${Array(r[1] === "√" ? 2 : 3)
              .fill(f(root))
              .join(" × ")} = ${f(n)}`,
          ),
        );
        swap(r[0], root);
      } else return sums;
    }
  };
  /** The next sum inside `text`: × and ÷ before + and −, from the left. */
  const next = (text: string) => {
    for (const ops of ["×÷", "+−"]) {
      const m = new RegExp(`(${NUM}) ([${ops}]) (${NUM})`).exec(text);
      if (m) return { sum: m[0], n: work(value(m[1]), m[2], value(m[3])), op: m[2] };
    }
    return null;
  };
  for (let i = 0; i < 20; i++) {
    const inner = /\(([^()]+)\)/.exec(at);
    if (inner) {
      if (/[√∛⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(inner[1])) return null;
      const s = next(inner[1]);
      if (!s || !Number.isInteger(s.n) || s.n < 0) return null;
      tell("brackets", `${s.sum} = ${f(s.n)}`);
      const left = inner[1].replace(s.sum, f(s.n));
      at = at.replace(inner[0], /^[\d \u00a0]+$/.test(left) ? left : `(${left})`);
      continue;
    }
    const sums = powers();
    if (sums.length) {
      tell(steps.length ? "powersThen" : "powersFirst", sums.join(". "));
      continue;
    }
    const s = next(at);
    if (!s) break;
    if (!Number.isInteger(s.n) || s.n < 0) return null;
    const mixed = /[×÷]/.test(at) && /[+−]/.test(at);
    const text = `${s.sum} = ${f(s.n)}`;
    if (at === s.sum) steps.push(steps.length ? w.then(text) : `${text}.`);
    else tell(mixed ? "timesFirst" : "leftToRight", text);
    at = at.replace(s.sum, f(s.n));
  }
  return new RegExp(`^${NUM}$`).test(at) ? { steps, answer: value(at) } : null;
}
