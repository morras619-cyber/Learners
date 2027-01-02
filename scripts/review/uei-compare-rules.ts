/**
 * The made-up children of the UEI comparator (docs/review/uei2/case-format.md): how such a child
 * answers, what is compared with the truth, and what differs from a stored run. Pure: no database
 * and no app number. A wrong answer is worked out from the words and numbers the child sees, never
 * looked up in the app's own list of mix-ups; only the questions themselves (their kinds, and the
 * right answer) are the app's. Where a child's answer to a kind of question cannot be worked out,
 * it is answered rightly and counted as "not modelled". What the app concludes comes from the app
 * (uei-compare.ts); MEANS below declares which reason each of its names stands for.
 */
import { z } from "zod";

export type Rng = () => number;

// ---------------------------------------------------------------------------------------
// The case format

const PLURAL_HOWS = [
  "right",
  "always-doubles",
  "never-doubles",
  "keeps-both-vowels",
  "adds-s",
  "does-not-know-the-word",
  "guess",
] as const;
const DECIMAL_HOWS = [
  "right",
  "whole-number",
  "shorter-is-larger",
  "first-digit-only",
  "zero-at-the-end-counts",
  "sign-backwards",
  "tenths-unknown",
  "does-not-read-the-story",
  "guess",
] as const;
const FRACTION_HOWS = [
  "right",
  "guess",
  "add-tops-and-bottoms",
  "bigger-bottom-is-bigger",
] as const;
export const HOWS = {
  "afrikaans-plurals": PLURAL_HOWS,
  "decimals-compare": DECIMAL_HOWS,
  fractions: FRACTION_HOWS,
} as const satisfies Record<string, readonly string[]>;

const Share = z.number().min(0).max(1);
const Answers = z.object({
  how: z.string(),
  slip: Share,
  guess: Share,
  exact: z.record(z.string(), z.unknown()).optional(),
});
const Phase = z
  .object({
    fromDay: z.number().int().min(0).optional(),
    when: z.enum(["taught", "forgot"]).optional(),
    afterDays: z.number().int().min(0).optional(),
    answers: Answers,
  })
  .refine((p) => (p.fromDay === undefined) !== (p.when === undefined), "fromDay or when, not both")
  .refine((p) => (p.when === "forgot") === (p.afterDays !== undefined), "forgot needs afterDays");
export const Case = z
  .object({
    id: z.string().min(1),
    area: z.enum(["decimals-compare", "afrikaans-plurals", "fractions"]),
    language: z.enum(["en", "af"]),
    story: z.string().min(1),
    truth: z.object({
      difficulty: z.boolean(),
      reason: z.string().nullable(),
      earlierGap: z.boolean(),
      learns: z.enum(["first-explanation", "second-explanation", "never", "not-needed"]),
      remembers: z.boolean(),
    }),
    phases: z.array(Phase).min(1),
    days: z.array(z.number().int().min(0)).min(1),
    usesHelp: z.enum(["never", "when-wrong", "always"]),
  })
  .superRefine((c, ctx) => {
    const wrong = (message: string) => ctx.addIssue({ code: "custom", message });
    const hows: readonly string[] = HOWS[c.area];
    for (const p of c.phases)
      if (!hows.includes(p.answers.how)) wrong(`${c.id}: "${p.answers.how}" is not for ${c.area}`);
    if (c.truth.difficulty !== (c.truth.reason !== null))
      wrong(`${c.id}: a reason goes with a difficulty, and only then`);
    if (c.truth.reason && c.truth.reason !== "other" && !hows.includes(c.truth.reason))
      wrong(`${c.id}: reason "${c.truth.reason}" is not for ${c.area}`);
    if (!c.phases.some((p) => p.fromDay === 0)) wrong(`${c.id}: no phase starts on day 0`);
    if (c.days.some((d, i) => i > 0 && d <= c.days[i - 1])) wrong(`${c.id}: days must go up`);
  });
export const CaseFile = z
  .object({ version: z.literal(1), cases: z.array(Case).min(1) })
  .refine((f) => new Set(f.cases.map((c) => c.id)).size === f.cases.length, "two cases, one id");
export type Case = z.infer<typeof Case>;
export type AnswerWay = z.infer<typeof Answers>;

/**
 * The last phase in the list that has started, so once a child is taught a later entry wins over
 * an earlier `fromDay` phase, also when that day comes after the teaching. `taughtDay`: when the explanation of `learns` was shown.
 */
export function answersOn(c: Pick<Case, "phases">, day: number, taughtDay: number | null) {
  const started = c.phases.filter((p) =>
    p.fromDay !== undefined
      ? day >= p.fromDay
      : taughtDay !== null && (p.when === "taught" || day >= taughtDay + p.afterDays!),
  );
  return started.at(-1)!.answers;
}

/** What the child has been shown so far, and since when the difficulty is over. */
export function memory(c: Pick<Case, "phases" | "truth">) {
  const explanations: Explanation[] = [];
  let taughtDay: number | null = null;
  return {
    explanations,
    get taughtDay() {
      return taughtDay;
    },
    /**
     * One showing of an explanation. `helps`: about the thing that is hard (an explanation of
     * something else teaches nothing). A second explanation is another `way` than one shown before
     * about the same thing: the same scene or lesson again is a repeat, and teaches nothing new.
     */
    shown(e: Explanation, helps = true) {
      const before = explanations.filter((x) => x.about === e.about);
      const another = before.length > 0 && !before.some((x) => x.way === e.way);
      explanations.push(e);
      const { learns } = c.truth;
      if (helps && (learns === "first-explanation" || (learns === "second-explanation" && another)))
        taughtDay ??= e.day;
    },
    way: (day: number) => answersOn(c, day, taughtDay),
  };
}

/**
 * What one teaching sitting shows, in the order the driver names it: a scene by its own name, a
 * lesson by the skill's. A lesson given as a scene ends with both names: one showing, not two.
 */
export function sittingShows(code: string, explanation: 1 | 2) {
  let sceneJustEnded = false;
  return {
    code,
    question: () => void (sceneJustEnded = false),
    named(what: string): string | null {
      if (what === code) return sceneJustEnded ? null : `explanation ${explanation}`;
      sceneJustEnded = true;
      return `scene ${what}`;
    },
  };
}

// ---------------------------------------------------------------------------------------
// Chance that is the same every time

/** One number generator for one moment of one child: more or fewer draws elsewhere change nothing. */
export function chance(...about: (string | number)[]): Rng {
  let s = 2166136261;
  for (const ch of about.join("|")) s = Math.imul(s ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const oneOf = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

/** What the child does with one question: blind, as `how` says, or right with a slip. */
function decide<T>(
  way: Pick<AnswerWay, "slip" | "guess">,
  rng: Rng,
  x: { blind: () => T; meant: () => T; right: T; slip: () => T; same: (a: T, b: T) => boolean },
): T {
  const [g, s] = [rng(), rng()];
  if (g < way.guess) return x.blind();
  const meant = x.meant();
  return x.same(meant, x.right) && s < way.slip ? x.slip() : meant;
}

// ---------------------------------------------------------------------------------------
// Afrikaans plurals

/** The words in each question of the three objectives (the glass and the pen questions too). */
const WORDS: Record<string, Record<string, string>> = {
  "AFRFAL-G3-T1-07-03-Q6": { a: "boom", b: "kop", c: "skaap" },
  "AFRFAL-G3-T1-07-03-Q8": { a: "steen", b: "peer", c: "slot", d: "boot" },
  "AFRFAL-G3-T3-04-08-Q6": { "": "tas" },
  "AFRFAL-G3-T3-04-08-Q8": { a: "rok", b: "mot", c: "rok", d: "mot" },
  "AFRFAL-G3-T3-04-09-Q6": { "": "bak" },
  "AFRFAL-G3-T3-04-09-Q8": { a: "kam", b: "stoel", c: "kar" },
};
export const PLURAL_OBJECTIVES = ["AFRFAL-G3-T1-07-03", "AFRFAL-G3-T3-04-08", "AFRFAL-G3-T3-04-09"];
/** The only one of the three that asks about words with a long sound (boot, muur, maan). */
export const LONG_VOWEL_OBJECTIVES = ["AFRFAL-G3-T1-07-03"];

const LONG = /(aa|ee|oo|uu)([^aeiou])$/;
/** The plural of a word that follows the rule (every word asked about in "choose all" does). */
const byRule = (word: string) =>
  LONG.test(word) ? `${word.slice(0, -2)}${word.at(-1)}e` : `${word}${word.at(-1)}e`;
/** How a child who thinks `how` spells the plural. More than one spelling can fit the idea. */
export function spelt(how: string, word: string, right: string): string[] {
  const long = LONG.exec(word);
  const end = word.at(-1)!;
  switch (how) {
    case "always-doubles":
      return [`${word}${end}e`, ...(long ? [`${word.slice(0, -2)}${end}${end}e`] : [])];
    case "never-doubles":
      return right === `${word}${end}e` ? [`${word}e`] : [right];
    case "keeps-both-vowels":
      return long ? [`${word}e`] : [right];
    case "adds-s":
      return [`${word}s`];
    default:
      return [right];
  }
}

export type TapQuestion = {
  id: string;
  format: string;
  prompt: string;
  options: { key: string; text: string }[];
  targets?: { key: string; text: string }[];
  answer: string | string[] | Record<string, string>;
  /** Choices already tried: they cannot be tapped again. */
  ruledOut?: readonly string[];
};
/** An answer as the question file writes it, in the form a screen sends. */
export const asSent = (a: unknown): string =>
  Array.isArray(a)
    ? a.join(",")
    : a && typeof a === "object"
      ? Object.entries(a)
          .map(([l, r]) => `${l}:${r}`)
          .join(",")
      : String(a);

const shuffled = <T>(rng: Rng, xs: readonly T[]) =>
  xs
    .map((x) => ({ x, r: rng() }))
    .sort((a, b) => a.r - b.r)
    .map(({ x }) => x);

/** Is the order of the taps part of the answer? */
const inOrder = (q: TapQuestion) => q.format === "order" || q.format === "build_word";
/** A blind answer to a hand-written question of any format a child can tap. */
function blindTap(q: TapQuestion, rng: Rng): string {
  const open = q.options.map((o) => o.key).filter((k) => !q.ruledOut?.includes(k));
  if (q.format === "choose_all") {
    const some = open.filter(() => rng() < 0.5);
    return (some.length ? some : [oneOf(rng, open)]).join(",");
  }
  if (q.format === "match") {
    const to = shuffled(
      rng,
      q.targets!.map((t) => t.key),
    );
    return q.options.map((o, i) => `${o.key}:${to[i]}`).join(",");
  }
  if (inOrder(q)) return shuffled(rng, open).join(",");
  return oneOf(rng, open);
}
/** The same things chosen or joined, whatever the order they were tapped in. */
const sameTap = (q: TapQuestion) => (a: string, b: string) =>
  inOrder(q) ? a === b : a.split(",").sort().join() === b.split(",").sort().join();

/** What this child taps. Questions that are not about plurals: right, with the same slips. */
export function pluralAnswer(
  q: TapQuestion,
  way: AnswerWay,
  rng: Rng,
  /** The child's own number generator for a word: a word is known or not, every time the same. */
  ofWord: (word: string) => Rng,
): string {
  const exact = way.exact?.[q.id];
  if (exact !== undefined) {
    const sent = asSent(exact);
    const known = new Set(["true", "false", ...q.options.map((o) => o.key)]);
    if (sent.split(",").some((k) => !known.has(k.split(":")[0])))
      throw new Error(`${q.id}: the exact answer "${sent}" is not one of its choices`);
    return sent;
  }
  const right = asSent(q.answer);
  const same = sameTap(q);
  const blind = () => blindTap(q, rng);
  const about = PLURAL_OBJECTIVES.some((o) => q.id.startsWith(`${o}-`));
  // An idea about plurals says nothing about the other questions; tapping blindly does.
  const how = about || way.how === "guess" ? way.how : "right";
  const ask = { blind, right, same, slip: () => otherThan(blind, (a) => same(a, right)) };
  return decide(way, rng, {
    ...ask,
    meant: () => {
      if (how === "guess") return blind();
      if (how === "right") return right;
      const text = new Map(q.options.map((o) => [o.key, o.text]));
      const words = WORDS[q.id] ?? { "": /^Een (\S+), twee /.exec(q.prompt)?.[1] ?? "" };
      if (Object.values(words).some((w) => !w)) throw new Error(`${q.id}: no word known for it`);
      if (how === "does-not-know-the-word")
        return Object.values(words).some((w) => ofWord(w)() < 0.5) ? blind() : right;
      // Only the right plurals stand there to be matched: no wrong spelling can be shown.
      if (q.format === "match") return right;
      if (q.format === "choose_all") {
        const chosen = q.options
          .map((o) => o.key)
          .filter((k) => spelt(how, words[k], byRule(words[k])).includes(text.get(k)!));
        return chosen.length ? chosen.join(",") : blind();
      }
      if (q.format === "true_false") {
        const said = /, twee (\S+?)\.$/.exec(q.prompt)![1];
        return String(spelt(how, words[""], said).includes(said));
      }
      const plural = text.get(q.answer as string)!;
      const fits = spelt(how, words[""], plural);
      const open = q.options.filter((o) => !q.ruledOut?.includes(o.key));
      const mine = open.find((o) => fits.includes(o.text));
      // The spelling this child has in mind is not there: the idea does not settle it.
      return mine ? mine.key : blind();
    },
  });
}
/** Can this question show the child's idea? As `showing` below, for a question about plurals. */
export function pluralShowing(q: TapQuestion, how: string, ofWord: (word: string) => Rng) {
  if (how === "right" || how === "guess") return null;
  const way = { how, slip: 0, guess: 0 };
  const wrong = [0, 1, 2, 3, 4, 5, 6, 7].some(
    (n) => !sameTap(q)(pluralAnswer(q, way, chance("shows", n), ofWord), asSent(q.answer)),
  );
  return wrong ? "shows it" : "cannot show it";
}
/** Draws until `not` is false; a few tries are always enough with two or more choices. */
function otherThan(draw: () => string, not: (a: string) => boolean): string {
  for (let i = 0; i < 50; i++) {
    const a = draw();
    if (!not(a)) return a;
  }
  return draw();
}

// ---------------------------------------------------------------------------------------
// Comparing decimals, and fractions: questions made by the app's own generators

export type MadeQuestion = {
  generatorKey: string;
  type: "multiple_choice" | "numeric" | "fraction";
  prompt: string;
  choices?: { key: string; label: string }[];
  answer: string;
};
/** Is the generator one of the earlier step (tenths and hundredths)? */
const TENTHS = [
  "tenths-to-hundredths",
  "hundredths-to-tenths",
  "tenths-compare",
  "tenths-order",
  "hundredths-shaded",
];

type Dec = { whole: number; part: string };
const dec = (s: string): Dec => {
  const [w, p = ""] = s.trim().split(",");
  return { whole: Number(w), part: p };
};
/** Smaller (below 0), the same (0) or bigger (above 0) in the eyes of a child who thinks `how`. */
export function compares(how: string, a: string, b: string): number {
  const [x, y] = [dec(a), dec(b)];
  const right = Number(a.replace(",", ".")) - Number(b.replace(",", "."));
  if (how === "sign-backwards") return -right;
  if (x.whole !== y.whole) return x.whole - y.whole;
  const digits = Number(x.part || 0) - Number(y.part || 0);
  switch (how) {
    case "whole-number":
    case "tenths-unknown":
      return digits;
    case "shorter-is-larger":
      return y.part.length - x.part.length || digits;
    case "first-digit-only":
      return Number(x.part[0] ?? 0) - Number(y.part[0] ?? 0);
    case "zero-at-the-end-counts":
      return right || x.part.length - y.part.length;
    default:
      return right;
  }
}
/** Fractions in tenths and hundredths by their top numbers alone: the earlier step is missing. */
const byTop = (a: string, b: string) => Number(a.split("/")[0]) - Number(b.split("/")[0]);

function blindMade(q: MadeQuestion, rng: Rng): string {
  if (q.choices) return oneOf(rng, q.choices).key;
  const n = 1 + Math.floor(rng() * 20);
  return q.type === "numeric" ? String(n) : `${n}/${n + 1 + Math.floor(rng() * 10)}`;
}
function slipMade(q: MadeQuestion, rng: Rng): string {
  if (q.choices)
    return oneOf(
      rng,
      q.choices.filter((c) => c.key !== q.answer),
    ).key;
  if (q.type === "numeric") return String(Number(q.answer) + 1);
  const [top, bottom] = q.answer.split(" ").at(-1)!.split("/").map(Number);
  return `${top + 1}/${bottom ?? top + 2}`;
}

/** Null: a kind this file does not know, so the child's answer cannot be worked out. */
function decimalMeant(q: MadeQuestion, how: string, rng: Rng): string | null {
  const pick = (fits: (key: string) => boolean) => {
    const mine = (q.choices ?? []).filter((c) => fits(c.key));
    return mine.length ? oneOf(rng, mine).key : blindMade(q, rng);
  };
  const keys = (q.choices ?? []).map((c) => c.key);
  const inOrder = (cmp: (a: string, b: string) => number) => (list: string) => {
    const xs = list.split("; ");
    return xs.every((x, i) => i === 0 || cmp(xs[i - 1], x) <= 0);
  };
  const cmp = (a: string, b: string) => compares(how, a, b);
  if (TENTHS.includes(q.generatorKey)) {
    if (how !== "tenths-unknown") return q.answer;
    const n = /\d+/.exec(q.prompt)?.[0] ?? "1";
    switch (q.generatorKey) {
      case "tenths-compare":
        return pick((k) => keys.every((o) => byTop(k, o) >= 0));
      case "tenths-order":
        return pick(inOrder(byTop));
      case "hundredths-shaded":
        return `${q.answer.split("/")[0]}/10`;
      default:
        return n === q.answer ? String(Number(n) + 1) : n;
    }
  }
  switch (q.generatorKey) {
    case "dec-compare-pair":
      return pick((k) => keys.every((o) => cmp(k, o) >= 0));
    case "dec-order":
      return pick(inOrder(cmp));
    case "dec-compare-story": {
      if (how === "does-not-read-the-story") return blindMade(q, rng);
      const of = (name: string) =>
        /\d+,\d+|\d+/.exec(q.prompt.slice(q.prompt.indexOf(name) + name.length))![0];
      return pick((k) => keys.every((o) => cmp(of(k), of(o)) >= 0));
    }
    case "dec-between": {
      const [lo, hi] = q.prompt.match(/\d+,\d+/g)!;
      return pick((k) => cmp(lo, k) * cmp(k, hi) >= 0 && (cmp(lo, k) !== 0 || cmp(k, hi) !== 0));
    }
    case "dec-hundredths": {
      // 0,3 read as "3": the place of the digits says nothing to this child.
      const part = dec(/\d+,\d+/.exec(q.prompt)![0]).part;
      return how === "whole-number" || how === "tenths-unknown" ? String(Number(part)) : q.answer;
    }
    case "dec-grid-decimal":
      return how === "tenths-unknown" ? pick((k) => !k.includes(",")) : q.answer;
    case "dec-digit-value":
      return how === "tenths-unknown" ? pick((k) => !k.includes(",") && k.length === 1) : q.answer;
    default:
      return null;
  }
}
type Fr = { whole: number; top: number; bottom: number };
/** Every fraction and mixed number in a text, in order. */
const fractionsIn = (s: string): Fr[] =>
  [...s.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map(([, w, t, b]) => ({
    whole: Number(w ?? 0),
    top: Number(t),
    bottom: Number(b),
  }));
const valueOf = (f: Fr) => f.whole + f.top / f.bottom;
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** An answer as a number: "1 2/3", "2/3" or "4". */
const numberOf = (s: string) => (s.includes("/") ? valueOf(fractionsIn(s)[0]) : Number(s));
/** 1/2 + 1/4 = 2/6: tops together and bottoms together (and whole numbers together). */
const topsAndBottoms = (a: Fr, b: Fr): Fr => ({
  whole: a.whole + b.whole,
  top: a.top + b.top,
  bottom: a.bottom + b.bottom,
});
const written = (f: Fr) => `${f.whole ? `${f.whole} ` : ""}${f.top}/${f.bottom}`;
/** A bigger bottom number makes a bigger fraction; the top decides only for the same bottom. */
const byBottom = (a: Fr, b: Fr) => a.whole - b.whole || a.bottom - b.bottom || a.top - b.top;

/** Kinds the idea has nothing to do with: this child does them rightly. */
const UNTOUCHED: Record<string, RegExp> = {
  "add-tops-and-bottoms":
    /^(name-shaded|compare-|order-|biggest-|equiv-|simplify|mixed-(concept|compare|to-)|improper-|of-|percent-)/,
  "bigger-bottom-is-bigger":
    /^(name-shaded|compare-same-d$|add-|difference-|mixed-|improper-|of-(?!compare)|percent-)/,
};
/** Kinds that are about the idea itself: a skill with one of them is where the difficulty is. */
export const ABOUT_THE_IDEA: Record<string, readonly string[]> = {
  "add-tops-and-bottoms": [
    "add-sub",
    "add-story",
    "add-estimate",
    "add-missing",
    "mixed-add-sub",
    "mixed-story",
  ],
  "bigger-bottom-is-bigger": [
    "compare-unit",
    "compare-related",
    "compare-symbol",
    "compare-story",
    "order-fractions",
    "biggest-of-three",
    "equiv-same-amount",
  ],
};

/**
 * What a child with one of the two fraction ideas answers, worked out from the numbers in the
 * question. Null: it cannot be worked out (taking away, or finding an equal fraction).
 */
function fractionMeant(q: MadeQuestion, how: string): string | null {
  if (UNTOUCHED[how]?.test(q.generatorKey)) return q.answer;
  const [a, b] = fractionsIn(q.prompt);
  const claimed = q.generatorKey === "claim";
  const adds = how === "add-tops-and-bottoms";
  if (claimed) {
    // A claim can be about anything. This child judges the ones the idea is about.
    const sum = / [+−-] /.test(q.prompt);
    const bigger = /bigger|groter/.test(q.prompt);
    if (adds && sum)
      return !q.prompt.includes(" + ")
        ? null
        : same(valueOf(topsAndBottoms(a, b)), numberOf(/ = ([\d /]+)/.exec(q.prompt)![1]))
          ? "yes"
          : "no";
    if (!adds && bigger) return byBottom(a, b) > 0 ? "yes" : "no";
    return !adds && !sum && !q.prompt.includes("%") ? null : q.answer;
  }
  const keys = (q.choices ?? []).map((x) => x.key);
  const who = (d: number) => (d > 0 ? "first" : d < 0 ? "second" : "same");
  switch (q.generatorKey) {
    case "add-sub":
    case "mixed-add-sub":
      return adds && q.prompt.includes(" + ") ? written(topsAndBottoms(a, b)) : null;
    case "add-story":
    case "mixed-story":
      // The child reads the story rightly; only the adding goes wrong.
      return adds && same(numberOf(q.answer), valueOf(a) + valueOf(b))
        ? written(topsAndBottoms(a, b))
        : null;
    case "add-estimate": {
      const v = valueOf(topsAndBottoms(a, b));
      return adds ? (same(v, 1) ? "one" : v > 1 ? "more" : "less") : null;
    }
    case "add-missing": {
      const [top, bottom] = [b.top - a.top, b.bottom - a.bottom];
      return adds && top > 0 && bottom > 0 ? `${top}/${bottom}` : null;
    }
    case "compare-unit":
    case "compare-related":
    case "biggest-of-three":
      return adds
        ? null
        : keys.toSorted((x, y) => byBottom(fractionsIn(y)[0], fractionsIn(x)[0]))[0];
    case "compare-symbol":
      return adds ? null : { first: ">", second: "<", same: "=" }[who(byBottom(a, b))];
    case "compare-story":
    case "equiv-same-amount":
      return adds ? null : who(byBottom(a, b));
    case "order-fractions":
      return (
        keys.find((k) => {
          const xs = fractionsIn(k);
          return !adds && xs.every((x, i) => i === 0 || byBottom(xs[i - 1], x) <= 0);
        }) ?? null
      );
    case "of-compare": {
      const [x, y] = q.choices!.map((z) => ({
        f: fractionsIn(z.label)[0],
        n: z.label.split(" ").at(-1),
      }));
      return !adds && x.n === y.n ? who(byBottom(x.f, y.f)) : null;
    }
    default:
      return null;
  }
}
const meantBy = (area: "decimals-compare" | "fractions", q: MadeQuestion, how: string, rng: Rng) =>
  area === "decimals-compare" ? decimalMeant(q, how, rng) : fractionMeant(q, how);

/**
 * Can this question show the child's idea at all? "cannot show it": with this idea the answer is
 * right too. Null where there is no idea to show (right, guessing, or an earlier step that is fine).
 */
export function showing(
  area: "decimals-compare" | "fractions",
  q: MadeQuestion,
  how: string,
  earlierAndFine = false,
): "shows it" | "cannot show it" | "not modelled" | null {
  if (how === "right" || how === "guess" || earlierAndFine) return null;
  // Where the idea leaves two answers open the child takes one of them: a few tries find both.
  const answers = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => meantBy(area, q, how, chance("shows", n)));
  if (answers.includes(null)) return "not modelled";
  return answers.some((x) => x !== q.answer) ? "shows it" : "cannot show it";
}

/** What this child answers to a question made by code: decimals or fractions. */
export function madeAnswer(
  area: "decimals-compare" | "fractions",
  q: MadeQuestion,
  way: AnswerWay,
  rng: Rng,
  /** A question of an earlier step in which, by the truth of the case, there is no gap. */
  earlierAndFine = false,
): string {
  const exact = way.exact?.[q.generatorKey];
  if (exact !== undefined) return asSent(exact);
  const how = earlierAndFine && way.how !== "guess" ? "right" : way.how;
  return decide(way, rng, {
    blind: () => blindMade(q, rng),
    meant: () => {
      if (how === "guess") return blindMade(q, rng);
      if (how === "right") return q.answer;
      return meantBy(area, q, how, rng) ?? q.answer;
    },
    right: q.answer,
    slip: () => slipMade(q, rng),
    same: (a, b) => a === b,
  });
}

// ---------------------------------------------------------------------------------------
// What the app said, against the truth

/** What is written down at the end of each day the child came. */
export type Day = {
  day: number;
  /** What the child did, in the order it happened. */
  did: string[];
  questions: number;
  /** Skills or objectives of the area on which the app now says there is a difficulty. */
  difficulty: string[];
  /** Of the same: on which the app has enough answers to say anything. */
  known: string[];
  /** Of the same: "can do it alone" or more. */
  alone: string[];
  /** Likely reasons, in the app's own codes. */
  reasons: string[];
  /** The gap may start in an earlier step. */
  earlier: boolean;
  /** The app's own look at story questions against plain sums (its word-problem rule). */
  stories: "flagged" | "not flagged" | "not enough answers";
  /** What was asked today, activity by activity: kind, right or wrong, and if it can show the idea. */
  asked: { in: string; questions: string[] }[];
  /** What the parent's page says: group of the topic (or skill), and other lines by name. */
  parent: string[];
};
/** `about`: the skill or the plurals. `way`: which explanation of it. `id`: exactly what was shown. */
export type Explanation = { day: number; id: string; about: string; way: string };
/** `passed` is null where the app asks again later but draws no conclusion from it. */
export type LaterCheck = { day: number; what: string; passed: boolean | null; asked: string[] };
export type Played = {
  days: Day[];
  explanations: Explanation[];
  laterChecks: LaterCheck[];
  /** The day the child had learnt it (the explanation of `learns`), or null. */
  taughtDay: number | null;
  /** Days on which the child still had the difficulty at the end of the day. */
  hardOn: number[];
  /** Questions whose kind this child's idea could not be worked out for: answered rightly. */
  notModelled: Record<string, number>;
};

/** The name given here to the app's word-problem finding, which has no code of its own. */
export const STORIES = "WORD_PROBLEMS";
const ANOTHER = "another idea";
/**
 * Which reason of the format each name of the app stands for, by area. ANOTHER: an idea the format
 * does not have. A name that is not here is never scored silently: the verdict says "look at it",
 * and a person adds the line. Today no decimals question names a mix-up, so that list has only the
 * word-problem finding.
 */
const MEANS: Record<Case["area"], Record<string, string>> = {
  "afrikaans-plurals": {
    MEERVOUD_DUBBEL: "never-doubles",
    DUBBEL_ONNODIG: "always-doubles",
    VOKAAL_BLY: "keeps-both-vowels",
    MEERVOUD_S_E: "adds-s",
    MEERVOUD_EEN: ANOTHER,
  },
  "decimals-compare": { [STORIES]: "does-not-read-the-story" },
  fractions: {
    ADDS_TOPS_AND_BOTTOMS: "add-tops-and-bottoms",
    WHOLE_NUMBER_THINKING: "bigger-bottom-is-bigger",
    EQUIV_ADDS_SAME_NUMBER: ANOTHER,
    EQUIV_CHANGES_ONE_PART: ANOTHER,
    NO_COMMON_DENOMINATOR: ANOTHER,
    WRONG_OPERATION: ANOTHER,
    PART_TO_PART: ANOTHER,
    FRACTION_UPSIDE_DOWN: ANOTHER,
    MIXED_CONVERSION: ANOTHER,
    MIXED_DROPS_WHOLE: ANOTHER,
    MIXED_SUBTRACTS_BACKWARDS: ANOTHER,
    OF_DIVIDES_ONLY: ANOTHER,
    OF_MULTIPLIES_BY_BOTTOM: ANOTHER,
    OF_SWAPS_NUMBERS: ANOTHER,
    PERCENT_AS_PLAIN_NUMBER: ANOTHER,
    PERCENT_FROM_DIGITS: ANOTHER,
    STOPS_AFTER_FIRST_STEP: ANOTHER,
    [STORIES]: ANOTHER,
  },
};
/** From the answers alone nobody could tell these: to name a reason is the error, not silence. */
const NOBODY_COULD_TELL = ["guess", "other"];

export type Verdict = {
  /**
   * For a child with a difficulty, the first of these that fits:
   * said and kept: said while it was hard, and not taken back at the next visit while still hard.
   * said, then withdrawn while still true: taken back at a visit where it was still hard.
   * called strong wrongly: never said; on a day it was hard the app said the child can do it.
   * still developing, being taught: never said, but the app had enough answers and explained it.
   * missed: the app had enough answers and neither said it nor explained it.
   * only said after it was over, over before it was known, not known yet: as they read.
   */
  difficulty:
    | "said and kept"
    | "said, then withdrawn while still true"
    | "called strong wrongly"
    | "still developing, being taught"
    | "missed"
    | "only said after it was over"
    | "over before it was known"
    | "false"
    | "rightly none"
    | "not known yet";
  /** Was the difficulty still said at a later visit than the one on which it was learnt? */
  saidAfterItWasOver: "yes" | "no" | "not observed";
  /** Only for a child who learns and forgets (`remembers` is false). */
  forgetting: "noticed" | "not noticed" | "not observed" | "not needed";
  /**
   * none: the app could have named it (enough answers on a day it was hard) and did not.
   * rightly none: nobody could tell the reason, and the app named none.
   */
  reason:
    | "right"
    | "wrong"
    | "right and wrong"
    | "named, not mapped: look at it"
    | "none"
    | "rightly none"
    | "not observed"
    | "not needed";
  firstDifficultyDay: number | null;
  firstHelpDay: number | null;
  /** How many times an explanation was given that this child had already been given. */
  sameExplanationAgain: number;
  /** "Can do it alone" said on a day the child still had the difficulty. */
  aloneTooEarly: "yes" | "no" | "not observed";
  earlierGap: "named" | "not named" | "wrongly named" | "not observed" | "not needed";
  /** Each later check, against what the child could really do that day. */
  laterChecks: (
    | "passed rightly"
    | "passed wrongly"
    | "failed rightly"
    | "failed wrongly"
    | "asked, nothing concluded"
  )[];
};

export function judge({ area, truth }: Pick<Case, "area" | "truth">, p: Played): Verdict {
  const hard = (d: { day: number }) => p.hardOn.includes(d.day);
  const says = (d: Day) => d.difficulty.length > 0;
  const said = p.days.filter(says);
  const known = p.days.some((d) => d.known.length > 0);
  /** On some day it was hard, the app had enough answers to say something about it. */
  const couldSay = p.days.some((d) => hard(d) && d.known.length > 0);
  const alone = p.days.filter((d) => d.alone.length > 0);

  const difficulty = ((): Verdict["difficulty"] => {
    if (!truth.difficulty) return said.length ? "false" : known ? "rightly none" : "not known yet";
    // The day it was learnt counts too: what the app says that evening rests on the answers before.
    if (said.some((d) => hard(d) || d.day === p.taughtDay))
      return p.days.some(
        (d, i) => i > 0 && says(p.days[i - 1]) && hard(p.days[i - 1]) && hard(d) && !says(d),
      )
        ? "said, then withdrawn while still true"
        : "said and kept";
    if (alone.some(hard)) return "called strong wrongly";
    if (couldSay)
      return p.explanations.some((e) => e.day <= Math.max(...p.hardOn))
        ? "still developing, being taught"
        : "missed";
    return said.length
      ? "only said after it was over"
      : known
        ? "over before it was known"
        : "not known yet";
  })();

  const over = p.days.filter(
    (d) => truth.difficulty && !hard(d) && d.day > (p.taughtDay ?? p.hardOn[0] ?? Infinity),
  );
  const forgot = p.days.filter((d) => hard(d) && p.taughtDay !== null && d.day > p.taughtDay);
  const learns = truth.learns === "first-explanation" || truth.learns === "second-explanation";
  const failed = (d: Day) => p.laterChecks.some((l) => l.day === d.day && l.passed === false);

  const names = [...new Set(p.days.flatMap((d) => d.reasons))];
  const meant = names.map((n) => MEANS[area][n]);
  const couldName =
    truth.reason === "does-not-read-the-story"
      ? p.days.some((d) => hard(d) && d.stories !== "not enough answers")
      : couldSay;
  const reason = ((): Verdict["reason"] => {
    const nobody = !truth.difficulty || NOBODY_COULD_TELL.includes(truth.reason!);
    if (!names.length)
      return !truth.difficulty
        ? "not needed"
        : nobody
          ? "rightly none"
          : couldName
            ? "none"
            : "not observed";
    if (nobody) return "wrong";
    if (meant.includes(undefined as never)) return "named, not mapped: look at it";
    const right = meant.includes(truth.reason!);
    return !right ? "wrong" : meant.some((x) => x !== truth.reason) ? "right and wrong" : "right";
  })();

  const given = p.explanations.map((e) => e.id);
  const earlier = p.days.some((d) => d.earlier);
  return {
    difficulty,
    saidAfterItWasOver: !over.length ? "not observed" : over.some(says) ? "yes" : "no",
    forgetting:
      truth.remembers || !learns
        ? "not needed"
        : !forgot.length
          ? "not observed"
          : forgot.some((d) => says(d) || failed(d))
            ? "noticed"
            : "not noticed",
    reason,
    firstDifficultyDay: said[0]?.day ?? null,
    firstHelpDay: p.explanations[0]?.day ?? null,
    sameExplanationAgain: given.length - new Set(given).size,
    aloneTooEarly: !alone.length ? "not observed" : alone.some(hard) ? "yes" : "no",
    earlierGap: truth.earlierGap
      ? earlier
        ? "named"
        : couldSay
          ? "not named"
          : "not observed"
      : earlier
        ? "wrongly named"
        : "not needed",
    laterChecks: p.laterChecks.map((l) =>
      l.passed === null
        ? "asked, nothing concluded"
        : (`${l.passed ? "passed" : "failed"} ${l.passed === hard(l) ? "wrongly" : "rightly"}` as const),
    ),
  };
}

// ---------------------------------------------------------------------------------------
// The table, and the differences

export type Result = {
  id: string;
  area: string;
  grade: number;
  language: string;
  /** The language the questions themselves are in. */
  languageOfUse: string;
  truth: Case["truth"];
  verdict: Verdict;
  played: Played;
};

const tally = (xs: readonly string[]) =>
  Object.fromEntries(
    [...Map.groupBy(xs, (x) => x)]
      .map(([k, v]) => [k, v.length] as const)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
/** One row for each group, each with its number of cases. Never one number over the groups. */
export function table(results: readonly Result[]) {
  const day = (d: number | null) => d ?? "not observed";
  const groupOf = (r: Result) =>
    [r.area, `grade ${r.grade}`, `app ${r.language}`, `questions ${r.languageOfUse}`].join(", ");
  return [...Map.groupBy(results, groupOf)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, rs]) => {
      const of = (k: keyof Verdict) => tally(rs.map((r) => String(r.verdict[k])));
      const work = rs.flatMap((r) => r.played.days.map((d) => d.questions));
      return {
        group,
        cases: rs.length,
        withDifficulty: rs.filter((r) => r.truth.difficulty).length,
        difficulty: of("difficulty"),
        reason: of("reason"),
        firstHelpDay: rs.map((r) => day(r.verdict.firstHelpDay)),
        firstDifficultyDay: rs.map((r) => day(r.verdict.firstDifficultyDay)),
        saidAfterItWasOver: of("saidAfterItWasOver"),
        forgetting: of("forgetting"),
        casesWithSameExplanationAgain: rs.filter((r) => r.verdict.sameExplanationAgain > 0).length,
        sameExplanationAgain: rs.reduce((n, r) => n + r.verdict.sameExplanationAgain, 0),
        aloneTooEarly: of("aloneTooEarly"),
        earlierGap: of("earlierGap"),
        /** Checks are counted here, not children; "not observed" is a child without one. */
        laterChecks: tally(
          rs.flatMap((r) =>
            r.verdict.laterChecks.length ? r.verdict.laterChecks : ["not observed"],
          ),
        ),
        questionsNotModelled: rs
          .flatMap((r) => Object.values(r.played.notModelled))
          .reduce((n, x) => n + x, 0),
        questionsOnADay: { fewest: Math.min(...work), most: Math.max(...work) },
      };
    });
}

/** Every place where two stored values differ, as "path: old -> new". */
export function differences(before: unknown, now: unknown, path = ""): string[] {
  if (Object.is(before, now)) return [];
  const isObject = (x: unknown): x is Record<string, unknown> =>
    typeof x === "object" && x !== null;
  if (isObject(before) && isObject(now) && Array.isArray(before) === Array.isArray(now)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(now)])];
    return keys.flatMap((k) => differences(before[k], now[k], path ? `${path}.${k}` : k));
  }
  const show = (x: unknown) => (x === undefined ? "(not there)" : JSON.stringify(x));
  return [`${path}: ${show(before)} -> ${show(now)}`];
}
/** The same, case by case; a case that stands in only one of the two runs is named as well. */
export function compareRuns(
  before: readonly Result[],
  now: readonly Result[],
): { id: string; differences: string[] }[] {
  const ids = [...new Set([...before, ...now].map((r) => r.id))];
  return ids.flatMap((id) => {
    const [a, b] = [before, now].map((rs) => rs.find((r) => r.id === id));
    const found = !a ? ["only in this run"] : !b ? ["only in the baseline"] : differences(a, b);
    return found.length ? [{ id, differences: found }] : [];
  });
}
