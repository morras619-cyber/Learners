/**
 * Homework Helper (LE6.03, LE6.20): the kinds of question added after the plain sums (read.ts has
 * those). Each is a set of numbers, never words the child typed. `write` gives the text the server
 * reads again (readHomework), so every step of the helper starts from the same checked text.
 */
import type { Fraction } from "@/diagnosis/fractions";
import { formatFraction } from "@/diagnosis/fractions";
import { messagesFor } from "@/i18n";
import { homeworkKindsFor, type HomeworkKindWords } from "@/i18n/homework-kinds";
import { decimal, power, signed } from "@/practice/maths/kit";
import { formatNumber as f } from "@/practice/numbers";
import { showSteps, type StepSign, type Tok } from "./steps";

/** A decimal without rounding errors: 3,25 is { units: 325, places: 2 }. */
export type Decimal = { units: number; places: number };
export type Amount =
  { t: "whole"; n: number } | { t: "fraction"; f: Fraction } | { t: "decimal"; d: Decimal };

/** What happens in a word sum, as the child picks it. */
export const STORIES = ["join", "take", "more", "groups", "share", "pack"] as const;
export type Story = (typeof STORIES)[number];
/** What must be found, as the child picks it. Each kind of story has one question that fits. */
export const FINDS = ["altogether", "left", "more", "each", "groups"] as const;
export type Find = (typeof FINDS)[number];
export const STORY: Record<Story, { sign: StepSign; find: Find }> = {
  join: { sign: "+", find: "altogether" },
  take: { sign: "−", find: "left" },
  more: { sign: "−", find: "more" },
  groups: { sign: "×", find: "altogether" },
  share: { sign: "÷", find: "each" },
  pack: { sign: "÷", find: "groups" },
};

/** Units: how many of the small one make one big one (the app's own list, measurement.ts). */
export const UNITS = {
  "cm-mm": { big: "cm", small: "mm", tens: 1 },
  "m-cm": { big: "m", small: "cm", tens: 2 },
  "km-m": { big: "km", small: "m", tens: 3 },
  "kg-g": { big: "kg", small: "g", tens: 3 },
  "l-ml": { big: "ℓ", small: "mℓ", tens: 3 },
  "kl-l": { big: "kℓ", small: "ℓ", tens: 3 },
} as const;
export type UnitPair = keyof typeof UNITS;
export const TIMES = {
  "week-day": { big: "weeks", small: "days", per: 7 },
  "min-s": { big: "minutes", small: "seconds", per: 60 },
  "h-min": { big: "hours", small: "minutes", per: 60 },
  "day-h": { big: "days", small: "hours", per: 24 },
  "year-month": { big: "years", small: "months", per: 12 },
} as const;
export type TimePair = keyof typeof TIMES;

export type Shape = "square" | "rectangle" | "triangle";

export type More =
  | { kind: "steps"; toks: Tok[] }
  /** known and □ on the left (`box` 0: □ first), c on the right. */
  | { kind: "missing"; op: StepSign; box: 0 | 1; known: number; c: number }
  /** n/d = □/to (top) or n/d = to/□ (bottom). */
  | { kind: "equivalent"; n: number; d: number; to: number; missing: "top" | "bottom" }
  | { kind: "compare"; a: Amount; b: Amount }
  | { kind: "power"; base: number; exp: number }
  | { kind: "root"; cube: boolean; n: number }
  | { kind: "integer"; op: "+" | "−"; a: number; b: number }
  | { kind: "decimal-divide"; a: Decimal; by: number }
  | { kind: "round"; n: number; unit: 10 | 100 | 1000 }
  | { kind: "round-decimal"; a: Decimal; places: 1 | 2 }
  | { kind: "simplify"; n: number; d: number }
  /** `down`: from the big unit to the small one. */
  | { kind: "units"; a: Decimal; pair: UnitPair; down: boolean }
  | { kind: "time"; n: number; pair: TimePair }
  | { kind: "perimeter"; shape: Shape; sides: number[] }
  | { kind: "area"; shape: Shape; sides: number[] }
  | { kind: "volume"; sides: number[] }
  | { kind: "hcf" | "lcm"; a: number; b: number }
  | { kind: "story"; story: Story; a: number; b: number };

export const MORE_KINDS: ReadonlySet<string> = new Set<More["kind"]>([
  "steps",
  "missing",
  "equivalent",
  "compare",
  "power",
  "root",
  "integer",
  "decimal-divide",
  "round",
  "round-decimal",
  "simplify",
  "units",
  "time",
  "perimeter",
  "area",
  "volume",
  "hcf",
  "lcm",
  "story",
]);
export const isMore = (s: { kind: string }): s is More => MORE_KINDS.has(s.kind);

export const showDecimal = (d: Decimal) => decimal(d.units, d.places);
export const showAmount = (x: Amount) =>
  x.t === "whole" ? f(x.n) : x.t === "fraction" ? formatFraction(x.f) : showDecimal(x.d);

export const missingSentence = (s: Extract<More, { kind: "missing" }>, box = "□") =>
  `${s.box === 0 ? `${box} ${s.op} ${f(s.known)}` : `${f(s.known)} ${s.op} ${box}`} = ${f(s.c)}`;

/** The names of a shape's measurements, in the order the child fills them in. */
export function sideNames(s: { kind: string; shape?: Shape }, k: HomeworkKindWords): string[] {
  const f = k.field;
  if (s.kind === "volume") return [f.length, f.breadth, f.height];
  if (s.shape === "square") return [f.side];
  if (s.shape === "rectangle") return [f.length, f.breadth];
  return s.kind === "area" ? [f.base, f.height] : [f.side1, f.side2, f.side3];
}
const sideLines = (s: { kind: string; shape?: Shape; sides: number[] }, k: HomeworkKindWords) =>
  sideNames(s, k).map((name, i) => `${name}: ${f(s.sides[i])}`);

/** The question as we read it, for the child to say yes to. */
export function showMore(s: More, language: string): string {
  const m = messagesFor(language);
  const k = homeworkKindsFor(language);
  switch (s.kind) {
    case "steps":
      return showSteps(s.toks);
    case "missing":
      return missingSentence(s);
    case "equivalent":
      return `${s.n}/${s.d} = ${s.missing === "top" ? `□/${s.to}` : `${s.to}/□`}`;
    case "compare":
      return `${showAmount(s.a)} □ ${showAmount(s.b)}`;
    case "power":
      return power(f(s.base), s.exp);
    case "root":
      return `${s.cube ? "∛" : "√"}${f(s.n)}`;
    case "integer":
      return `${signed(s.a)} ${s.op} ${s.b < 0 ? `(${signed(s.b)})` : f(s.b)}`;
    case "decimal-divide":
      return `${showDecimal(s.a)} ÷ ${f(s.by)}`;
    case "round":
      return m.q.roundOff(f(s.n), f(s.unit));
    case "round-decimal":
      return m.mq.roundDecimal(showDecimal(s.a), m.mq.decimalPlaces(s.places));
    case "simplify":
      return m.mq.simplest(`${s.n}/${s.d}`);
    case "units": {
      const u = UNITS[s.pair];
      return `${showDecimal(s.a)} ${s.down ? u.big : u.small} = □ ${s.down ? u.small : u.big}`;
    }
    case "time": {
      const u = TIMES[s.pair];
      return m.mq.howManyIn(m.mq.timeUnit(u.small), f(s.n), m.mq.timeUnit(u.big));
    }
    case "perimeter":
      return [k.shape[s.shape], ...sideLines(s, k), k.perimeterAsk].join("\n");
    case "area":
      return [k.shape[s.shape], ...sideLines(s, k), k.areaAsk].join("\n");
    case "volume":
      return [k.box, ...sideLines(s, k), k.volumeAsk].join("\n");
    case "hcf":
      return m.mq.hcfOf(f(s.a), f(s.b));
    case "lcm":
      return m.mq.lcmOf(f(s.a), f(s.b));
    case "story": {
      const w = k.story[s.story];
      return `${w.a}: ${f(s.a)}\n${w.b}: ${f(s.b)}\n${k.find[STORY[s.story].find]}`;
    }
  }
}

const raw = (d: Decimal) => showDecimal(d).replace(/\u00a0/g, "");
const rawAmount = (x: Amount) => showAmount(x).replace(/\u00a0/g, "");
/** Any question as the text the server reads. */
export function writeMore(s: More): string {
  switch (s.kind) {
    case "power":
      return `${s.base}^${s.exp}`;
    case "compare":
      return `#compare:${rawAmount(s.a)}:${rawAmount(s.b)}`;
    case "round":
      return `#round:${s.n}:${s.unit}`;
    case "round-decimal":
      return `#round-decimal:${raw(s.a)}:${s.places}`;
    case "simplify":
      return `#simplify:${s.n}/${s.d}`;
    case "units": {
      const [big, small] = s.pair.split("-");
      return `#units:${raw(s.a)}:${s.down ? s.pair : `${small}-${big}`}`;
    }
    case "time":
      return `#time:${s.n}:${s.pair}`;
    case "perimeter":
    case "area":
      return `#${s.kind}-${s.shape}:${s.sides.join(":")}`;
    case "volume":
      return `#volume:${s.sides.join(":")}`;
    case "hcf":
    case "lcm":
      return `#${s.kind}:${s.a}:${s.b}`;
    case "story":
      return `#story-${s.story}:${s.a}:${s.b}:${STORY[s.story].find}`;
    default:
      // Typed kinds: what the child sees is what the server reads.
      return showMore(s, "en").replace(/\u00a0/g, " ");
  }
}
