/**
 * The worked solution of the child's own question by the lesson of its kind: the same maker
 * (../how-to), given the child's numbers in place of drawn ones. Nothing is taken on trust. It is
 * used only when the lesson ends with the stored answer, every number of the question is in it, no
 * step is longer than a child reads at once, and every picture can be read on the smallest phone.
 * Else this gives null, and the child keeps the short "why".
 */
import { ownSolutionFor } from "@/i18n/own-solution";
import type { DoStep } from "../how-to/act";
import { printedIn } from "../how-to/own-answer";
import { pictureOf } from "../how-to/act";
import type { Drawn, Part } from "../how-to/draw";
import { howToOwn } from "../how-to";
import { f, line, numbersIn, say, type Words } from "../how-to/kit";
import { countWords } from "../how-to/words";
import { formatNumber, seededRng } from "../numbers";
import type { Finished, Solution } from "./index";

/** The most a child reads in one step, and the most steps in one way. */
const MAX_WORDS = 20;
const MAX_STEPS = 10;

const plain = (t: string) => t.replace(/[\u00a0\u2009]/g, " ");
/** "1 250" and "1250" are the same answer, and so are "agt-uur" and "agtuur" (the right spelling). */
const bareOf = (t: string) =>
  plain(t)
    .replace(/(?<=\d) (?=\d)/g, "")
    .replace(/(?<=[a-z])-uur$/, "uur")
    .trim();
export const sameAnswer = (a: string, b: string) => bareOf(a) === bareOf(b);

/** How wide a word is, in letter heights: about, and never too little. */
const wide = (t: string) =>
  [...t].reduce((w, c) => w + (/[ ,.:;|'ilj]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.9 : 0.6), 0);
/** A filled part that comes later lies over the word: then the word is not seen. */
function covered(d: Drawn, k: number): boolean {
  const word = d.parts[k];
  if (word.is !== "text") return false;
  const [x, y] = word.at;
  const filled = (p: Part) => ["a", "b", "c", "pale", "shape", "glow"].includes(p.ink);
  return d.parts.some(
    (p, i) =>
      i > k &&
      p.is === "poly" &&
      !p.open &&
      filled(p) &&
      d.lit >= (p.from ?? 0) &&
      d.lit <= (p.to ?? Infinity) &&
      Math.min(...p.pts.map((q) => q[0])) <= x &&
      Math.max(...p.pts.map((q) => q[0])) >= x &&
      Math.min(...p.pts.map((q) => q[1])) <= y &&
      Math.max(...p.pts.map((q) => q[1])) >= y,
  );
}
const seenParts = (d: Drawn) =>
  [...d.parts.entries()]
    .filter(([, p]) => d.lit >= (p.from ?? 0) && d.lit <= (p.to ?? Infinity))
    .map(([k, p]) => [p, k] as const);

/**
 * The room for a picture on the smallest phone (375 by 553), and the smallest words in it that can
 * still be read there: a higher drawing is made smaller until it fits.
 */
const ROOM = { wide: 305, high: 170 };
const SMALLEST = 10.5;

/** What is wrong with a picture: words too small to read, outside the frame, or on top of others. */
export function clashes(step: DoStep): string | null {
  const d = step.draw;
  // The parts that are left are numbered: more than ten numbers do not fit next to each other.
  if (d?.kind === "bar" && d.mark?.on === "rest" && d.d > 10) return `too many parts: ${d.d}`;
  if (d?.kind !== "drawn") return null;
  const smaller = Math.min(1, ROOM.wide / d.w, ROOM.high / d.h);
  for (const [p] of seenParts(d))
    if (p.is === "text" && (p.size ?? 24) * smaller < SMALLEST) return `too small: ${p.t}`;
  const words = seenParts(d).flatMap(([p, k]) => {
    if (p.is !== "text" || covered(d, k)) return [];
    // A fraction is drawn with one number above the other.
    const t = plain(p.t).replace(/(\d+)\/(\d+)/g, (_, n, d) => (n.length > d.length ? n : d));
    const size = p.size ?? 20;
    return [{ t, x: p.at[0], y: p.at[1], half: (wide(t) * size) / 2, size }];
  });
  for (const [i, a] of words.entries()) {
    const inside =
      a.x - a.half >= -3 &&
      a.x + a.half <= d.w + 3 &&
      a.y - a.size * 0.4 >= -2 &&
      a.y + a.size * 0.4 <= d.h + 2;
    if (!inside) return `outside: ${a.t} (${a.x}, ${a.y}, ${a.size}, ${d.h})`;
    for (const b of words.slice(i + 1))
      if (
        Math.abs(a.x - b.x) < a.half + b.half - 3 &&
        Math.abs(a.y - b.y) < (a.size + b.size) * 0.36
      )
        return `on top: ${a.t} and ${b.t}`;
  }
  return null;
}
/** Two sentences that are too much to read at once become two steps with the same picture. */
const inTwo = (steps: DoStep[]): DoStep[] =>
  steps.flatMap((s) => {
    if (countWords(s.say) <= MAX_WORDS) return [s];
    const all = s.say.split(/(?<=[.!?:]) (?=\p{Lu}|')/u);
    const cut = all.findIndex(
      (_, i) => i > 0 && countWords(all.slice(0, i + 1).join(" ")) > MAX_WORDS,
    );
    const at = cut > 0 ? cut : all.length - 1;
    if (at < 1) return [s];
    const { tap: _tap, taps: _taps, ...rest } = s;
    return [
      { ...s, say: all.slice(0, at).join(" ") },
      { ...rest, say: all.slice(at).join(" ") },
    ];
  });
/** A lesson that starts with its second way does not call it "another way". */
const asFirst = ([first, ...rest]: DoStep[]): DoStep[] => [
  {
    ...first,
    say: first.say
      .replace(/^(?:Another way|'n Ander manier|Nog 'n manier): /, "")
      .replace(/^\p{Ll}/u, (c) => c.toUpperCase()),
  },
  ...rest,
];
/**
 * The lessons answer a question of their own ("Is that all? No: ...") and say "{n} rows". After the
 * answer nothing is asked, and one row is "1 row".
 */
const tidy = (steps: DoStep[], oneOf: (t: string) => string): DoStep[] =>
  (JSON.parse(oneOf(JSON.stringify(steps))) as DoStep[]).map((s) => ({
    ...s,
    say: s.say.replace(/^(?:No|Nee)[.:] (\p{L})/u, (_, c: string) => c.toUpperCase()),
  }));
const readable = (steps: DoStep[]) =>
  steps.length > 0 &&
  steps.length <= MAX_STEPS &&
  !/undefined|NaN|Infinity/.test(JSON.stringify(steps)) &&
  steps.every((s) => countWords(s.say) <= MAX_WORDS && !clashes(s));

/** "47 + 38 = □": the two numbers and the sign, where the whole question is one sum. */
function sumIn(prompt: string): { a: number; op: string; b: number } | null {
  const hit = /^([\d ]+) ([+−×÷]) ([\d ]+) = [□?]$/.exec(plain(prompt));
  return hit && { a: numbersIn(hit[1])[0], op: hit[2], b: numbersIn(hit[3])[0] };
}
const BACK: Record<string, string> = { "+": "−", "−": "+", "×": "÷", "÷": "×" };

/** "5" and "9" next to each other in a place value table are 59. */
function inColumns(d: Drawn): string[] {
  const rows = new Map<number, { x: number; t: string }[]>();
  for (const [p] of seenParts(d))
    if (p.is === "text" && /^\d$/.test(p.t))
      rows.set(p.at[1], [...(rows.get(p.at[1]) ?? []), { x: p.at[0], t: p.t }]);
  return [...rows.values()].map((row) =>
    row
      .sort((a, b) => a.x - b.x)
      .map((c) => c.t)
      .join(""),
  );
}
/** Everything a way says and shows. */
const shownIn = (steps: DoStep[]) =>
  steps
    .flatMap((s) => {
      const pic = pictureOf(s);
      // The times under a line of minutes.
      const under = pic.kind === "jumps" ? (pic.notes ?? []) : [];
      const table = pic.kind === "drawn" ? inColumns(pic) : [];
      return [s.say, JSON.stringify(s.scene), ...printedIn(pic), ...under, ...table];
    })
    .join(" | ");

export function fromLesson(kind: string, q: Finished, words: Words): Solution | null {
  const { grade, m, h } = words;
  const t = ownSolutionFor(m).lesson;
  const own = {
    prompt: q.prompt,
    choices: q.choices,
    answer: q.answer,
    says: q.says ?? [],
    visual: q.visual,
  };
  // The same question always gets the same steps.
  const seed = [...q.prompt].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2 ** 31, 7);
  const x = howToOwn(kind, { own, params: q.params, grade, rng: seededRng(seed), m, h });
  if (!x || !sameAnswer(x.answer, q.answer)) return null;
  const nice = (a: string) => (/^\d{4,}$/.test(bareOf(a)) ? formatNumber(Number(bareOf(a))) : a);

  const ways = [x.steps, x.another].map((steps) => inTwo(tidy(steps, t.oneOf)));
  const good = ways.filter((steps) => readable(steps));
  if (!good.length) return null;
  // Every number of the question is on the board or in the words: it is this question, no other.
  const asked = numbersIn(q.prompt);
  const ready = good.map((steps) => ending(asFirst(steps)));
  const at = ready.findIndex((steps) => {
    const there = numbersIn(bareOf(shownIn(steps)));
    return readable(steps) && asked.every((n) => there.includes(n));
  });
  if (at < 0) return null;
  const first = ready[at];
  const second = at === 0 ? good[1] : undefined;
  return {
    steps: first,
    ...(second && {
      another: [
        ...second,
        say(t.bothWays(nice(x.answer)).replace("..", "."), line(nice(x.answer))),
      ],
    }),
  };

  /** The whole sum at the end, and a check the other way round where the question is one sum. */
  function ending(steps: DoStep[]): DoStep[] {
    const last = plain(steps.at(-1)!.say);
    const whole = plain(q.prompt.split("\n").at(-1)!);
    const filled = whole.replace(/[□?]/, nice(q.answer));
    const sum = sumIn(q.prompt);
    // "2½ hours" on the clock is "2 and a half hours" among the choices: say it in their words too.
    const has = (text: string) => bareOf(text).toLowerCase().replaceAll("-", "");
    if (q.choices && !has(shownIn(steps)).includes(has(q.answer)))
      return [...steps, say(t.asChoice(q.answer), line(q.answer))];
    if (sum) {
      const answer = numbersIn(q.answer)[0];
      if (grade <= 3 || (sum.op === "×" && sum.b === 0))
        return last.includes(plain(filled)) ? steps : [...steps, say(t.so(filled), line(filled))];
      const back = `${nice(q.answer)} ${BACK[sum.op]} ${f(sum.b)} = ${f(sum.a)}`;
      const undone = { "+": answer - sum.b, "−": answer + sum.b, "×": answer / sum.b }[sum.op];
      if ((undone ?? answer * sum.b) !== sum.a) return steps;
      // The sum is said once.
      const words = last.includes(plain(filled))
        ? t.check
        : (...said: [string, string]) => t.soCheck(filled, ...said);
      return [...steps, say(words(back, f(sum.a)), line(filled))];
    }
    // A board line of more than 60 letters does not fit: the lesson has said that sum already.
    if (filled.length > 60) return steps;
    if (!/□/.test(whole) || !/=/.test(whole) || last.includes(plain(filled))) return steps;
    return [...steps, say(t.filled(filled), line(filled))];
  }
}
