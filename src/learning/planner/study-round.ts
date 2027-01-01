/**
 * A round for a test of which only some parts of the topic are asked (#176, step 5): the same
 * lesson, fresh check or ordinary round as anywhere else, of the same planner, with only the ticked
 * parts to choose from (exams/test-parts.ts). Nothing outside them comes in their place; the
 * child's free practice on the topic's own page stays the whole topic.
 */
import type { Db } from "@/db/client";
import { learnerOptions, topicForLearner } from "@/curriculum/browse";
import { inside, tickedParts } from "@/exams/test-parts";
import { homeMessagesFor } from "@/i18n/home";
import { getConfig } from "@/lib/config";
import { getChild } from "@/lib/learners";
import { FOR_THE_CHILD } from "@/practice/brain-states";
import type { RoundSize } from "@/practice/session";
import { startOwnPractice } from "@/practice/todays-holds";
import { hardObjectives } from "./difficulty";
import { parentOf, studySteps, type StudyStep } from "./home";
import { skillOf } from "./plan";
import { startLessonRound } from "./start-help";
import { startTestCheck, testChecks } from "./test-check";
import { testPracticeHeld } from "./test-holds";

type Child = Parameters<typeof startLessonRound>[2] &
  Parameters<typeof startTestCheck>[1] &
  Parameters<typeof startOwnPractice>[1];
type Opts = { allowDraftContent: boolean; now?: Date; noChecks?: boolean };

/**
 * Is the planner's step on this topic about the ticked parts? Help is, where what is hard is one of
 * them; a fresh check, where it still asks something in them; the Brain's own step, where EVERY part
 * its skill belongs to is ticked: it opens as it is, so a skill that is only partly in the test
 * could ask what is not in it. A check-up of the whole topic never is: that stays on the home board.
 */
async function onTheseParts(
  db: Db,
  deviceId: string,
  child: Child,
  { activity }: StudyStep,
  mine: readonly string[],
  opts: Opts,
): Promise<boolean> {
  const { topicId, source } = activity;
  // The shared skill step asks one kind of question, whatever is ticked: an ordinary round then.
  if (skillOf(activity)) return false;
  const now = opts.now ?? new Date();
  if (source === "difficulty") {
    const parentId = await parentOf(db, deviceId);
    if (!parentId) return false;
    const own = await getChild(db, parentId, child.id);
    const hard = await hardObjectives(db, own, topicId, { ...opts, ...FOR_THE_CHILD, now });
    return mine.some((id) => hard.has(id));
  }
  if (source === "test_check")
    return (await testChecks(await inside(db, new Map([[topicId, mine]])), child, opts)).some(
      (c) => c.topicId === topicId,
    );
  const { skillId } = (activity.detail ?? {}) as { skillId?: string };
  if (!source.startsWith("brain:") || !skillId) return false;
  const covers = await db.diagnosticSkillObjective.findMany({
    where: { skillId },
    select: { objectiveId: true },
  });
  return covers.length > 0 && covers.every((c) => mine.includes(c.objectiveId));
}

/** One study card: this topic, for this paper. Two papers on one day may share a topic. */
export const cardKey = (topicId: string, eventId?: string) => `${eventId ?? ""}:${topicId}`;

/**
 * The study cards' own steps (home.ts, studySteps), by `cardKey`, without those outside the parts of
 * the card's own test.
 */
export async function studyStepsFor(
  db: Db,
  deviceId: string,
  child: Child,
  topics: readonly { id: string; subjectCode: string; eventId?: string; parts?: string[] }[],
  opts: Opts,
): Promise<Map<string, StudyStep>> {
  const all = await studySteps(db, deviceId, child, topics, homeMessagesFor(child.language), opts);
  const out = new Map<string, StudyStep>();
  for (const { id, eventId, parts } of topics) {
    const step = all.get(id);
    if (step && (!parts?.length || (await onTheseParts(db, deviceId, child, step, parts, opts))))
      out.set(cardKey(id, eventId), step);
  }
  return out;
}

/**
 * An ordinary round on the ticked parts only. Null: none are ticked, nothing can be asked, or the
 * Brain rests the topic: a test date never gets around that (test-holds.ts), however it is opened.
 */
export async function startPartsRound(
  db: Db,
  child: Child,
  { topicId, eventId }: { topicId: string; eventId: string },
  opts: Opts & { size?: RoundSize; heldObjectives?: ReadonlySet<string> },
): Promise<string | null> {
  const mine = (await tickedParts(db, child.id, eventId)).get(topicId);
  if (!mine || (await testPracticeHeld(db, child, [topicId], opts))) return null;
  return startOwnPractice(await inside(db, new Map([[topicId, mine]])), child, topicId, opts);
}

/**
 * Starts a round on the ticked parts of this topic in the child's OWN test. Null: that test has no
 * ticked parts here, nothing in them can be asked today, or the Brain rests the topic. The
 * Brain's own step is not started here: it opens by itself, as everywhere.
 */
export async function startStudyRound(
  db: Db,
  deviceId: string,
  child: Child,
  { topicId, eventId }: { topicId: string; eventId: string },
  opts: Opts & { size?: RoundSize; heldObjectives?: ReadonlySet<string> },
): Promise<string | null> {
  if (!getConfig().intelligentHome) return null;
  const parts = await tickedParts(db, child.id, eventId);
  const mine = parts.get(topicId);
  if (!mine) return null;
  const topic = await topicForLearner(db, topicId, learnerOptions(child, opts.allowDraftContent));
  const { size, heldObjectives, ...rest } = opts;
  if (!topic || (await testPracticeHeld(db, child, [topicId], rest))) return null;
  const within = await inside(db, new Map([[topicId, mine]]));
  const on = [{ id: topicId, eventId, subjectCode: topic.subject.code, parts: mine }];
  const steps = await studyStepsFor(db, deviceId, child, on, rest);
  const step = steps.get(cardKey(topicId, eventId))?.activity;
  const alone = !!(step?.detail as { alone?: true } | undefined)?.alone;
  const started =
    step?.source === "test_check"
      ? await startTestCheck(within, child, topicId, rest)
      : step?.source === "difficulty" && !alone
        ? await startLessonRound(within, deviceId, child, topicId, { ...rest, size, only: mine })
        : null;
  return (
    started ?? startPartsRound(db, child, { topicId, eventId }, { ...rest, size, heldObjectives })
  );
}
