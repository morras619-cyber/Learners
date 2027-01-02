/**
 * Question 351: when a request for a grown-up closes another journey, that journey's open sitting
 * is ended by the app (`end: "closed"`), not finished by the child. So no reader may take it for
 * work the child completed: today's mission, the parent's list of activities, and the history
 * the progress pages read. Made-up children only.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { childProgress } from "@/dashboard/dashboard";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { activity } from "@/learning/brain";
import { loadTopicHistory, skillHistory } from "@/learning/fractions-brain";
import { missionFacts } from "@/missions/mission";
import { makeFamily, skillRow } from "../__fixtures__/journeys";
import { SITTING_CLOSED_AT_REQUEST } from "../own-work";

const db = testDb();
const NOW = new Date("2027-06-01T08:00:00Z");

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

/** A child with one teaching sitting today, ended as given; one answer in it. */
async function withSitting(email: string, end: string) {
  const f = await makeFamily(db, email);
  const skill = await skillRow(db, "FR6-ADDSUB");
  const { objectiveId } = await db.diagnosticSkillObjective.findFirstOrThrow({
    where: { skillId: skill.id },
  });
  const ended = new Date(NOW.getTime() + 600_000);
  await db.practiceSession.create({
    data: {
      learnerProfileId: f.childId,
      topicId: skill.topicId,
      skillId: skill.id,
      kind: "journey",
      startedAt: NOW,
      completedAt: ended,
      plan: { lesson: { explanation: 1 }, items: [], shownKeys: [], end },
      attempts: {
        create: {
          learnerProfileId: f.childId,
          objectiveId,
          skillId: skill.id,
          questionIndex: 0,
          shown: {},
          answerGiven: "1",
          isCorrect: false,
          answeredAt: NOW,
        },
      },
    },
  });
  return { ...f, skill, ended };
}

describe("question 351: a sitting the app closed is not one the child finished", () => {
  it.each([
    ["closed by a request", SITTING_CLOSED_AT_REQUEST, false],
    ["control: finished by the child", "visit", true],
  ])("%s", async (_name, end, finished) => {
    const k = await withSitting(`${end}@example.test`, end);
    const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: k.childId } });
    const facts = await missionFacts(db, child, { allowDraftContent: true, now: k.ended });
    expect(facts.practisedToday.includes(k.skill.topicId)).toBe(finished);

    const { recent } = await childProgress(db, k.parentId, k.childId);
    expect(recent.map((r) => r.finished)).toEqual([finished]);

    const h = skillHistory(await loadTopicHistory(db, k.childId, k.skill.topicId), k.skill.id);
    // Last active: when it was finished, or no sign at all from a sitting the app closed.
    expect(activity({ ...h.history, sessions: h.childEnded }).lastActive).toEqual(
      finished ? k.ended : null,
    );
    // Its end still counts as teaching time, the careful side: an answer alone soon after is
    // not taken for understanding.
    expect(h.history.sessions.map((x) => x.completedAt)).toEqual([k.ended]);
  });
});
