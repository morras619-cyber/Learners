/**
 * Which number is more (Grades 1-7). Up to 10: match one to one; up to 20: count; up to 99:
 * tens, then ones; bigger: digits, then place by place from the left. Second way: counting on, or
 * a number line. CAPS Foundation Phase p. 105 (matching; "explaining the value of the digits").
 * The example always shows both directions (more AND less), so it never picks the child's answer.
 */
import { placeWords } from "@/i18n/how-to";
import { pick, randomInt, shuffle } from "../numbers";
import type { Scene, Step } from "../tutor";
import {
  biggest,
  cap,
  f,
  lines,
  numbersIn,
  placeNames,
  say,
  search,
  sticks,
  tok,
  track,
  upTo,
  ownOr,
} from "./kit";
import type { DoStep } from "./act";
import type { HowTo, Setting } from "./kit";
import { chart, drawn, fresh, ownNumbers, point, ruler, words2, yours } from "./kit-2";
import { ask } from "./kit-3";
import { words7 } from "./kit-7";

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
  return ownOr(
    s,
    () => (low < high ? { lo: low, hi: high } : null),
    () => {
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
    },
  );
}

/** "Which number is bigger?" with two numbers in a picture: the same lesson, both ways again. */
export function howToCompareNumbers(s: Setting): HowTo | null {
  const v = s.own.visual;
  if (v?.kind !== "placeValue" || v.numbers.length !== 2) return null;
  const [a, b] = v.numbers;
  const x = howToCompare({ ...s, own: { ...s.own, prompt: `${f(a)} ____ ${f(b)}` } });
  if (!x) return null;
  const nums = numbersIn(x.prompt);
  const bigger = s.own.prompt === s.m.q.compare(true);
  return {
    ...x,
    prompt: `${s.m.q.compare(bigger)}\n${nums.map(f).join(` ${words7(s).compare.or} `)}`,
    answer: f(bigger ? Math.max(...nums) : Math.min(...nums)),
  };
}

export function howToCompare(s: Setting): HowTo | null {
  const own = ownNumbers(s);
  if (own.length !== 2) return null;
  const c = placeWords(words2(s).compare, s.grade);
  const big = Math.max(...own);
  // Every digit needs the name of its place.
  if (digits(big) > placeNames(s).length) return null;
  const picked = pickPair(s, own);
  if (!picked) return null;
  const { lo, hi } = picked;
  const [a, b] = s.exact ? own : shuffle(s.rng, [lo, hi]);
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
  const ownAnswer = signs ? (a > b ? ">" : "<") : a > b ? more : less;
  const out = (steps: DoStep[], another: DoStep[]): HowTo => ({
    prompt: c.prompt(f(a), f(b)),
    answer: s.exact ? ownAnswer : `${f(hi)} > ${f(lo)}`,
    steps,
    another,
  });

  const d = words7(s).compare;
  /** The child says which one is bigger before the lesson says why. */
  const decide = (step: Step, before: Scene, question: string, tip: string): DoStep => ({
    ...step,
    before,
    ...ask(s.rng, question, f(hi), [[f(lo), tip]]),
  });
  // Only numbers up to 20 are counted out.
  const all = upTo(0, Math.min(hi, 100));
  const count: DoStep[] = [
    say(c.countUp(f(a), f(b)), track(all, [])),
    decide(
      say(c.later(f(lo), f(hi)), track(all, [lo, hi])),
      track(all, []),
      d.askLater,
      d.lookLater,
    ),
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
        {
          ...drawn(say(c.left(f(hi), f(hi - lo)), rows), {
            ...picto,
            lit: [both.indexOf(hi)],
            from: lo,
          }),
          before: picto,
          ...ask(s.rng, d.askLeft, f(hi), [[f(lo), d.lookLeft]]),
        },
        end,
        yours(c.yoursMatch),
      ],
      count,
    );
  }

  const names = placeNames(s);
  const make = words2(s).apart.make;
  const near = placeWords(s.h.near, s.grade);
  const parts = (n: number) => near.tensOnes(Math.floor(n / 10), n % 10);
  const tens = (n: number) => Math.floor(n / 10);
  const withSticks = [
    ...both.map((n) => fresh(say(make(f(n), parts(n)), sticks(n)))),
    ...(tens(lo) === 0
      ? [say(c.noTens(f(lo), f(hi)), chart(both, 1))]
      : tens(lo) === tens(hi)
        ? [
            say(c.sameTens(tens(lo)), chart(both, 1)),
            decide(
              say(c.onesDecide(hi % 10, lo % 10, f(hi)), chart(both, 0)),
              chart(both),
              d.askPlace(names[0]),
              d.lookPlace,
            ),
          ]
        : [
            decide(
              say(c.tensDecide(tens(hi), tens(lo), f(hi)), chart(both, 1)),
              chart(both),
              d.askPlace(names[1]),
              d.lookPlace,
            ),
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
    decide(
      say(
        c.place(f(lo), f(hi)),
        ruler(from, to, [...ends, { at: lo, tone: "units" }, { at: hi, tone: "answer" }]),
      ),
      ruler(from, to, [...ends, { at: lo, tone: "units" }, { at: hi, tone: "units" }]),
      d.askLine,
      d.lookLine,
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
          decide(
            say(c.digits(f(a), digits(a), f(b), digits(b)), chart(both)),
            lines([tok(a)], [tok(b)]),
            d.askLong,
            d.lookLong,
          ),
          say(c.extraPlace(f(hi), f(lo), names[top]), chart(both, top)),
        ]
      : [
          point(say(c.sameDigits(top + 1), chart(both)), { on: "left" }),
          ...Array.from({ length: at }, (_, i) =>
            say(c.tie(cap(names[top - i]), digit(lo, i)), chart(both, top - i)),
          ),
          decide(
            say(c.decide(cap(names[place]), digit(a, at), digit(b, at), f(hi)), chart(both, place)),
            chart(both),
            d.askPlace(names[place]),
            d.lookPlace,
          ),
          ...(place > 0 ? [point(say(c.stop, chart(both, place)), { on: "later" })] : []),
        ];
  return out([...byPlace, end, yours(c.yoursDigits)], onLine);
}
