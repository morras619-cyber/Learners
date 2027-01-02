/**
 * DRAFT: the worked example for a kind without a lesson of its own (src/practice/how-to). Pure: it
 * reads nothing and stores nothing. src/practice/show-me-how.ts asks for it, after help was
 * recorded.
 */
import { stableText } from "@/lib/stable-text";
import "@/practice/fair-draw";
import { whyAf } from "@/i18n/why-af";
import { whyEn } from "@/i18n/why-en";
import { f, numbersIn, type Setting } from "../how-to/kit";
import { questionAtLevel, type Level } from "../levels";
import type { GeneratedQuestion } from "../template-kit";
import { explain, type Scene, type Step } from "../tutor";
import type { Visual } from "../visuals";
import { beginFor, beginSteps, goOn } from "./begin";
import { givesAway, readableIn } from "./gives-away";
import { whyFor, whySays, type Why } from "./index";
import { checkOf, wayOf, waysFor } from "./ways";
import { LETTERS, twoNames, unlike, type Shown } from "./like";

type Messages = Setting["m"];

export type { Shown } from "./like";
type Lines = NonNullable<Why["steps"]>;
/** Why-steps as pictures: words, with their sums next to them. */
export const stepsOf = (steps: Lines, setting: Pick<Setting, "m">): Step[] =>
  explain({ kind: "steps", steps }, setting.m).steps;

/** 11 ÷ 11 teaches nothing about dividing ("That's 1 jumps"). */
const oneGroup = (key: string, answer: string) =>
  ["divide", "times-table"].includes(key) && answer === "1";
/** Seen from the sides, a cube and a box are the same solid: 6 faces, 12 edges, 8 corners. */
const solidIn = (v: Visual | undefined) =>
  v?.kind === "solid" ? (v.solid === "cube" ? "rectangularPrism" : v.solid) : undefined;
const isAf = (m: Messages) => m.places[0] === "eenhede";

/** Pictures that only help to work something out. The words never say "look at" these. */
const HELPERS = new Set([
  "dots",
  "pairs",
  "numberLine",
  "roundLine",
  "placeValue",
  "columns",
  "barModel",
  "fractionBars",
]);
/** The question is about the picture ("How many are there?"): then the picture must be seen. */
export const needsPicture = (v: Visual | undefined): v is Visual => !!v && !HELPERS.has(v.kind);
/** The question is about its choices ("Which fraction is bigger?"): then they must be read. */
export const NEEDS_CHOICES = new Set([
  "compare-fractions",
  "compare-measures",
  "decimal-compare",
  "compare-numbers",
  "multiple-of",
  "factor-of",
]);
const asksChoices = (key: string, q: Shown) =>
  !!q.choices && (NEEDS_CHOICES.has(key) || (key === "integers" && !/\d/.test(q.prompt ?? "")));

/** The question with its choices under it, where the words are about them. */
const withChoices = (key: string, q: Shown, m: Messages) =>
  asksChoices(key, q)
    ? `${q.prompt}\n${q.choices!.join(q.choices!.length === 2 ? ` ${m.places[0] === "eenhede" ? "of" : "or"} ` : "  |  ")}`
    : (q.prompt ?? "");
const isSum = (s: Step) => s.scene.kind === "lines" && s.scene.lines.length > 0;
/** The picture on the first step, and on every step that has nothing of its own to show. */
export const withPicture = (steps: Step[], v: Visual | undefined): Step[] =>
  !needsPicture(v) || steps.some((s) => s.scene.kind !== "lines")
    ? steps
    : steps.map((s, i) => (i && isSum(s) ? s : { ...s, scene: { kind: "visual", visual: v } }));
/** The number square stays a square, three rows, beside words without a picture of their own. */
const withSquare = (steps: Step[], prompt = ""): Step[] => {
  const rows = prompt.split("\n").filter((x) => / \| .+ \| /.test(x) && !/\p{L}/u.test(x));
  if (rows.length < 3) return steps;
  const square: Scene = {
    kind: "lines",
    lines: rows.map((r) => r.split(/ +/).map((text) => ({ text, tone: "plain" }))),
  };
  return steps.map((s) =>
    s.scene.kind === "lines" && s.scene.lines.length === 0 ? { ...s, scene: square } : s,
  );
};
/** Old template steps: "colour 1 parts". */
const oneOnly = (say: string) =>
  say.replace(/\b1 (more )?parts\b/g, "1 $1part").replace(/\b1 (nog )?dele\b/g, "1 $1deel");

/** More steps than this and a child loses the thread. */
const MOST = 6;

/** Grades 1 to 3 read ten words at a time: a longer bubble is cut where a sentence ends. */
const YOUNG_WORDS = 10;
const count = (t: string) =>
  // A row of numbers to count aloud is not reading.
  t
    .replace(/(?:[^\s,]+, )+\S+/g, "#")
    .split(/\s+/)
    .filter((x) => /[#\p{L}\d]/u.test(x)).length;
export function inShortBubbles<T extends { say: string }>(
  steps: T[],
  grade: number | undefined,
): T[] {
  if (!grade || grade > 3) return steps;
  return steps.flatMap((step) => {
    const parts: string[] = [];
    for (const one of step.say.split(/(?<=[.?!]) (?=[\p{Lu}\d'▲●■★])/u)) {
      const last = parts.at(-1);
      if (last !== undefined && count(`${last} ${one}`) <= YOUNG_WORDS)
        parts[parts.length - 1] = `${last} ${one}`;
      else parts.push(one);
    }
    return parts.map((say) => ({ ...step, say }));
  });
}

/**
 * Numbers where the usual mistake gives the right answer too: 2² is also 2 × 2 of "2 times 2", and
 * in 4⁴ nobody sees which 4 is the small one. x² or 2x with x = 2; a side of 2 made 2 times as long.
 */
function wrongWayWorks(key: string, q: GeneratedQuestion, answer: string): boolean {
  const nums = numbersIn(q.prompt);
  if (key === "exponents") {
    const [, base, small] = /(\d+)([²³⁴⁵⁶])/.exec(`${q.prompt} ${answer}`) ?? [];
    return !!small && Number(base) === "²³⁴⁵⁶".indexOf(small) + 2;
  }
  if (key === "substitute") return nums[0] === 2 && /x²|(?<!\d)2x/.test(q.prompt);
  if (key === "enlargement") {
    const [side, times] = [nums.at(-1), nums[2]];
    return times === 2 && (side === 2 || (side === 4 && answer === "2"));
  }
  return false;
}

/** Nothing to work out, so nothing to learn from: 1 week, × 1, a square with sides of 1. */
function empty(key: string, q: GeneratedQuestion, answer: string, strict: boolean): boolean {
  const nums = numbersIn(q.prompt);
  if (oneGroup(key, answer)) return true;
  if (key === "factor-of" && (answer === "1" || nums[0] === numbersIn(answer)[0])) return true;
  if (key === "time-units" && nums[0] === 1) return true;
  if (key === "substitute" && nums[0] === 1) return true;
  if (key === "convert-units" && /(^|\n)1[ \u00a0]\p{L}+ =/u.test(q.prompt)) return true;
  if (key === "round-off" && nums[0] % nums.at(-1)! === 0) return true;
  // 1 × 1 = 1 shows nothing of what a power does.
  if (
    /^(exponents|squares-cubes)$/.test(key) &&
    /(^|[ √∛])1([²³ ]|$)/.test(q.prompt.split(" = ")[0])
  )
    return true;
  // The first one circled: nothing is counted.
  if (key === "ordinal" && /^1(\D|$)/.test(answer)) return true;
  if (wrongWayWorks(key, q, answer)) return true;
  if (!strict) return false;
  // More parts than can be drawn.
  if (key === "simplify-fraction") return Number(/\/(\d+)/.exec(q.prompt)?.[1]) > 24;
  if (
    /^(area-formula|surface-area|volume|enlargement)$/.test(key) &&
    /(?<!\d)1 c?m\b/.test(q.prompt)
  )
    return true;
  if (key === "perimeter" && q.visual?.kind === "shape")
    if (q.visual.sideLabels?.some((x) => /^1(\D|$)/.test(x))) return true;
  // "Count: 1." shows no counting; a better one is looked for first.
  return key === "count-objects" && answer === "1";
}

export type FreshExample = {
  prompt: string;
  steps: Step[];
  /** Always there and always empty: the last step goes back to the child's own question. */
  another: Step[];
  /** For the tests and the survey: which questions these are. Never sent to a child. */
  asked: Shown[];
};

const board = (text: string): Scene => ({ kind: "lines", lines: [[{ text, tone: "plain" }]] });

/** Pictures the child can work on: rows to put down, small parts to join. */
function toDo(key: string, q: { prompt: string; answer: number | string }, steps: Step[]): Step[] {
  const [first, second, ...rest] = steps;
  if (key === "repeated-addition" && steps.length === 2) {
    const groups = numbersIn(q.prompt.split(" = ")[0].replace(/ \+ /g, ";"));
    const sum = q.prompt.split(" = ")[0];
    const rows: Scene = { kind: "dots", rows: groups.length, cols: groups[0] };
    if (groups.length > 6 || groups[0] > 10) return steps;
    return [
      { ...first, scene: board(sum) },
      { ...second, scene: rows },
    ];
  }
  if (key === "simplify-fraction" && steps.length === 3 && q.answer !== "") {
    const strip = (text: string) => {
      const [n, d] = text.split("/").map(Number);
      return { n, d, label: text };
    };
    const from = /\d+\/\d+/.exec(q.prompt)?.[0];
    // Thinner parts than this cannot be seen on a phone.
    if (!from || strip(from).d > 24) return steps;
    const strips = (...all: string[]): Scene => ({
      kind: "visual",
      visual: { kind: "fractionStrips", strips: all.map(strip) },
    });
    return [
      { ...first, scene: strips(from) },
      { ...second, scene: strips(from, String(q.answer)) },
      ...rest,
    ];
  }
  return steps;
}

/** Pictures of the stored steps with the words that say why, where there are as many of both. */
function wordsAndPictures(why: Why | null, q: GeneratedQuestion, s: Setting): Step[] {
  const drawn = explain(q.facts, s.m).steps;
  const says =
    why?.workedStep.split(/(?<=\.) (?=There are more|Nou is daar meer|Dit is meer)/) ?? [];
  if (says.length === drawn.length && drawn.every((x) => x.scene.kind !== "lines"))
    return drawn.map((x, i) => ({ ...x, say: says[i] }));
  // "Add the pieces: 100 + 2 = 102", and then "51 × 2 = 102" once more.
  const end = (x?: Step) => x?.say.split(" = ").at(-1);
  if (drawn.length > 5 && /^[\d \u00a0]+ × [\d \u00a0]+ = /.test(drawn.at(-1)!.say))
    if (end(drawn.at(-1)) === end(drawn.at(-2))) drawn.pop();
  // "Add up the jumps: 5 = 5": there was only one jump.
  return drawn
    .filter((x) => !/: (\S+) = \1[ .]*$/.test(x.say))
    .map((x) => ({ ...x, say: oneOnly(x.say) }));
}

/** The last step: "Now your sum. Do the same steps. Check: add back." Never the answer. */
function handBack(key: string, own: Shown, s: Setting, both: boolean): Step {
  const w = (isAf(s.m) ? whyAf : whyEn).yours;
  const [, op] = /^[\d \u00a0]+ ([+−×÷]) [\d \u00a0]+ = /.exec(s.own.prompt) ?? [];
  const [a, b] = numbersIn(s.own.prompt);
  // Rounding says nothing about 3 × 4; the rows turned round do. 24 ÷ 4 leaves nothing over.
  const check =
    op === "×" && a <= 10 && b <= 10
      ? w.table
      : op === "÷" && a % b === 0
        ? w.exact
        : op && a && b
          ? w[op as "+" | "−" | "×" | "÷"]
          : null;
  const last = checkOf(key, s.own, s.grade, s.m);
  const text = both
    ? s.grade <= 3
      ? waysFor(s.m).young2
      : w.both
    : s.grade <= 3
      ? last
      : (check ?? `${waysFor(s.m).now} ${last}`);
  return { say: text, scene: { kind: "lines", lines: [] }, mood: "happy" };
}

/**
 * The example for a kind without a draft lesson: another question of the same kind that asks for
 * the same thing, is as hard, and says why. What makes it an example stands in like.ts. What the
 * words talk about can be seen: the picture, or the choices. With only two names to choose from,
 * both cases are shown. The last step goes back to the child's question. Null: none was found.
 */
export function freshExample(
  key: string,
  s: Setting,
  level: Level,
  own: Shown,
  language: string | undefined,
): FreshExample | null {
  // Every example would say that 1 is a factor, or point at another number: first steps instead.
  if (key === "factor-of" && s.own.answer === "1") return null;
  const mine: Shown = {
    ...own,
    prompt: s.own.prompt,
    answer: s.own.answer,
    choices: own.choices ?? s.own.choices,
  };
  const seen = stableText([mine.prompt, mine.visual]);
  const names = twoNames(mine);
  const usable = (q: GeneratedQuestion, answer: string, strict: boolean) => {
    // The letter of a bar says nothing about the next question; any other answer does.
    if (answer === mine.answer && !names && !LETTERS.has(key)) return false;
    // "Which fraction is bigger?" is always the same sentence: its numbers are in the choices.
    if (q.prompt === mine.prompt && /\d/.test(q.prompt) && !q.visual) return false;
    if (strict && !names && !LETTERS.has(key) && mine.choices?.includes(answer)) return false;
    if (solidIn(q.visual) && solidIn(q.visual) === solidIn(mine.visual)) return false;
    // Two names, and a picture that is always drawn the same: both are shown, so it is no secret.
    if (!names && q.visual && stableText([q.prompt, q.visual]) === seen) return false;
    return !empty(key, q, answer, strict);
  };
  const make = (shown: Shown, q: GeneratedQuestion) => {
    const why = whyFor({ ...q, templateKey: key, answer: shown.answer! }, language, s.grade);
    let steps = why?.steps ? stepsOf(why.steps, s) : wordsAndPictures(why, q, s);
    // Asked and answered already by the two questions before it (ways.ts).
    const again: string[] = [s.m.mq.compareRightAngle, s.m.mq.compareRightAngleWords];
    if (key === "angle-type") steps = steps.filter((x) => !again.includes(x.say));
    // 4 431 + 5 214 drawn piece by piece is ten steps: then the short words, with their sums.
    if (steps.length > MOST) {
      const words = { ...q, templateKey: key, answer: shown.answer!, visual: undefined };
      const short = whyFor({ ...words, facts: { kind: "steps", steps: [] } }, language, s.grade);
      if (short?.steps && short.steps.length < steps.length) steps = stepsOf(short.steps, s);
    }
    const own = { templateKey: key, answer: mine.answer ?? "" };
    const way = wayOf(key, { ...q, answer: shown.answer! }, s.m, (say) => !givesAway([say], own));
    // "10 groups: 10 × 12 = 120." and "33 is still left." belong together.
    if (/^divide/.test(key) && steps.length + way.after.length > MOST)
      steps = steps.reduce<Step[]>((all, x, i) => {
        const last = all.at(-1);
        if (i < 2 || !last || isSum(x) || !isSum(last) || i === steps.length - 1)
          return [...all, x];
        return [...all.slice(0, -1), { ...last, say: `${last.say} ${x.say}` }];
      }, []);
    // "All the groups together: 5 + 1 = 6." and what is left over: one bubble, if it gets long.
    if (/^divide/.test(key) && steps.length + way.after.length > MOST)
      steps = [
        ...steps.slice(0, -2),
        { ...steps.at(-2)!, say: `${steps.at(-2)!.say} ${steps.at(-1)!.say}` },
      ];
    const all = [...stepsOf(way.before, s), ...toDo(key, q, steps), ...stepsOf(way.after, s)];
    return inShortBubbles(withSquare(withPicture(all, q.visual), q.prompt), s.grade);
  };
  const tries = 1200;
  const cases = new Map<string, { shown: Shown; q: GeneratedQuestion }>();
  for (let i = 0; i < tries; i++) {
    // Strict first. Then as hard as the own question, from the hardest numbers. Then the same task.
    const strict = i < tries / 3;
    const hard = i < (tries * 2) / 3;
    const from = !strict && hard ? 3 : level;
    const q = questionAtLevel(key, s.params, from, s.rng, s.m);
    const answer = String(q.answer);
    if (!usable(q, answer, strict)) continue;
    // Several questions of one kind can ask for different things: the same picture kind at least.
    if (strict && q.visual?.kind !== mine.visual?.kind) continue;
    const shown: Shown = { ...q, answer };
    const wrong = unlike(key, mine, [shown], [], s.m);
    if (wrong.includes("task") || (hard && wrong.includes("easier"))) continue;
    if (names && names.includes(answer)) {
      // Never one of the two alone: that points at the other.
      if (!cases.has(answer)) cases.set(answer, { shown, q });
      const both = names.map((x) => cases.get(x));
      if (both[0] && both[1]) return bothCases(key, s, mine, [both[0], both[1]], language);
      continue;
    }
    const steps = make(shown, q);
    const example = { prompt: withChoices(key, shown, s.m), steps };
    if (unlike(key, mine, [shown], readableIn(example), s.m).includes("answer")) continue;
    return {
      prompt: example.prompt,
      steps: [...steps, handBack(key, mine, s, false)],
      another: [],
      asked: [shown],
    };
  }
  return null;
}

/** "Odd or even?": one of each, so that neither points at the child's own answer. */
function bothCases(
  key: string,
  s: Setting,
  own: Shown,
  two: { shown: Shown; q: GeneratedQuestion }[],
  language: string | undefined,
): FreshExample {
  const { both, and } = isAf(s.m) ? whyAf : whyEn;
  const told = two.map(({ shown, q }) => {
    const asked = { ...q, templateKey: key, answer: shown.answer! };
    const says = whySays(asked, language, s.grade);
    return says ?? q.workedStep.split(/(?<=[.?]) (?=[\p{Lu}\d'])/u);
  });
  // What is true for both is said once, first.
  let same = 0;
  while (told[0][same] && told[0][same] === told[1][same]) same++;
  const step = (say: string, v?: Visual): Step => ({
    say,
    scene: v ? { kind: "visual", visual: v } : { kind: "lines", lines: [] },
    mood: "thinking",
  });
  const prime = key === "prime-composite";
  const look = wayOf(key, { ...two[0].q, answer: "" }, s.m).before.map((x) => x.say);
  const intro = prime ? [both.primeMeans] : [...look, ...told[0].slice(0, same)];
  const cases = two.map(({ shown, q }, i) => {
    const n = numbersIn(q.prompt)[0];
    if (prime) return { ...step(primeCase(n, both, and)), scene: board(primeSum(n)) };
    const says = told[i].slice(same).join(" ");
    if (key !== "odd-even") return step(says, shown.visual);
    // The ones in pairs: one is left over, or none.
    const ones = n % 10;
    return step(both.this(f(n), says), ones ? { kind: "pairs", count: ones } : undefined);
  });
  const prompts = [...new Set(two.map(({ q }) => q.prompt))];
  return {
    prompt: prompts.join("\n"),
    steps: inShortBubbles(
      [...intro.map((x) => step(x)), ...cases, handBack(key, own, s, true)],
      s.grade,
    ),
    another: [],
    asked: two.map((x) => x.shown),
  };
}
const smallest = (n: number) => {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
};
/** The first prime that is too big to try: 5 for 13, because 5 × 5 is already more than 13. */
const tooBig = (n: number) => [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31].find((p) => p * p > n) ?? 37;
const primeSum = (n: number) => {
  const p = smallest(n);
  return p < n
    ? `${f(p)} × ${f(n / p)} = ${f(n)}`
    : `${tooBig(n)} × ${tooBig(n)} = ${f(tooBig(n) ** 2)}`;
};
const primeCase = (n: number, w: (typeof whyEn)["both"], and: string) => {
  if (smallest(n) < n) return w.composite(f(n), primeSum(n));
  const tried = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31].filter((p) => p < tooBig(n));
  return w.prime(
    f(n),
    tried.length > 1 ? `${tried.slice(0, -1).join(", ")} ${and} ${tried.at(-1)}` : tried.join(""),
    primeSum(n),
  );
};

/**
 * No example is safe ("What is 1 more than 0?": every example says 1 somewhere). Then no example,
 * but always something that teaches: how to work the child's own question out, without its answer.
 * Never empty.
 */
export function firstMoves(
  key: string,
  s: Pick<Setting, "own" | "m"> & { grade?: number },
  own: Shown,
  language: string | undefined,
): Step[] {
  const { prompt, answer } = s.own;
  const safe = (say: string) => !givesAway([say], { templateKey: key, answer });
  const stepsFor = (says: string[]) =>
    // The lesson covers the question: its picture is in it, so that there is something to look at.
    withSquare(
      withPicture(
        stepsOf(
          says.map((say) => ({ say })),
          s,
        ),
        own.visual,
      ),
      prompt,
    );
  const way = beginSteps(key, { prompt, visual: own.visual, m: s.m, safe });
  if (way?.every(safe)) return inShortBubbles(stepsFor(way), s.grade);
  // Else the explanation of this question itself, up to the place where it says the answer.
  const why = whyFor(
    { ...own, templateKey: key, prompt, answer, workedStep: own.workedStep ?? "" },
    language,
    s.grade,
  );
  const says =
    why?.steps?.map((x) => x.say) ??
    why?.workedStep.split(/(?<=[.?]) (?=[\p{Lu}\d])/u) ??
    s.own.says;
  const from = says.findIndex((say) => !safe(say));
  const moves = from < 0 ? [...says] : says.slice(0, from);
  // "Count each side once: 1, 2, 3." still says what to do without its list.
  const [front, list, ...more] = (says[0] ?? "").split(": ");
  if (from === 0 && list && !more.length && !/[.?] /.test(list) && safe(front))
    moves.push(`${front}.`);
  const next =
    moves.length === 1 &&
    (storyNext(key, prompt, answer, s.m) ?? goOn(key, { prompt, visual: own.visual, m: s.m }));
  // "With 4 squares." is the front half of a sum: the next step says it better.
  if (next && safe(next))
    moves.splice(0, 1, moves[0].replace(/(?<=\.) (With|Met) \d+ [^.]*\.$/, ""), next);
  const steps = stepsFor(/^\p{L}/u.test(moves[0] ?? "") ? moves : beginFor(s.m).anyKind);
  // Rows to put down and count: nothing in the picture says how many there are.
  return inShortBubbles(toDo(key, { prompt, answer: "" }, steps), s.grade);
}

/** "We add." is not enough to begin with: where to start, and what to count. */
function storyNext(key: string, prompt: string, answer: string, m: Messages): string | undefined {
  if (!/^(word-problem|measure-story|money)$/.test(key)) return undefined;
  const [a, b] = numbersIn(prompt);
  const n = numbersIn(answer)[0];
  const words = beginFor(m);
  if (a + b === n) return words.more(f(Math.max(a, b)))[1];
  if (a - b === n) return words.less(f(a))[1];
  return a * b === n ? words.groupsAgain : undefined;
}
