/**
 * What the Learning Brain says of a child's skills, in the three states of My Progress, and the
 * study plan's reading of the same states. Apart from child-progress.ts because the study plan is
 * loaded by the database import: a change to the pages must not look like a change of content.
 * Read-only, and only this child's records.
 */
import type { learnerOptions } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { checkupTopicIds } from "@/diagnosis/checkup";
import type { SkillBrain } from "@/learning/brain";
import { openAreas } from "@/learning/brain-scope";
import { topicBrain, type TopicBrain } from "@/learning/topic-brain";
import { aloneByTeaching, taughtSkills, waitingByTeaching } from "./taught-skills";

export type ProgressState = "alone" | "learning" | "unknown";

/** One skill, from the Brain's level. Null: nothing done on it yet. */
export function skillState(
  b: Pick<SkillBrain, "activity" | "understanding">,
): ProgressState | null {
  const { level, pattern } = b.understanding;
  if (b.activity.questionsAnswered === 0) return null;
  if (level === "can_do_alone" || level === "remembers_it")
    return pattern === "pattern" ? "learning" : "alone";
  if (level === "getting_it" || pattern === "pattern") return "learning";
  return "unknown";
}

type Child = Parameters<typeof learnerOptions>[0] & { id: string; language: string };

/**
 * LE5.09: how much study time a topic needs, for the topics the Brain knows, in the study plan's
 * own words (study-plan.ts). No new rule: the same states as My Progress. "difficult" is the
 * cautious flag the parent's page calls "still needs teaching"; "strong" only when EVERY skill of
 * the topic is "on my own". A skill that teaching sittings showed alone counts as it does on that
 * page (question 580). A topic with nothing done on it is not in the map: the plan then
 * reads it as it reads every other topic. Where the Brain covers only some objectives of a topic it
 * can say "difficult" and nothing else: the plan then reads the rest as it always did (`partly`).
 */
export async function brainStudyNeed(
  db: Db,
  child: Pick<Child, "id" | "gradeNumber" | "language" | "homeLanguage" | "artForms">,
  topicIds: readonly string[],
  opts: { allowDraftContent: boolean; now?: Date },
) {
  const out = new Map<
    string,
    {
      evidence: "difficult" | "in_progress" | "strong";
      lastPractised: Date | null;
      /** Found hard before; not called so now, only because a later check is waited for. */
      waited: boolean;
      /** Only some objectives are covered: this adds a difficulty to what practice says. */
      partly: boolean;
    }
  >();
  if (topicIds.length === 0) return out;
  const brains = await brainsOf(db, child, { ...opts, parts: true }, topicIds);
  if (brains.size === 0) return out;
  const taught = await taughtSkills(
    db,
    child.id,
    [...brains.keys()],
    opts.allowDraftContent,
    opts.now,
  );
  for (const [topicId, brain] of brains) {
    const known = brain.skills.map((s) => aloneByTeaching(s, taught));
    const states = brain.skills.map((s, i) => (known[i] ? "alone" : skillState(s)));
    // Shown without help and waiting for the later check: not "found hard" meanwhile (#167).
    const waits = brain.skills.map((s) => waitingByTeaching(s, taught));
    if (states.every((s) => s === null)) continue;
    const last = brain.skills
      .flatMap((s) => (s.activity.lastActive ? [s.activity.lastActive.getTime()] : []))
      .sort((a, b) => b - a)[0];
    const hard = brain.skills.flatMap((s, i) => (needsTeaching(s, states[i]) ? [waits[i]] : []));
    const partly = brain.scope.coverage !== "whole_topic";
    if (partly && !hard.some((w) => !w)) continue;
    out.set(topicId, {
      partly,
      waited: hard.length > 0 && hard.every((w) => w),
      evidence: hard.some((w) => !w)
        ? "difficult"
        : states.every((x) => x === "alone")
          ? "strong"
          : "in_progress",
      lastPractised: last ? new Date(last) : null,
    });
  }
  return out;
}

/** The existing cautious flag: a pattern of mistakes over days, never one bad day. */
export const needsTeaching = (s: Pick<SkillBrain, "understanding">, state: ProgressState | null) =>
  state === "learning" && s.understanding.pattern === "pattern";

/**
 * The Learning Brain where it is connected (src/learning/brain-areas.ts), by topic. Whole topics
 * only, unless the caller asks for `parts` too: it then keeps to what a Brain that covers only some
 * objectives may do (`scope.coverage`): add a skill or a difficulty, and never take anything away.
 */
export async function brainsOf(
  db: Db,
  child: Child,
  opts: { allowDraftContent: boolean; now?: Date; parts?: boolean },
  only?: readonly string[],
) {
  const out = new Map<string, TopicBrain>();
  const areas = openAreas(child.gradeNumber).filter(
    (a) => opts.parts || a.coverage === "whole_topic",
  );
  if (areas.length === 0) return out;
  const topics = await db.topic.findMany({
    where: {
      id: { in: await checkupTopicIds(db, child, opts.allowDraftContent) },
      code: { in: areas.map((a) => a.topicCode) },
    },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
  for (const { id } of topics) {
    if (only && !only.includes(id)) continue;
    const b = await topicBrain(db, child, id, {
      allowDraftContent: opts.allowDraftContent,
      now: opts.now,
    });
    if (b) out.set(id, b);
  }
  return out;
}
