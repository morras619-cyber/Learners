/**
 * DRAFT: when is another question an example for the child's own question? One rule, used to pick
 * the examples (example.ts), by the tests and by the survey (scripts/review/why-survey.ts).
 *
 * 1. The same task: what the child has to do, and with what kind of numbers.
 * 2. The same difficulty: a sum with a carry gets an example with a carry.
 * 3. No giveaway: the own answer is not in it. With only two names to choose from, one example
 *    points at the other one just as clearly, so then both cases are shown.
 *
 * Reviews of 26 December 2026 found each of these broken in some kind while the tests were green:
 * the rule stood in several places. Add a new rule here, not in example.ts.
 */
import type { Messages } from "@/i18n/en";
import type { Facts } from "../template-kit";
import type { Visual } from "../visuals";
import { givesAway } from "./gives-away";
import { whyFor } from "./index";
import { lawOf } from "./kinds";
import { fourSided } from "./ways";

/** A question as it is kept in the child's round. */
export type Shown = {
  prompt?: string;
  choices?: string[];
  answer?: string;
  type?: string;
  workedStep?: string;
  facts?: Facts;
  visual?: Visual;
};
export type Unlike =
  /** Something else has to be done, or with another kind of number. */
  | "task"
  /** What makes the own question hard is not in it. */
  | "easier"
  /** The own answer can be read in it. */
  | "answer"
  /** Two names to choose from, and the example shows only one: that points at the answer. */
  | "one-of-two";

const plain = (t: string) => t.replace(/\u00a0/g, " ");
const isAf = (m: Messages) => m.places[0] === "eenhede";
const numbers = (t: string) =>
  [...plain(t).matchAll(/\d+(?: \d{3})*/g)].map((x) => Number(x[0].replace(/ /g, "")));

// ---------- 1. The task ----------

/** Every name, thing and number out, the signs and the words of the question stay. */
const askedFor = (prompt: string) =>
  plain(prompt)
    .replace(/"[^"]*"/g, "@")
    // A power of ten: × 100 is moving digits, not multiplying.
    .replace(/(?<=[×÷] )1(?:0{1,2}| 000)(?= =)/g, "^")
    .replace(/(?<!\d)\d+(?: \d{3})*(?:[,/]\d+)?%?(?![\d's])/g, "#")
    .replace(/\p{Extended_Pictographic}\ufe0f?/gu, "@")
    .replace(/(?<=\p{Ll}[, ]+)\p{Lu}\p{Ll}+/gu, "@")
    .replace(/#(?: \+ (?:#|□)){2,}/g, "# + # + #")
    .replace(/(?:(?:#|□), ){2,}(?:#|□)/g, "#, #");
/** Half of the sums in a story kind are about something else: the reason tells which. */
const reasonOf = (says: string | undefined) => askedFor((says ?? "").split(/(?<=[.?]) /)[0]);
const whyIn = (key: string, q: Shown, m: Messages) =>
  whyFor(
    {
      ...q,
      templateKey: key,
      prompt: q.prompt ?? "",
      answer: q.answer ?? "",
      workedStep: q.workedStep ?? "",
    },
    isAf(m) ? "af" : "en",
  )?.workedStep;
/** "3/4 × 2/3": parts of parts. "9 × 1/3": so many times a part. */
const fractionKind = (text: string) =>
  /^\d+ \d+\/\d+$/.test(text) ? "mixed" : /^\d+\/\d+$/.test(text) ? "part" : "whole";
/** 4 for the 9 in 9 118, 1 for a unit digit; -1 for tenths. */
const placeOf = (answer: string) => {
  const [whole, after] = plain(answer).replace(/ /g, "").split(",");
  return after ? -after.length : whole.length;
};

/** What the child has to do in a question, without its numbers. */
export function taskOf(key: string, q: Shown, m: Messages): string {
  const { mq } = m;
  let prompt = plain(q.prompt ?? "");
  const answer = q.answer ?? "";
  const v = q.visual;
  const law = lawOf({ templateKey: key, prompt: q.prompt ?? "", answer }, mq);
  if (law) return `${law.law} ${law.op}`;
  // Names inside the question that say nothing about the task.
  const names = [
    ...(v?.kind === "barGraph" ||
    v?.kind === "pie" ||
    v?.kind === "pictograph" ||
    v?.kind === "tally"
      ? (v.kind === "barGraph" ? v.bars : v.kind === "pie" ? v.slices : v.rows).map((x) => x.label)
      : []),
    ...(v?.kind === "barGraph" ? (v.legend ?? []) : []),
    ...(v?.kind === "solid" ? [mq.solidName[v.solid]] : []),
    ...(key === "calendar" ? [...mq.days, ...mq.months] : []),
  ];
  for (const name of names) prompt = prompt.replaceAll(name, "@");
  const choices = (q.choices ?? []).map(plain);
  switch (key) {
    case "compare-measures": {
      // 1 cm is 10 mm, 1 m is 100 cm, 1 kg is 1 000 g: how far the digits move.
      const both = choices.join(" ");
      return /\d mm\b/.test(both) ? "10" : /\d cm\b/.test(both) ? "100" : "1000";
    }
    case "convert-units":
      return `${askedFor(prompt)}${/\d\/\d/.test(prompt) ? " parts" : ""}`;
    case "word-problem":
    case "measure-story":
    case "money":
      return reasonOf(whyIn(key, q, m));
    case "time-24h": {
      // Before noon the hours stay; after it they change; 12 and 0 have their own reason.
      const [, h, half] = /(\d{1,2}):\d\d(?: ([ap]\.m|[vn]m)\.)?/.exec(prompt) ?? [];
      const after = half && /^[pn]/.test(half) ? 12 : 0;
      const hour = half ? (Number(h) % 12) + after : Number(h);
      const part = hour === 0 ? "midnight" : hour < 12 ? "morning" : hour === 12 ? "noon" : "later";
      return `${askedFor(prompt)} ${part}`;
    }
    case "outcomes":
      return / (and|en) /.test(prompt) ? "two things" : "one thing";
    case "geometric-pattern":
      return v?.kind === "stickPattern" ? v.pattern : "";
    case "flow-diagram":
      return v?.kind === "flow" ? v.ops.map((op) => op[0]).join("") : "";
    // Which part is open, and how many parts there are, is only a size.
    case "expand-number":
    case "table-rule":
    case "name-shape":
    case "name-solid":
      return "";
    case "compare-fractions": {
      const [a, b] = choices.map((c) => c.split("/"));
      if (!a?.[1] || !b?.[1]) return "";
      return a[1] === b[1] ? "same pieces" : a[0] === b[0] ? "as many pieces" : "both differ";
    }
    // Which column: a unit digit is worth itself, and that hides what the question is about.
    case "place-value":
    case "decimal-place-value":
      return `place ${placeOf(answer)}`;
    case "multiply-fractions":
      return prompt.split(" = ")[0].split(" × ").map(fractionKind).join(" × ");
    case "add-subtract-fractions":
    case "add-fractions": {
      const sum = prompt.split(" = ")[0];
      const under = [...sum.matchAll(/\/(\d+)/g)].map((x) => x[1]);
      const pieces = under.length < 2 || new Set(under).size === 1 ? "same" : "other";
      return `${sum.split(/ [+−] /).map(fractionKind)} ${/ [+−] /.exec(sum)?.[0]} ${pieces}`;
    }
    case "fraction-of": {
      // "one third" and "1/3" need one part; "3/4" and "two thirds" need more.
      const words = [mq.fractionName(1, 2), mq.fractionName(1, 3)].map((x) => x.split(" ")[0]);
      const one =
        /(?<!\d)1\/\d/.test(prompt) || words.some((x) => new RegExp(` ${x} `).test(prompt));
      return `${askedFor(prompt).replace(/ \p{L}+ \p{L}+ (?=(of|van) #)/u, " # ")} ${one ? "one part" : "parts"}`;
    }
    case "integers":
      if (/\d/.test(prompt)) return askedFor(prompt);
      return `bigger, ${choices.filter((c) => c.startsWith("−")).length} below zero`;
    case "percent-of": {
      const p = Number(/(\d+)%/.exec(prompt)?.[1]);
      return `${askedFor(prompt)} ${100 % p === 0 ? "one part" : "parts"}`;
    }
    // In the tables, 3 × 10 is a table like the others.
    case "times-table":
    case "missing-number":
      return askedFor(prompt).replaceAll("^", "#");
    case "round-off":
      return `${askedFor(prompt)} ${numbers(prompt).at(-1)}`;
    default:
      return askedFor(prompt);
  }
}

// ---------- 2. What makes it hard ----------

type Hard = Record<string, string | number | boolean>;
const digit = (n: number, i: number) => Math.floor(n / 10 ** i) % 10;
const places = (n: number) => Array.from({ length: String(n).length }, (_, i) => i);
export const carries = (a: number, b: number) => {
  let c = 0;
  return places(Math.max(a, b)).some(
    (i) => (c = digit(a, i) + digit(b, i) + c >= 10 ? 1 : 0) === 1,
  );
};
export const exchanges = (a: number, b: number) => {
  let c = 0;
  return places(a).some((i) => (c = digit(a, i) - c < digit(b, i) ? 1 : 0) === 1);
};
/** What makes a sum with whole numbers hard: a carry, an exchange, a remainder, long factors. */
export function hardSum(a: number, op: string, b: number): Hard {
  if (op === "+") return { carry: carries(a, b), zero: a === 0 || b === 0 };
  if (op === "−") return { exchange: exchanges(a, b), zero: b === 0 };
  if (op === "×")
    return {
      long: [a, b].filter((x) => x > 10).length,
      round: [a, b].some((x) => x > 9 && x % 10 === 0),
      easy: a <= 1 || b <= 1,
    };
  return { remainder: a % b > 0, tens: a / b > 10, long: b > 10 };
}
const sumIn = (text: string) =>
  /^(\d+(?: \d{3})*) ([+−×÷]) (\d+(?: \d{3})*)(?= = |$)/.exec(plain(text));
const hardIn = (text: string): Hard => {
  const s = sumIn(text);
  return s ? hardSum(numbers(s[1])[0], s[2], numbers(s[3])[0]) : {};
};
/** The sum in a story, from its numbers and its answer. */
function hardStory(q: Shown): Hard {
  const [a, b] = numbers(q.prompt ?? "");
  const ans = numbers(q.answer ?? "")[0];
  if (b === undefined) return {};
  if (/shared|gelykop/.test(q.prompt ?? "")) return hardSum(a, "÷", b);
  if (a * b === ans && a + b === ans) return {};
  if (a + b === ans) return hardSum(a, "+", b);
  if (a - b === ans) return hardSum(a, "−", b);
  if (a * b === ans) return hardSum(a, "×", b);
  return Math.floor(a / b) === ans ? hardSum(a, "÷", b) : {};
}
const mixed = (text: string) => {
  const [, w, n, d] = /^(?:(\d+)(?: |$))?(?:(\d+)\/(\d+))?$/.exec(text) ?? [];
  return { whole: Number(w ?? 0), part: n ? Number(n) / Number(d) : 0 };
};

/** 16,3 + 10,3 in tenths: does it carry or exchange? */
function hardDecimal(prompt: string): Hard {
  const [, a, op, b] =
    /^(\d+(?:,\d+)?) ([+−]) (\d+(?:,\d+)?) = /.exec(prompt.replace(/ (?=\d{3})/g, "")) ?? [];
  if (!b) return {};
  const after = Math.max(...[a, b].map((x) => x.split(",")[1]?.length ?? 0));
  const [x, y] = [a, b].map((n) => Math.round(Number(n.replace(",", ".")) * 10 ** after));
  return hardSum(x, op, y);
}

/** What makes this question hard, as far as another question can have it too. */
export function hardOf(key: string, q: Shown): Hard {
  const prompt = plain(q.prompt ?? "");
  const v = q.visual;
  switch (key) {
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
    case "divide-remainder":
    case "add-subtract-within":
      return hardIn(prompt);
    case "times-table": {
      // Up to 10 × 10 a table is learnt with small numbers: only a remainder is another thing.
      const { remainder = false } = hardIn(prompt);
      return { remainder };
    }
    case "word-problem":
    case "measure-story": {
      // How long the numbers are is not what a story is about.
      const { long, tens, ...rest } = hardStory(q);
      void [long, tens];
      return rest;
    }
    case "money": {
      const [a, b, paid] = numbers(prompt);
      return b === undefined || paid !== undefined ? {} : { carry: carries(a, b) };
    }
    case "missing-addend": {
      const [a, total] = numbers(prompt.split("\n").at(-1) ?? "");
      return total === undefined
        ? {}
        : {
            ...hardSum(total, "−", a),
            far: total - a > 10,
            one: total - a === 1,
            teen: total > 20,
          };
    }
    case "flow-diagram": {
      if (v?.kind !== "flow" || !v.input) return {};
      const [first] = v.ops;
      return hardIn(`${plain(v.input)} ${first[0]} ${plain(first).replace(/^[+−×÷] ?/, "")}`);
    }
    case "repeated-addition": {
      const all = numbers(prompt.split(" = ")[0].replace(/ \+ /g, ";"));
      return { pastTen: all.reduce((a, b) => a + b, 0) >= 10 };
    }
    case "add-subtract-fractions":
    case "add-fractions": {
      const [x, y] = prompt
        .split(" = ")[0]
        .split(/ [+−] /)
        .map(mixed);
      if (!y) return {};
      return prompt.includes(" − ") ? { open: x.part < y.part } : { overOne: x.part + y.part >= 1 };
    }
    case "integers": {
      const x = /^(−?\d+) ([+−]) \(?(−?)(\d+)\)? = /.exec(prompt);
      if (!x) return {};
      const a = Number(x[1].replace("−", "-"));
      const end = a + (x[2] === "+" ? 1 : -1) * (x[3] ? -1 : 1) * Number(x[4]);
      return { overZero: a * end < 0 };
    }
    case "decimal-calc":
      return {
        ...hardDecimal(prompt),
        commas: prompt
          .split(" = ")[0]
          .split(/ [+−×÷] /)
          .map((x) => x.includes(","))
          .join(),
      };
    case "count-on": {
      const row = numbers((prompt.split("\n")[1] ?? "").replace(/, /g, ";"));
      return { step: row.length > 1 ? Math.abs(row[1] - row[0]) : 0 };
    }
    case "count-objects":
      return v?.kind === "bundles"
        ? { hundreds: !!v.hundreds }
        : { many: v?.kind === "objects" && v.count >= 5 };
    // A square is told from a rectangle by its sides; a triangle or a circle shows nothing of that.
    case "name-shape":
      return { four: fourSided(v) && (q.choices?.length ?? 0) > 2 };
    // The first one circled: nothing is counted.
    case "ordinal":
      return { first: v?.kind === "row" && v.marked === 1 };
    case "odd-even":
      return { tens: (numbers(prompt)[0] ?? 0) > 9 };
    case "pie-chart": {
      const it =
        v?.kind === "pie" ? v.slices.find((s) => prompt.includes(plain(s.label))) : undefined;
      return { onePart: it?.parts === 1 };
    }
    case "tally": {
      const it = v?.kind === "tally" ? v.rows.find((r) => prompt.includes(r.label)) : undefined;
      return { bundles: (it?.count ?? 0) >= 5 };
    }
    // A cube has six equal faces, and one layer needs no second sum.
    case "surface-area":
      return { cube: new Set(numbers(prompt)).size === 1 };
    case "volume":
      return { layers: v?.kind === "cuboid" && v.h > 1 };
    case "simple-interest":
      return { years: (numbers(prompt).at(-1) ?? 1) > 1 };
    case "area-formula":
      return { long: numbers(prompt).filter((n) => n > 10).length > 0 };
    default:
      return {};
  }
}

// ---------- 3. No giveaway ----------

/** A name to choose ("even", "parallel lines"): not a number, a picture or the letter of a bar. */
const isName = (c: string) => /\p{L}{2}/u.test(c) && !/\d/.test(c);
/** Two names, and nothing else to choose. */
export const twoNames = (q: Shown): [string, string] | null =>
  q.choices?.length === 2 && q.choices.every(isName) ? [q.choices[0], q.choices[1]] : null;

/** Kinds where the letter of a bar is the answer: it says nothing about the next question. */
export const LETTERS = new Set(["longest-shortest"]);

/**
 * Why `examples` (one question, or both cases) would be no example for `own`. Empty: it is one.
 * `texts`: everything that can be read in it.
 */
export function unlike(
  key: string,
  own: Shown,
  examples: Shown[],
  texts: string[],
  m: Messages,
): Unlike[] {
  const found = new Set<Unlike>();
  const task = taskOf(key, own, m);
  const hard = JSON.stringify(hardOf(key, own));
  for (const q of examples) {
    if (taskOf(key, q, m) !== task) found.add("task");
    if (JSON.stringify(hardOf(key, q)) !== hard) found.add("easier");
  }
  const two = twoNames(own);
  const shown = new Set(examples.map((q) => q.answer));
  const both = !!two && two.every((name) => shown.has(name));
  if (two && !both && two.some((name) => shown.has(name))) found.add("one-of-two");
  if (
    own.answer !== undefined &&
    !both &&
    !LETTERS.has(key) &&
    givesAway(texts, { templateKey: key, answer: own.answer })
  )
    found.add("answer");
  return [...found];
}

/** Drafted lessons (src/practice/how-to) whose own numbers do not yet see to this rule. */
export const LESSONS = new Set(["word-problem", "measure-story", "money", "add-subtract-within"]);
/** Is a drafted lesson as hard as the question it teaches for? */
export const asHard = (key: string, own: Shown, lesson: { prompt: string; answer: string }) =>
  !LESSONS.has(key) || JSON.stringify(hardOf(key, own)) === JSON.stringify(hardOf(key, lesson));
