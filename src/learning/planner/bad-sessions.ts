/**
 * Did it go badly in more than one session? The stored "needs practice" flag (practice/mastery.ts)
 * counts sessions over all answers but judges the last ten only, so one bad round after good ones can
 * set it (open question 549). The flag itself is an approved rule and stays as it is; the planner
 * (difficulty.ts) and the parent's page (practice/child-progress.ts) ask here before they say that a
 * child needs help. READ-ONLY, and no new number: WEAK, RECENT_WINDOW and EARLY_HELP.
 */
import type { Db } from "@/db/client";
import { RECENT_WINDOW, WEAK } from "@/practice/mastery";
import { EARLY_HELP } from "../early-help";
import { underHalf } from "../went";
import { practiceAnswers } from "./own-work";

/** How far back answers are read, newest first: far more than any rule here looks at. */
export const READ = 400;

type Answered = { practiceSessionId: string; isCorrect: boolean };
export const sessionsOf = (xs: Answered[]) => new Set(xs.map((a) => a.practiceSessionId)).size;

/**
 * Did more than one session go badly? Counted are the sessions of the window, and at least the last
 * WEAK.minSessions, because one round can fill the whole window. Each is judged whole, by the two
 * lines of a sitting (EARLY_HELP): a slip in a good session, or one wrong answer before stopping, is
 * not a bad session. `all`: newest first, only what mastery counts.
 */
export function moreThanOneBadSession(all: Answered[]) {
  const sessions = [...new Set(all.map((a) => a.practiceSessionId))];
  const inWindow = Math.max(sessionsOf(all.slice(0, RECENT_WINDOW)), WEAK.minSessions);
  const bad = sessions.slice(0, inWindow).filter((id) => {
    const own = all.filter((a) => a.practiceSessionId === id);
    return (
      own.length >= EARLY_HELP.meaningfulAnswers &&
      underHalf(own.filter((a) => a.isCorrect).length, own.length)
    );
  });
  return bad.length >= WEAK.minSessions;
}

type Practised = Answered & {
  objectiveId: string;
  own: boolean;
  objective: { topicId: string };
};
/** The child's own answers; a child who only ever worked with help here is judged on those. */
const best = (here: Practised[]) => (here.some((a) => a.own) ? here.filter((a) => a.own) : here);

/**
 * Is a stored flag more than one bad round? On its objective, or on its topic together, because a
 * round may hold only one question of each objective. Without answers to look at, the flag stands.
 */
export function flagHolds(practised: Practised[], objectiveId: string, topicId: string) {
  const here = practised.filter((a) => a.objectiveId === objectiveId);
  if (here.length === 0) return true;
  const inTopic = practised.filter((a) => a.objective.topicId === topicId);
  return moreThanOneBadSession(best(here)) || moreThanOneBadSession(best(inTopic));
}

/** The topics whose stored flags all come from one bad round: nothing is said about those yet. */
export async function onlyOneBadRound(
  db: Db,
  learnerId: string,
  topicIds: string[],
): Promise<ReadonlySet<string>> {
  if (topicIds.length === 0) return new Set();
  const [flagged, practised] = await Promise.all([
    db.mastery.findMany({
      where: {
        learnerProfileId: learnerId,
        needsPractice: true,
        objective: { topicId: { in: topicIds } },
      },
      select: { objectiveId: true, objective: { select: { topicId: true } } },
    }),
    practiceAnswers(db, learnerId, READ),
  ]);
  const sure = new Set(
    flagged.flatMap(({ objectiveId, objective: { topicId } }) =>
      flagHolds(practised, objectiveId, topicId) ? [topicId] : [],
    ),
  );
  return new Set(topicIds.filter((id) => !sure.has(id)));
}
