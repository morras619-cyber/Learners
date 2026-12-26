/**
 * For database tests only, made-up children only: a child who really chose "stop for today" on a
 * skill, through the app's own check-up answers, teaching sitting and stop. Needs the improved
 * Brain's switches (`stopSwitches`), as on the preview.
 */
import type { Db } from "@/db/client";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting, stopJourneySitting } from "@/learning/engine/sitting";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { getChild } from "@/lib/learners";

export const STOPPED_SKILL = "FR6-ADDSUB";
export const stopSwitches: [string, string][] = [
  ["TEACHING_ENGINE", "true"],
  ["ALLOW_DRAFT_CONTENT", "true"],
  ["INTELLIGENT_HOME", "true"],
  ["RETEACH_V44", "false"],
  ["B51_SLICE1", "true"],
];

/** A child with a teaching sitting under way on the skill; `stop()` is the child's own stop. */
export async function childOnSkill(db: Db, email: string) {
  const f = await makeFamily(db, email);
  const now = new Date();
  await checkupAnswers(db, f.childId, STOPPED_SKILL, now, {
    answers: 6,
    right: 0,
    days: 3,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  const skill = await skillRow(db, STOPPED_SKILL);
  const s = await startSkillSitting(db, f.learner, skill.id);
  if (!s.ok) throw new Error(`no sitting: ${s.reason}`);
  const objectives = await db.diagnosticSkillObjective.findMany({ where: { skillId: skill.id } });
  return {
    parentId: f.parentId,
    learner: await getChild(db, f.parentId, f.childId),
    topicId: skill.topicId,
    skillId: skill.id,
    sittingId: s.sessionId,
    /** What the skill teaches: never asked again today after the stop. */
    held: new Set(objectives.map((o) => o.objectiveId)),
    stop: async () => {
      const r = await stopJourneySitting(db, f.childId, s.sessionId);
      if (!r.ok) throw new Error("the stop was refused");
    },
  };
}

/** The phone of this family, signed in as the child. */
export async function phoneOf(db: Db, parentId: string, childId: string) {
  const { token: device } = await createFamilyDevice(db, parentId);
  const login = await childLogin(db, device, childId, "1234");
  if (!login.ok) throw new Error("login failed");
  return (path: string, body?: unknown) =>
    new Request(`https://example.test/api/mobile/v1/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        authorization: `Bearer ${login.sessionToken}`,
        "content-type": "application/json",
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
}
