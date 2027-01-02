/**
 * A made-up child who spells Afrikaans plurals in one way (UEI3, pilot B). Written in the shape of
 * the comparator's cases (docs/review/uei2/case-format.md on its branch), so the two can be compared
 * later. It knows the questions and its own way of spelling, and nothing of the app's rules: it
 * imports none of them. What it does is never proof that a real child learns.
 */
import { z } from "zod";
import { chance, pickOne, type SimRng } from "../learner/rng";

export const HOWS = [
  "right",
  "always-doubles",
  "never-doubles",
  "keeps-both-vowels",
  "adds-s",
  "does-not-know-the-word",
  "guess",
] as const;
type How = (typeof HOWS)[number];

const key = z.union([z.string(), z.array(z.string()), z.record(z.string(), z.string())]);
const answers = z.strictObject({
  how: z.enum(HOWS),
  slip: z.number().min(0).max(1),
  guess: z.number().min(0).max(1),
  exact: z.record(z.string(), key).optional(),
});
export const caseSchema = z.strictObject({
  id: z.string(),
  area: z.literal("afrikaans-plurals"),
  language: z.literal("af"),
  story: z.string(),
  truth: z.strictObject({
    difficulty: z.boolean(),
    reason: z.string().nullable(),
    earlierGap: z.boolean(),
    learns: z.enum(["first-explanation", "second-explanation", "never", "not-needed"]),
    remembers: z.boolean(),
  }),
  phases: z
    .array(
      z.union([
        z.strictObject({ fromDay: z.int().min(0), answers }),
        z.strictObject({ when: z.literal("taught"), answers }),
        z.strictObject({ when: z.literal("forgot"), afterDays: z.int().min(0), answers }),
      ]),
    )
    .min(1),
  days: z.array(z.int().min(0)).min(1),
  usesHelp: z.enum(["never", "when-wrong", "always"]),
});
export type PluralCase = z.infer<typeof caseSchema>;

/** A question as its file writes it. */
export type PluralQuestion = {
  id: string;
  format: "choose_one" | "word_bank" | "true_false" | "choose_all" | "match";
  af: {
    prompt: string;
    options?: Record<string, string>;
    targets?: Record<string, string>;
  };
  answer: z.infer<typeof key>;
};
const written = (a: z.infer<typeof key>) =>
  typeof a === "string"
    ? a
    : Array.isArray(a)
      ? a.join(",")
      : Object.entries(a)
          .map((pair) => pair.join(":"))
          .join(",");

const DOUBLE_VOWEL = /aa|ee|oo|uu/;
/** How a plural is written, next to the word for one. */
function shape(plural: string, one: string) {
  if (plural === one) return "one";
  if (!plural.endsWith("e")) return "s";
  if (/([a-z])\1e$/.test(plural)) return "doubled";
  return DOUBLE_VOWEL.test(plural) ? "both-vowels" : "plain";
}
/** How this child would write the plural of this word. */
function wants(how: How, one: string) {
  const long = DOUBLE_VOWEL.test(one);
  if (how === "always-doubles") return "doubled";
  if (how === "never-doubles") return "plain";
  if (how === "adds-s") return "s";
  if (how === "keeps-both-vowels") return long ? "both-vowels" : "doubled";
  return long ? "plain" : "doubled";
}
/** "Which are spelt right?" shows no word for one: this is what the child takes them to come from. */
const ONE: Record<string, string> = {
  steene: "steen",
  pere: "peer",
  slotte: "slot",
  boote: "boot",
  rokke: "rok",
  roke: "rok",
  motte: "mot",
  mote: "mot",
};

/** Every answer the screen would take. */
function possible(q: PluralQuestion): string[] {
  if (q.format === "true_false") return ["true", "false"];
  const options = Object.keys(q.af.options!);
  if (q.format === "choose_all")
    return Array.from({ length: 2 ** options.length - 1 }, (_, i) =>
      options.filter((_, bit) => (i + 1) & (1 << bit)).join(","),
    );
  if (q.format !== "match") return options;
  const orders = (xs: string[]): string[][] =>
    xs.length < 2
      ? [xs]
      : xs.flatMap((x) => orders(xs.filter((y) => y !== x)).map((o) => [x, ...o]));
  return orders(Object.keys(q.af.targets!)).map((o) =>
    options.map((left, i) => `${left}:${o[i]}`).join(","),
  );
}

/** What this way of spelling gives on this question; null: nothing here looks right to the child. */
function byWay(q: PluralQuestion, how: How): string | null {
  // Each word starts with another letter, so matching them asks no spelling at all.
  if (how === "right" || q.format === "match") return written(q.answer);
  if (q.format === "true_false") {
    const [one, many] = [...q.af.prompt.matchAll(/(\p{L}+)[,.]/gu)].map((m) => m[1]);
    return String(shape(many, one) === wants(how, one));
  }
  const options = Object.entries(q.af.options!);
  if (q.format === "choose_all")
    return (
      options
        .filter(([, word]) => shape(word, ONE[word]) === wants(how, ONE[word]))
        .map(([letter]) => letter)
        .join(",") || null
    );
  const one =
    /^Een (\p{L}+),/u.exec(q.af.prompt)?.[1] ??
    options.map(([, word]) => word).sort((x, y) => x.length - y.length)[0];
  return options.find(([, word]) => shape(word, one) === wants(how, one))?.[0] ?? null;
}

/** The answers in use on this day. `taughtOn`: the day of the explanation that helps this child. */
export function answersOn(c: PluralCase, day: number, taughtOn: number | null) {
  const started = c.phases.filter((p) => {
    if ("fromDay" in p) return p.fromDay <= day;
    if (taughtOn === null) return false;
    return p.when === "taught" ? taughtOn <= day : taughtOn + p.afterDays <= day;
  });
  return (started.at(-1) ?? c.phases[0]).answers;
}

/** The child's answer, in the form the screen sends. */
export function answerOf(
  q: PluralQuestion,
  a: PluralCase["phases"][number]["answers"],
  rng: SimRng,
): string {
  const exact = a.exact?.[q.id];
  if (exact !== undefined) return written(exact);
  const all = possible(q);
  const blind = a.how === "guess" || a.how === "does-not-know-the-word" || chance(rng, a.guess);
  const mine = blind ? null : byWay(q, a.how);
  if (mine === null) return pickOne(rng, all);
  const right = written(q.answer);
  return mine === right && chance(rng, a.slip)
    ? pickOne(
        rng,
        all.filter((x) => x !== right),
      )
    : mine;
}
