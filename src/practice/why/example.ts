/**
 * DRAFT: the worked example for a kind without a lesson of its own (src/practice/how-to). Pure: it
 * reads nothing and stores nothing. src/practice/show-me-how.ts asks for it, after help was
 * recorded.
 */
import { numbersIn, type Setting } from "../how-to/kit";
import { questionAtLevel, type Level } from "../levels";
import type { Facts, GeneratedQuestion } from "../template-kit";
import { explain, type Scene, type Step } from "../tutor";
import type { Visual } from "../visuals";
import { beginFor, beginSteps, goOn } from "./begin";
import { givesAway, readableIn } from "./gives-away";
import { whyFor, type Why } from "./index";
import { lawOf } from "./kinds";

type Messages = Setting["m"];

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
type Lines = NonNullable<Why["steps"]>;
/** Why-steps as pictures: words, with their sums next to them. */
export const stepsOf = (steps: Lines, setting: Pick<Setting, "m">): Step[] =>
  explain({ kind: "steps", steps }, setting.m).steps;

/** 11 ÷ 11 teaches nothing about dividing ("That's 1 jumps"). */
const oneGroup = (key: string, answer: string) =>
  ["divide", "times-table"].includes(key) && answer === "1";

/** Every name, thing and number out, the signs and the words of the question stay. */
const askedFor = (prompt: string) =>
  prompt
    .replace(/\u00a0/g, " ")
    .replace(/"[^"]*"/g, "@")
    // A time, and a power of ten: ×100 is moving digits, not multiplying.
    .replace(/(?<=[×÷] )10{1,3}(?= =)/g, "^")
    .replace(/(?<!\d)\d+(?: \d{3})*(?:[,/]\d+)?%?(?![\d's])/g, "#")
    .replace(/\p{Extended_Pictographic}\ufe0f?/gu, "@")
    .replace(/(?<=\p{Ll}[, ]+)\p{Lu}\p{Ll}+/gu, "@")
    .replace(/#(?: \+ (?:#|□)){2,}/g, "# + # + #")
    .replace(/(?:(?:#|□), ){2,}(?:#|□)/g, "#, #");
/** Half of the sums in a story kind are about something else: the reason tells which. */
const reasonOf = (says: string | undefined) => askedFor((says ?? "").split(/(?<=[.?]) /)[0]);

/**
 * What the child has to do in a question, without its numbers. An example with another task teaches
 * something else ("how many hours" with a question about months). Used by the survey too.
 */
export function taskOf(key: string, q: Shown, m: Messages): string {
  const { mq } = m;
  let prompt = q.prompt ?? "";
  const v = q.visual;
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
  const choices = q.choices ?? [];
  switch (key) {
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
    case "expand-number":
      // Which part is open, and how many parts there are, is only a size.
      return "";
    case "geometric-pattern":
      return v?.kind === "stickPattern" ? v.pattern : "";
    case "flow-diagram":
      return v?.kind === "flow" ? v.ops.map((op) => op[0]).join("") : "";
    case "table-rule":
      return "";
    case "compare-fractions": {
      const [a, b] = choices.map((c) => c.split("/"));
      if (!a?.[1] || !b?.[1]) return "";
      return a[1] === b[1] ? "same pieces" : a[0] === b[0] ? "as many pieces" : "both differ";
    }
    case "decimal-calc":
    case "convert-decimal-units":
      return askedFor(prompt);
    case "name-shape":
    case "name-solid":
      return "";
    default:
      return askedFor(prompt);
  }
}
const whyIn = (key: string, q: Shown, m: Messages) =>
  whyFor(
    {
      ...q,
      templateKey: key,
      prompt: q.prompt ?? "",
      answer: q.answer ?? "",
      workedStep: q.workedStep ?? "",
    },
    m.places[0] === "eenhede" ? "af" : "en",
  )?.workedStep;

const lastNumber = (prompt: string) => numbersIn(prompt).at(-1);
/** Seen from the sides, a cube and a box are the same solid: 6 faces, 12 edges, 8 corners. */
const solidIn = (v: Visual | undefined) =>
  v?.kind === "solid" ? (v.solid === "cube" ? "rectangularPrism" : v.solid) : undefined;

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

/**
 * The example for a kind without a draft lesson: another question of the same kind that asks for
 * the same thing and says why. A "same answer" example is about the same law as the child's
 * question, and dividing does not end in 1. What the words talk about can be seen: the picture, or
 * the choices. The child's own answer is in it nowhere: not in the question, the words or the
 * pictures. Null: no such example was found.
 */
export function freshExample(
  key: string,
  s: Setting,
  level: Level,
  own: Shown,
  language: string | undefined,
): { prompt: string; steps: Step[] } | null {
  const law = lawOf({ templateKey: key, prompt: s.own.prompt, answer: s.own.answer }, s.m.mq);
  const task = taskOf(key, { ...own, prompt: s.own.prompt, answer: s.own.answer }, s.m);
  const unit = key === "round-off" ? lastNumber(s.own.prompt) : undefined;
  const mine = JSON.stringify([s.own.prompt, own.visual]);
  const like = (q: GeneratedQuestion, answer: string, strict: boolean) => {
    if (answer === s.own.answer || oneGroup(key, answer)) return false;
    // "Which fraction is bigger?" is always the same sentence: its numbers are in the choices.
    if (q.prompt === s.own.prompt && /\d/.test(q.prompt) && !q.visual) return false;
    if (strict && s.own.choices?.includes(answer)) return false;
    // "Count: 1." shows no counting; a better one is looked for first.
    if (strict && (key === "count-objects" || key === "ordinal") && /^1(\D|$)/.test(answer))
      return false;
    // One week, one kilogram, or 1 as a factor: nothing to work out, so nothing to learn from.
    if (key === "factor-of" && (answer === "1" || numbersIn(q.prompt)[0] === numbersIn(answer)[0]))
      return false;
    if (key === "time-units" && numbersIn(q.prompt)[0] === 1) return false;
    if (key === "convert-units" && /(^|\n)1[ \u00a0]\p{L}+ =/u.test(q.prompt)) return false;
    // In every try: the same thing to do, or no example.
    if (taskOf(key, { ...q, answer }, s.m) !== task) return false;
    if (unit && (lastNumber(q.prompt) !== unit || numbersIn(q.prompt)[0] % unit === 0))
      return false;
    if (key === "exponents" || key === "squares-cubes") {
      // 1 × 1 = 1 shows nothing of what a power does.
      if (/(^|[ √∛])1([²³ ]|$)/.test(q.prompt.split(" = ")[0])) return false;
    }
    if (solidIn(q.visual) && solidIn(q.visual) === solidIn(own.visual)) return false;
    if (q.visual && JSON.stringify([q.prompt, q.visual]) === mine) return false;
    if (!law) return true;
    const its = lawOf({ templateKey: key, prompt: q.prompt, answer }, s.m.mq);
    return its?.law === law.law && its.op === law.op;
  };
  const tries = 900;
  for (let i = 0; i < tries; i++) {
    const strict = i < tries / 3;
    const q = questionAtLevel(key, s.params, level, s.rng, s.m);
    const answer = String(q.answer);
    if (!like(q, answer, strict)) continue;
    // Several questions of one kind can ask for different things: the same picture kind at least.
    if (strict && q.visual?.kind !== own.visual?.kind) continue;
    const shown: Shown = { ...q, answer };
    const why = whyFor({ ...q, templateKey: key, answer }, language);
    const steps = why?.steps
      ? stepsOf(why.steps, s)
      : explain(q.facts, s.m)
          // "Add up the jumps: 5 = 5": there was only one jump.
          .steps.filter((x) => !/: (\S+) = \1[ .]*$/.test(x.say))
          .map((x) => ({ ...x, say: oneOnly(x.say) }));
    const example = {
      prompt: withChoices(key, shown, s.m),
      steps: withSquare(withPicture(steps, q.visual), q.prompt),
    };
    if (givesAway(readableIn(example), { templateKey: key, answer: s.own.answer })) continue;
    return example;
  }
  return null;
}

/**
 * No example is safe ("What is 1 more than 0?": every example says 1 somewhere). Then no example,
 * but always something that teaches: how to work the child's own question out, without its answer.
 * Never empty.
 */
export function firstMoves(
  key: string,
  s: Pick<Setting, "own" | "m">,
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
  const way = beginSteps(key, { prompt, visual: own.visual, m: s.m });
  if (way?.every(safe)) return stepsFor(way);
  // Else the explanation of this question itself, up to the place where it says the answer.
  const why = whyFor(
    { ...own, templateKey: key, prompt, answer, workedStep: own.workedStep ?? "" },
    language,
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
  const next = moves.length === 1 && goOn(key, { prompt, visual: own.visual, m: s.m });
  // "With 4 squares." is the front half of a sum: the next step says it better.
  if (next && safe(next))
    moves.splice(0, 1, moves[0].replace(/(?<=\.) (With|Met) \d+ [^.]*\.$/, ""), next);
  return stepsFor(/^\p{L}/u.test(moves[0] ?? "") ? moves : beginFor(s.m).anyKind);
}
