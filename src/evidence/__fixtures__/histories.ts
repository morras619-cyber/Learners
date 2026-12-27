/**
 * The made-up histories of docs/review/difficulty-histories, read by the old rule and the new one
 * (#117, WP01). Expectations were written first, by an author who had not seen either rule. They
 * are one AI author's judgement: no teacher has reviewed them.
 */
import { readFileSync } from "node:fs";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { difficultyIn } from "../child";
import { classifyEvidence, isOwn, type AnswerFact, type Teaching } from "../classes";

export type Verdict = "need" | "no_need" | "not_enough";
type Round = {
  id: string;
  day: number;
  answers: string;
  level?: number;
  levels?: string;
  after?: boolean;
};
export type History = {
  id: string;
  group: string;
  story: string;
  rounds: Round[];
  interleaved?: [string, number][];
  expect: Verdict;
  why: string;
  confidence: "clear" | "arguable";
};
export const FILE = "docs/review/difficulty-histories/histories.json";
/** Written after the rule was corrected on the first set, and stored before the rule was run on it. */
export const FILE_2 = "docs/review/difficulty-histories/histories-2.json";
export const histories = (file: string = FILE): History[] =>
  JSON.parse(readFileSync(file, "utf8")).histories;

const MINUTE = 60_000;
/** Day 1 at 08:00; a second round on a day starts two hours after the first. */
const startOf = (h: History, r: Round) => {
  const sameDay = h.rounds.filter((x) => x.day === r.day);
  return Date.UTC(2027, 0, r.day, 6 + 2 * sameDay.indexOf(r));
};

/** The answers in their true order, as the app stores and classifies them. */
export function answersOf(h: History) {
  // `interleaved` names only the rounds that were open together; the others stay where they are.
  const mixed = new Set((h.interleaved ?? []).map(([id]) => id));
  const first = h.rounds.find((r) => mixed.has(r.id));
  const order = h.rounds.flatMap((r) =>
    r === first
      ? h.interleaved!
      : mixed.has(r.id)
        ? []
        : [...r.answers].map((_, i): [string, number] => [r.id, i]),
  );
  let last = 0;
  const all = order.map(([id, i]) => {
    const round = h.rounds.find((r) => r.id === id)!;
    const c = round.answers[i];
    last = Math.max(last + MINUTE, startOf(h, round) + (i + 1) * MINUTE);
    const helped = c === "c" || c === "w";
    const met = c === "r" || c === "x";
    const unknown = c === "?";
    const fact: AnswerFact = {
      id: `${id}:${i}`,
      at: new Date(last),
      session: id,
      index: i,
      objectiveId: "it",
      skillId: null,
      // Nobody knows how an answer without records went; "wrong" is the hardest case for a rule.
      correct: "Ccr".includes(c),
      base: helped || met ? "supported" : unknown ? "not_known" : "own",
    };
    const level = round.levels ? Number(round.levels[i]) : (round.level ?? null);
    return { ...fact, unaided: !helped, traced: !unknown, level };
  });
  const about = { objectiveIds: ["it"], skillId: null };
  const teaching: Teaching[] = [
    ...h.rounds.flatMap((r) => {
      const at = new Date(startOf(h, r) - 10 * MINUTE);
      return r.after ? [{ ...about, session: `lesson ${r.id}`, index: -1, from: at, to: at }] : [];
    }),
    // A wrong answer is always explained, as in child.ts.
    ...all.flatMap((a) =>
      a.correct || !a.traced
        ? []
        : [
            {
              ...about,
              session: a.session,
              index: a.index,
              from: a.at,
              to: a.at,
              help: true as const,
            },
          ],
    ),
  ];
  const hows = classifyEvidence(all, teaching);
  return all.map((a) => ({ ...a, how: hows.get(a.id)! }));
}
type Answers = ReturnType<typeof answersOf>;
const rounds = (xs: Answers) => new Set(xs.map((a) => a.session)).size;

/** The flag everyday practice stores: answers without a hint or example, whatever came before. */
const storedFlag = (xs: Answers) => {
  const counted = xs.filter((a) => a.unaided);
  return computeMastery({
    attempts: counted.length,
    sessions: rounds(counted),
    recent: counted.slice(-RECENT_WINDOW).map((a) => a.correct === true),
  }).needsPractice;
};

/** Until now: the stored flag, said only with two rounds that were not all met before. */
export function oldRule(h: History): Verdict {
  const all = answersOf(h);
  const own = all.filter((a) => a.unaided && a.base !== "supported");
  if (rounds(own) < WEAK.minSessions) return "not_enough";
  return storedFlag(all) ? "need" : "no_need";
}
/** Now. "no_need" only says that no difficulty was seen, in two rounds of the child's own. */
export function newRule(h: History): Verdict {
  const all = answersOf(h);
  const said = difficultyIn(all, storedFlag(all));
  if (said === "established") return "need";
  const own = all.filter((a) => a.correct !== null && isOwn(a.how));
  return said === "cannot_tell" || rounds(own) < WEAK.minSessions ? "not_enough" : "no_need";
}
