/**
 * For database tests only, made-up children only: a finished v4.3 teaching journey that ended by
 * asking for a grown-up's help, replayed and stored the way the app stores one. The Brain then
 * rests the skill (tutor.ts, unchanged), so tests can see a REAL hold and not a pretend one.
 */
import type { Db } from "@/db/client";
import { DAY, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { drive } from "@/learning/engine/replay";
import { positionOf } from "@/learning/engine/store";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";

const MIX_UP = "ADDS_TOPS_AND_BOTTOMS";
export const REFERRED_SKILL = "FR6-ADDSUB";

/** Every answer wrong with the same mix-up, in two kinds of question. */
function respond() {
  let day = -1;
  let n = 0;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: false };
    return {
      type: "ask",
      answer: {
        correct: false,
        notSure: false,
        misconception: MIX_UP,
        form: `f${req.day % 3}`,
        category: req.kind === "application" || n++ % 2 === 0 ? "application" : "procedural",
      },
    };
  };
}

/** The topic the Brain now holds, for a request made the day before `now`. */
export async function referredJourney(db: Db, learnerId: string, now: Date) {
  const skill = await skillRow(db, REFERRED_SKILL);
  const events = drive(MIX_UP, grade6Fractions.rules, respond()).events;
  const lastDay = Math.max(...events.flatMap((e) => (e.type === "visit" ? [e.day] : [])));
  const row = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: grade6Fractions.key,
      rulesVersion: grade6Fractions.rules.version,
      poolVersion: grade6Fractions.poolVersion,
      basis: "misconception",
      mixUp: MIX_UP,
      episode: 1,
      startedOn: new Date(now.getTime() - (lastDay + 1) * DAY),
      open: null,
      finishedAt: new Date(now.getTime() - DAY),
      phase: "finished",
      events: events as never,
      eventCount: events.length,
    },
  });
  if (!positionOf(row).outcome?.referred) throw new Error("the journey did not ask for help");
  return { topicId: skill.topicId, skillId: skill.id };
}
