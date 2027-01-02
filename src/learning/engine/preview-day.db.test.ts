/**
 * The temporary test environment's teaching-journey children and "pretend a day has passed",
 * with made-up children only: each child is parked where it should be (A next, B next, fresh
 * questions after B), the day control is refused unless TEST_ENVIRONMENT=temporary and for
 * another family's child, and after it the next day's sitting opens.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, ChildNotFoundError } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { journeyCards, sittingView, startSkillSitting } from "@/learning/engine/sitting";
import {
  JOURNEYS,
  parkJourneyChild,
  sitting,
  type JourneyKey,
  type JourneyPoint,
} from "../../../scripts/test-environment/journey-children";
import { pretendDayPassed, pretendDayPassedByParent, PreviewOffError } from "./preview-day";

const db = testDb();
const NOW = new Date("2027-03-01T10:00:00Z");

const SWITCHES = ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "RETEACH_V44", "TEST_ENVIRONMENT"];
function set(on: Record<string, string>) {
  for (const k of SWITCHES) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const ON = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "true" };

async function child(email: string, journey: JourneyKey, point: JourneyPoint) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Dee",
    gradeNumber: JOURNEYS[journey].grade,
    avatarKey: "lion",
    pin: "2468",
    consent: true,
  });
  await parkJourneyChild(db, c.id, journey, point, NOW);
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: c.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: JOURNEYS[journey].skill },
    orderBy: { createdAt: "desc" },
  });
  const card = async (now = NOW) =>
    (await journeyCards(db, learner, skill.topicId, now)).find((x) => x.skillId === skill.id);
  return { parentId: parent.id, learner, skill, card };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  set(ON);
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

describe("teaching-journey children for the test environment", () => {
  for (const journey of Object.keys(JOURNEYS) as JourneyKey[]) {
    it(`${journey}: A next, then B next, then fresh questions after B`, async () => {
      const a = await child(`a-${journey.toLowerCase()}@example.com`, journey, "A");
      expect((await a.card())?.state).toBe("start");
      expect(await db.skillJourney.count({ where: { learnerProfileId: a.learner.id } })).toBe(0);

      const b = await child(`b-${journey.toLowerCase()}@example.com`, journey, "B");
      expect((await b.card())?.state).toBe("ready");
      const sb = await startSkillSitting(db, b.learner, b.skill.id, NOW);
      expect(sb.ok).toBe(true);
      const vb = await sittingView(db, b.learner.id, sb.ok ? sb.sessionId : "");
      expect(vb?.lesson).toBe(2); // explanation B, another way

      const c = await child(`c-${journey.toLowerCase()}@example.com`, journey, "C");
      expect((await c.card())?.state).toBe("ready");
      const sc = await startSkillSitting(db, c.learner, c.skill.id, NOW);
      const vc = await sittingView(db, c.learner.id, sc.ok ? sc.sessionId : "");
      expect(vc?.lesson).toBeNull();
      expect(vc?.current).toBeTruthy(); // a fresh question, alone
    });
  }
});

describe("pretend a day has passed", () => {
  it("is refused unless TEST_ENVIRONMENT=temporary, and changes nothing", async () => {
    const b = await child("off@example.com", "D2", "B");
    const before = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: b.learner.id },
    });
    await expect(pretendDayPassed(db, b.learner.id, { type: "learner" })).rejects.toBeInstanceOf(
      PreviewOffError,
    );
    await expect(pretendDayPassedByParent(db, b.parentId, b.learner.id)).rejects.toBeInstanceOf(
      PreviewOffError,
    );
    const after = await db.skillJourney.findFirstOrThrow({ where: { id: before.id } });
    expect(after.startedOn).toEqual(before.startedOn);
    expect(await db.auditLog.count({ where: { action: "learner.preview_day_passed" } })).toBe(0);
  });

  it("refuses another family's child", async () => {
    set({ ...ON, TEST_ENVIRONMENT: "temporary" });
    const mine = await child("mine@example.com", "D3", "B");
    const theirs = await child("theirs@example.com", "D3", "A");
    const before = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: mine.learner.id },
    });
    await expect(
      pretendDayPassedByParent(db, theirs.parentId, mine.learner.id),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    const after = await db.skillJourney.findFirstOrThrow({ where: { id: before.id } });
    expect(after.startedOn).toEqual(before.startedOn);
  });

  it("after a sitting, the next day's sitting opens once the day has passed", async () => {
    set({ ...ON, TEST_ENVIRONMENT: "temporary" });
    const b = await child("day@example.com", "D1", "B");
    const s = await startSkillSitting(db, b.learner, b.skill.id, NOW);
    if (!s.ok) throw new Error("no sitting");
    // Today's sitting done (closed as the engine does), so "come back tomorrow".
    await db.practiceSession.update({ where: { id: s.sessionId }, data: { completedAt: NOW } });
    expect((await b.card())?.state).toBe("wait");
    const row = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: b.learner.id },
    });
    const attempts = await db.attempt.findMany({
      where: { learnerProfileId: b.learner.id },
      orderBy: { id: "asc" },
    });

    await pretendDayPassedByParent(db, b.parentId, b.learner.id);

    const moved = await db.skillJourney.findFirstOrThrow({ where: { id: row.id } });
    expect(row.startedOn.getTime() - moved.startedOn.getTime()).toBe(86_400_000);
    const later = await db.attempt.findMany({
      where: { learnerProfileId: b.learner.id },
      orderBy: { id: "asc" },
    });
    for (const [i, a] of attempts.entries())
      expect(a.answeredAt.getTime() - later[i].answeredAt.getTime()).toBe(86_400_000);
    expect((await b.card())?.state).toBe("ready");
    const next = await startSkillSitting(db, b.learner, b.skill.id, NOW);
    expect(next.ok && next.sessionId !== s.sessionId).toBe(true);
    expect(
      await db.auditLog.count({
        where: { action: "learner.preview_day_passed", targetId: b.learner.id },
      }),
    ).toBe(1);
  });
});

describe("the child's finish screen says how the day went (review B6)", () => {
  const DAY = 86_400_000;
  it("a day the engine switched to another way: 'another-way' (no 'Great work!')", async () => {
    const b = await child("stuck@example.com", "D1", "B");
    // B's last parked day (yesterday): the third wrong answer, explanation B decided.
    const last = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: b.learner.id, kind: "journey" },
      orderBy: { startedAt: "desc" },
    });
    expect(
      await db.learningDecision.count({
        where: { learnerProfileId: b.learner.id, kind: "switched_method" },
      }),
    ).toBe(1);
    expect((await sittingView(db, b.learner.id, last.id))?.end?.howItWent).toBe("another-way");
    // The first wrong day, before any switch: not right yet, but no promise of another way.
    const first = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: b.learner.id, kind: "journey" },
      orderBy: { startedAt: "asc" },
    });
    expect((await sittingView(db, b.learner.id, first.id))?.end?.howItWent).toBe("not-yet");
  });

  it("once the engine records 'did it without help': 'alone', with the next check's day", async () => {
    const c = await child("alone@example.com", "D3", "C");
    let went: string | null | undefined = null;
    let nextOn: Date | null | undefined = null;
    for (let d = 0; d < 12 && went !== "alone"; d++) {
      const id = await sitting(db, c.learner, c.skill.id, true, new Date(NOW.getTime() + d * DAY));
      const v = await sittingView(db, c.learner.id, id);
      went = v?.end?.howItWent;
      nextOn = v?.end?.nextOn;
      // A right day is never "not yet".
      expect(went).not.toBe("not-yet");
    }
    expect(went).toBe("alone");
    expect(
      await db.learningDecision.count({
        where: { learnerProfileId: c.learner.id, kind: "independent_confirmed" },
      }),
    ).toBe(1);
    const j = await db.skillJourney.findFirstOrThrow({
      where: { learnerProfileId: c.learner.id },
    });
    expect(nextOn).toEqual(j.nextDueOn);
  });
});
