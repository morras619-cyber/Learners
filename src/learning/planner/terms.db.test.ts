/**
 * LE5.15: what a child still needs is not forgotten when a school term ends. One invented child
 * still has a mix-up at the end of Term 2; another can do the skill alone and has a memory check
 * waiting. In Term 3 the planner still knows both. Every answer goes through the app itself.
 * Made-up children only: this shows what the software does, never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  DAY,
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
} from "@/learning/engine/__fixtures__/journeys";
import { startSkillSitting } from "@/learning/engine/sitting";
import { resetConfigForTests } from "@/lib/config";
import { plannerFacts } from "./facts";
import { plan } from "./plan";
import type { Candidate } from "./types";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
// Both sides of the July holiday, well inside Term 2 and Term 3 of 2027.
const TERM_2 = new Date("2027-06-07T08:00:00Z");
const TERM_3 = new Date("2027-07-26T08:00:00Z");

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const [k, v] of [
    ["TEACHING_ENGINE", "true"],
    ["ALLOW_DRAFT_CONTENT", "true"],
    ["INTELLIGENT_HOME", "true"],
    ["RETEACH_V44", "false"],
  ])
    vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

async function kid(email: string) {
  const f = await makeFamily(db, email);
  await checkupAnswers(db, f.childId, SKILL, TERM_2, { answers: 6, right: 0, days: 3, code: MIX });
  await checkupAnswers(db, f.childId, "FR5-EQUIV", TERM_2, { answers: 5, right: 5, days: 3 });
  return { ...f, ...(await skillRow(db, SKILL)) };
}
type Kid = Awaited<ReturnType<typeof kid>>;

/** What the planner knows about the skill's topic on a day, chosen or kept as an alternative. */
async function known(k: Kid, now: Date) {
  const p = plan(
    await plannerFacts(db, k.parentId, k.childId, { allowDraftContent: true, now }),
    "home",
  );
  return ([p.primary, ...p.alternatives].filter(Boolean) as Candidate[]).filter(
    (c) => c.topicId === k.topicId,
  );
}

describe("a new term forgets nothing (LE5.15)", () => {
  it("a difficulty not yet taught still leads: look back first, then teach it", async () => {
    const k = await kid("difficulty@example.test");
    expect((await known(k, TERM_2)).map((c) => c.purpose)).toEqual(["teach"]);

    // After seven weeks the Brain first looks back at the ideas underneath. It does that only for
    // a child with a difficulty on record.
    const [back] = await known(k, TERM_3);
    expect(back.detail).toMatchObject({ kind: "checkup", why: "look_back" });
    const { skillIds } = back.detail as { skillIds: string[] };
    const underneath = await db.diagnosticSkill.findMany({ where: { id: { in: skillIds } } });
    expect(underneath.length).toBeGreaterThan(0);
    for (const s of underneath)
      await checkupAnswers(db, k.childId, s.code, TERM_3, { answers: 5, right: 5, days: 3 });
    // The ideas underneath are fine, so the difficulty from last term is taught now.
    const after = await known(k, new Date(TERM_3.getTime() + DAY));
    expect(after).toMatchObject([{ purpose: "teach", skillId: k.id }]);

    // Control: a child with nothing on record gets neither.
    const f = await makeFamily(db, "new@example.test");
    const fresh = await known({ ...k, ...f }, TERM_3);
    expect(fresh.filter((c) => c.purpose === "teach")).toEqual([]);
    expect(JSON.stringify(fresh)).not.toContain("look_back");
  }, 600_000);

  it("a memory check that falls due in the holiday waits, and is offered in the next term", async () => {
    const k = await kid("memory@example.test");
    let waiting: Date | undefined;
    for (let d = 0; d < 15 && !waiting; d++) {
      const now = new Date(TERM_2.getTime() + d * DAY);
      const s = await startSkillSitting(db, k.learner, k.id, now);
      if (s.ok)
        expect(
          await driveSitting(db, k.learner, s.sessionId, now, { answer: (q) => q.answer }),
        ).toBeNull();
      const j = await db.skillJourney.findFirst({ where: { learnerProfileId: k.childId } });
      if (j?.phase === "waiting_for_later_check") waiting = now;
    }
    expect(waiting).toBeDefined();
    // Not due yet on the day itself; due when the new term starts.
    expect((await known(k, waiting!)).map((c) => c.purpose)).not.toContain("retention_check");
    expect((await known(k, TERM_3)).map((c) => c.purpose)).toContain("retention_check");
  }, 600_000);
});
