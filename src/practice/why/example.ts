/**
 * DRAFT: the worked example for a kind without a lesson of its own (src/practice/how-to). Pure: it
 * reads nothing and stores nothing. src/practice/show-me-how.ts asks for it, after help was
 * recorded.
 */
import { numbersIn, type Setting } from "../how-to/kit";
import { questionAtLevel, type Level } from "../levels";
import type { Facts, GeneratedQuestion } from "../template-kit";
import { explain, type Step } from "../tutor";
import type { Visual } from "../visuals";
import { givesAway, readableIn } from "./gives-away";
import { whyFor, type Why } from "./index";
import { lawOf } from "./kinds";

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

/** The question without its numbers ("Round # off to the nearest #."), but "in 5s" stays. */
const askedFor = (prompt: string) =>
  prompt
    .replace(/\u00a0/g, " ")
    .replace(/(?<!\d)\d+(?: \d{3})*(?:[,/]\d+)?%?(?![\d's])/g, "#")
    .replace(/( [+×] #)+(?= )/g, " + #");
/** What the child has to do. In a story: the sign in its working (names and things may differ). */
const taskOf = (key: string, q: { prompt: string; workedStep?: string }) =>
  ["word-problem", "measure-story"].includes(key)
    ? (/ [+−×÷] /.exec(q.workedStep ?? "")?.[0] ?? "")
    : askedFor(q.prompt);
/** One kind, but really different tasks: an example of the other one does not help. */
const ONE_TASK = new Set([
  "round-off",
  "exponents",
  "squares-cubes",
  "word-problem",
  "measure-story",
  "data-summary",
  "lcm-hcf",
]);
const lastNumber = (prompt: string) => numbersIn(prompt).at(-1);
/** Seen from the sides, a cube and a box are the same solid: 6 faces, 12 edges, 8 corners. */
const solidIn = (v: Visual | undefined) =>
  v?.kind === "solid" ? (v.solid === "cube" ? "rectangularPrism" : v.solid) : undefined;

/**
 * The example for a kind without a draft lesson: another question of the same kind that asks for
 * the same thing and says why. A "same answer" example is about the same law as the child's
 * question, and dividing does not end in 1. The child's own answer is in it nowhere: not in the
 * question, the words or the pictures. Null: no such example was found.
 */
export function freshExample(
  key: string,
  s: Setting,
  level: Level,
  own: Shown,
  language: string | undefined,
): { prompt: string; steps: Step[] } | null {
  const law = lawOf({ templateKey: key, prompt: s.own.prompt, answer: s.own.answer }, s.m.mq);
  const mine = { prompt: s.own.prompt, workedStep: own.workedStep };
  const task = taskOf(key, mine);
  const unit = key === "round-off" ? lastNumber(s.own.prompt) : undefined;
  const like = (q: GeneratedQuestion, answer: string, strict: boolean) => {
    if (answer === s.own.answer || oneGroup(key, answer)) return false;
    // "Which fraction is bigger?" is always the same sentence: its numbers are in the choices.
    if (q.prompt === s.own.prompt && /\d/.test(q.prompt) && !q.visual) return false;
    if (strict && s.own.choices?.includes(answer)) return false;
    if ((strict || ONE_TASK.has(key)) && taskOf(key, q) !== task) return false;
    if (unit && (lastNumber(q.prompt) !== unit || numbersIn(q.prompt)[0] % unit === 0))
      return false;
    if (solidIn(q.visual) && solidIn(q.visual) === solidIn(own.visual)) return false;
    if (!law) return true;
    const its = lawOf({ templateKey: key, prompt: q.prompt, answer }, s.m.mq);
    return its?.law === law.law && its.op === law.op;
  };
  const tries = 600;
  for (let i = 0; i < tries; i++) {
    const strict = i < tries / 2;
    const q = questionAtLevel(key, s.params, level, s.rng, s.m);
    const answer = String(q.answer);
    if (!like(q, answer, strict)) continue;
    // Several questions of one kind can ask for different things: the same picture kind at least.
    if (strict && q.visual?.kind !== own.visual?.kind) continue;
    const why = whyFor({ ...q, templateKey: key, answer }, language);
    const { steps } = explain(q.facts, s.m);
    const example = { prompt: q.prompt, steps: why?.steps ? stepsOf(why.steps, s) : steps };
    if (givesAway(readableIn(example), { templateKey: key, answer: s.own.answer })) continue;
    return example;
  }
  return null;
}

/**
 * No example is safe ("What is 1 more than 0?": every example says 1 somewhere). Then no example:
 * only how to begin on the child's own question, without anything that holds the answer.
 */
export function firstMoves(
  key: string,
  s: Pick<Setting, "own" | "m">,
  own: Shown,
  language: string | undefined,
): Step[] {
  const { prompt, answer } = s.own;
  const why = whyFor(
    { ...own, templateKey: key, prompt, answer, workedStep: own.workedStep ?? "" },
    language,
  );
  const says =
    why?.steps?.map((x) => x.say) ?? (why?.workedStep ?? "").split(/(?<=[.?]) (?=[\p{Lu}\d])/u);
  const safe = (say: string) => !givesAway([say], { templateKey: key, answer });
  const from = says.findIndex((say) => !safe(say));
  const moves = from < 0 ? says : says.slice(0, from);
  // "Count each side once: 1, 2, 3." still says what to do without its list.
  const [front, list, ...more] = (says[0] ?? "").split(": ");
  const cut = from === 0 && list && !more.length && !/[.?] /.test(list) && safe(front);
  // "This one is good to remember" says nothing without the fact.
  if (cut && key !== "convert-units") moves.push(`${front}.`);
  if (!/^\p{L}/u.test(moves[0] ?? "")) return [];
  return stepsOf(
    moves.map((say) => ({ say })),
    s,
  );
}
