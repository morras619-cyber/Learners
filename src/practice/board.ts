/**
 * Smart Teaching Board (docs/specs/wraggies-smart-teaching-board.md): the one trusted
 * mathematical layer behind the practice desk's chalkboard, for web and mobile alike.
 *
 * A board model is made by the question's own generator from its own numbers (never by reading
 * display text, keywords or the order of taps). It is checked here with exact arithmetic: every
 * step must compute, each step must use only marked quantities or the previous result, and the
 * last result must equal the marking answer. A model that fails is dropped (the desk keeps
 * neutral highlighting and manual working) and the mismatch is logged for review.
 *
 * Kept on the server with the answer. The screen gets only where each quantity sits in the
 * prompt and its label (`boardView`); a step is given out only by `revealBoard`, after the
 * request has been recorded as help.
 */

import { boardWordsFor } from "@/i18n/board-words";

/** An exact number: a fraction n/d in lowest terms, d > 0. Whole numbers have d = 1. */
export type Exact = { n: number; d: number };

export type BoardQuantity = {
  id: string;
  /** Where the quantity sits in the prompt: [start, end) character offsets. */
  start: number;
  end: number;
  /** What the board writes when the child marks it ("4 pens", "R116", "3/4"). */
  label: string;
  value: Exact;
  /** A fraction as written (2/4 stays 2/4): steps may use its parts as "id.top" and "id.bottom". */
  parts?: { top: number; bottom: number };
};

export type BoardStep = {
  /** The marked quantities this step needs. Empty: it follows from the previous step alone. */
  needs: string[];
  /** Left side: a quantity id, a fraction part ("fraction.bottom") or "previous". */
  a: string;
  op: "×" | "÷";
  b: string;
  result: Exact;
  /** Why this step, in the child's language. */
  say: string;
};

export type BoardModel = {
  family: "rate" | "fraction-of";
  /** The prompt the places refer to: must be the question's own prompt. */
  prompt: string;
  quantities: BoardQuantity[];
  steps: BoardStep[];
};

/** What the screen may know before any help: quantity places and labels, never steps. */
export type BoardView = {
  quantities: { id: string; start: number; end: number; label: string }[];
  words: BoardWords;
};

export type BoardWords = { ready: string; notEnough: string; next: string };

// ---- exact arithmetic ----

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function exact(n: number, d = 1): Exact {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) {
    throw new RangeError("not an exact number");
  }
  const g = gcd(n, d) || 1;
  const sign = d < 0 ? -1 : 1;
  return { n: (sign * n) / g, d: (sign * d) / g };
}

const same = (x: Exact, y: Exact) => x.n === y.n && x.d === y.d;

/** The value a step refers to: a quantity, or one part of a written fraction. */
function refValue(ids: Map<string, BoardQuantity>, ref: string): Exact | null {
  const [id, part] = ref.split(".");
  const q = ids.get(id);
  if (!q) return null;
  if (!part) return q.value;
  if (!q.parts || (part !== "top" && part !== "bottom")) return null;
  return exact(q.parts[part]);
}

function apply(a: Exact, op: BoardStep["op"], b: Exact): Exact | null {
  if (op === "×") return exact(a.n * b.n, a.d * b.d);
  if (b.n === 0) return null;
  return exact(a.n * b.d, a.d * b.n);
}

/** The marking answer as an exact number ("203", "0,75"), or null if it is not a plain number. */
export function answerExact(answer: string): Exact | null {
  const t = answer.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(t);
  if (!m) return null;
  const decimals = m[3] ?? "";
  const n = Number((m[1] === "-" ? "-" : "") + m[2] + decimals);
  return exact(n, 10 ** decimals.length);
}

export function formatExact(x: Exact): string {
  // Board numbers are written as the child would: whole numbers plainly, others as fractions.
  return x.d === 1 ? String(x.n) : `${x.n}/${x.d}`;
}

// ---- building a model from a generator's own numbers ----

const OPEN = 0xe000;
const CLOSE = "\ue0ff";

/**
 * Renders the prompt with each argument wrapped in private markers, then removes them and
 * records where each argument landed. Language-independent: the sentence itself places them.
 */
export function placeArgs(render: (...args: string[]) => string, args: string[]) {
  const marked = render(...args.map((a, i) => String.fromCharCode(OPEN + i) + a + CLOSE));
  const spans: { start: number; end: number }[] = [];
  let out = "";
  let open: { i: number; start: number } | null = null;
  for (const ch of marked) {
    const c = ch.charCodeAt(0);
    if (c >= OPEN && c < OPEN + args.length) open = { i: c - OPEN, start: out.length };
    else if (ch === CLOSE && open) {
      spans[open.i] = { start: open.start, end: out.length };
      open = null;
    } else out += ch;
  }
  return { prompt: out, spans };
}

/** A money amount includes the "R" written just before its digits. */
function withRand(prompt: string, span: { start: number; end: number }) {
  return prompt[span.start - 1] === "R" ? { start: span.start - 1, end: span.end } : span;
}

// ---- checking ----

/** Problems with a model; empty when it is safe to offer. */
export function checkBoard(model: BoardModel, prompt: string, answer: string): string[] {
  const problems: string[] = [];
  if (model.prompt !== prompt) problems.push("made for a different prompt");
  const ids = new Map(model.quantities.map((q) => [q.id, q]));
  if (ids.size !== model.quantities.length) problems.push("duplicate quantity id");
  const sorted = [...model.quantities].sort((x, y) => x.start - y.start);
  sorted.forEach((q, i) => {
    if (q.start < 0 || q.end > prompt.length || q.start >= q.end)
      problems.push(`${q.id}: bad place`);
    if (i > 0 && q.start < sorted[i - 1].end) problems.push(`${q.id}: overlaps`);
  });
  if (!model.steps.length) problems.push("no steps");
  let previous: Exact | null = null;
  model.steps.forEach((s, i) => {
    const value = (ref: string): Exact | null => {
      if (ref === "previous") return previous;
      // A step may only use a quantity the child has marked for it or for an earlier step.
      const id = ref.split(".")[0];
      const allowed = model.steps.slice(0, i + 1).some((t) => t.needs.includes(id));
      return allowed ? refValue(ids, ref) : null;
    };
    for (const id of s.needs) if (!ids.has(id)) problems.push(`step ${i + 1}: unknown ${id}`);
    const a = value(s.a);
    const b = value(s.b);
    const r = a && b ? apply(a, s.op, b) : null;
    if (!r) problems.push(`step ${i + 1}: cannot compute`);
    else if (!same(r, s.result)) problems.push(`step ${i + 1}: result does not compute`);
    if (i > 0 && s.a !== "previous" && s.b !== "previous") {
      problems.push(`step ${i + 1}: does not follow the previous step`);
    }
    previous = r;
  });
  const marked = answerExact(answer);
  if (!marked) problems.push("answer is not a number");
  else if (previous && !same(previous, marked)) problems.push("last step is not the marked answer");
  return problems;
}

/** The model if it passes every check; otherwise null, with the reason logged for review. */
export function trustedBoard(
  model: BoardModel | undefined,
  prompt: string,
  answer: string,
  source: string,
): BoardModel | undefined {
  if (!model) return undefined;
  const problems = checkBoard(model, prompt, answer);
  if (!problems.length) return model;
  // Never shown to a child: the desk falls back to neutral highlighting and manual working.
  console.warn(`[board] ${source}: model not offered (${problems.join("; ")})`);
  return undefined;
}

// ---- what the screen sees ----

export function boardView(model: BoardModel, words: BoardWords): BoardView {
  return {
    // Neutral ids ("q1", "q2", …): the model's own names ("want", …) would hint at the method.
    quantities: model.quantities.map(({ start, end, label }, i) => ({
      id: `q${i + 1}`,
      start,
      end,
      label,
    })),
    words,
  };
}

/** The model's quantity ids for the neutral ids the device sent; unknown ones are dropped. */
export function markedIds(model: BoardModel, marks: string[]): string[] {
  const ids = marks.map((m) =>
    /^q\d{1,2}$/.test(m) ? model.quantities[Number(m.slice(1)) - 1]?.id : undefined,
  );
  return [...new Set(ids.filter((id): id is string => !!id))];
}

export type BoardReveal = {
  /** Steps unlocked by the child's marks (and Next taps), in order. */
  steps: { text: string; say: string }[];
  /** Another step can follow without marking anything new: offer "Next step". */
  more: boolean;
  /** The marks do not fit a step: a neutral prompt, never a guess. */
  notEnough: boolean;
};

/**
 * Which steps the child's marks unlock. Order-independent: only the set of marked quantities
 * counts. A step that needs nothing new waits for a "Next step" tap (`next` counts the taps).
 */
export function revealBoard(model: BoardModel, marked: string[], next: number): BoardReveal {
  const set = new Set(marked);
  const ids = new Map(model.quantities.map((q) => [q.id, q]));
  const steps: BoardReveal["steps"] = [];
  let taps = next;
  let previous: Exact | null = null;
  let more = false;
  for (const s of model.steps) {
    if (s.needs.length === 0) {
      if (!steps.length) break;
      if (taps <= 0) {
        more = true;
        break;
      }
      taps--;
    } else if (!s.needs.every((id) => set.has(id))) break;
    const side = (ref: string) => formatExact(ref === "previous" ? previous! : refValue(ids, ref)!);
    steps.push({
      text: `${side(s.a)} ${s.op} ${side(s.b)} = ${formatExact(s.result)}`,
      say: s.say,
    });
    previous = s.result;
  }
  const quantities = model.quantities.filter((q) => set.has(q.id)).length;
  return { steps, more, notEnough: steps.length === 0 && quantities >= 2 };
}

// ---- the first two families ----

type RateWords = { rate: (k: string, cost: string, want: string) => string };

/** "4 pens cost R116. How many rand do 7 pens cost?": 116 ÷ 4 = 29, then 29 × 7 = 203. */
export function rateBoard(
  mq: RateWords,
  f: (n: number) => string,
  k: number,
  each: number,
  want: number,
): BoardModel {
  const w = boardWordsFor(mq);
  const cost = each * k;
  const { prompt, spans } = placeArgs(mq.rate, [f(k), f(cost), f(want)]);
  const money = withRand(prompt, spans[1]);
  return {
    family: "rate",
    prompt,
    quantities: [
      { id: "count", ...spans[0], label: w.items(f(k)), value: exact(k) },
      { id: "cost", ...money, label: prompt.slice(money.start, money.end), value: exact(cost) },
      { id: "want", ...spans[2], label: w.items(f(want)), value: exact(want) },
    ],
    steps: [
      {
        needs: ["count", "cost"],
        a: "cost",
        op: "÷",
        b: "count",
        result: exact(each),
        say: w.oneCost(f(cost), f(k)),
      },
      {
        needs: ["want"],
        a: "previous",
        op: "×",
        b: "want",
        result: exact(each * want),
        say: w.times(f(each), f(want)),
      },
    ],
  };
}

type FractionOfWords = { fractionOfNumber: (fr: string, n: string) => string };

/** "What is 3/4 of 20?": 20 ÷ 4 = 5 (the denominator), then 5 × 3 = 15 (the numerator). */
export function fractionOfBoard(
  mq: FractionOfWords,
  f: (n: number) => string,
  fraction: string,
  n: number,
  d: number,
  whole: number,
): BoardModel {
  const w = boardWordsFor(mq);
  const { prompt, spans } = placeArgs(mq.fractionOfNumber, [fraction, f(whole)]);
  const one = whole / d;
  return {
    family: "fraction-of",
    prompt,
    quantities: [
      {
        id: "fraction",
        ...spans[0],
        label: prompt.slice(spans[0].start, spans[0].end),
        value: exact(n, d),
        parts: { top: n, bottom: d },
      },
      { id: "whole", ...spans[1], label: f(whole), value: exact(whole) },
    ],
    steps: [
      {
        needs: ["fraction", "whole"],
        a: "whole",
        op: "÷",
        b: "fraction.bottom",
        result: exact(one),
        say: w.denominator(f(d), f(whole), f(one)),
      },
      {
        needs: [],
        a: "previous",
        op: "×",
        b: "fraction.top",
        result: exact(one * n),
        say: w.numerator(f(n), f(one), f(one * n)),
      },
    ],
  };
}
