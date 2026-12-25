/**
 * The transfer check in the app ("v4.3-b51-transfer", B51_SLICE1 with B51_TRANSFER; question 357),
 * on real sittings in the database. Made-up children only: this shows what the software does,
 * never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { DAY, checkupAnswers, driveSitting, makeFamily, skillRow } from "../__fixtures__/journeys";
import { decisionWords } from "../parent-words";
import { startSkillSitting } from "../sitting";
import { historyOf } from "../store";

const db = testDb();
const SKILL = "FR6-ADDSUB";
/** This mix-up's own questions leave a new kind over; ADDS_TOPS_AND_BOTTOMS uses it already. */
const MIX = "NO_COMMON_DENOMINATOR";
const NEW_KIND = "add-estimate";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number) => new Date(START.getTime() + d * DAY);

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1", "B51_TRANSFER"])
    vi.stubEnv(k, on[k] ?? "");
  vi.stubEnv("RETEACH_V44", "false");
  resetConfigForTests();
}
const SLICE = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", B51_SLICE1: "true" };
const NEXT = { ...SLICE, B51_TRANSFER: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

type Q = Parameters<Parameters<typeof driveSitting>[4]["answer"]>[0];
/** The new kind is the only question answered with "more", "less" or "one". */
const isNew = (q: Q) => ["more", "less", "one"].includes(q.answer);
const wrongOn = (q: Q) => (q.answer === "more" ? "less" : "more");

/** A child with the mix-up at the check-up, who then comes daily for `days` days. */
async function child(
  email: string,
  answer: (q: Q) => string,
  switchOnDay?: (d: number) => void,
  code = MIX,
) {
  const f = await makeFamily(db, email);
  await checkupAnswers(db, f.childId, SKILL, START, { answers: 6, right: 0, days: 3, code });
  await checkupAnswers(db, f.childId, "FR5-EQUIV", START, { answers: 5, right: 5, days: 3 });
  const skill = await skillRow(db, SKILL);
  for (let d = 0; d < 24; d++) {
    switchOnDay?.(d);
    const s = await startSkillSitting(db, f.learner, skill.id, at(d));
    if (!s.ok) continue;
    expect(await driveSitting(db, f.learner, s.sessionId, at(d), { answer })).toBeNull();
  }
  const row = await db.skillJourney.findFirstOrThrow({
    where: { learnerProfileId: f.childId },
    include: { decisions: { orderBy: { seq: "asc" } } },
  });
  const sessions = await db.practiceSession.findMany({
    where: { learnerProfileId: f.childId, kind: "journey" },
    select: { plan: true, attempts: { select: { isCorrect: true, hintShown: true } } },
  });
  const items = sessions.flatMap(
    (s) => (s.plan as unknown as { items: { purpose: string; generatorKey: string }[] }).items,
  );
  return { ...f, row, kinds: row.decisions.map((d) => d.kind), items, at: historyOf(row)! };
}

const NO_CHECK = { laterCheck: null, mixUpShown: null, practiceSessions: null };

describe("the transfer check in the app", () => {
  it("asks three questions of a kind the journey never used, alone, and stores its own result", async () => {
    set(NEXT);
    const c = await child("a@example.test", (q) => q.answer);
    expect(c.row.rulesVersion).toBe("v4.3-b51-transfer");
    expect(c.kinds).toContain("independent_confirmed");
    expect(c.kinds).toContain("transfer_shown");
    const asked = c.items.filter((i) => i.purpose === "transfer");
    expect(asked.map((i) => i.generatorKey)).toEqual([NEW_KIND, NEW_KIND, NEW_KIND]);
    expect(
      c.items.filter((i) => i.purpose !== "transfer").some((i) => i.generatorKey === NEW_KIND),
    ).toBe(false);
    const answers = c.at.trace.answers.filter((a) => a.purpose === "transfer");
    expect(answers.every((a) => !a.helped)).toBe(true);
    // The parent reads it in both languages, as its own sentence.
    const d = c.row.decisions.find((x) => x.kind === "transfer_shown")!;
    const input = { ...d, note: d.note ?? "", day: 9, evidence: [], ...NO_CHECK };
    expect(decisionWords(input, "Ana", [], "en")).toMatch(/new kind, in a new situation/);
    expect(decisionWords(input, "Ana", [], "af")).toMatch(/Ana/);
  }, 600_000);

  it("wrong on the new kind only: 'not shown'; the memory check still follows and passes", async () => {
    set(NEXT);
    const c = await child("b@example.test", (q) => (isNew(q) ? wrongOn(q) : q.answer));
    expect(c.items.filter((i) => i.purpose === "transfer")).toHaveLength(3);
    expect(c.kinds).toContain("independent_confirmed");
    expect(c.kinds).toContain("transfer_not_shown");
    expect(c.kinds).toContain("remembered");
    expect(c.kinds).not.toContain("parent_suggested");
  }, 600_000);

  it("no question of a new kind for this mix-up yet: nothing is asked, and it is said plainly", async () => {
    set(NEXT);
    const c = await child("e@example.test", (q) => q.answer, undefined, "ADDS_TOPS_AND_BOTTOMS");
    expect(c.kinds).toContain("independent_confirmed");
    expect(c.kinds).toContain("transfer_not_available");
    expect(c.kinds).not.toContain("transfer_shown");
    expect(c.items.some((i) => i.purpose === "transfer")).toBe(false);
  }, 600_000);

  it("the slice alone asks none; a journey keeps the rules it started with, whatever the switch", async () => {
    set(SLICE);
    const c = await child(
      "c@example.test",
      (q) => q.answer,
      (d) => d === 3 && set(NEXT),
    );
    expect(c.row.rulesVersion).toBe("v4.3-b51");
    expect(c.items.some((i) => i.purpose === "transfer")).toBe(false);
    set(NEXT);
    const n = await child(
      "d@example.test",
      (q) => q.answer,
      (d) => d === 3 && set(SLICE),
    );
    expect(n.row.rulesVersion).toBe("v4.3-b51-transfer");
    expect(n.kinds).toContain("transfer_shown");
  }, 600_000);
});
