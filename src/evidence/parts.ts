/**
 * WHICH PART of a topic goes well, and which part does not (WP10 follow-up, founder, 31 December
 * 2026). A topic such as "adding and subtracting" has several parts; one hard part must not read as
 * a judgement of the whole topic, and a hard part must not disappear in a good total either.
 *
 * NO NEW RULE AND NO NEW NUMBER. The same reader (child.ts, `difficultyIn`) and the same mastery
 * rule (src/practice/mastery.ts) are asked again, about fewer answers: those of one objective, and,
 * where the app makes several kinds of question for it (adding, subtracting), those of one kind.
 * With fewer answers the same minimum numbers are harder to reach, so a part is more often "too
 * early to tell", never quicker judged. What an objective or a topic is called does not change here.
 *
 * Pure: no database, no words.
 */
import { LEVELS, TOP_LEVEL } from "@/practice/levels";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { difficultyIn, type EvidenceAnswer, type EvidenceProgress } from "./child";
import { isOwn } from "./classes";

/**
 * well: the existing "strong" numbers, on the child's own answers. learning: own answers in enough
 * rounds, not there yet. needs: an established difficulty. unknown: too little to say.
 */
export type PartState = "well" | "learning" | "needs" | "unknown";
export type Part = {
  objectiveId: string;
  /** The kind of question, where the objective was read kind by kind; null: the whole objective. */
  kind: string | null;
  state: PartState;
  /**
   * easier: it goes well, but no harder question was seen yet (well), or only the harder ones are
   * the difficulty (needs, where the easier ones go well by the same numbers).
   */
  only?: "easier" | "harder";
  /** An established difficulty that the child's own later answers have ended: the day it ended. */
  overcomeOn?: Date;
  /** All first answers on it in everyday practice, oldest first. */
  answers: EvidenceAnswer[];
};

const roundsIn = (xs: readonly EvidenceAnswer[]) => new Set(xs.map((a) => a.session)).size;

/** Do these own answers reach the "strong" numbers, whatever the level of the questions? */
const strongNumbers = (own: readonly EvidenceAnswer[]) =>
  computeMastery({
    attempts: own.length,
    sessions: roundsIn(own),
    recent: own.slice(-RECENT_WINDOW).map((a) => a.correct === true),
  }).level === "strong";

/** Only the harder questions are difficult: the easier ones reach "strong" on the child's own. */
const onlyHarder = (marked: readonly EvidenceAnswer[]) =>
  LEVELS.some(
    (l) =>
      l > LEVELS[0] &&
      difficultyIn(
        marked.filter((a) => a.level !== null && a.level >= l),
        false,
      ) === "established" &&
      strongNumbers(marked.filter((a) => isOwn(a.how) && a.level !== null && a.level < l)),
  );

/**
 * The day an established difficulty ended. The same reader, asked again at the end of each round as
 * if it were that day; it lets go only for the child's own right answers on work as hard as what
 * went wrong. Marks that were corrected later count for neither side.
 */
export function overcomeOn(answers: readonly EvidenceAnswer[]): Date | undefined {
  const ends = answers.flatMap((a, i) =>
    answers.findLastIndex((b) => b.session === a.session) === i ? [i] : [],
  );
  let hard = false;
  let ended: Date | undefined;
  for (const i of ends) {
    const now = difficultyIn(answers.slice(0, i + 1), false) === "established";
    if (hard && !now) ended = answers[i].at;
    if (now) ended = undefined;
    hard = now;
  }
  return ended;
}

function readPart(
  objectiveId: string,
  kind: string | null,
  answers: EvidenceAnswer[],
  /** The one status of the whole objective, where the part is the whole objective. */
  whole: EvidenceProgress | null,
): Part {
  const marked = answers.filter((a) => a.correct !== null);
  const own = marked.filter((a) => isOwn(a.how));
  const base = { objectiveId, kind, answers };
  const difficulty = whole?.difficulty ?? difficultyIn(marked, false);
  if (difficulty === "established")
    return { ...base, state: "needs", ...(onlyHarder(marked) && { only: "harder" as const }) };
  if (difficulty === "cannot_tell") return { ...base, state: "unknown" };
  const over = overcomeOn(marked);
  const since = over && { overcomeOn: over };
  const top = own.slice(-RECENT_WINDOW).some((a) => a.level === TOP_LEVEL);
  const strong = strongNumbers(own);
  if (strong && !top) return { ...base, state: "well", only: "easier", ...since };
  if (strong && (!whole || whole.level === "strong")) return { ...base, state: "well", ...since };
  // The existing rule for saying anything at all: never from one round.
  return roundsIn(own) >= WEAK.minSessions
    ? { ...base, state: "learning", ...since }
    : { ...base, state: "unknown" };
}

/**
 * The parts of one topic. `kindOf`: the kind of question behind an answer, null where the content
 * has no kinds (questions written one by one). `alone`: the topic itself is "can do alone"; then a
 * part seen kind by kind is at most "still learning", so one topic never says two things.
 */
export function partsOf(
  answers: readonly EvidenceAnswer[],
  progress: readonly EvidenceProgress[],
  kindOf: (a: EvidenceAnswer) => string | null,
  alone = false,
): Part[] {
  const mine = answers.filter((a) => a.kind === "practice" && a.objectiveId !== null);
  return [...Map.groupBy(mine, (a) => a.objectiveId!)].flatMap(([objectiveId, xs]) => {
    const row = progress.find((p) => p.objectiveId === objectiveId);
    if (!row) return [];
    const whole = readPart(objectiveId, null, xs, row);
    const kinds = Map.groupBy(xs, kindOf);
    if (kinds.size < 2 || kinds.has(null) || row.difficulty === "cannot_tell") {
      const [only] = kinds.size === 1 ? kinds.keys() : [null];
      return [{ ...whole, kind: only }];
    }
    const parts = [...kinds].map(([kind, ys]) => {
      const part = readPart(objectiveId, kind, ys, null);
      return alone && part.state === "needs"
        ? { objectiveId, kind, answers: ys, state: "learning" as const }
        : part;
    });
    // The difficulty shows only over the kinds together: then no single kind may be named for it.
    return whole.state === "needs" && !parts.some((p) => p.state === "needs") ? [whole] : parts;
  });
}
