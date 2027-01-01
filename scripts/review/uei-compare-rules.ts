/**
 * The made-up children of the UEI comparator (docs/review/uei2/case-format.md): how such a child
 * answers, what is compared with the truth, and what differs from a stored run. Pure: no database,
 * no app rule and no app number. What the app concludes comes from the app (uei-compare.ts).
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
  /** Wrong answers the app itself links to a mix-up (none for decimals). */
  wrong: Partial<Record<string, string>>;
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

function decimalMeant(q: MadeQuestion, how: string, rng: Rng): string {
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
      throw new Error(`no made-up child knows the question kind ${q.generatorKey}`);
  }
}
/** The app's own name for the two fraction reasons of the format. */
const FRACTION_CODES: Record<string, string> = {
  "add-tops-and-bottoms": "ADDS_TOPS_AND_BOTTOMS",
  "bigger-bottom-is-bigger": "WHOLE_NUMBER_THINKING",
};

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
      if (area === "decimals-compare") return decimalMeant(q, how, rng);
      const code = FRACTION_CODES[how];
      // A question that cannot show the idea is answered rightly.
      return Object.entries(q.wrong).find(([, c]) => c === code)?.[0] ?? q.answer;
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
  /** What the parent's page says: group of the topic (or skill), and other lines by name. */
  parent: string[];
};
export type Explanation = { day: number; id: string };
/** `passed` is null where the app asks again later but draws no conclusion from it. */
export type LaterCheck = { day: number; what: string; passed: boolean | null };
export type Played = {
  days: Day[];
  explanations: Explanation[];
  laterChecks: LaterCheck[];
  /** The day the child had learnt it (the explanation of `learns`), or null. */
  taughtDay: number | null;
  /** Days on which the child still had the difficulty at the end of the day. */
  hardOn: number[];
};

/** The reason each app code stands for. A code not named here is another reason. */
const REASON_OF: Record<string, string> = {
  MEERVOUD_DUBBEL: "never-doubles",
  DUBBEL_ONNODIG: "always-doubles",
  VOKAAL_BLY: "keeps-both-vowels",
  MEERVOUD_S_E: "adds-s",
  ADDS_TOPS_AND_BOTTOMS: "add-tops-and-bottoms",
  WHOLE_NUMBER_THINKING: "bigger-bottom-is-bigger",
};
/** From the answers alone nobody could tell these: to name a reason is the error, not silence. */
const NOBODY_COULD_TELL = ["guess", "does-not-read-the-story", "other"];
export type Verdict = {
  /**
   * true: said while the child had it. missed: the app had enough answers on a day the child had it
   * and did not say so. over before it was known: learnt before the app had enough answers.
   * said too late: only said after it was over. not known yet: never enough answers.
   */
  difficulty:
    | "true"
    | "missed"
    | "over before it was known"
    | "said too late"
    | "false"
    | "rightly none"
    | "not known yet";
  /** rightly none: nobody could tell the reason (NOBODY_COULD_TELL), and the app named none. */
  reason: "right" | "wrong" | "right and wrong" | "none" | "rightly none" | "not needed";
  firstDifficultyDay: number | null;
  firstHelpDay: number | null;
  /** How many times an explanation was given that this child had already been given. */
  sameExplanationAgain: number;
  /** "Can do it alone" said on a day the child still had the difficulty. */
  aloneTooEarly: "yes" | "no" | "not observed";
  earlierGap: "named" | "not named" | "wrongly named" | "not needed";
  laterCheck: "passed" | "not passed" | "asked, nothing concluded" | "not observed";
};

export function judge(truth: Case["truth"], p: Played): Verdict {
  const said = p.days.filter((d) => d.difficulty.length > 0);
  const known = p.days.some((d) => d.known.length > 0);
  // The day it was learnt counts too: what the app says that evening rests on the answers before.
  const had = (d: Day) => p.hardOn.includes(d.day) || d.day === p.taughtDay;
  const difficulty = !truth.difficulty
    ? said.length > 0
      ? "false"
      : known
        ? "rightly none"
        : "not known yet"
    : said.some(had)
      ? "true"
      : p.days.some((d) => p.hardOn.includes(d.day) && d.known.length > 0)
        ? "missed"
        : said.length > 0
          ? "said too late"
          : known
            ? "over before it was known"
            : "not known yet";
  const reasons = [...new Set(p.days.flatMap((d) => d.reasons))].map((r) => REASON_OF[r] ?? r);
  const right = reasons.includes(truth.reason ?? "");
  const wrong = reasons.some((r) => r !== truth.reason);
  const given = p.explanations.map((e) => e.id);
  const alone = p.days.filter((d) => d.alone.length > 0);
  const earlier = p.days.some((d) => d.earlier);
  const last = p.laterChecks.at(-1);
  return {
    difficulty,
    reason:
      reasons.length > 0
        ? right && wrong
          ? "right and wrong"
          : right
            ? "right"
            : "wrong"
        : !truth.difficulty
          ? "not needed"
          : NOBODY_COULD_TELL.includes(truth.reason!)
            ? "rightly none"
            : "none",
    firstDifficultyDay: said[0]?.day ?? null,
    firstHelpDay: p.explanations[0]?.day ?? null,
    sameExplanationAgain: given.length - new Set(given).size,
    aloneTooEarly:
      alone.length === 0
        ? "not observed"
        : alone.some((d) => p.hardOn.includes(d.day))
          ? "yes"
          : "no",
    earlierGap: truth.earlierGap
      ? earlier
        ? "named"
        : "not named"
      : earlier
        ? "wrongly named"
        : "not needed",
    laterCheck: !last
      ? "not observed"
      : last.passed === null
        ? "asked, nothing concluded"
        : last.passed
          ? "passed"
          : "not passed",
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
  const groupOf = (r: Result) =>
    [r.area, `grade ${r.grade}`, `app ${r.language}`, `questions ${r.languageOfUse}`].join(", ");
  return [...Map.groupBy(results, groupOf)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, rs]) => {
      const of = (k: keyof Verdict) => tally(rs.map((r) => String(r.verdict[k])));
      const days = (k: "firstHelpDay" | "firstDifficultyDay") =>
        rs.map((r) => r.verdict[k] ?? "not observed");
      const work = rs.flatMap((r) => r.played.days.map((d) => d.questions));
      return {
        group,
        cases: rs.length,
        withDifficulty: rs.filter((r) => r.truth.difficulty).length,
        difficulty: of("difficulty"),
        reason: of("reason"),
        firstHelpDay: days("firstHelpDay"),
        firstDifficultyDay: days("firstDifficultyDay"),
        casesWithSameExplanationAgain: rs.filter((r) => r.verdict.sameExplanationAgain > 0).length,
        sameExplanationAgain: rs.reduce((n, r) => n + r.verdict.sameExplanationAgain, 0),
        aloneTooEarly: of("aloneTooEarly"),
        earlierGap: of("earlierGap"),
        laterCheck: of("laterCheck"),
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
