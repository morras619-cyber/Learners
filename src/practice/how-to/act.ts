/**
 * What the CHILD does in a lesson (founder: "I show you, we do it together, you try"). A lesson is
 * a list of steps with pictures (tutor.ts). This file looks at how the picture changes from one
 * step to the next and turns that change into something to do: make the jump, deal the round, open
 * the ten, cut the bar, or choose what goes in the box. No lesson has to be written again for it.
 *
 * Nothing here is stored, marked or counted; the lesson stays help. An action never uses the
 * child's own question: only what the example itself shows.
 */
import { formatNumber as f } from "../numbers";
import type { Scene, Step, Token } from "../tutor";
import { drawnAct, type Choose, type Drawn } from "./draw";
import type { Visual } from "../visuals";
import {
  equationIn,
  equationOf,
  fractionOptions,
  optionsFor,
  type Equation,
  type Option,
} from "./wrong-ideas";

type BarGraph = Extract<Visual, { kind: "barGraph" }>;
type Pictograph = Extract<Visual, { kind: "pictograph" }>;

/**
 * What the step points at in its picture, when the picture itself does not change: "this row",
 * "the jumps", "the part that is left". `text` is only what the step says too.
 */
export type Mark =
  /** Number line: the start, where you land, the jumps counted, the way still to go, all of it. */
  | { on: "start" | "land" | "count" }
  | { on: "far" | "span"; text: string }
  /** Pieces of a ruler, each with its length. */
  | { on: "spans"; spans: { from: number; to: number; text: string }[] }
  /** Rows of dots: every row counted, one row, or a gap after row `n`. */
  | { on: "rows"; by?: number }
  | { on: "row"; text: string }
  | { on: "split"; n: number }
  /** The sum that the step says, under a drawing that stays the same (under.ts). */
  | { on: "sum"; text: string }
  /** Everything together. */
  | { on: "all"; text: string }
  /** A bar in parts: the white ones counted; the first; the first `n`. */
  | { on: "rest" }
  | { on: "one"; text: string }
  | { on: "part"; n: number; text: string }
  /** The same in every piece. */
  | { on: "each"; text: string }
  /** Area: the cell that is still open; the numbers on top together. */
  | { on: "open" | "heads"; text: string }
  /** Place value table: where to start, the names, the places after, what the digit is worth. */
  | { on: "left" | "names" | "later" }
  | { on: "worth"; text: string }
  /** Tens and ones, each with its name under it. */
  | { on: "called"; names: string[] }
  /** A piece of a word. */
  | { on: "piece"; from: number; to: number }
  /** Columns of a table, and jumps from one column to another. */
  | {
      on: "cols";
      cols: number[];
      text?: string;
      jumps?: { row: "top" | "bottom"; from: number; to: number; text: string }[];
    }
  /** Stars in rows of five: the first two rows are ten; one full row; the last number counted. */
  | { on: "ten" | "five" };

/** Pictures only this layer draws: things that grow while the child works. */
export type Pic = Shown & { mark?: Mark };
type Shown =
  | Drawn
  | Exclude<Scene, { kind: "jumps" | "dots" }>
  /** `first`: one row (or, after a turn, one column) in another colour, to follow it. */
  | (Extract<Scene, { kind: "dots" }> & { first?: "row" | "col" })
  /** `notes`: a second row under the line, one for each stop (times under minutes). */
  | (Extract<Scene, { kind: "jumps" }> & { notes?: string[] })
  /** `total` things shared between `kids`; `rounds` have been dealt. */
  | { kind: "sharing"; total: number; kids: number; rounds: number }
  /** `total` loose things; `made` groups of `size` are made (the last may be the leftovers). */
  | { kind: "grouping"; total: number; size: number; made: number }
  /**
   * `count` boxes, `filled` of them with `size` dots; under each of the first `said` boxes how many
   * there are so far. `total`: how many boxes, said once.
   */
  | { kind: "plates"; count: number; size: number; filled: number; said?: number; total?: string }
  /** Base-ten blocks that have not been swapped yet, or just have. */
  | { kind: "blocks"; blocks: Blocks; text: string }
  /** The area picture with a box in the next cell. */
  | { kind: "areaGap"; rowParts: number[]; colParts: number[]; filled: number }
  /**
   * A clock that shows what the step talks about: one hand in `focus`, and numbers printed round the
   * outside at a minute mark (`at`). `counting`: the child taps those numbers one after the other.
   */
  | {
      kind: "clock";
      hour: number;
      minute: number;
      focus?: "short" | "long";
      rim: { at: number; n: number }[];
      counting?: boolean;
      /** Rounds the long hand has made (half rounds too); `tally`: with their numbers. */
      turns?: number;
      tally?: boolean;
    }
  /** A bar for the whole and one for each part. `open`: the other part is still a "?". */
  | {
      kind: "parts";
      total: number;
      part: number;
      open?: boolean;
      ring?: "part" | "rest";
    }
  /** Two bars laid end to end; the length of both is still a "?". */
  | { kind: "joined"; parts: { n: number; label: string }[] }
  | { kind: "stars"; n: number }
  /**
   * A bar graph that points: `lit` bars are bright, the others pale; `side` jumps from line to line
   * along the numbers; a dotted line from the top of every lit bar to the side (`guides`); its
   * number on top (`tops`); its lines as boxes. `askBar`: the child taps the lit bar first.
   */
  | {
      kind: "graph";
      graph: BarGraph;
      lit?: { bar: number; second: boolean }[];
      askBar?: boolean;
      side?: number;
      guides?: boolean;
      tops?: boolean;
      boxes?: boolean;
      key?: boolean;
    }
  /**
   * A pictograph that points: bright rows; the key; pictures from `from` have no partner. A number
   * under each picture: counted, what one is worth, or counted in that. `totals`: after the row.
   */
  | {
      kind: "picto";
      graph: Pictograph;
      lit?: number[];
      showKey?: boolean;
      key?: boolean;
      from?: number;
      under?: "count" | "each" | "worth";
      totals?: "count" | "value";
    }
  /**
   * One piece of a bar in a graph, from line `from` to line `to`; `counted` lines are counted. The
   * lines are counted 1, 2, 3, or in the numbers of the graph (`worth` for each line).
   */
  | {
      kind: "graphPiece";
      graph: BarGraph;
      bar: number;
      second: boolean;
      from: number;
      to: number;
      counted: number;
      worth?: number;
      /** A dotted line from the top to the number on the side. */
      guide?: boolean;
    };
export type Blocks = { hundreds: number; tens: number; ones: number };
type Of<K> = Extract<Scene, { kind: K }>;

/** What to do; the words are in src/i18n/do-it.ts. `n` is the number the words need. */
export type TapAsk =
  | "jump"
  | "deal"
  | "group"
  | "row"
  | "plate"
  | "sayPlate"
  | "turn"
  | "split"
  | "colour"
  | "takeColour"
  | "cut"
  | "together"
  /** The step's own words say what to tap (draw.ts). */
  | "drawn"
  | "openTen"
  | "openHundred"
  | "openTenBlock"
  | "openHundredBlock"
  | "tieOnes"
  | "makeTen"
  | "makeHundred"
  | "addSticks"
  | "takeSticks"
  | "addTens"
  | "takeTens"
  | "left"
  | "right"
  | "findDigit"
  | "gap"
  | "land"
  | "fives"
  | "line"
  | "side";

export type Act =
  /** Nothing to do: only a better picture for this step. */
  | { kind: "look"; pic: Pic }
  /** Each tap shows the next frame. After `taps` taps the rest follows by itself. */
  | { kind: "tap"; ask: TapAsk; n?: string; frames: Pic[]; taps: number }
  /** A question about the example. `spots`: the answers are places in the picture itself. */
  | {
      kind: "pick";
      ask: "box" | "digit" | "differ" | "find" | "near" | "bar";
      /** The step's own question, when it asks one. */
      question?: string;
      pic: Pic;
      options: Option[];
      right: number;
      spots: boolean;
      after: Pic;
    };

export type DoStep = Step & {
  /** A sharing story: how many children share, so the picture is dealing, not grouping. */
  share?: number;
  /** A better picture than `scene`, which only this layer can draw. */
  draw?: Pic;
  /** What to tap on this drawing, in the child's language. */
  tap?: string;
  /** A question the lesson asks itself, and the picture it is asked about. */
  choose?: Choose;
  before?: Pic;
  /** The same thing over and over: after this many taps the rest follows by itself. */
  taps?: number;
  /** Another number or another look, not a change to the picture before: nothing goes away. */
  fresh?: boolean;
};
export const pictureOf = (s: DoStep): Pic => s.draw ?? s.scene;
/** The picture without what the step points at: that comes when the thing is done. */
function bare(pic: Pic): Pic {
  const rest = { ...pic };
  delete rest.mark;
  return rest;
}

export const MAX_TAPS = 6;
/** After this many the child has seen how it goes; the rest fills itself in. */
const TAPS_WHEN_MANY = 3;
export const maxActs = (grade: number) => (grade <= 3 ? 3 : 4);
/**
 * The most screens one way of a lesson may have: its steps, and every tap that shows a new picture.
 * A long run of taps is shortened first; the rest of it then follows by itself.
 */
export const maxScreens = (grade: number) => (grade <= 3 ? 10 : 12);
/** How many screens a child goes through: each step, each tap and each question. */
export const screensOf = (acts: (Act | null)[]) =>
  acts.reduce((n, a) => n + 1 + (a?.kind === "tap" ? a.taps : a?.kind === "pick" ? 1 : 0), 0);
export const maxQuestions = (grade: number) => (grade <= 3 ? 1 : 2);

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (t: string) => t.replace(/\u00a0/g, " ");
const lineText = (line: Token[]) => plain(line.map((t) => t.text).join(" "));
const whole = (t: string) =>
  /^\d{1,3}(?:[ \u00a0]?\d{3})*$/.test(t) ? +t.replace(/\D/g, "") : null;
const upTo = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from) + 1 }, (_, i) => from + i);
const numbersIn = (t: string) =>
  [...t.matchAll(/\d+(?:[ \u00a0]\d{3})*/g)].map((x) => +x[0].replace(/\D/g, ""));

/** Numbers a step has already shown or said (a hidden end of a number line is not shown). */
function told(s: Step): number[] {
  const c = s.scene;
  const drawn =
    c.kind === "lines"
      ? c.lines.map(lineText).join("\n")
      : c.kind === "jumps"
        ? c.stops.slice(0, c.shown + 1).join("\n")
        : c.kind === "chart"
          ? c.numbers.join("\n")
          : "";
  return numbersIn(`${s.say}\n${drawn}`);
}

/** "What do you say next? 8. So ..." -> "What do you say next?" when the rest is the answer. */
function questionIn(say: string, answer: number): string | undefined {
  const x = /^([^?]+\?) \S/.exec(say);
  const asked = x?.[1];
  return asked && !numbersIn(asked).includes(answer) ? asked : undefined;
}

/** "300 + 40 + 2" coloured by place, as numbers per place; null for any other line. */
function placesIn(line: Token[] | undefined): number[] | null {
  const parts = (line ?? []).filter((t) => t.tone !== "muted");
  const tones = ["units", "tens", "hundreds"];
  if (parts.length < 2) return null;
  const out = [0, 0, 0];
  for (const t of parts) {
    const at = tones.indexOf(t.tone ?? "");
    const n = whole(t.text);
    if (at < 0 || n === null || n % 10 ** at !== 0) return null;
    out[at] = n;
  }
  return out;
}

/**
 * The blocks that belong to a "break it up and take away" picture: what is still there. Null when
 * the picture is something else, or has too many blocks for a phone.
 */
export function blocksOf(scene: Pic): Blocks | null {
  if (scene.kind !== "lines" || scene.lines.length < 2) return null;
  const [first, second, found] = scene.lines;
  const top = placesIn(first);
  if (!top || !second[0]?.text.startsWith("−")) return null;
  const left = [...top];
  // The third line holds what is left, place by place; "…" is still to do.
  const cells = (found ?? []).filter((t) => t.text !== "=" && t.text !== "+");
  cells.forEach((t, i) => {
    const n = whole(t.text);
    if (n !== null) left[cells.length - 1 - i] = n;
  });
  return { hundreds: left[2] / 100, tens: left[1] / 10, ones: left[0] };
}

/** One frame per thing while that is at most six taps; else a frame per colour. */
function barFrames(from: Of<"bar">, to: Of<"bar">): Pic[] {
  const at = (a: number, b: number): Pic => ({ kind: "bar", d: to.d, a, b });
  const count = Math.abs(to.a - from.a) + Math.abs(to.b - from.b);
  if (count > MAX_TAPS || (to.a !== from.a && to.b !== from.b))
    return [at(from.a, from.b), at(to.a, from.b), at(to.a, to.b)].filter(
      (x, i, all) => i === 0 || !same(x, all[i - 1]),
    );
  const dir = (x: number) => Math.sign(x);
  return upTo(0, count).map((k) =>
    at(from.a + dir(to.a - from.a) * k, from.b + dir(to.b - from.b) * k),
  );
}

type Sticks = { tens: number; ones: number };
const sticksOf = (s: Pic | undefined): Sticks | null =>
  s?.kind === "visual" && s.visual.kind === "bundles" && !s.visual.hundreds ? s.visual : null;
const sticks = (tens: number, ones: number): Pic => ({
  kind: "visual",
  visual: { kind: "bundles", tens, ones },
});

type Found = {
  at: number;
  act: Exclude<Act, { kind: "look" }>;
  /** Changing how a number is made up teaches most; then questions; then doing one more. */
  weight: number;
};

const tap = (at: number, ask: TapAsk, frames: Pic[], weight = 1, n?: number): Found => ({
  at,
  weight,
  act: { kind: "tap", ask, frames, taps: 0, ...(n === undefined ? {} : { n: f(n) }) },
});

function sticksAct(at: number, was: Sticks, now: Sticks): Found | null {
  const [t, o] = [now.tens - was.tens, now.ones - was.ones];
  const frames = [sticks(was.tens, was.ones), sticks(now.tens, now.ones)];
  if (t === -1 && o === 10) return tap(at, "openTen", frames, 3);
  if (t === 1 && o === -10) return tap(at, "tieOnes", frames, 3);
  if (t !== 0 && o !== 0) return null;
  const k = Math.abs(t || o);
  if (k === 0) return null;
  const each = upTo(0, k).map((i) =>
    sticks(was.tens + Math.sign(t) * i, was.ones + Math.sign(o) * i),
  );
  const ask = t > 0 ? "addTens" : t < 0 ? "takeTens" : o > 0 ? "addSticks" : "takeSticks";
  return tap(at, ask, each, 1, k);
}

function chartAct(at: number, was: Of<"chart">, now: Of<"chart">): Found | null {
  const h = now.highlight;
  if (h === undefined || h === was.highlight || !same(was.numbers, now.numbers)) return null;
  const texts = now.numbers.map(String);
  const places = Math.max(...texts.map((t) => t.length));
  const frames: Pic[] = [was, now];
  const digit = (t: string, place: number) => t[t.length - 1 - place];
  if (texts.length === 2 && texts[0].length === texts[1].length && was.highlight === undefined) {
    const differ = [...texts[0]].findIndex((d, i) => d !== texts[1][i]);
    if (differ >= 0 && places - 1 - differ === h && differ > 0)
      return {
        at,
        weight: 2,
        act: {
          kind: "pick",
          ask: "differ",
          pic: was,
          options: [...texts[0]].map((d, i) => ({
            text: String(places - 1 - i),
            ...(i === differ
              ? {}
              : i < differ
                ? { why: "same" as const, n: d }
                : { why: "later" as const }),
          })),
          right: differ,
          spots: true,
          after: now,
        },
      };
  }
  if (was.highlight !== undefined && h === was.highlight - 1) return tap(at, "right", frames);
  if (texts.length === 1) {
    const d = digit(texts[0], h);
    return texts[0].split(d).length === 2 ? tap(at, "findDigit", frames, 1, Number(d)) : null;
  }
  return was.highlight === undefined && h === places - 1 ? tap(at, "left", frames) : null;
}

/** "Tens: 3 and 7. Which digit is smaller?" and the next step tells: the child tells first. */
function digitAct(at: number, s: Step, next: Step | undefined): Found | null {
  const c = s.scene;
  if (c.kind !== "chart" || c.numbers.length !== 2 || c.highlight === undefined) return null;
  if (!next || !same(next.scene, c) || !s.say.trim().endsWith("?")) return null;
  const digits = c.numbers.map((n) => String(n).at(-1 - c.highlight!) ?? "");
  const named = c.numbers.map((n) => numbersIn(next.say).includes(n));
  if (digits[0] === digits[1] || digits.includes("") || named[0] === named[1]) return null;
  const [low, high] = [...digits].sort();
  const right = named.indexOf(true);
  return {
    at,
    weight: 4,
    act: {
      kind: "pick",
      ask: "digit",
      question: s.say,
      pic: c,
      options: digits.map((text, i) =>
        i === right ? { text } : { text, why: "countUp" as const, n: low, m: high },
      ),
      right,
      spots: true,
      after: c,
    },
  };
}

function rulerAct(at: number, was: Of<"ruler">, now: Of<"ruler">): Found | null {
  if (was.from !== now.from || was.to !== now.to) return null;
  const filled = now.marks.find((m) =>
    was.marks.some((w) => w.at === m.at && w.label === "□" && m.label !== "□"),
  );
  if (filled) return tap(at, "gap", [was, now]);
  // Rounding: the number goes to one of the two ends.
  const ends = [now.from, now.to].map((x) => now.marks.find((m) => m.at === x));
  const lit = ends.findIndex((m) => m?.tone === "answer");
  const known = was.marks.filter((m) => m.at !== was.from && m.at !== was.to);
  if (
    lit >= 0 &&
    ends.every(Boolean) &&
    known.length === 2 &&
    was.marks.length === now.marks.length &&
    !was.marks.some((m) => m.tone === "answer")
  ) {
    const number = known.find((m) => m.tone === "units");
    const half = known.find((m) => m.tone === "muted");
    if (!number || !half || number.at === half.at) return null;
    return {
      at,
      weight: 4,
      act: {
        kind: "pick",
        ask: "near",
        question: number.label,
        pic: was,
        options: ends.map((m, i) =>
          i === lit
            ? { text: m!.label }
            : { text: m!.label, why: "half" as const, n: number.label, m: half.label },
        ),
        right: lit,
        spots: true,
        after: now,
      },
    };
  }
  // A short line with a mark for every part: go along and land.
  const fresh = now.marks.filter((m) => !was.marks.some((w) => w.at === m.at));
  const steps = now.to - now.from;
  const inside = fresh.length === 1 && fresh[0].at > now.from && fresh[0].at < now.to;
  return inside && steps <= 12 && Number.isInteger(fresh[0].at - now.from)
    ? tap(at, "land", [was, now])
    : null;
}

/** A row of numbers in counting order, with some of them lit up. */
function track(s: Pic | undefined) {
  if (s?.kind !== "lines" || s.lines.length !== 1) return null;
  const nums = s.lines[0].map((t) => whole(t.text));
  if (nums.length < 2 || nums.some((n, i) => n === null || (i > 0 && n !== nums[i - 1]! + 1)))
    return null;
  return {
    nums: nums as number[],
    lit: s.lines[0].flatMap((t, i) => (t.tone === "answer" ? [i] : [])),
  };
}

function trackAct(at: number, was: Pic | undefined, s: Step): Found | null {
  const [a, b] = [track(was), track(s.scene)];
  if (!a || !b || s.scene.kind !== "lines") return null;
  const fresh = b.lit.filter((i) => !a.lit.includes(i));
  if (fresh.length !== 1) return null;
  const [i] = fresh;
  const question = questionIn(s.say, b.nums[i]);
  const text = (n: number) => ({ text: f(n) });
  // One more number at the end: it is still a box.
  if (question && same([...a.nums, b.nums[i]], b.nums) && i === b.nums.length - 1)
    return {
      at,
      weight: 3,
      act: {
        kind: "pick",
        ask: "box",
        question,
        pic: gapAt(s.scene, 0, i),
        options: [text(b.nums[i]), { ...text(b.nums[i] + 1), why: "skipped", n: f(b.nums[i] - 1) }],
        right: 0,
        spots: false,
        after: s.scene,
      },
    };
  const goesOn = a.lit.length > 0 && a.lit.every((x) => b.lit.includes(x));
  if (!same(a.nums, b.nums) || !(question || goesOn)) return null;
  return {
    at,
    weight: 3,
    act: {
      kind: "pick",
      ask: "find",
      question,
      pic: was as Pic,
      options: b.nums.map((n, k) => (k === i ? text(n) : { ...text(n), why: "notNext" })),
      right: i,
      spots: true,
      after: s.scene,
    },
  };
}

/** The same lines with a box in one place. */
function gapAt(scene: Of<"lines">, line: number, token: number): Pic {
  return {
    kind: "lines",
    lines: scene.lines.map((l, i) =>
      i !== line ? l : l.map((t, k) => (k === token ? { text: "□", tone: "answer" as const } : t)),
    ),
  };
}
const box = (at: number, options: Option[] | null, pic: Pic, after: Pic, weight: number) =>
  options && {
    at,
    weight,
    act: {
      kind: "pick" as const,
      ask: "box" as const,
      pic,
      options,
      right: options.findIndex((o) => !o.why),
      spots: false,
      after,
    },
  };

function linesAct(at: number, was: Pic | undefined, s: Step, earlier: number[]): Found | null {
  const now = s.scene as Of<"lines">;
  const before = was?.kind === "lines" ? was.lines : [];
  const [a, b] = [placesIn(before[0]), placesIn(now.lines[0])];
  // 300 + 40 + 2 becomes 300 + 30 + 12: a ten was opened.
  if (a && b && blocksOf(now)) {
    const d = b.map((n, i) => n - a[i]);
    if (same(d, [10, -10, 0])) return tap(at, "openTenBlock", [was as Pic, now], 3);
    if (same(d, [0, 100, -100])) return tap(at, "openHundredBlock", [was as Pic, now], 3);
  }
  const last = now.lines.length - 1;
  if (last < 0) return null;
  const text = lineText(now.lines[last]);
  // "12 = 10 + 2": ten loose ones become one ten; "120 = 100 + 20" the same with tens.
  const lone =
    /^(10|100)$/.exec(text) && before.length > 0 && lineText(before.at(-1)!).endsWith(`= ${text}`);
  const swap = /^(\d+) = (10|100) \+ (\d+)$/.exec(text);
  if (swap || lone) {
    const [n, unit, rest] = swap ? swap.slice(1).map(Number) : [+text, +text, 0];
    if (n === unit + rest && n < 2 * unit && n % (unit / 10) === 0) {
      const tens = unit === 100;
      const blocks = (done: boolean): Pic => ({
        kind: "blocks",
        text: done ? text : f(n),
        blocks: {
          hundreds: tens && done ? 1 : 0,
          tens: tens ? (done ? rest : n) / 10 : done ? 1 : 0,
          ones: tens ? 0 : done ? rest : n,
        },
      });
      return tap(at, tens ? "makeHundred" : "makeTen", [blocks(false), blocks(true)], 3);
    }
  }
  const news = (e: Equation) => !earlier.includes(+e.result.replace(/\D/g, ""));
  // A new line that is a whole sum.
  if (!before.some((l) => lineText(l) === text)) {
    const e = equationOf(text);
    const cut = text.lastIndexOf("= ") + 2;
    // Keep the colours when the answer is its own word; else write the line again with a box.
    const own = now.lines[last].length - 1;
    const pic =
      whole(now.lines[last][own].text) !== null
        ? gapAt(now, last, own)
        : ({
            kind: "lines",
            lines: [...now.lines.slice(0, last), [{ text: `${text.slice(0, cut)}□` }]],
          } as Pic);
    if (e && news(e)) return box(at, optionsFor(e), pic, now, 3);
    const parts = fractionOptions(text);
    if (parts) return box(at, parts, pic, now, 3);
  }
  // One new number in the answer line, and the sentence says which sum it comes from.
  for (const [i, l] of now.lines.entries())
    for (const [k, t] of l.entries()) {
      if (t.tone !== "answer" || before[i]?.[k]?.tone === "answer") continue;
      const n = whole(t.text);
      const e = n === null || l.length < 3 ? null : equationIn(s.say, n);
      if (e && news(e)) {
        const asked = box(at, optionsFor(e), gapAt(now, i, k), now, 3);
        return asked && { ...asked, act: { ...asked.act, question: `${e.sum} = □` } };
      }
    }
  return null;
}

function visualAct(at: number, was: Pic | undefined, s: Pic): Found | null {
  const [a, b] = [sticksOf(was), sticksOf(s)];
  if (a && b) return sticksAct(at, a, b);
  if (was?.kind !== "visual" || s.kind !== "visual") return null;
  const [v, w] = [was.visual, s.visual];
  if (v.kind !== "fractionStrips" || w.kind !== "fractionStrips") return null;
  const frames: Pic[] = [was, s];
  if (w.strips.length === v.strips.length + 1 && same(v.strips, w.strips.slice(0, -1)))
    return tap(at, "together", frames, 2);
  if (w.strips.length !== v.strips.length) return null;
  const changed = w.strips.flatMap((x, i) => (same(x, v.strips[i]) ? [] : [i]));
  const [x, y] = [v.strips[changed[0]], w.strips[changed[0]]];
  return changed.length === 1 && y.d > x.d && x.n * y.d === y.n * x.d
    ? tap(at, "cut", frames, 3)
    : null;
}

/** What could be done at step `i`, from the picture before it. */
function find(steps: DoStep[], pics: Pic[], i: number): Found | null {
  const s = steps[i];
  if (s.fresh) return null;
  const now = bare(pictureOf(s));
  if (now.kind === "graph" && now.askBar && now.lit) {
    const { bar } = now.lit[0];
    const after = pics[i];
    return {
      at: i,
      weight: 5,
      act: {
        kind: "pick",
        ask: "bar",
        question: s.say.replace(/\. .*$/, "."),
        pic: { ...now, lit: undefined },
        options: now.graph.bars.map((b, k) => ({
          text: b.label,
          ...(k === bar ? {} : { why: "otherBar" as const, n: b.label }),
        })),
        right: bar,
        spots: true,
        after,
      },
    };
  }
  if (i === 0) return null;
  const was = bare(pictureOf(steps[i - 1]));
  const pic = pics[i];
  const before = pics[i - 1];
  const own = drawnAct(before, s, pic);
  if (own || s.draw?.kind === "drawn") return own && { at: i, ...own };
  if (pic.kind === "sharing") {
    const from = before.kind === "sharing" ? before.rounds : 0;
    return pic.rounds > from
      ? tap(
          i,
          "deal",
          upTo(from, pic.rounds).map((rounds) => ({ ...pic, rounds })),
        )
      : null;
  }
  if (pic.kind === "grouping") {
    const from = before.kind === "grouping" && before.size === pic.size ? before.made : 0;
    return pic.made > from
      ? tap(
          i,
          "group",
          upTo(from, pic.made).map((made) => ({ ...pic, made })),
          1,
          pic.size,
        )
      : null;
  }
  switch (now.kind) {
    case "jumps": {
      const before = was.kind === "jumps" && same(was.stops, now.stops) ? was : null;
      const from = before?.shown ?? 0;
      const end = now.stops.length - 1;
      // An end that the child knows stays printed; only an end that is looked for is a "?".
      const hidden = before ? before.hideLast : now.shown === end || now.hideLast;
      return now.shown > from
        ? tap(
            i,
            "jump",
            upTo(from, now.shown).map((shown) => ({
              ...now,
              shown,
              hideLast: hidden && shown < end,
            })),
          )
        : null;
    }
    case "clock":
      return now.counting && now.rim.length > 1
        ? tap(
            i,
            "fives",
            upTo(0, now.rim.length).map((k) => ({ ...now, rim: now.rim.slice(0, k) })),
            2,
          )
        : null;
    case "graph":
      return now.side
        ? tap(
            i,
            "side",
            upTo(0, now.side).map((side) => ({ ...now, side })),
            2,
          )
        : null;
    case "graphPiece":
      return now.counted > 0 && !now.guide
        ? tap(
            i,
            "line",
            upTo(0, now.counted).map((counted) => ({ ...now, counted })),
            2,
          )
        : null;
    case "plates": {
      if (was.kind !== "plates") return null;
      const said = now.said ?? 0;
      if (now.filled > was.filled)
        return tap(
          i,
          "plate",
          upTo(was.filled, now.filled).map((filled) => ({ ...now, filled })),
          2,
          now.size,
        );
      return said > (was.said ?? 0)
        ? tap(
            i,
            "sayPlate",
            upTo(was.said ?? 0, said).map((x) => ({ ...now, said: x })),
            2,
            now.size,
          )
        : null;
    }
    case "dots": {
      const { rows, cols, splitAt } = now;
      if (was.kind === "dots" && rows !== cols && was.rows === cols && was.cols === rows)
        return tap(i, "turn", [was, now], 2);
      if (was.kind !== "dots")
        return tap(
          i,
          "row",
          upTo(0, rows).map((r) => ({ kind: "dots", rows: r, cols, splitAt })),
          1,
          cols,
        );
      return was.rows === rows && was.cols === cols && was.splitAt === undefined && splitAt
        ? tap(i, "split", [was, now], 2)
        : null;
    }
    case "bar": {
      const from: Of<"bar"> =
        was.kind === "bar" && was.d === now.d ? was : { kind: "bar", d: now.d, a: 0, b: 0 };
      const less = now.a < from.a || now.b < from.b;
      const n = Math.abs(now.a + now.b - from.a - from.b);
      return n > 0 ? tap(i, less ? "takeColour" : "colour", barFrames(from, now), 1, n) : null;
    }
    case "chart":
      return digitAct(i, s, steps[i + 1]) ?? (was.kind === "chart" ? chartAct(i, was, now) : null);
    case "ruler":
      return was.kind === "ruler" ? rulerAct(i, was, now) : null;
    case "visual":
      return visualAct(i, was, now);
    case "anim":
      return was.kind === "anim" && same({ ...was.anim, phase: 2 }, now.anim)
        ? tap(i, "cut", [was, now], 3)
        : null;
    case "area": {
      if (was.kind !== "area" || now.filled !== was.filled + 1) return null;
      const cells = now.rowParts.flatMap((r) => now.colParts.map((c) => [c, r]));
      const [c, r] = cells[now.filled - 1];
      const e = { sum: `${f(c)} × ${f(r)}`, result: f(c * r) };
      const asked = box(i, optionsFor(e), { ...now, kind: "areaGap", filled: was.filled }, now, 2);
      return asked && { ...asked, act: { ...asked.act, question: `${e.sum} = □` } };
    }
    case "lines":
      return trackAct(i, was, s) ?? linesAct(i, was, s, steps.slice(0, i).flatMap(told));
    default:
      return null;
  }
}

/** The picture of every step. Sharing and grouping get a picture that can be acted out. */
function picturesOf(steps: DoStep[]): Pic[] {
  const pics = steps.map(pictureOf);
  for (let i = 0; i < steps.length;) {
    const s = steps[i].scene;
    if (s.kind !== "groups") {
      i++;
      continue;
    }
    let end = i;
    const totals: number[] = [];
    for (; end < steps.length; end++) {
      const x = steps[end].scene;
      if (x.kind !== "groups" || x.size !== s.size) break;
      totals.push(x.total);
    }
    const total = Math.max(...totals);
    const kids = steps[i].share;
    const still = totals.every((t) => t === total);
    totals.forEach((t, k) => {
      const made = Math.ceil(t / s.size);
      pics[i + k] = kids
        ? {
            kind: "sharing",
            total,
            kids,
            rounds: Math.floor(t / kids),
            // What every child has, once that is said.
            ...(steps[i + k].draw?.mark ? { mark: steps[i + k].draw!.mark } : {}),
          }
        : // First the loose things; the groups are made in the next step.
          {
            kind: "grouping",
            total,
            size: s.size,
            made: still && k === 0 && totals.length > 1 ? 0 : made,
          };
    });
    // "16 beads, 4 children": the pile and the children, before the first round.
    const known = steps[i - 1]?.scene;
    if (
      kids &&
      known?.kind === "lines" &&
      same(numbersIn(known.lines.map(lineText).join("\n")), [total, kids])
    )
      pics[i - 1] = { kind: "sharing", total, kids, rounds: 0 };
    i = end;
  }
  return pics;
}

const isQuestion = (x: Found) => x.act.kind === "pick";

export type ActOptions = {
  /** May the lesson ask something that can be answered wrong? Not when the answer is known. */
  ask?: boolean | "chosen";
  /** The last step goes back to the child's own question: nothing to act out there. */
  yours?: boolean;
};

/**
 * What the child does at each step; null: look and go on. The first step is shown (only in a graph
 * the child can find the bar that is asked), and so is the first of several alike (the first jump, the first round): I show you, then we do it together.
 */
export function actsFor(
  steps: DoStep[],
  grade: number,
  { ask = true, yours = false }: ActOptions = {},
): (Act | null)[] {
  const pics = picturesOf(steps);
  const all = steps
    .map((_, i) => (yours && i === steps.length - 1 ? null : find(steps, pics, i)))
    .filter((x): x is Found => x !== null);
  const best = (list: Found[], count: number) =>
    [...list].sort((a, b) => b.weight - a.weight || a.at - b.at).slice(0, count);
  const askable = all.filter((x) => isQuestion(x) && (ask !== "chosen" || steps[x.at].choose));
  const questions = ask ? best(askable, maxQuestions(grade)) : [];
  const taps = all.filter((x) => !isQuestion(x));
  const kindOf = (x: Found) => (x.act.kind === "tap" ? x.act.ask : "");
  const todo = taps.filter(
    (x, k) =>
      x.weight > 1 ||
      taps.slice(0, k).some((y) => kindOf(y) === kindOf(x)) ||
      !taps.slice(k + 1).some((y) => kindOf(y) === kindOf(x)),
  );
  const chosen = [...questions, ...best(todo, maxActs(grade) - questions.length)];
  const acts = steps.map((s, i): Act | null => {
    const act = chosen.find((x) => x.at === i)?.act;
    if (!act) return same(pics[i], s.scene) ? null : { kind: "look", pic: pics[i] };
    // What the step points at is shown when the child has done it.
    const finish = (p: Pic) => (same(p, bare(pics[i])) ? pics[i] : p);
    if (act.kind === "pick") return { ...act, after: finish(act.after) };
    // Grade 7 does a thing once, not piece by piece.
    const end = finish(act.frames[act.frames.length - 1]);
    const frames = [...(grade >= 7 ? act.frames.slice(0, 1) : act.frames.slice(0, -1)), end];
    const all = frames.length - 1;
    const taps = Math.min(all > MAX_TAPS ? TAPS_WHEN_MANY : all, s.taps ?? all);
    return { ...act, frames, taps };
  });
  // Too many screens: one tap fewer where there are most, until it fits. One tap always stays.
  const done = acts.flatMap((a) => (a?.kind === "tap" ? [a] : []));
  for (let over = screensOf(acts) - maxScreens(grade); over > 0; over--) {
    const [most] = [...done].sort((a, b) => b.taps - a.taps);
    if (!most || most.taps < 2) break;
    most.taps--;
  }
  return acts;
}

/** The picture of a step when nothing is left to do in it: the step, shown and not acted out. */
export const endPicture = (step: DoStep, act: Act | null): Pic =>
  !act
    ? pictureOf(step)
    : act.kind === "look"
      ? act.pic
      : act.kind === "tap"
        ? act.frames[act.frames.length - 1]
        : act.after;

/** What the child's screen needs to let the child take part. */
export type HandsOn = {
  grade: number;
  ask: boolean;
  /** In the second way the result is known, so only the questions of the lesson itself: which way,
   *  where, more or less. Left out: nothing is asked there. */
  askSecond?: boolean;
};
/** What may be asked in this way of the lesson. */
export const asksIn = (x: HandsOn, second: boolean): ActOptions["ask"] =>
  second ? (x.ask && x.askSecond ? "chosen" : false) : x.ask;

/**
 * On the server, where the child's own answer is known: no answer to choose in the example may be
 * the same as it. Then the example only asks nothing; the rest can still be acted out.
 */
export function handsOn(
  steps: DoStep[],
  grade: number,
  yours: boolean,
  ownAnswer: string,
  another: DoStep[] = [],
): HandsOn {
  const bare = (t: string) =>
    plain(t)
      .replace(/(?<=\d) (?=\d{3})/g, "")
      .replace(/^R/, "");
  const own = plain(ownAnswer)
    .replace(/(?<=\d) (?=\d{3})/g, "")
    .trim();
  const picks = (way: DoStep[], ask: ActOptions["ask"]) =>
    actsFor(way, grade, { yours, ask }).filter((a) => a?.kind === "pick" && a.ask === "box");
  const clash = (list: (Act | null)[]) =>
    list.some((a) => a?.kind === "pick" && a.options.some((o) => bare(o.text) === own));
  const second = picks(another, "chosen");
  return {
    grade,
    ask: !clash(picks(steps, true)),
    ...(second.length > 0 && !clash(second) ? { askSecond: true } : {}),
  };
}
