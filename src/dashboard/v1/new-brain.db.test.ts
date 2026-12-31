/**
 * The Parent Dashboard while the consolidated Brain is on (#67 with #51): a child is really taught
 * in the app, sitting by sitting, and the dashboard says what the parent's other pages say. Made-up
 * check-up answers call for the teaching; made-up children.
 */
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { parentProgress } from "@/dashboard/parent-progress";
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
import { loadDashboard } from "./load";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number) => new Date(START.getTime() + d * DAY);
type Answer = Parameters<typeof driveSitting>[4]["answer"];
const wrong: Answer = (q) =>
  Object.entries(q.wrong).find(([, c]) => c === MIX)?.[0] ??
  Object.keys(q.wrong)[0] ??
  `${q.answer}9`;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "INTELLIGENT_HOME"])
    vi.stubEnv(k, "true");
  for (const k of ["B51_SLICE1", "B51_JOINED", "PARENT_DASHBOARD"]) vi.stubEnv(k, "true");
  for (const k of ["B51_REPEATED_KIND", "B51_TRANSFER"]) vi.stubEnv(k, "");
  vi.stubEnv("RETEACH_V44", "false");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

/** Taught in the app until `done`; what the dashboard and the progress page then say. */
async function taughtUntil(email: string, answer: Answer, done: (id: string) => Promise<boolean>) {
  const f = await makeFamily(db, email, "Lerato");
  await checkupAnswers(db, f.childId, SKILL, START, { answers: 6, right: 0, days: 3, code: MIX });
  await checkupAnswers(db, f.childId, "FR5-EQUIV", START, { answers: 5, right: 5, days: 3 });
  const skill = await skillRow(db, SKILL);
  const says = async (d: number, language: "en" | "af") => {
    const o = { language, allowDraftContent: true, teachingEngine: true, now: at(d) };
    const [v, p] = [
      await loadDashboard(db, f.parentId, f.childId, o),
      await parentProgress(db, f.parentId, f.childId, o),
    ];
    // Every topic and skill stands on the dashboard as it stands on the progress page.
    expect(v.subjects.flatMap((s) => s.topics.map((t) => [t.id, t.group]))).toEqual(
      p.subjects.flatMap((s) => s.items.map((x) => [x.id, x.group])),
    );
    const group = v.subjects.flatMap((s) => s.topics).find((t) => t.id === skill.id)?.group;
    return { ...v, group };
  };
  const before = await says(0, "en");
  expect(before.group).toBe("needs");
  expect(before.asks).toEqual([]);
  for (let d = 0; d < 90; d++) {
    const s = await startSkillSitting(db, f.learner, skill.id, at(d));
    if (s.ok) expect(await driveSitting(db, f.learner, s.sessionId, at(d), { answer })).toBeNull();
    if (await done(f.childId)) return { en: await says(d, "en"), af: await says(d, "af") };
  }
  throw new Error("the moment was never reached");
}

it("a grown-up is asked: the dashboard asks too, once, and never says that nothing is needed", async () => {
  const { en, af } = await taughtUntil(
    "asked@example.test",
    wrong,
    async (id) =>
      (await db.learningDecision.count({
        where: { learnerProfileId: id, kind: "parent_suggested" },
      })) > 0,
  );
  for (const v of [en, af]) {
    expect(v.group).toBe("needs");
    expect(v.asks.map((a) => a.kind)).toEqual(["asked"]);
    expect(v.idea).toBeNull();
  }
  expect(af.asks[0].text).not.toBe(en.asks[0].text);
}, 600_000);

it("taught, alone and still known at the later check: can do alone, and nothing is asked", async () => {
  const { en, af } = await taughtUntil(
    "alone@example.test",
    (q) => q.answer,
    async (id) =>
      (await db.skillJourney.count({
        where: { learnerProfileId: id, finishedAt: { not: null } },
      })) > 0,
  );
  for (const v of [en, af]) {
    expect(v.group).toBe("alone");
    expect(v.asks).toEqual([]);
  }
}, 600_000);
