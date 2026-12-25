/**
 * Homework Helper (LE6.09, LE6.17): thousands of random sums of every kind we help with. The right
 * answer, written out in full by arithmetic that does not use the helper's own, is always marked
 * right, and every fresh sum the helper makes is one it can read back.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { FAMILIES, familiesFor, support, type Family } from "./families";
import { freshSum, markOwn, workedExample, writeSum } from "./help";
import { readHomework } from "./read";

const en = messagesFor("en");
const rng = seededRng(20261225);
const int = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
const pick = <T>(x: readonly T[]) => x[int(0, x.length - 1)];

/** A whole number with `places` digits after the comma, exactly, as BigInt. */
type Q = [bigint, bigint];
const B = BigInt;
const gcd = (a: bigint, b: bigint): bigint => (b === B(0) ? (a < B(0) ? -a : a) : gcd(b, a % b));
const q = (n: bigint | number, d: bigint | number = 1): Q => {
  const [x, y] = [BigInt(n), BigInt(d)];
  const g = gcd(x, y) || B(1);
  return [x / g, y / g];
};
const plus = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const less = (a: Q, b: Q) => plus(a, [-b[0], b[1]]);
const times = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const over = (a: Q, b: Q) => times(a, b[0] < B(0) ? [-b[1], -b[0]] : [b[1], b[0]]);
const APPLY = { "+": plus, "−": less, "×": times, "÷": over } as const;
const SIGNS = ["+", "−", "×", "÷"] as const;
/** Reads "8 196,57" and "2 3/4". */
const value = (t: string): Q => {
  const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  if (m) return plus(q(BigInt(m[1] ?? 0)), q(BigInt(m[2]), BigInt(m[3])));
  const [w, f = ""] = t.replace(/ /g, "").split(",");
  return q(BigInt(w + f), B(10) ** BigInt(f.length));
};
const grouped = (d: string) => d.replace(/\B(?=(\d{3})+$)/g, " ");
/** As a child may write it: plain, with grouped thousands, with a full stop, with a 0 more. */
function written([n, d]: Q): string[] {
  const minus = n < B(0) ? "−" : "";
  const a = n < B(0) ? -n : n;
  let p = 0;
  while ((a * B(10) ** BigInt(p)) % d !== B(0)) if (++p > 12) return [];
  const u = ((a * B(10) ** BigInt(p)) / d).toString().padStart(p + 1, "0");
  if (p === 0) return [minus + u, minus + grouped(u)];
  const [w, f] = [u.slice(0, -p), u.slice(-p)];
  return [`${w},${f}`, `${grouped(w)},${f}`, `${w}.${f}`, `${w},${f}0`];
}
const N = (digits = 4) => int(0, 10 ** int(1, digits) - 1);
const D = () => {
  const p = int(1, 2);
  return `${N()},${String(int(0, 10 ** p - 1)).padStart(p, "0")}`;
};
const F = () => {
  const d = int(2, 12);
  return `${rng() < 0.3 ? `${int(1, 9)} ` : ""}${int(1, d - 1)}/${d}`;
};
const two = (a: string, s: keyof typeof APPLY, b: string) => ({
  text: `${a} ${s} ${b}`,
  right: () => APPLY[s](value(a), value(b)),
});
const PER = { "km-m": 1000, "m-cm": 100, "cm-mm": 10, "kg-g": 1000, "l-ml": 1000, "kl-l": 1000 };
const TIME = { "week-day": 7, "min-s": 60, "h-min": 60, "day-h": 24, "year-month": 12 };
const STORY = {
  join: ["+", "altogether"],
  take: ["−", "left"],
  more: ["−", "more"],
  groups: ["×", "altogether"],
  share: ["÷", "each"],
  pack: ["÷", "groups"],
} as const;

type Case = { text: string; right: () => Q | string[] };
const withRemainder = (a: number, b: number, sign = "") => {
  const [x, r] = [Math.floor(a / b), a % b];
  return r ? [`${sign}${x} r ${r}`] : [`${sign}${x}`, `${sign}${x} r 0`];
};
const makers: (() => Case)[] = [
  () => two(String(N(6)), pick(SIGNS.slice(0, 3)), String(N(5))),
  () => {
    const [a, b] = [N(), int(1, 40)];
    return { text: `${a} ÷ ${b}`, right: () => withRemainder(a, b) };
  },
  () => two(D(), pick(SIGNS.slice(0, 3)), pick([D(), String(pick([10, 100, 1000, int(1, 9)]))])),
  () => two(D(), "÷", String(pick([10, 100, 1000, int(1, 9)]))),
  () => {
    const c = two(F(), pick(SIGNS.slice(0, 3)), F());
    return { ...c, right: () => c.right() && [c.right()].map(([n, d]) => `${n}/${d}`) };
  },
  () => {
    const [d, w] = [int(2, 12), int(1, 9999)];
    const n = int(1, d - 1);
    return { text: `${n}/${d} of ${w}`, right: () => q(n * w, d) };
  },
  () => {
    const [p, w] = [int(1, 100), int(1, 99) * pick([1, 10, 25, 100])];
    return { text: `${p}% of ${w}`, right: () => q(p * w, 100) };
  },
  () => {
    const [a, b, c] = [int(1, 200), int(1, 40), int(1, 12)];
    const [s, t] = [pick(SIGNS), pick(SIGNS)];
    return {
      text: `(${a} ${s} ${b}) ${t} ${c}`,
      right: () => APPLY[t](APPLY[s](q(a), q(b)), q(c)),
    };
  },
  () => {
    // Made from the finished sentence, so that every sign and both places come up.
    const [s, small] = [pick(SIGNS), rng() < 0.5];
    const [x, y] = small ? [int(1, 10), int(1, 10)] : [N(3) + 1, N(2) + 1];
    const [a, b, c] = {
      "+": [x, y, x + y],
      "−": [x + y, y, x],
      "×": [x, y, x * y],
      "÷": [x * y, y, x],
    }[s];
    return rng() < 0.5
      ? { text: `□ ${s} ${b} = ${c}`, right: () => q(a) }
      : { text: `${a} ${s} □ = ${c}`, right: () => q(b) };
  },
  () => {
    const [n, d, k] = [int(1, 12), int(1, 12), int(2, 9)];
    return rng() < 0.5
      ? { text: `${n}/${d} = □/${d * k}`, right: () => q(n * k) }
      : { text: `${n * k}/${d * k} = ${n}/□`, right: () => q(d) };
  },
  () => {
    const make = pick([() => String(N(6)), D, () => `${int(1, 11)}/${int(1, 12)}`]);
    const a = make();
    const b = rng() < 0.2 ? a : make();
    return {
      text: `#compare:${a}:${b}`,
      right: () => {
        const [x] = less(value(a), value(b));
        return [x < B(0) ? "<" : x > B(0) ? ">" : "="];
      },
    };
  },
  () => {
    const [b, e] = [int(1, 30), int(2, 5)];
    return { text: `${b}^${e}`, right: () => q(BigInt(b) ** BigInt(e)) };
  },
  () => {
    const b = int(1, 40);
    return rng() < 0.5
      ? { text: `√${b * b}`, right: () => q(b) }
      : { text: `∛${b ** 3}`, right: () => q(b) };
  },
  () => {
    const [a, b] = [int(-200, 200), int(-200, 200)];
    const s = pick(["+", "−"] as const);
    const show = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
    return {
      text: `${show(a)} ${s} ${b < 0 ? `(${show(b)})` : b}`,
      right: () => q(s === "+" ? a + b : a - b),
    };
  },
  () => {
    const [n, unit] = [N(6), pick([10, 100, 1000])];
    return {
      text: `#round:${n}:${unit}`,
      right: () => q(((2 * n + unit - ((2 * n + unit) % (2 * unit))) / (2 * unit)) * unit),
    };
  },
  () => {
    const a = `${N()},${String(int(0, 9999)).padStart(4, "0")}`;
    const p = int(1, 2);
    const [n] = times(value(a), q(10_000));
    const cut = B(10) ** BigInt(4 - p);
    return {
      text: `#round-decimal:${a}:${p}`,
      right: () => q((B(2) * n + cut) / (B(2) * cut), 10 ** p),
    };
  },
  () => {
    const d = int(2, 144);
    const n = int(1, d - 1);
    return { text: `#simplify:${n}/${d}`, right: () => [q(n, d).join("/")] };
  },
  () => {
    const pair = pick(Object.keys(PER) as (keyof typeof PER)[]);
    const down = rng() < 0.5;
    const a = pick([
      D(),
      String(N(6) + 1),
      String(int(1, 40) * PER[pair]),
      `${N()},${int(100, 999)}`,
    ]);
    return {
      text: `#units:${a}:${down ? pair : pair.split("-").reverse().join("-")}`,
      right: () => (down ? times : over)(value(a), q(PER[pair])),
    };
  },
  () => {
    const pair = pick(Object.keys(TIME) as (keyof typeof TIME)[]);
    const n = N();
    return { text: `#time:${n}:${pair}`, right: () => q(n * TIME[pair]) };
  },
  () => {
    const [a, b, c] = [int(1, 999), int(1, 999), int(1, 200)];
    return pick<Case>([
      { text: `#perimeter-square:${a}`, right: () => q(4 * a) },
      { text: `#perimeter-rectangle:${a}:${b}`, right: () => q(2 * (a + b)) },
      { text: `#perimeter-triangle:${a}:${b}:${c}`, right: () => q(a + b + c) },
      { text: `#area-square:${a}`, right: () => q(a * a) },
      { text: `#area-rectangle:${a}:${b}`, right: () => q(a * b) },
      { text: `#area-triangle:${a}:${b}`, right: () => q(a * b, 2) },
      { text: `#volume:${a}:${b}:${c}`, right: () => q(a * b * c) },
      { text: `#hcf:${a}:${b}`, right: () => q(gcd(BigInt(a), BigInt(b))) },
      { text: `#lcm:${a}:${b}`, right: () => q(BigInt(a * b) / gcd(BigInt(a), BigInt(b))) },
    ]);
  },
  () => {
    const story = pick(Object.keys(STORY) as (keyof typeof STORY)[]);
    const [sign, find] = STORY[story];
    const [a, b] = [pick([N(4), int(1, 60)]), pick([N(2) + 1, int(1, 9)])];
    return {
      text: `#story-${story}:${a}:${b}:${find}`,
      right: () =>
        sign === "÷"
          ? withRemainder(a, b, "÷ ")
          : written(APPLY[sign](q(a), q(b))).map((x) => `${sign} ${x}`),
    };
  },
];

describe("a sum's own right answer is always marked right", () => {
  const seen = new Map<Family, number>();
  for (let grade = 1; grade <= 7; grade++)
    it(`Grade ${grade}`, () => {
      const helped = new Set<Family>();
      for (let i = 0; i < 20_000; i++) {
        const { text, right } = makers[i % makers.length]();
        const r = readHomework(text, grade);
        if (!r.ok) continue;
        const s = support(r.sum, grade);
        if (!s.ok) continue;
        helped.add(s.family);
        seen.set(s.family, (seen.get(s.family) ?? 0) + 1);
        const x = right();
        const answers = typeof x[0] === "string" ? (x as string[]) : written(x as Q);
        expect(answers.length, text).toBeGreaterThan(0);
        for (const a of answers)
          expect(markOwn(r.sum, grade, a, en).status, `${text} (Grade ${grade}): ${a}`).toBe(
            "right",
          );
      }
      expect(familiesFor(grade).filter((f) => !helped.has(f))).toEqual([]);
    }, 60_000);
  it("most kinds came up by the thousand", () => {
    expect(Object.keys(FAMILIES).filter((f) => (seen.get(f as Family) ?? 0) < 20)).toEqual([]);
    expect([...seen.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(30_000);
  });
  it.each([
    ["34,35 ÷ 1000", 7, "0,03435"],
    ["4,85 ÷ 100", 7, "0,04850"],
    ["#units:2,41:g-kg", 6, "0,00241"],
    ["#units:605107:kg-g", 5, "605 107 000"],
    ["0,3 × 10", 6, "3,00000000"],
  ])("%s: %s", (t, grade, a) => {
    const r = readHomework(t, grade);
    expect(r.ok && support(r.sum, grade).ok && markOwn(r.sum, grade, a, en).status).toBe("right");
    // One digit wrong, at the end, is seen at any length.
    const wrong = a.replace(/([1-9])([0 ,]*)$/, (_, d, z) => `${(Number(d) % 9) + 1}${z}`);
    expect(r.ok && markOwn(r.sum, grade, wrong, en).status).toBe("wrong");
  });
  it.each([
    ["#units:9999999:kl-l", 7],
    ["#volume:9999:9999:9999", 7],
  ])("%s: too long to answer is refused at the start", (t, grade) => {
    const r = readHomework(t, grade);
    expect(r.ok ? support(r.sum, grade) : { ok: false, why: r.problem }).toEqual({
      ok: false,
      why: "too_big",
    });
  });
});

describe("a fresh sum", () => {
  for (let grade = 1; grade <= 7; grade++)
    it(`can always be read back, and helped with (Grade ${grade})`, () => {
      let made = 0;
      for (let i = 0; i < 3000; i++) {
        const { text } = makers[i % makers.length]();
        const r = readHomework(text, grade);
        const s = r.ok ? support(r.sum, grade) : null;
        if (!r.ok || !s?.ok) continue;
        const fresh = freshSum(r.sum, s.family, grade, rng, en);
        expect(fresh, text).not.toBeNull();
        made++;
        for (const of of ["of", "van"]) {
          const again = readHomework(writeSum(fresh!, of), grade);
          if (!again.ok) throw new Error(`${text} gave ${writeSum(fresh!, of)}: ${again.problem}`);
          expect(again.sum).toEqual(fresh);
          expect(support(again.sum, grade)).toEqual({ ok: true, family: s.family });
        }
      }
      expect(made).toBeGreaterThan(100);
    }, 60_000);
  it.each([
    ["8 196,57 ÷ 9", "8196,57 ÷ 9"],
    ["1 234,5 + 2", "1234,5 + 2"],
  ])("a child may group thousands before the comma too: %s", (t, plain) => {
    const r = readHomework(t, 7);
    expect(r.ok).toBe(true);
    expect(r).toEqual(readHomework(plain, 7));
  });
  it("and a comma that may mean thousands is still never guessed", () =>
    expect(readHomework("12 34,5 + 2", 7).ok || readHomework("1,234 + 2", 7).ok).toBe(false));
  it("the worked example is there for every sum, too", () => {
    for (let i = 0; i < 4000; i++) {
      const { text } = makers[i % makers.length]();
      const r = readHomework(text, 7);
      const s = r.ok ? support(r.sum, 7) : null;
      if (r.ok && s?.ok)
        expect(workedExample(r.sum, s.family, 7, rng, en).steps, text).not.toEqual([]);
    }
  });
});
