/**
 * Which number is more (Grades 1-7). Up to 10: match one to one; up to 20: count; up to 99:
 * tens, then ones; bigger: digits, then place by place from the left. Second way: counting on, or
 * a number line. CAPS Foundation Phase p. 105 (matching; "explaining the value of the digits").
 * The example always shows both directions (more AND less), so it never picks the child's answer.
 */
import { pick, randomInt, shuffle } from "../numbers";
import type { Scene, Step } from "../tutor";
import { biggest, cap, f, lines, placeNames, say, search, sticks, tok, track, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import { chart, drawn, fresh, ownNumbers, point, ruler, words2, yours } from "./kit-2";

const digits = (n: number) => String(n).length;
/** How many digits from the left are the same. */
export const sameFromLeft = (a: number, b: number) => {
  const [x, y] = [String(a), String(b)];
  let at = 0;
  while (at < x.length && x[at] === y[at]) at++;
  return at;
};

/** Two numbers like the child's: as long, and different in the same place. */
function pickPair(s: Setting, own: number[]): { lo: number; hi: number } | null {
  const [low, high] = [Math.min(...own), Math.max(...own)];
  const max = biggest(s.params, 10);
  const { rng } = s;
  return search(() => {
    let lo: number;
    let hi: number;
    if (high <= 10) {
      hi = randomInt(rng, 4, Math.min(7, max));
      lo = randomInt(rng, 2, hi - 1);
    } else {
      const long = Math.min(4, digits(high));
      const from = 10 ** (long - 1);
      if (digits(low) < digits(high)) {
        hi = randomInt(rng, from, Math.min(max, high <= 20 ? 19 : 4 * from - 1));
        lo = randomInt(rng, Math.max(2, (from / 10) * 4), from - 1);
        // The smaller one has the bigger digits: the trap "9 is more than 1".
        if (Number(String(lo)[0]) <= Number(String(hi)[0])) return null;
      } else {
        // Different in the child's own place; the places after it point the other way.
        const at = low === high ? long - 1 : Math.min(sameFromLeft(low, high), long - 1);
        const same = Array.from({ length: at }, (_, i) =>
          high <= 20 && i === 0 ? 1 : randomInt(rng, 1, 9),
        );
        const d = randomInt(rng, 1, 5);
        // Up to 400 (or 40) the first digits cannot lie three apart: 185 and 312.
        const e = randomInt(rng, at === 0 && max < 6 * from ? d + 1 : d + 3, 9);
        const rest = long - at - 1;
        const build = (x: number, a: number, b: number) =>
          Number(
            [...same, x, ...Array.from({ length: rest }, () => randomInt(rng, a, b))].join(""),
          );
        lo = build(d, 6, 9);
        hi = build(e, 1, 4);
      }
    }
    return hi <= max && lo < hi && !(own.includes(lo) && own.includes(hi)) && hi !== high
      ? { lo, hi }
      : null;
  });
}

export function howToCompare(s: Setting): HowTo | null {
  const own = ownNumbers(s);
  if (own.length !== 2) return null;
  const c = words2(s).compare;
  const big = Math.max(...own);
  const picked = pickPair(s, own);
  if (!picked) return null;
  const { lo, hi } = picked;
  const [a, b] = shuffle(s.rng, [lo, hi]);
  const both = [a, b];
  const signs = !s.own.prompt.includes("____");
  const { more, less } = s.m.mq.compareWord;
  const end = signs
    ? say(
        c.signs(f(hi), f(lo)),
        lines([tok(hi, "answer"), tok(">"), tok(lo)], [tok(lo), tok("<"), tok(hi, "answer")]),
      )
    : say(
        c.words(f(hi), more, f(lo), less),
        lines(
          [tok(`${f(hi)} is ${more} ${f(lo)}`, "answer")],
          [tok(`${f(lo)} is ${less} ${f(hi)}`)],
        ),
      );
  const out = (steps: Step[], another: Step[]): HowTo => ({
    prompt: c.prompt(f(a), f(b)),
    answer: `${f(hi)} > ${f(lo)}`,
    steps,
    another,
  });

  const all = upTo(0, hi);
  const count = [
    say(c.countUp(f(a), f(b)), track(all, [])),
    say(c.later(f(lo), f(hi)), track(all, [lo, hi])),
    say(c.why(f(hi)), track(all, [hi])),
    end,
    yours(c.yoursCount),
  ];
  if (big <= 10) {
    const graph = {
      kind: "pictograph" as const,
      per: 1,
      thing: pick(s.rng, ["apple", "star", "ball", "flower"] as const),
      rows: both.map((n) => ({ label: f(n), count: n })),
    };
    const rows: Scene = { kind: "visual", visual: graph };
    const picto = { kind: "picto" as const, graph };
    return out(
      [
        drawn(say(c.match(f(a), f(b)), rows), picto),
        drawn(say(c.left(f(hi), f(hi - lo)), rows), {
          ...picto,
          lit: [both.indexOf(hi)],
          from: lo,
        }),
        end,
        yours(c.yoursMatch),
      ],
      count,
    );
  }

  const names = placeNames(s);
  const make = words2(s).apart.make;
  const parts = (n: number) => s.h.near.tensOnes(Math.floor(n / 10), n % 10);
  const tens = (n: number) => Math.floor(n / 10);
  const withSticks = [
    ...both.map((n) => fresh(say(make(f(n), parts(n)), sticks(n)))),
    ...(tens(lo) === 0
      ? [say(c.noTens(f(lo), f(hi)), chart(both, 1))]
      : tens(lo) === tens(hi)
        ? [
            say(c.sameTens(tens(lo)), chart(both, 1)),
            say(c.onesDecide(hi % 10, lo % 10, f(hi)), chart(both, 0)),
          ]
        : [
            say(c.tensDecide(tens(hi), tens(lo), f(hi)), chart(both, 1)),
            ...(lo % 10 > hi % 10 ? [say(c.moreOnes(f(lo), lo % 10), chart(both, 0))] : []),
          ]),
    end,
    yours(c.yoursTens),
  ];
  if (big <= 20) return out(count, withSticks);

  // A piece of the number line that holds both numbers.
  const top = digits(hi) - 1;
  const at = digits(lo) === digits(hi) ? sameFromLeft(lo, hi) : 0;
  const span = 10 ** (top - at + (digits(lo) === digits(hi) ? 1 : 0));
  const from = digits(lo) === digits(hi) ? Math.floor(lo / span) * span : 0;
  const to = digits(lo) === digits(hi) ? from + span : (Math.floor(hi / span) + 1) * span;
  const ends = [
    ...[from, to].map((x) => ({ at: x, tone: "muted" as const })),
    // Ten equal pieces, so that a number has a reason for its place.
    ...upTo(1, 9).map((k) => ({
      at: from + (k * (to - from)) / 10,
      label: "",
      tone: "muted" as const,
    })),
  ];
  const onLine = [
    say(c.line(f(from), f(to)), ruler(from, to, ends)),
    say(
      c.place(f(lo), f(hi)),
      ruler(from, to, [...ends, { at: lo, tone: "units" }, { at: hi, tone: "answer" }]),
    ),
    end,
    yours(c.yoursLine),
  ];
  if (big <= 99) return out(withSticks, onLine);

  const digit = (n: number, i: number) => String(n)[i];
  const place = top - at;
  const byPlace =
    digits(lo) < digits(hi)
      ? [
          say(c.digits(f(a), digits(a), f(b), digits(b)), chart(both)),
          say(c.extraPlace(f(hi), f(lo), names[top]), chart(both, top)),
        ]
      : [
          point(say(c.sameDigits(top + 1), chart(both)), { on: "left" }),
          ...Array.from({ length: at }, (_, i) =>
            say(c.tie(cap(names[top - i]), digit(lo, i)), chart(both, top - i)),
          ),
          say(c.decide(cap(names[place]), digit(a, at), digit(b, at), f(hi)), chart(both, place)),
          ...(place > 0 ? [point(say(c.stop, chart(both, place)), { on: "later" })] : []),
        ];
  return out([...byPlace, end, yours(c.yoursDigits)], onLine);
}
