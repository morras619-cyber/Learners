/**
 * Homework Helper (LE6.09, LE6.12, LE6.15): exact answers, an example with other numbers, hints
 * and marking for the kinds in kinds.ts. The example is taught with the app's own words and
 * pictures (the question templates' phrases, src/practice/tutor.ts and the picture kinds). The
 * child's own answer is never in an example's question, a hint or a reply.
 *
 * Pure: no database, nothing stored, never evidence about the child (LE6.16).
 */
import { compareFractions, formatFraction, frac, gcd, type Fraction } from "@/diagnosis/fractions";
import { messagesFor, type Messages } from "@/i18n";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { roundWordsFor } from "@/i18n/homework-round";
import { decimal, power, shortDecimal, signed } from "@/practice/maths/kit";
import { formatNumber as f, pick, randomInt, shuffle, type Rng } from "@/practice/numbers";
import { explain, type Step } from "@/practice/tutor";
import type { TutorLine } from "@/practice/template-kit";
import { FAMILIES, storySum, storySupport, support, YOUNG_LIMIT, type Family } from "./families";
import { solve, startHint, workedExample, type AnswerKind, type Exact } from "./help";
import {
  isMore,
  missingSentence,
  showAmount,
  showDecimal,
  showMore,
  STORY,
  TIMES,
  UNITS,
  writeMore,
  type Amount,
  type Decimal,
  type More,
} from "./kinds";
import { readHomework, samePlaces } from "./read";
import { leftToRight, sameStrength, showSteps, workOut, type Tok } from "./steps";

type Of<K extends More["kind"]> = Extract<More, { kind: K }>;

export const languageOf = (m: Messages) => (m === messagesFor("af") ? "af" : "en");

export function moreAnswerKind(s: More, grade: number): AnswerKind {
  switch (s.kind) {
    case "integer":
      return "integer";
    case "compare":
      return "compare";
    case "story":
      return "story";
    case "simplify":
      return "fraction";
    case "decimal-divide":
    case "round-decimal":
      return "decimal";
    // The kind of box must not tell the child whether the answer is a whole number. To a bigger
    // unit it may or may not be, so from the grade with decimal units the comma is always there;
    // before that, and for a whole number of a bigger unit (3 km), only whole answers exist. A
    // triangle's half always gets the comma.
    case "units":
      return s.a.places === 0 && (s.down || grade < FAMILIES["units-decimal"].fromGrade)
        ? "whole"
        : "decimal";
    case "area":
      return s.shape === "triangle" ? "decimal" : "whole";
    default:
      return "whole";
  }
}
const isWholeUnits = (s: Of<"units">) =>
  s.a.places === 0 && (s.down || s.a.units % 10 ** UNITS[s.pair].tens === 0);

export const perimeterSides = ({ shape, sides: [a, b, c] }: { shape: string; sides: number[] }) =>
  shape === "square" ? [a, a, a, a] : shape === "rectangle" ? [a, b, a, b] : [a, b, c];
const total = (ns: number[]) => ns.reduce((x, y) => x + y, 0);
const areaSides = ({ shape, sides }: Of<"area">) =>
  shape === "square" ? [sides[0], sides[0]] : sides;
const compareSign = (n: number) => (n < 0 ? "<" : n > 0 ? ">" : "=");

function signBetween(a: Amount, b: Amount): "<" | ">" | "=" {
  if (a.t === "fraction" && b.t === "fraction") return compareSign(compareFractions(a.f, b.f));
  const dec = (x: Amount): Decimal =>
    x.t === "decimal" ? x.d : { units: x.t === "whole" ? x.n : 0, places: 0 };
  const s = samePlaces(dec(a), dec(b));
  return compareSign(s.a - s.b);
}

/** Rounded to one unit, halves up, exactly. */
const nearest = (n: number, unit: number) => Math.floor((2 * n + unit) / (2 * unit)) * unit;

export function solveMore(s: More): Exact {
  const whole = (n: number): Exact => ({ kind: "whole", n });
  const dec = (units: number, places: number): Exact => ({ kind: "decimal", d: { units, places } });
  switch (s.kind) {
    case "steps": {
      const w = workOut(s.toks);
      if (!w.ok) throw new Error("homework: a sum that cannot be worked out");
      return whole(w.value);
    }
    case "missing": {
      const { op, box, known: k, c } = s;
      if (op === "+") return whole(c - k);
      if (op === "−") return whole(box === 0 ? c + k : k - c);
      if (op === "×") return whole(c / k);
      return whole(box === 0 ? c * k : k / c);
    }
    case "equivalent":
      return whole(s.missing === "top" ? (s.n * s.to) / s.d : (s.d * s.to) / s.n);
    case "compare":
      return { kind: "compare", sign: signBetween(s.a, s.b) };
    case "power":
      return whole(s.base ** s.exp);
    case "root":
      return whole(Math.round(s.cube ? Math.cbrt(s.n) : Math.sqrt(s.n)));
    case "integer":
      return { kind: "integer", n: s.op === "+" ? s.a + s.b : s.a - s.b };
    case "decimal-divide":
      return s.by >= 10
        ? dec(s.a.units, s.a.places + Math.log10(s.by))
        : dec(s.a.units / s.by, s.a.places);
    case "round":
      return whole(nearest(s.n, s.unit));
    case "round-decimal": {
      const cut = 10 ** (s.a.places - s.places);
      return dec(nearest(s.a.units, cut) / cut, s.places);
    }
    case "simplify": {
      const g = gcd(s.n, s.d);
      return { kind: "simplest", f: frac(s.n / g, s.d / g) };
    }
    case "units": {
      const { tens } = UNITS[s.pair];
      if (!s.down) {
        const d = { units: s.a.units, places: s.a.places + tens };
        return isWholeUnits(s) ? whole(s.a.units / 10 ** tens) : dec(d.units, d.places);
      }
      const units = s.a.units * 10 ** Math.max(0, tens - s.a.places);
      return isWholeUnits(s) ? whole(units) : dec(units, Math.max(0, s.a.places - tens));
    }
    case "time":
      return whole(s.n * TIMES[s.pair].per);
    case "perimeter":
      return whole(total(perimeterSides(s)));
    case "area": {
      const [l, b] = areaSides(s);
      return s.shape === "triangle" ? dec(l * b * 5, 1) : whole(l * b);
    }
    case "volume":
      return whole(s.sides[0] * s.sides[1] * s.sides[2]);
    case "hcf":
      return whole(gcd(s.a, s.b));
    case "lcm":
      return whole((s.a * s.b) / gcd(s.a, s.b));
    case "story":
      return { kind: "story", sign: STORY[s.story].sign, inner: solve(storySum(s)) };
  }
}

// ---------------------------------------------------------------------------------------------
// The example: the same kind of question, other numbers

const size = (n: number) => String(Math.abs(n)).length;
/** A number with as many digits, at least `low`. */
const like = (rng: Rng, n: number, low = 1) =>
  randomInt(rng, Math.max(low, size(n) === 1 ? 1 : 10 ** (size(n) - 1)), 10 ** size(n) - 1);
const likeDecimal = (rng: Rng, d: Decimal): Decimal => {
  const units = like(rng, d.units, 2);
  return { units: d.places > 0 && units % 10 === 0 ? units + 1 : units, places: d.places };
};

/** Other numbers in the same places of a sum with steps, so that every share comes out whole. */
function otherSteps(rng: Rng, own: readonly Tok[], small: boolean): Tok[] {
  const toks = own.map((t) =>
    typeof t === "number" ? (small ? randomInt(rng, 2, 9) : like(rng, t, 2)) : t,
  );
  for (let i = 0; i < toks.length; i++) {
    if (typeof toks[i] !== "number" || toks[i - 1] === "÷") continue;
    // Everything this number is shared by, one after the other: 64 ÷ 8 ÷ 4.
    let by = 1;
    for (let at = i + 1; toks[at] === "÷";) {
      const next = toks[at + 1];
      const end = next === "(" ? toks.indexOf(")", at) : at + 1;
      const w = workOut(next === "(" ? toks.slice(at + 2, end) : [next]);
      by *= w.ok ? w.value : 0;
      at = end + 1;
    }
    if (by < 2) continue;
    const most = Math.max(small ? 9 : 2, Math.floor((10 ** size(own[i] as number) - 1) / by));
    toks[i] = by * randomInt(rng, 2, Math.min(most, 99));
  }
  return toks;
}

/** One try at other numbers for the child's kind of question; null when the try does not fit. */
function make(s: Exclude<More, { kind: "story" }>, grade: number, rng: Rng, late: boolean) {
  const limit = YOUNG_LIMIT[grade] ?? 9_999_999;
  switch (s.kind) {
    case "steps": {
      const toks = otherSteps(rng, s.toks, late);
      const w = workOut(toks);
      return w.ok && w.steps.every((x) => x.value <= 9_999_999) ? { ...s, toks } : null;
    }
    case "missing": {
      const { n: ans } = solveMore(s) as { n: number };
      // Late: small numbers, for a question at the very edge of what the grade does.
      const near = (n: number, low = 2) => (late ? randomInt(rng, 2, 9) : like(rng, n, low));
      const x = near(ans);
      const k = near(s.known);
      const c = near(s.c, s.op === "−" ? 1 : 2);
      const o =
        s.op === "+"
          ? { known: k, c: k + x, most: k + x }
          : s.op === "×"
            ? { known: k, c: k * x, most: k * x }
            : s.box === 0
              ? { known: k, c, most: s.op === "−" ? c + k : c * k }
              : s.op === "÷"
                ? { known: x * c, c, most: x * c }
                : { known: k, c: k - x, most: k };
      return o.most <= limit && o.c > 0 ? { ...s, known: o.known, c: o.c } : null;
    }
    case "equivalent": {
      const d = randomInt(rng, 2, 6);
      const n = randomInt(rng, 1, d - 1);
      const k = randomInt(rng, 2, 4);
      const up = s.to > (s.missing === "top" ? s.d : s.n);
      const from = up ? { n, d } : { n: n * k, d: d * k };
      const other = up ? { n: n * k, d: d * k } : { n, d };
      return { ...s, ...from, to: s.missing === "top" ? other.d : other.n };
    }
    case "compare": {
      if (s.a.t === "fraction" && s.b.t === "fraction") {
        const [x, y] = [s.a.f, s.b.f];
        const d1 = randomInt(rng, 2, 6);
        const d2 =
          x.d === y.d
            ? d1
            : x.d % y.d === 0 || y.d % x.d === 0
              ? d1 * randomInt(rng, 2, 2)
              : randomInt(rng, 2, 8);
        const unit = x.n === 1 && y.n === 1 && x.d !== y.d;
        const top = (d: number) => (unit ? 1 : randomInt(rng, 1, d - 1));
        const pair = shuffle(rng, [frac(top(d1), d1), frac(top(d2), d2)]);
        if (compareFractions(pair[0], pair[1]) === 0) return null;
        const [a, b] = pair.map((x): Amount => ({ t: "fraction", f: x }));
        return { ...s, a, b };
      }
      const other = (x: Amount): Amount =>
        x.t === "decimal"
          ? { t: "decimal", d: likeDecimal(rng, x.d) }
          : { t: "whole", n: like(rng, x.t === "whole" ? Math.min(x.n, limit - 1) : 1) };
      const [a, b] = [other(s.a), other(s.b)];
      const big = Math.max(...[a, b].map((x) => (x.t === "whole" ? x.n : 0)));
      return signBetween(a, b) === "=" || big > limit ? null : { ...s, a, b };
    }
    case "power":
      return { ...s, base: randomInt(rng, 2, s.exp === 2 ? 12 : s.exp === 3 ? 6 : 5) };
    case "root": {
      const b = randomInt(rng, 2, s.cube ? 6 : 12);
      return { ...s, n: b ** (s.cube ? 3 : 2) };
    }
    case "integer": {
      const other = (n: number) => (n < 0 ? -1 : 1) * randomInt(rng, 1, size(n) === 1 ? 9 : 40);
      const o = { ...s, a: other(s.a), b: other(s.b) };
      const below = (x: Of<"integer">) => (solveMore(x) as { n: number }).n < 0;
      // 3 − 7 goes below 0: so must an example with no minus sign in front.
      return s.a >= 0 && s.b >= 0 && !below(o) ? null : o;
    }
    case "decimal-divide": {
      if (s.by >= 10) return { ...s, a: likeDecimal(rng, s.a) };
      const by = randomInt(rng, 2, 9);
      const q = likeDecimal(rng, {
        units: Math.max(1, s.a.units / s.by),
        places: s.a.places,
      }).units;
      return { ...s, by, a: { units: q * by, places: s.a.places } };
    }
    case "round": {
      // Late: a number like 85 to the nearest 1 000 always gives 0, so take bigger ones.
      const n = late ? randomInt(rng, 1, 9 * s.unit) : like(rng, s.n, 1);
      return n % s.unit === 0 ? null : { ...s, n };
    }
    case "round-decimal":
      return { ...s, a: likeDecimal(rng, s.a) };
    case "simplify": {
      const d = randomInt(rng, 2, 9);
      const n = randomInt(rng, 1, d - 1);
      const k = randomInt(rng, 2, 5);
      return gcd(n, d) === 1 ? { ...s, n: n * k, d: d * k } : null;
    }
    case "units": {
      const per = 10 ** UNITS[s.pair].tens;
      if (isWholeUnits(s)) {
        const big = randomInt(rng, 2, 20);
        return { ...s, a: { units: s.down ? big : big * per, places: 0 } };
      }
      const units = like(rng, Math.max(s.a.units, 11), 11);
      if (units % 10 === 0 && s.a.places > 0) return null;
      const o = { ...s, a: { units, places: s.a.places } };
      return isWholeUnits(o) ? null : o;
    }
    case "time":
      return { ...s, n: randomInt(rng, 2, 9) };
    case "perimeter":
    case "area": {
      const side = () => randomInt(rng, 2, grade <= 4 ? 12 : 20);
      const sides = s.sides.map(side);
      if (sides.length === 3 && 2 * Math.max(...sides) >= total(sides)) return null;
      if (s.shape === "rectangle") sides.sort((x, y) => y - x);
      // Half of an even number first; the child's own may have a half in it.
      if (s.kind === "area" && s.shape === "triangle" && (sides[0] * sides[1]) % 2) return null;
      return { ...s, sides };
    }
    case "volume":
      return { ...s, sides: s.sides.map(() => randomInt(rng, 2, 10)).sort((x, y) => y - x) };
    case "hcf":
    case "lcm": {
      const g = randomInt(rng, 2, 6);
      const [x, y] = [randomInt(rng, 1, 6), randomInt(rng, 1, 6)];
      return x === y ? null : { ...s, a: g * x, b: g * y };
    }
  }
}

const same = (a: Exact, b: Exact) => JSON.stringify(a) === JSON.stringify(b);
const plain = (s: More) => showMore(s, "en").replace(/[\s\u00a0]/g, "");
/** Two pairs to compare with the same two values, whichever comes first: 1/2, 1/4 and 1/4, 2/4. */
const samePair = (x: Of<"compare">, y: Of<"compare">) => {
  const eq = (a: Amount, b: Amount) => signBetween(a, b) === "=";
  return (eq(x.a, y.a) && eq(x.b, y.b)) || (eq(x.a, y.b) && eq(x.b, y.a));
};

/** Other numbers for the same kind, in the grade's range, and never with the child's own answer. */
function otherNumbers(
  own: Exclude<More, { kind: "story" }>,
  family: Family,
  grade: number,
  rng: Rng,
): More {
  for (let i = 0; i < 6000; i++) {
    const s = make(own, grade, rng, i > 3000) as More | null;
    if (!s || plain(s) === plain(own)) continue;
    if (s.kind === "compare" && own.kind === "compare" && samePair(s, own)) continue;
    const ok = support(s, grade);
    if (!ok.ok || ok.family !== family) continue;
    // The child may do these numbers next (freshSum), so they must be numbers we can read.
    if (!readHomework(writeMore(s), grade).ok) continue;
    // < > = has only three answers, so another answer is not asked for there.
    if (own.kind === "compare" || !same(solveMore(s), solveMore(own))) return s;
  }
  throw new Error("homework: no example numbers found");
}

const padded = (d: Decimal, places: number) => decimal(d.units * 10 ** (places - d.places), places);

/** The worked steps for an example (never for the child's own numbers). */
function stepsFor(s: Exclude<More, { kind: "story" }>, m: Messages): Step[] {
  const k = homeworkKindsFor(languageOf(m));
  const q = m.mq;
  const why = roundWordsFor(languageOf(m)).why;
  const line = (say: string, show?: string): TutorLine => (show ? { say, show } : { say });
  const steps = (...lines: TutorLine[]) => explain({ kind: "steps", steps: lines }, m).steps;
  switch (s.kind) {
    case "steps": {
      const w = workOut(s.toks);
      if (!w.ok) return [];
      return steps(
        line(q.orderOpsRule, showSteps(s.toks)),
        ...(sameStrength(s.toks) ? [line(k.leftToRight)] : []),
        ...w.steps.map((x, i) =>
          line(
            i === 0 ? q.doFirst : k.thenDo,
            `${f(x.a)} ${x.sign} ${f(x.b)} = ${f(x.value)}${x.rest.length > 1 ? `\n${showSteps(x.rest)}` : ""}`,
          ),
        ),
        line(q.isAnswer(f(w.value)), `${showSteps(s.toks)} = ${f(w.value)}`),
      );
    }
    case "missing": {
      const ans = (solveMore(s) as { n: number }).n;
      if (s.op === "+") return explain({ kind: "missing-addend", a: s.known, total: s.c }, m).steps;
      const [a, b] = [f(s.known), f(s.c)];
      const back =
        s.op === "×"
          ? `${b} ÷ ${a}`
          : s.box === 0
            ? `${b} ${s.op === "−" ? "+" : "×"} ${a}`
            : `${a} ${s.op} ${b}`;
      return steps(
        line(
          s.box === 1 && s.op !== "×" ? (s.op === "−" ? k.undoTaken : k.undoShared) : q.useInverse,
          missingSentence(s),
        ),
        line(q.isAnswer(f(ans)), `${back} = ${f(ans)}`),
        line(q.checkSentence(missingSentence(s, f(ans)))),
      );
    }
    case "equivalent": {
      const ans = (solveMore(s) as { n: number }).n;
      const other = s.missing === "top" ? { n: ans, d: s.to } : { n: s.to, d: ans };
      const eq = `${s.n}/${s.d} = ${other.n}/${other.d}`;
      if (other.d > s.d) {
        const by = other.d / s.d;
        const anim = { kind: "equivalent", n: s.n, d: s.d, k: by, missing: s.missing } as const;
        return steps(
          { ...line(q.equivalentIdea), anim: { ...anim, phase: 1 } },
          {
            ...line(
              q.equivalentStep(f(by), eq),
              `${s.n} × ${by} = ${other.n}\n${s.d} × ${by} = ${other.d}`,
            ),
            anim: { ...anim, phase: 2 },
          },
        );
      }
      const by = s.d / other.d;
      return steps(
        {
          say: q.commonFactor(f(by)),
          visual: { kind: "fractionStrips", strips: [{ n: s.n, d: s.d }] },
        },
        line(why.biggerParts(f(by))),
        line(q.simplifyStep(f(by), eq), `${s.n} ÷ ${by} = ${other.n}\n${s.d} ÷ ${by} = ${other.d}`),
      );
    }
    case "compare": {
      const sign = signBetween(s.a, s.b);
      const last = line(
        q.signStep(showAmount(s.a), sign, showAmount(s.b)),
        `${showAmount(s.a)} ${sign} ${showAmount(s.b)}`,
      );
      if (s.a.t === "whole" && s.b.t === "whole")
        return [
          ...explain({ kind: "compare-numbers", a: s.a.n, b: s.b.n, bigger: true }, m).steps,
          ...steps(line(q.signMeaning), last),
        ];
      if (s.a.t === "fraction" && s.b.t === "fraction") {
        const [a, b] = [s.a.f, s.b.f];
        const big = sign === ">" ? a : b;
        const common = (a.d * b.d) / gcd(a.d, b.d);
        const over = (x: Fraction) => formatFraction(frac((x.n * common) / x.d, common));
        const rewrite = [a, b]
          .filter((x) => x.d !== common)
          .map((x) => `${formatFraction(x)} = ${over(x)}`)
          .join(", ");
        const why =
          a.d === b.d
            ? q.sameBottomStep(formatFraction(big))
            : a.n === 1 && b.n === 1
              ? q.unitFractionStep(formatFraction(big))
              : q.commonBottomWorked(f(common), rewrite, over(big), formatFraction(big));
        return steps(
          {
            say: q.compareStrips,
            visual: { kind: "fractionStrips", strips: [a, b].map(({ n, d }) => ({ n, d })) },
          },
          line(why),
          line(q.signMeaning),
          last,
        );
      }
      const d = (x: Amount): Decimal =>
        x.t === "decimal" ? x.d : { units: x.t === "whole" ? x.n : 0, places: 0 };
      const places = Math.max(d(s.a).places, d(s.b).places);
      return steps(
        line(k.samePlaces, `${padded(d(s.a), places)}\n${padded(d(s.b), places)}`),
        line(q.signMeaning),
        last,
      );
    }
    case "power":
    case "root": {
      const value = s.kind === "power" ? s.base ** s.exp : s.n;
      const base = s.kind === "power" ? s.base : (solveMore(s) as { n: number }).n;
      const exp = s.kind === "power" ? s.exp : s.cube ? 3 : 2;
      const product = Array.from({ length: exp }, () => f(base)).join(" × ");
      const idea =
        s.kind === "root"
          ? q.rootMeaning(s.cube)
          : exp <= 3
            ? q.powerMeaning(exp === 3)
            : q.exponentStep(f(base), f(exp));
      return steps(
        line(idea, showMore(s, "en")),
        line(q.powerStep(product, f(value)), `${product} = ${f(value)}`),
        line(
          q.isAnswer(f(s.kind === "power" ? value : base)),
          s.kind === "power"
            ? `${power(f(base), exp)} = ${f(value)}`
            : `${showMore(s, "en")} = ${f(base)}`,
        ),
      );
    }
    case "integer": {
      const ans = (solveMore(s) as { n: number }).n;
      const right = s.op === "+" ? s.b >= 0 : s.b < 0;
      return steps(
        line(q.startAt(signed(s.a))),
        line(
          q.integerStep(signed(s.a), right, f(Math.abs(s.b)), signed(ans)),
          `${showMore(s, "en")} = ${signed(ans)}`,
        ),
      );
    }
    case "decimal-divide": {
      const { d } = solveMore(s) as { d: Decimal };
      const ans = shortDecimal(d.units, d.places);
      const show = `${showDecimal(s.a)} ÷ ${f(s.by)} = ${ans}`;
      return s.by >= 10
        ? steps(line(q.digitsRight(f(Math.log10(s.by)))), line(q.isAnswer(ans), show))
        : steps(
            line(
              q.workWithoutComma(f(s.a.places)),
              `${f(s.a.units)} ÷ ${f(s.by)} = ${f(s.a.units / s.by)}`,
            ),
            line(q.isAnswer(ans), show),
          );
    }
    case "round": {
      const below = Math.floor(s.n / s.unit) * s.unit;
      return explain({ kind: "round-off", n: s.n, unit: s.unit, below, above: below + s.unit }, m)
        .steps;
    }
    case "round-decimal": {
      const { d } = solveMore(s) as { d: Decimal };
      return steps(
        line(q.roundDecimalStep, showDecimal(s.a)),
        line(
          q.isAnswer(decimal(d.units, d.places)),
          `${showDecimal(s.a)} ≈ ${decimal(d.units, d.places)}`,
        ),
      );
    }
    case "simplify": {
      const by = gcd(s.n, s.d);
      const [n, d] = [s.n / by, s.d / by];
      return steps(
        {
          say: q.commonFactor(f(by)),
          visual: { kind: "fractionStrips", strips: [{ n: s.n, d: s.d }] },
        },
        line(why.biggerParts(f(by))),
        line(
          q.simplifyStep(f(by), `${s.n}/${s.d} = ${n}/${d}`),
          `${s.n} ÷ ${by} = ${n}\n${s.d} ÷ ${by} = ${d}`,
        ),
      );
    }
    case "units": {
      const { big, small, tens } = UNITS[s.pair];
      const per = f(10 ** tens);
      const x = solveMore(s);
      const ans =
        x.kind === "decimal" ? shortDecimal(x.d.units, x.d.places) : f((x as { n: number }).n);
      const work = `${showDecimal(s.a)} ${s.down ? "×" : "÷"} ${per} = ${ans}`;
      return steps(
        line(s.down ? k.toSmall : k.toBig, k.oneIs(big, `${per} ${small}`)),
        line(q.unitStep(`1 ${big}`, `${per} ${small}`, work), work),
      );
    }
    case "time": {
      const { small, per } = TIMES[s.pair];
      const work = `${f(s.n)} × ${f(per)} = ${f(s.n * per)}`;
      return steps(
        line(k.toSmall, k.oneIs(k.oneTime[s.pair], `${f(per)} ${q.timeUnit(small)}`)),
        line(q.unitStep(`1 ${k.oneTime[s.pair]}`, `${f(per)} ${q.timeUnit(small)}`, work), work),
      );
    }
    case "perimeter": {
      const sides = perimeterSides(s);
      const work = `${sides.map(f).join(" + ")} = ${f(total(sides))}`;
      const shape = s.shape === "triangle" ? "scaleneTriangle" : s.shape;
      const idea =
        s.shape === "square" ? k.sidesSquare : s.shape === "rectangle" ? k.sidesRectangle : "";
      return steps(
        { say: q.perimeterMeaning, visual: { kind: "shape", shape, sideLabels: sides.map(f) } },
        ...(idea ? [line(idea)] : []),
        line(q.perimeterStep(work), work),
      );
    }
    case "area": {
      const [l, b] = areaSides(s);
      const triangle = s.shape === "triangle";
      const area = f(triangle ? (l * b) / 2 : l * b);
      const work = `${triangle ? "½ × " : ""}${f(l)} × ${f(b)} = ${area}`;
      const shape = s.shape === "triangle" ? "rightTriangle" : s.shape;
      return steps(
        {
          say: triangle ? q.triangleRule : q.rectangleRule,
          visual: { kind: "shape", shape, sideLabels: [f(l), f(b)] },
        },
        line(q.areaStep(work), work),
      );
    }
    case "volume": {
      const [l, w, h] = s.sides;
      const work = `${s.sides.map(f).join(" × ")} = ${f(l * w * h)}`;
      return steps(
        { say: q.volumeRule, visual: { kind: "cuboid", l, w, h, cubes: false } },
        line(why.layer(`${f(l)} × ${f(w)} = ${f(l * w)}`), `${f(l)} × ${f(w)} = ${f(l * w)}`),
        line(why.layers(f(h), `${f(h)} × ${f(l * w)} = ${f(l * w * h)}`)),
        line(q.volumeStep(work), work),
      );
    }
    case "hcf":
    case "lcm": {
      const hcf = s.kind === "hcf";
      const ans = (solveMore(s) as { n: number }).n;
      const list = (n: number) =>
        hcf
          ? Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0)
          : Array.from({ length: Math.min(8, ans / n + 1) }, (_, i) => n * (i + 1));
      const say = hcf ? q.listFactors : q.listMultiples;
      return steps(
        line(hcf ? why.factor : why.multiple),
        line(say(f(s.a)), list(s.a).map(f).join(", ")),
        line(say(f(s.b)), list(s.b).map(f).join(", ")),
        line(q.lcmHcfStep(hcf, f(ans))),
      );
    }
  }
}

const onlySum = (prompt: string) => prompt.replace(/^\D+|\D+$/g, "");

/** A word sum: the plain sum's own example, inside a story of the same kind. */
function storyExample(
  s: Of<"story">,
  grade: number,
  rng: Rng,
  m: Messages,
): { prompt: string; steps: Step[]; sum: More } {
  const k = homeworkKindsFor(languageOf(m));
  const inner = storySum(s);
  const fits = storySupport(s, grade);
  if (!fits.ok) throw new Error("homework: no example for this story");
  for (let i = 0; ; i++) {
    const ex = workedExample(inner, fits.family, grade, rng, m);
    const read = readHomework(onlySum(ex.prompt));
    if (!read.ok || isMore(read.sum) || !("a" in read.sum) || typeof read.sum.a !== "number")
      continue;
    const { a, b } = read.sum as { a: number; b: number };
    // "1 bags" and "0 sweets" read strangely; small sums may have nothing else.
    if (i < 60 && Math.min(a, b) < 2) continue;
    const [who, other] = shuffle(rng, m.mq.names);
    const things = pick(rng, m.mq.storyThings);
    const [x, y] = [f(a), f(b)];
    const { sign, find } = STORY[s.story];
    const left = sign === "÷" ? ` ${k.anyLeft}` : "";
    const prompt = {
      join: () => m.mq.storyAdd(who, x, y, things),
      take: () => m.mq.storySub(who, x, y, things),
      more: () => k.storyMore(who, x, other, y, things),
      groups: () => m.mq.storyTimes(x, y, things),
      share: () => m.mq.storyShare(x, things, y) + left,
      pack: () => k.storyPack(x, things, y) + left,
    }[s.story]();
    const w = k.story[s.story];
    const idea =
      s.story === "more"
        ? k.happensMore
        : s.story === "pack"
          ? k.happensPack
          : m.mq.whatHappens(sign);
    const lines: TutorLine[] = [
      { say: k.weKnow(`${w.a}: ${x}`, `${w.b}: ${y}`), show: `${x}\n${y}` },
      {
        say: k.weFind(k.find[find]),
        ...(sign === "−" ? { visual: { kind: "barModel", part: b, total: a } } : {}),
      },
      { say: idea, show: `${x} ${sign} ${y}` },
    ];
    return {
      prompt,
      steps: [...explain({ kind: "steps", steps: lines }, m).steps, ...ex.steps],
      sum: { ...s, a, b },
    };
  }
}

/**
 * A long line of numbers (a list of multiples, a sum of millions) may go on to a second line on a
 * small phone, between two numbers and never inside one.
 */
const fitted = (steps: Step[]): Step[] =>
  steps.map((s) =>
    s.scene.kind === "lines"
      ? {
          ...s,
          scene: {
            ...s.scene,
            lines: s.scene.lines.map((line) =>
              line.length === 1 && line[0].text.length > 22
                ? line[0].text.split(" ").map((text) => ({ ...line[0], text }))
                : line,
            ),
          },
        }
      : s,
  );

export function exampleMore(own: More, family: Family, grade: number, rng: Rng, m: Messages) {
  if (own.kind === "story") {
    const ex = storyExample(own, grade, rng, m);
    return { ...ex, steps: fitted(ex.steps) };
  }
  const sum = otherNumbers(own, family, grade, rng) as Exclude<More, { kind: "story" }>;
  return {
    prompt: showMore(sum, languageOf(m)),
    steps: fitted(stepsFor(sum, m)),
    sum: sum as More,
  };
}

// ---------------------------------------------------------------------------------------------
// What a wrong answer shows for certain, and how to start the child's own question

export type MoreHint =
  | "order"
  | "opposite"
  | "nearer"
  | "times_itself"
  | "half"
  | "around"
  | "both_lists"
  | "same_times"
  | "unit";

/** `n`: the whole number the child gave, already known to be wrong. */
export function hintMore(s: More, n: number): MoreHint | null {
  switch (s.kind) {
    case "steps":
      return n === leftToRight(s.toks) ? "order" : null;
    case "missing":
      return "opposite";
    case "equivalent": {
      const from = s.missing === "top" ? s.d : s.n;
      const other = s.missing === "top" ? s.n : s.d;
      return n === other + (s.to - from) || n === other ? "same_times" : null;
    }
    case "round": {
      const below = Math.floor(s.n / s.unit) * s.unit;
      return n === below || n === below + s.unit ? "nearer" : null;
    }
    case "power":
      return n === s.base * s.exp ? "times_itself" : null;
    case "root":
      return n === s.n / (s.cube ? 3 : 2) ? "times_itself" : null;
    case "area":
      return n === total(perimeterSides({ shape: s.shape, sides: s.sides })) ? "around" : null;
    case "perimeter":
      return s.shape !== "triangle" && n === s.sides[0] * (s.sides[1] ?? s.sides[0])
        ? "around"
        : null;
    case "hcf":
    case "lcm":
      return n === (s.a * s.b) / gcd(s.a, s.b) || n === gcd(s.a, s.b) ? "both_lists" : null;
    case "units":
    case "time":
      return n === (s.kind === "time" ? s.n : s.a.units) ? "unit" : null;
    default:
      return null;
  }
}

export function startMore(s: More, m: Messages): { say: string; show?: string } {
  const k = homeworkKindsFor(languageOf(m));
  const q = m.mq;
  switch (s.kind) {
    case "steps": {
      const w = workOut(s.toks);
      const first = w.ok ? w.steps[0] : null;
      return { say: k.startWith(first ? `${f(first.a)} ${first.sign} ${f(first.b)}` : "") };
    }
    case "missing":
      if (s.op === "+") return { say: m.tutor.missingStart(f(s.known), f(s.c)) };
      if (s.box === 1 && s.op === "−") return { say: k.undoTaken };
      if (s.box === 1 && s.op === "÷") return { say: k.undoShared };
      return { say: k.undo(s.op) };
    case "equivalent":
      return { say: k.whatTimes(f(s.missing === "top" ? s.d : s.n), f(s.to)) };
    case "compare":
      if (s.a.t === "fraction") return { say: k.compareIdea };
      return s.a.t === "decimal" || s.b.t === "decimal"
        ? { say: k.samePlaces }
        : { say: m.tutor.lineUp() };
    case "power":
      return { say: k.timesItself(f(s.base), f(s.exp)) };
    case "root":
      return { say: q.rootMeaning(s.cube) };
    case "integer":
      return { say: q.startAt(signed(s.a)) };
    case "decimal-divide":
      return {
        say: s.by >= 10 ? q.digitsRight(f(Math.log10(s.by))) : q.workWithoutComma(f(s.a.places)),
      };
    case "round":
      return { say: k.between(f(s.unit), f(s.n)) };
    case "round-decimal":
      return { say: q.roundDecimalStep };
    case "simplify":
      return { say: k.bothDivide };
    case "units":
    case "time": {
      const time = s.kind === "time";
      const u = time ? TIMES[s.pair] : UNITS[s.pair];
      const per = "per" in u ? u.per : 10 ** u.tens;
      const say = time || s.down ? k.toSmall : k.toBig;
      const x = solveMore(s);
      // "1 kg = 1 000 g" is itself the answer to "1 kg = □ g", so then it is left out.
      const gives =
        x.kind === "whole"
          ? x.n === per || x.n === 1
          : x.kind === "decimal" && [per, 1].some((n) => x.d.units === n * 10 ** x.d.places);
      const show = k.oneIs(
        time ? k.oneTime[s.pair] : u.big,
        `${f(per)} ${time ? q.timeUnit(u.small) : u.small}`,
      );
      return gives ? { say } : { say, show };
    }
    case "perimeter":
      return {
        say: `${q.perimeterMeaning}${s.shape === "square" ? ` ${k.sidesSquare}` : s.shape === "rectangle" ? ` ${k.sidesRectangle}` : ""}`,
      };
    case "area":
      return { say: s.shape === "triangle" ? q.triangleRule : q.rectangleRule };
    case "volume":
      return { say: q.volumeRule };
    case "hcf":
    case "lcm":
      return { say: k.listBoth(s.kind === "hcf", f(s.a), f(s.b)) };
    case "story": {
      // The sum itself is picked by now; only how to work it out.
      const inner = storySum(s);
      const kind = { add: "add", subtract: "subtract", multiply: "multiply", divide: "divide" }[
        inner.kind
      ] as Family;
      return startHint(inner, kind, m);
    }
  }
}
