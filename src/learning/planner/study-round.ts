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
import type { RoundSize } from "@/practice/session";
import { startOwnPractice } from "@/practice/todays-holds";
import { hardObjectives } from "./difficulty";
import { parentOf, studySteps, type StudyStep } from "./home";
import { startLessonRound } from "./start-help";
import { startTestCheck, testChecks } from "./test-check";
import { testPracticeHeld } from "./test-holds";

type Child = Parameters<typeof startLessonRound>[2] &
  Parameters<typeof startTestCheck>[1] &
  Parameters<typeof startOwnPractice>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

/**
 * Is the planner's step on this topic about the ticked parts? Help is, where what is hard is one of
 * them; a fresh check, where it still asks something in them; the Brain's own step, where its skill
 * belongs to one of them. A check-up of the whole topic is not: that stays on the home board.
 */
async function onTheseParts(
  db: Db,
  deviceId: string,
  child: Child,
  { activity }: StudyStep,
  parts: ReadonlyMap<string, readonly string[]>,
  opts: Opts,
): Promise<boolean> {
  const { topicId, source } = activity;
  const mine = parts.get(topicId) ?? [];
  const now = opts.now ?? new Date();
  if (source === "difficulty") {
    const parentId = await parentOf(db, deviceId);
    if (!parentId) return false;
    const own = await getChild(db, parentId, child.id);
    const hard = await hardObjectives(db, own, topicId, { ...opts, now });
    return mine.some((id) => hard.has(id));
  }
  if (source === "test_check")
    return (await testChecks(await inside(db, parts), child, opts)).some(
      (c) => c.topicId === topicId,
    );
  const skillId = activity.skillId ?? (activity.detail as { skillId?: string } | null)?.skillId;
  if (!source.startsWith("brain:") || !skillId) return false;
  return (
    (await db.diagnosticSkillObjective.count({
      where: { skillId, objectiveId: { in: [...mine] } },
    })) > 0
  );
}

/** The study cards' own steps (home.ts, studySteps), without those outside the parts of the test. */
export async function studyStepsFor(
  db: Db,
  deviceId: string,
  child: Child,
  topics: readonly { id: string; subjectCode: string; parts?: string[] }[],
  opts: Opts,
): Promise<Map<string, StudyStep>> {
  const all = await studySteps(db, deviceId, child, topics, homeMessagesFor(child.language), opts);
  const parts = new Map(topics.flatMap((t) => (t.parts?.length ? [[t.id, t.parts] as const] : [])));
  for (const [id, step] of [...all])
    if (parts.has(id) && !(await onTheseParts(db, deviceId, child, step, parts, opts)))
      all.delete(id);
  return all;
}

/**
 * An ordinary round on the ticked parts only. Null: none are ticked, nothing can be asked, or the
 * Brain rests the topic: a test date never gets around that (test-holds.ts), however it is opened.
 */
export async function startPartsRound(
  db: Db,
  child: Child,
  { topicId, eventId }: { topicId: string; eventId: string },
  opts: Opts & { size?: RoundSize },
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
  opts: Opts & { size?: RoundSize },
): Promise<string | null> {
  if (!getConfig().intelligentHome) return null;
  const parts = await tickedParts(db, child.id, eventId);
  const mine = parts.get(topicId);
  if (!mine) return null;
  const topic = await topicForLearner(db, topicId, learnerOptions(child, opts.allowDraftContent));
  const { size, ...rest } = opts;
  if (!topic || (await testPracticeHeld(db, child, [topicId], rest))) return null;
  const only = await inside(db, new Map([[topicId, mine]]));
  const on = [{ id: topicId, subjectCode: topic.subject.code, parts: mine }];
  const step = (await studyStepsFor(db, deviceId, child, on, rest)).get(topicId)?.activity;
  const alone = !!(step?.detail as { alone?: true } | undefined)?.alone;
  const started =
    step?.source === "test_check"
      ? await startTestCheck(only, child, topicId, rest)
      : step?.source === "difficulty" && !alone
        ? await startLessonRound(only, deviceId, child, topicId, { ...rest, size })
        : null;
  return started ?? startPartsRound(db, child, { topicId, eventId }, opts);
}
