/**
 * The tutor: shows a child, step by step and mostly with pictures, how to work out a question.
 *
 * The methods are the calculation techniques the 2026 ATP lists for Grade 4 (for example
 * objectives G4-T1-03-02, G4-T1-05-04 and G4-T2-02-03): estimation, building up and breaking
 * down numbers, using a number line, rounding off and compensating, doubling and halving, and
 * inverse operations to check. Explanations of ideas the ATP gives no technique for (place
 * value, rounding, comparing, odd and even, fractions) are OUR wording, for a teacher to review.
 *
 * Every number in the steps is worked out here by code, never typed in by hand. The words
 * come from the phrasebook (src/i18n), so the tutor can speak Afrikaans later.
 */
import { placesOf } from "./place-names";
import type { Messages } from "@/i18n/en";
import { formatNumber as f } from "./numbers";
import type { Facts } from "./templates";
import type { Visual } from "./visuals";
import type { Anim } from "./template-kit";

export type Tone = "thousands" | "hundreds" | "tens" | "units" | "answer" | "muted" | "plain";
export type Token = { text: string; tone?: Tone };

/** What the picture shows during one step. */
export type Scene =
  /** Lines of coloured numbers and signs: breaking numbers up, sums, tricks. */
  | { kind: "lines"; lines: Token[][] }
  /** Stops along a line with labelled jumps; only the first `shown` jumps are drawn. */
  | { kind: "jumps"; stops: number[]; labels: string[]; shown: number; hideLast?: boolean }
  /** A ruler-like line from `from` to `to` with marked points (rounding). */
  | { kind: "ruler"; from: number; to: number; marks: { at: number; label: string; tone: Tone }[] }
  /** Rows of dots; `splitAt` draws a gap after that many columns (breaking a number up). */
  | { kind: "dots"; rows: number; cols: number; splitAt?: number }
  /** `total` dots put into groups of `size` (pairs, factors); leftovers stand apart. */
  | { kind: "groups"; total: number; size: number }
  /** A place value chart; `highlight` marks one place (0 = units). */
  | { kind: "chart"; numbers: number[]; highlight?: number }
  /** An area model for multiplying: `filled` cells show their answers. */
  | { kind: "area"; rowParts: number[]; colParts: number[]; filled: number }
  /** A bar of `d` parts with `a` (blue) and then `b` (orange) coloured. */
  | { kind: "bar"; d: number; a: number; b: number }
  /** One of the question pictures (clock, shape, graph...). */
  | { kind: "visual"; visual: Visual }
  /** A moving picture that shows the working (template-kit Anim). */
  | { kind: "anim"; anim: Anim };

export type Mood = "idle" | "happy" | "thinking";
export type Step = { say: string; scene: Scene; mood?: Mood };
export type Lesson = { method: string; steps: Step[] };

const TONES: Tone[] = ["units", "tens", "hundreds", "thousands", "thousands"];

/** 8 964 -> [8 000, 900, 60, 4] (zero parts left out). */
export function placeParts(n: number): { value: number; place: number }[] {
  const digits = String(n);
  return [...digits]
    .map((d, i) => ({
      value: Number(d) * 10 ** (digits.length - 1 - i),
      place: digits.length - 1 - i,
    }))
    .filter((p) => p.value > 0);
}

const tok = (n: number, tone: Tone = "plain"): Token => ({ text: f(n), tone });
const sign = (text: string): Token => ({ text, tone: "muted" });

/** "8 000 + 900 + 60 + 4" as coloured tokens. */
function partsTokens(n: number): Token[] {
  const parts = placeParts(n);
  if (parts.length === 0) return [tok(0)];
  return parts.flatMap((p, i) => [...(i ? [sign("+")] : []), tok(p.value, TONES[p.place])]);
}

const joinPlus = (nums: number[]) => nums.map(f).join(" + ");

/** Jumps up from `from` to `to` via friendly round numbers (the ATP's number line method). */
export function countUpJumps(from: number, to: number): number[] {
  const stops = [from];
  let cur = from;
  for (const unit of [10, 100, 1000, 10000]) {
    const next = Math.ceil(cur / unit) * unit;
    if (next > cur && next <= to) {
      stops.push(next);
      cur = next;
    }
  }
  for (const p of placeParts(to - cur)) {
    cur += p.value;
    stops.push(cur);
  }
  return stops;
}

/** Nearest round number for estimating (to the biggest place of the number). */
function roughly(n: number) {
  const unit = Math.max(10, 10 ** (String(n).length - 1));
  return Math.round(n / unit) * unit;
}

function countUpLesson(
  m: Messages,
  start: Step,
  from: number,
  to: number,
  end: (sum: number) => Step[],
) {
  const stops = countUpJumps(from, to);
  const sizes = stops.slice(1).map((s, i) => s - stops[i]);
  const labels = sizes.map((s) => `+${f(s)}`);
  const steps: Step[] = [start];
  sizes.forEach((size, i) =>
    steps.push({
      say: m.tutor.jump(`+${f(size)}`, f(stops[i + 1])),
      scene: { kind: "jumps", stops, labels, shown: i + 1 },
    }),
  );
  const sum = to - from;
  steps.push({
    say: m.tutor.jumpsTotal(joinPlus(sizes), f(sum)),
    scene: {
      kind: "lines",
      lines: [
        [
          ...sizes.flatMap((s, i) => [...(i ? [sign("+")] : []), tok(s)]),
          sign("="),
          tok(sum, "answer"),
        ],
      ],
    },
    mood: "happy",
  });
  return [...steps, ...end(sum)];
}

function multiplyLesson(m: Messages, a: number, b: number): Lesson {
  const ans = a * b;
  const t = m.tutor;
  const dots: Scene = { kind: "dots", rows: a, cols: b };
  const result = (): Step => ({
    say: t.product(f(a), f(b), f(ans)),
    scene: { kind: "lines", lines: [[tok(a), sign("×"), tok(b), sign("="), tok(ans, "answer")]] },
    mood: "happy",
  });

  if (a <= 10 && b <= 10) {
    const intro: Step = { say: t.rowsOf(f(a), f(b)), scene: dots };
    // The "other" number n when one factor is k (checked on b first, then a).
    const other = (k: number) => (b === k ? a : a === k ? b : null);
    let n: number | null;
    if ((n = other(1)) !== null) {
      return {
        method: "Times 1",
        steps: [intro, { say: t.times1(f(n)), scene: dots, mood: "happy" }],
      };
    }
    if ((n = other(10)) !== null) {
      return {
        method: "Times 10",
        steps: [
          intro,
          {
            say: t.times10(f(n), f(ans)),
            scene: { kind: "lines", lines: [[tok(n), sign("× 10 ="), tok(ans, "answer")]] },
            mood: "happy",
          },
        ],
      };
    }
    if ((n = other(2)) !== null) {
      return {
        method: "Doubling and halving",
        steps: [intro, { say: t.times2(f(n), f(ans)), scene: dots, mood: "happy" }],
      };
    }
    if ((n = other(9)) !== null) {
      const ten = n * 10;
      return {
        method: "Rounding off and compensating",
        steps: [
          intro,
          {
            say: t.times9Idea(f(n)),
            scene: { kind: "dots", rows: n, cols: 10, splitAt: 9 },
            mood: "thinking",
          },
          {
            say: t.times9a(f(n), f(ten)),
            scene: { kind: "lines", lines: [[tok(n), sign("× 10 ="), tok(ten, "tens")]] },
          },
          {
            say: t.times9b(f(ten), f(n), f(ans)),
            scene: {
              kind: "lines",
              lines: [[tok(ten, "tens"), sign("−"), tok(n), sign("="), tok(ans, "answer")]],
            },
          },
          result(),
        ],
      };
    }
    if ((n = other(5)) !== null) {
      const ten = n * 10;
      return {
        method: "Doubling and halving",
        steps: [
          intro,
          { say: t.times5Idea(), scene: dots, mood: "thinking" },
          {
            say: t.times5a(f(n), f(ten)),
            scene: { kind: "lines", lines: [[tok(n), sign("× 10 ="), tok(ten, "tens")]] },
          },
          {
            say: t.times5b(f(ten), f(ans)),
            scene: {
              kind: "lines",
              lines: [[tok(ten, "tens"), sign("÷ 2 ="), tok(ans, "answer")]],
            },
          },
          result(),
        ],
      };
    }
    if ((n = other(4)) !== null) {
      return {
        method: "Doubling and halving",
        steps: [
          intro,
          { say: t.times4Idea(), scene: dots, mood: "thinking" },
          {
            say: t.double(f(n), f(2 * n)),
            scene: {
              kind: "lines",
              lines: [[tok(n), sign("+"), tok(n), sign("="), tok(2 * n, "tens")]],
            },
          },
          {
            say: t.double(f(2 * n), f(ans)),
            scene: {
              kind: "lines",
              lines: [
                [tok(2 * n, "tens"), sign("+"), tok(2 * n, "tens"), sign("="), tok(ans, "answer")],
              ],
            },
          },
          result(),
        ],
      };
    }
    // Otherwise break the number of columns into easier pieces (5 and the rest, or 2 and the rest).
    const x = b > 5 ? 5 : 2;
    const y = b - x;
    return {
      method: "Building up and breaking down numbers",
      steps: [
        intro,
        {
          say: t.splitRows(f(b), f(x), f(y)),
          scene: { kind: "dots", rows: a, cols: b, splitAt: x },
          mood: "thinking",
        },
        {
          say: t.product(f(a), f(x), f(a * x)),
          scene: {
            kind: "lines",
            lines: [[tok(a), sign("×"), tok(x), sign("="), tok(a * x, "hundreds")]],
          },
        },
        {
          say: t.product(f(a), f(y), f(a * y)),
          scene: {
            kind: "lines",
            lines: [[tok(a), sign("×"), tok(y), sign("="), tok(a * y, "tens")]],
          },
        },
        {
          say: t.addParts(joinPlus([a * x, a * y]), f(ans)),
          scene: {
            kind: "lines",
            lines: [
              [
                tok(a * x, "hundreds"),
                sign("+"),
                tok(a * y, "tens"),
                sign("="),
                tok(ans, "answer"),
              ],
            ],
          },
        },
        result(),
      ],
    };
  }

  // Bigger numbers: an area model (break the numbers up by place value).
  const colParts = placeParts(a).map((p) => p.value);
  const rowParts = b >= 10 ? placeParts(b).map((p) => p.value) : [b];
  const steps: Step[] = [
    {
      say:
        rowParts.length > 1
          ? t.breakBoth(f(a), joinPlus(colParts), f(b), joinPlus(rowParts))
          : t.breakFactor(f(a), joinPlus(colParts)),
      scene: { kind: "area", rowParts, colParts, filled: 0 },
    },
  ];
  const products: number[] = [];
  rowParts.forEach((r) =>
    colParts.forEach((c) => {
      products.push(r * c);
      steps.push({
        say: t.product(f(c), f(r), f(r * c)),
        scene: { kind: "area", rowParts, colParts, filled: products.length },
      });
    }),
  );
  steps.push({
    say: t.addParts(joinPlus(products), f(ans)),
    scene: {
      kind: "lines",
      lines: [
        [
          ...products.flatMap((p, i) => [...(i ? [sign("+")] : []), tok(p)]),
          sign("="),
          tok(ans, "answer"),
        ],
      ],
    },
    mood: "happy",
  });
  steps.push(result());
  return { method: "Building up and breaking down numbers", steps };
}

/** The lesson for one question. */
export function explain(facts: Facts, m: Messages): Lesson {
  const t = m.tutor;
  switch (facts.kind) {
    case "steps": {
      // Stage 23 templates: steps written when the question was made, in the child's language.
      const n = facts.steps.length;
      return {
        method: "Worked steps",
        steps: facts.steps.map((s, i) => ({
          say: s.say,
          scene: s.anim
            ? { kind: "anim", anim: s.anim }
            : s.visual
              ? { kind: "visual", visual: s.visual }
              : {
                  kind: "lines",
                  lines: s.show
                    ? s.show.split("\n").map((l) => [{ text: l, tone: "plain" as const }])
                    : [],
                },
          mood: i === n - 1 ? "happy" : "thinking",
        })),
      };
    }
    case "add": {
      const { a, b } = facts;
      const ans = a + b;
      const pa = placeParts(a);
      const pb = placeParts(b);
      const top = Math.max(String(a).length, String(b).length) - 1;
      const steps: Step[] = [
        {
          say: t.addStart(f(a), f(b)),
          scene: { kind: "lines", lines: [[tok(a), sign("+"), tok(b)]] },
        },
        {
          say: t.addBrokenUp(),
          scene: {
            kind: "lines",
            lines: [
              [tok(a), sign("="), ...partsTokens(a)],
              [tok(b), sign("="), ...partsTokens(b)],
            ],
          },
          mood: "thinking",
        },
      ];
      const partials: number[] = [];
      const lines: Token[][] = [];
      for (let place = top; place >= 0; place--) {
        const x = pa.find((p) => p.place === place)?.value ?? 0;
        const y = pb.find((p) => p.place === place)?.value ?? 0;
        if (x + y === 0) continue;
        partials.push(x + y);
        lines.push([
          tok(x, TONES[place]),
          sign("+"),
          tok(y, TONES[place]),
          sign("="),
          tok(x + y, TONES[place]),
        ]);
        steps.push({
          say: t.addPlace(placesOf(m)[place], f(x), f(y), f(x + y)),
          scene: { kind: "lines", lines: [...lines] },
        });
      }
      steps.push({
        say: t.addTogether(joinPlus(partials), f(ans)),
        scene: {
          kind: "lines",
          lines: [
            [
              ...partials.flatMap((p, i) => [...(i ? [sign("+")] : []), tok(p)]),
              sign("="),
              tok(ans, "answer"),
            ],
          ],
        },
        mood: "happy",
      });
      const [ra, rb] = [roughly(a), roughly(b)];
      steps.push({
        say: t.estimateCheck(f(a), f(ra), f(b), f(rb), f(ra + rb)),
        scene: {
          kind: "lines",
          lines: [
            [tok(ra), sign("+"), tok(rb), sign("≈"), tok(ra + rb)],
            [tok(ans, "answer"), sign("✓")],
          ],
        },
        mood: "happy",
      });
      return { method: "Building up and breaking down numbers; estimation to check", steps };
    }

    case "subtract": {
      const { a, b } = facts;
      if (a === b) {
        return {
          method: "Using a number line",
          steps: [
            {
              say: t.sameNumbers(f(a)),
              scene: {
                kind: "lines",
                lines: [[tok(a), sign("−"), tok(b), sign("="), tok(0, "answer")]],
              },
              mood: "happy",
            },
          ],
        };
      }
      const start: Step = {
        say: t.subStart(f(a), f(b)),
        scene: { kind: "jumps", stops: countUpJumps(b, a), labels: [], shown: 0 },
      };
      return {
        method: "Using a number line; addition and subtraction as inverse operations to check",
        steps: countUpLesson(m, start, b, a, (ans) => [
          {
            say: t.checkAdd(f(b), f(ans), f(a)),
            scene: {
              kind: "lines",
              lines: [[tok(b), sign("+"), tok(ans, "answer"), sign("="), tok(a), sign("✓")]],
            },
            mood: "happy",
          },
        ]),
      };
    }

    case "missing-addend": {
      const { a, total } = facts;
      const start: Step = {
        say: t.missingStart(f(a), f(total)),
        scene: { kind: "jumps", stops: countUpJumps(a, total), labels: [], shown: 0 },
      };
      return {
        method: "Using a number line (building up)",
        steps: countUpLesson(m, start, a, total, (ans) => [
          {
            say: t.checkAdd(f(a), f(ans), f(total)),
            scene: {
              kind: "lines",
              lines: [[tok(a), sign("+"), tok(ans, "answer"), sign("="), tok(total), sign("✓")]],
            },
            mood: "happy",
          },
        ]),
      };
    }

    case "multiply":
      return multiplyLesson(m, facts.a, facts.b);

    case "divide": {
      const { n, d, q } = facts;
      const check: Step = {
        say: t.checkTimes(f(d), f(q), f(n)),
        scene: {
          kind: "lines",
          lines: [[tok(d), sign("×"), tok(q, "answer"), sign("="), tok(n), sign("✓")]],
        },
        mood: "happy",
      };
      if (q <= 10) {
        const stops = Array.from({ length: q + 1 }, (_, i) => i * d);
        const labels = stops.slice(1).map(() => `+${d}`);
        return {
          method: "Multiplication and division as inverse operations (counting in groups)",
          steps: [
            { say: t.divStart(f(n), f(d)), scene: { kind: "jumps", stops, labels, shown: 0 } },
            {
              say: t.countIn(f(d), stops.slice(1).map(f).join(", ")),
              scene: { kind: "jumps", stops, labels, shown: q },
              mood: "thinking",
            },
            {
              say: t.jumpsCount(f(q), f(n), f(d)),
              scene: { kind: "jumps", stops, labels, shown: q },
              mood: "happy",
            },
            check,
          ],
        };
      }
      const qParts = placeParts(q).map((p) => p.value);
      const nParts = qParts.map((p) => p * d);
      return {
        method: "Building up and breaking down numbers; inverse operations to check",
        steps: [
          {
            say: t.divBreak(f(n), joinPlus(nParts)),
            scene: {
              kind: "lines",
              lines: [
                [
                  tok(n),
                  sign("="),
                  ...nParts.flatMap((p, i) => [
                    ...(i ? [sign("+")] : []),
                    tok(p, TONES[String(p).length - 1]),
                  ]),
                ],
              ],
            },
            mood: "thinking",
          },
          ...nParts.map((p, i): Step => ({
            say: t.divPart(f(p), f(d), f(qParts[i])),
            scene: {
              kind: "lines",
              lines: nParts
                .slice(0, i + 1)
                .map((x, j) => [tok(x), sign("÷"), tok(d), sign("="), tok(qParts[j], "tens")]),
            },
          })),
          {
            say: t.addParts(joinPlus(qParts), f(q)),
            scene: {
              kind: "lines",
              lines: [
                [
                  ...qParts.flatMap((p, i) => [...(i ? [sign("+")] : []), tok(p, "tens")]),
                  sign("="),
                  tok(q, "answer"),
                ],
              ],
            },
            mood: "happy",
          },
          check,
        ],
      };
    }

    case "count-on": {
      const { seq, step, forwards } = facts;
      const op = forwards ? "+" : "−";
      const labels = seq.slice(1).map(() => `${op}${f(step)}`);
      return {
        method: "Counting on a number line",
        steps: [
          {
            say: t.eachJump(op, f(step)),
            scene: { kind: "jumps", stops: seq, labels, shown: 2, hideLast: true },
            mood: "thinking",
          },
          {
            say: t.oneMoreJump(f(seq[2]), op, f(step), f(seq[3])),
            scene: { kind: "jumps", stops: seq, labels, shown: 3 },
            mood: "happy",
          },
        ],
      };
    }

    case "compare-numbers": {
      const { a, b, bigger } = facts;
      const big = Math.max(a, b);
      const ans = bigger ? big : Math.min(a, b);
      const steps: Step[] = [{ say: t.lineUp(), scene: { kind: "chart", numbers: [a, b] } }];
      const [sa, sb] = [String(a), String(b)];
      if (sa.length !== sb.length) {
        steps.push({
          say: t.moreDigits(f(big)),
          scene: { kind: "chart", numbers: [a, b], highlight: Math.max(sa.length, sb.length) - 1 },
        });
      } else {
        const i = [...sa].findIndex((d, k) => d !== sb[k]);
        const place = sa.length - 1 - i;
        if (i > 0) {
          const same = Array.from({ length: i }, (_, k) => placesOf(m)[sa.length - 1 - k]).join(
            ", ",
          );
          steps.push({
            say: t.samePlaces(same),
            scene: { kind: "chart", numbers: [a, b], highlight: place + 1 },
            mood: "thinking",
          });
        }
        const more = String(Math.max(Number(sa[i]), Number(sb[i])));
        const placeName = placesOf(m)[place];
        steps.push({
          say: t.differentPlace(
            placeName[0].toUpperCase() + placeName.slice(1),
            sa[i],
            sb[i],
            more,
            f(big),
          ),
          scene: { kind: "chart", numbers: [a, b], highlight: place },
        });
      }
      steps.push({
        say: bigger ? t.soBigger(f(ans)) : t.soSmaller(f(ans)),
        scene: { kind: "lines", lines: [[tok(ans, "answer")]] },
        mood: "happy",
      });
      return { method: "Place value (our explanation)", steps };
    }

    case "odd-even": {
      const { n } = facts;
      const kind = n % 2 === 0 ? t.even : t.odd;
      if (n <= 30) {
        return {
          method: "Pairs (our explanation)",
          steps: [
            {
              say: t.pairsStart(f(n)),
              scene: { kind: "groups", total: n, size: 2 },
              mood: "thinking",
            },
            {
              say: n % 2 ? t.leftOver(f(n)) : t.noneLeft(f(n)),
              scene: { kind: "groups", total: n, size: 2 },
              mood: "happy",
            },
          ],
        };
      }
      const digits = [...String(n)];
      const last = Number(digits[digits.length - 1]);
      return {
        method: "Last digit (our explanation)",
        steps: [
          {
            say: t.lastDigit(),
            scene: {
              kind: "lines",
              lines: [
                [
                  ...digits.slice(0, -1).map((d) => ({ text: d, tone: "muted" as Tone })),
                  { text: String(last), tone: "answer" },
                ],
              ],
            },
            mood: "thinking",
          },
          {
            say: t.lastDigitIs(String(last), kind, f(n)),
            scene: {
              kind: "lines",
              lines: [
                [0, 2, 4, 6, 8]
                  .map((d) => ({ text: String(d), tone: d === last ? "answer" : "muted" }) as Token)
                  .concat([{ text: t.even, tone: "plain" }]),
                [1, 3, 5, 7, 9]
                  .map((d) => ({ text: String(d), tone: d === last ? "answer" : "muted" }) as Token)
                  .concat([{ text: t.odd, tone: "plain" }]),
              ],
            },
            mood: "happy",
          },
        ],
      };
    }

    case "place-value": {
      const { n, digit, place, words } = facts;
      const pv = 10 ** place;
      if (words) {
        return {
          method: "Place value (our explanation)",
          steps: [
            { say: t.putInChart(f(n)), scene: { kind: "chart", numbers: [n] } },
            {
              say: t.digitIn(String(digit), placesOf(m)[place]),
              scene: { kind: "chart", numbers: [n], highlight: place },
              mood: "thinking",
            },
            {
              say: t.worthWords(String(digit), placesOf(m)[place], f(digit * pv)),
              scene: { kind: "chart", numbers: [digit * pv], highlight: place },
              mood: "happy",
            },
          ],
        };
      }
      return {
        method: "Place value (our explanation)",
        steps: [
          { say: t.putInChart(f(n)), scene: { kind: "chart", numbers: [n] } },
          {
            say: t.digitIn(String(digit), placesOf(m)[place]),
            scene: { kind: "chart", numbers: [n], highlight: place },
            mood: "thinking",
          },
          {
            say: t.worth(String(digit), f(pv), f(digit * pv)),
            scene: {
              kind: "lines",
              lines: [
                [
                  { text: String(digit), tone: TONES[place] },
                  sign("×"),
                  tok(pv),
                  sign("="),
                  tok(digit * pv, "answer"),
                ],
              ],
            },
            mood: "happy",
          },
        ],
      };
    }

    case "round-off": {
      const { n, unit, below, above } = facts;
      if (n % unit === 0) {
        return {
          method: "Rounding off (our explanation)",
          steps: [
            {
              say: t.alreadyRound(f(n), f(unit)),
              scene: { kind: "lines", lines: [[tok(n, "answer")]] },
              mood: "happy",
            },
          ],
        };
      }
      const half = below + unit / 2;
      const up = n >= half;
      const ans = up ? above : below;
      const ends = [
        { at: below, label: f(below), tone: "plain" as Tone },
        { at: above, label: f(above), tone: "plain" as Tone },
      ];
      const numberMark = { at: n, label: f(n), tone: "units" as Tone };
      const halfMark = { at: half, label: f(half), tone: "muted" as Tone };
      const placeIndex = Math.log10(unit) - 1;
      const decidingDigit = Math.floor((n % unit) / (unit / 10));
      return {
        method: "Rounding off on a number line (our explanation)",
        steps: [
          {
            say: t.between(f(n), f(below), f(above)),
            scene: { kind: "ruler", from: below, to: above, marks: [...ends, numberMark] },
          },
          {
            say: t.halfway(f(half)),
            scene: {
              kind: "ruler",
              from: below,
              to: above,
              marks: [...ends, halfMark, numberMark],
            },
            mood: "thinking",
          },
          {
            say: up ? t.roundUp(f(n), f(ans)) : t.roundDown(f(n), f(ans)),
            scene: {
              kind: "ruler",
              from: below,
              to: above,
              marks: [
                ...ends.map((e) => (e.at === ans ? { ...e, tone: "answer" as Tone } : e)),
                halfMark,
                numberMark,
              ],
            },
            mood: "happy",
          },
          {
            say: t.roundTip(placesOf(m)[placeIndex], String(decidingDigit)),
            scene: { kind: "chart", numbers: [n], highlight: placeIndex },
          },
        ],
      };
    }

    case "add-zero": {
      const { n, zeroFirst } = facts;
      const sum = zeroFirst ? `0 + ${f(n)}` : `${f(n)} + 0`;
      return {
        method: "The additive property of 0",
        steps: [
          {
            say: t.addZero(),
            scene: { kind: "lines", lines: [[tok(n), sign("+"), tok(0, "muted")]] },
            mood: "thinking",
          },
          {
            say: t.addZeroAns(sum, f(n)),
            scene: { kind: "lines", lines: [[{ text: sum }, sign("="), tok(n, "answer")]] },
            mood: "happy",
          },
        ],
      };
    }

    case "multiple-of": {
      const { d, answer } = facts;
      const k = answer / d;
      if (k <= 10) {
        const stops = Array.from({ length: k + 1 }, (_, i) => i * d);
        const labels = stops.slice(1).map(() => `+${d}`);
        return {
          method: "Counting in multiples",
          steps: [
            { say: t.multiplesAre(f(d)), scene: { kind: "jumps", stops, labels, shown: 0 } },
            {
              say: t.countIn(f(d), stops.slice(1).map(f).join(", ")),
              scene: { kind: "jumps", stops, labels, shown: k },
              mood: "thinking",
            },
            {
              say: t.isMultiple(f(answer), f(d)),
              scene: { kind: "lines", lines: [[tok(answer, "answer")]] },
              mood: "happy",
            },
          ],
        };
      }
      return {
        method: "Multiplication and division as inverse operations",
        steps: [
          {
            say: t.multiplesAre(f(d)),
            scene: { kind: "lines", lines: [[tok(answer), sign("÷"), tok(d)]] },
          },
          {
            say: t.divideNoneLeft(f(answer), f(d), f(k)),
            scene: { kind: "lines", lines: [[tok(answer), sign("÷"), tok(d), sign("="), tok(k)]] },
            mood: "thinking",
          },
          {
            say: t.isMultiple(f(answer), f(d)),
            scene: { kind: "lines", lines: [[tok(answer, "answer")]] },
            mood: "happy",
          },
        ],
      };
    }

    case "factor-of": {
      const { n, answer } = facts;
      const k = n / answer;
      if (n <= 60) {
        return {
          method: "Equal groups (our explanation)",
          steps: [
            {
              say: t.groupsOf(f(n), f(answer)),
              scene: { kind: "groups", total: n, size: answer },
              mood: "thinking",
            },
            {
              say: t.isFactor(f(k), f(answer), f(n)),
              scene: { kind: "groups", total: n, size: answer },
              mood: "happy",
            },
            {
              say: t.factorTimes(f(k), f(answer), f(n)),
              scene: {
                kind: "lines",
                lines: [[tok(k), sign("×"), tok(answer, "answer"), sign("="), tok(n)]],
              },
              mood: "happy",
            },
          ],
        };
      }
      return {
        method: "Multiplication and division as inverse operations",
        steps: [
          {
            say: t.divideNoneLeft(f(n), f(answer), f(k)),
            scene: {
              kind: "lines",
              lines: [[tok(n), sign("÷"), tok(answer, "answer"), sign("="), tok(k)]],
            },
            mood: "thinking",
          },
          {
            say: t.factorTimes(f(k), f(answer), f(n)),
            scene: {
              kind: "lines",
              lines: [[tok(k), sign("×"), tok(answer, "answer"), sign("="), tok(n)]],
            },
            mood: "happy",
          },
        ],
      };
    }

    case "add-fractions": {
      const { a, b, d } = facts;
      const sum = a + b;
      return {
        method: "Fraction bars (our explanation)",
        steps: [
          { say: t.barParts(f(d), m.fractionNames(d)), scene: { kind: "bar", d, a: 0, b: 0 } },
          { say: t.colourA(f(a), f(d)), scene: { kind: "bar", d, a, b: 0 } },
          { say: t.colourB(f(b), f(d)), scene: { kind: "bar", d, a, b }, mood: "thinking" },
          {
            say: t.fractionSum(f(a), f(b), f(sum), f(d)),
            scene: { kind: "bar", d, a, b },
            mood: "happy",
          },
          {
            say: t.sameBottom(f(d)),
            scene: {
              kind: "lines",
              lines: [
                [
                  { text: `${a}/${d}` },
                  sign("+"),
                  { text: `${b}/${d}` },
                  sign("="),
                  { text: `${sum}/${d}`, tone: "answer" },
                ],
              ],
            },
          },
        ],
      };
    }
  }
}
