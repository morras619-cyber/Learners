/**
 * The demo calendar (Stage 31e): made-up events, study times and one practice test for the demo
 * child Lindi, through the real code; never in production; safe to run again.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { practiceTestReport, practiceTestsForParent } from "@/exams/practice-test";
import { familyCalendar } from "@/lib/calendar";
import { studyPlanForParent } from "@/lib/study";
import { seedDemoCalendar } from "./demo-calendar";
import { DEMO_PARENT_EMAIL, seedCurriculum, seedDemoFamily } from "./seed";
import { adminDb, resetDb, testDb } from "./test-helpers";

const db = testDb();
/** Monday 1 March 2027, 12:00 in South Africa. */
const NOW = new Date("2027-03-01T10:00:00Z");

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);
afterAll(() => db.$disconnect());

describe("demo calendar", () => {
  it("is never created in production", async () => {
    await expect(seedDemoCalendar(db, { isProduction: true })).rejects.toThrow(/production/);
  });

  it("gives Lindi a week with a test coming up, a plan, a check and a practice test, once", async () => {
    await seedDemoFamily(db, { isProduction: false });
    const first = await seedDemoCalendar(db, { isProduction: false, now: NOW });
    expect(first).toEqual({ created: 5, practiceTests: 1, checks: 1 });
    expect(await seedDemoCalendar(db, { isProduction: false, now: NOW })).toEqual({
      created: 0,
      practiceTests: 0,
      checks: 0,
    });

    const parent = await db.user.findUniqueOrThrow({ where: { email: DEMO_PARENT_EMAIL } });
    const cal = await familyCalendar(db, parent.id, { now: NOW });
    const titles = cal.items.map((i) => i.title);
    expect(titles).toEqual(
      expect.arrayContaining(["Maths test", "Netball", "Plant worksheet", "School concert"]),
    );
    const lindi = cal.children.find((c) => c.nickname === "Lindi")!;

    const plan = await studyPlanForParent(db, parent.id, lindi.id, {
      allowDraftContent: true,
      now: NOW,
    });
    expect(plan.availability).toMatchObject({ weekdays: [1, 2, 3, 4], set: true });
    expect(plan.tests.map((t) => t.title)).toEqual(["Maths test"]);
    expect(plan.plan.length).toBeGreaterThan(2);

    const { tests } = await practiceTestsForParent(db, parent.id, lindi.id);
    expect(tests.map((t) => t.kind).sort()).toEqual(["check", "full"]);
    const full = tests.find((t) => t.kind === "full")!;
    expect(full.completedAt).not.toBeNull();
    expect(tests.find((t) => t.kind === "check")!.completedAt).not.toBeNull();
    const r = (await practiceTestReport(db, parent.id, lindi.id, full.id))!;
    expect(r.test.correct).toBeGreaterThan(0);
    expect(r.test.correct).toBeLessThan(r.test.total);
    expect(r.perTopic).toHaveLength(3);
  });
});
