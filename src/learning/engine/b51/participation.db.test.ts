/**
 * A-B51-3 step 7, G8 (FD-0078 OQ328, OQ329; the founder's participation decision of 24 December
 * 2026, spec 0.9.11): "exposure falsely credited" in the database, with made-up children only.
 *
 *   - Early help (sitting.ts, journeyEarlyHelp): under v4.3-b51 a sitting where the child only
 *     saw teaching (a scene moved through with no choice) is not "taught", so it does not reset
 *     early help's count of sittings since the child was last taught. Under v4.3 the same
 *     sittings read exactly as before (exposure counts there: v4.3 is never changed).
 *   - The evidence rule is never loosened: answers after exposure-only teaching are still not the
 *     child's own (independence.ts "afterTeaching", unchanged), on both versions.
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { journeyEarlyHelp } from "../sitting";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-03-01T00:00:00Z");
const DAY = 86_400_000;

async function makeChild(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return child.id;
}

type Sit = {
  /** "lesson": a lesson read with an after-explain question; "scene": an "another way" scene. */
  teaching: "lesson" | "scene" | null;
  sceneChoice?: boolean;
  right: boolean[];
  purpose: "after-explain" | "practice" | "check" | "transfer";
  /** The plan's `end` ("closed": D3 closed the sitting unfinished, endOpenSittings). */
  end?: string;
};

/** A journey on `rulesVersion` with one completed sitting per day, as listed. */
async function journeyWith(learnerId: string, rulesVersion: string, sits: Sit[]) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    orderBy: { createdAt: "desc" },
  });
  const item = await db.diagnosticItem.findFirstOrThrow({ where: { skillId: skill.id } });
  const journey = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: grade6Fractions.key,
      rulesVersion,
      poolVersion: grade6Fractions.poolVersion,
      basis: "misconception",
      mixUp: MIX,
      episode: 1,
      startedOn: START,
      open: true,
      phase: "practising",
    },
  });
  for (const [d, s] of sits.entries()) {
    const plan = {
      journeyId: journey.id,
      language: "en",
      showsDraft: false,
      day: d,
      items: s.right.map(() => ({
        purpose: s.teaching === "lesson" ? "after-explain" : s.purpose,
      })),
      shownKeys: [],
      ...(s.end && { end: s.end }),
      ...(s.teaching === "scene" && {
        scene: {
          why: "another-way",
          difficultyId: "FR-001",
          lessonId: "x",
          revision: "1",
          frameId: "end",
          steps: [
            { frameId: "a", choiceId: null },
            { frameId: "b", choiceId: s.sceneChoice ? "c1" : null },
          ],
          done: true,
        },
      }),
    };
    const session = await db.practiceSession.create({
      data: {
        learnerProfileId: learnerId,
        topicId: skill.topicId,
        kind: "journey",
        skillId: skill.id,
        startedAt: new Date(START.getTime() + d * DAY + 8 * 3600_000),
        completedAt: new Date(START.getTime() + d * DAY + 9 * 3600_000),
        plan,
      },
    });
    for (const [i, right] of s.right.entries())
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          questionIndex: i,
          shown: {},
          answerGiven: "1",
          isCorrect: right,
          diagnosticItemId: item.id,
          skillId: skill.id,
          category: item.category,
          skillJourneyId: journey.id,
        },
      });
  }
  return journey.id;
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  process.env.TEACHING_ENGINE = "true";
  resetConfigForTests();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

const V43 = grade6Fractions.rules.version;
const B51 = grade6Fractions.b51Rules!.version;

describe("exposure falsely credited: early help (G8, under v4.3-b51 only)", () => {
  // Taught with participation, then three hard sittings, the last with a scene moved through
  // with no choice (exposure only).
  const sits: Sit[] = [
    { teaching: "lesson", right: [false, false], purpose: "after-explain" },
    { teaching: null, right: [false, false], purpose: "practice" },
    { teaching: null, right: [false, false], purpose: "practice" },
    { teaching: "scene", sceneChoice: false, right: [false, false], purpose: "practice" },
  ];

  it("an exposure-only scene does not reset the count since the child was last taught", async () => {
    const kid = await makeChild("b51@example.com", "Bo");
    const id = await journeyWith(kid, B51, sits);
    const h = await journeyEarlyHelp(db, kid, id);
    expect(h).not.toBeNull();
    // Since the lesson (taught WITH participation): all four hard sittings.
    expect(h!.sinceTaught).toBe(4);
    expect(h!.changeExplanation).toBe(true);
  });

  it("control: a scene finished WITH a choice is taught, and resets the count", async () => {
    const kid = await makeChild("b51c@example.com", "Cy");
    const withChoice = sits.map((s) => (s.teaching === "scene" ? { ...s, sceneChoice: true } : s));
    const id = await journeyWith(kid, B51, withChoice);
    const h = await journeyEarlyHelp(db, kid, id);
    expect(h!.sinceTaught).toBe(1);
    expect(h!.changeExplanation).toBe(false);
  });

  it("review F4: a lesson sitting D3 closed part-way ('closed') is not taught; control without the mark", async () => {
    const closedLast: Sit[] = [
      ...sits.slice(0, 3),
      { teaching: "lesson", right: [false, false], purpose: "after-explain", end: "closed" },
    ];
    const kid = await makeChild("b51-closed@example.com", "Gil");
    const h = await journeyEarlyHelp(db, kid, await journeyWith(kid, B51, closedLast));
    expect(h!.sinceTaught).toBe(4);
    expect(h!.changeExplanation).toBe(true);
    const kid2 = await makeChild("b51-notclosed@example.com", "Hana");
    const open = closedLast.map((x) => ({ ...x, end: undefined }));
    const h2 = await journeyEarlyHelp(db, kid2, await journeyWith(kid2, B51, open));
    expect(h2!.sinceTaught).toBe(1);
    expect(h2!.changeExplanation).toBe(false);
  });

  it("v4.3 is unchanged: the same exposure-only scene still counts as taught there", async () => {
    const kid = await makeChild("v43@example.com", "Di");
    const id = await journeyWith(kid, V43, sits);
    const h = await journeyEarlyHelp(db, kid, id);
    expect(h!.sinceTaught).toBe(1);
    expect(h!.changeExplanation).toBe(false);
  });

  it("a transfer check never counts for early help, hard or easy: it changes no other decision", async () => {
    const NEXT = grade6Fractions.b51TransferRules!.version;
    const hard: Sit = { teaching: null, right: [false, false], purpose: "practice" };
    const well: Sit = { teaching: null, right: [true, true], purpose: "check" };
    const failed: Sit = { teaching: null, right: [false, false, false], purpose: "transfer" };
    const passed: Sit = { teaching: null, right: [true, true, true], purpose: "transfer" };
    const read = async (email: string, xs: Sit[]) => {
      const kid = await makeChild(email, "Io");
      return journeyEarlyHelp(db, kid, await journeyWith(kid, NEXT, xs));
    };
    const four = [hard, hard, hard, hard];
    expect(await read("t0@example.com", four)).toMatchObject({ parentNote: null, sinceTaught: 4 });
    expect(await read("t1@example.com", [...four, failed])).toMatchObject({
      parentNote: null,
      sinceTaught: 4,
    });
    const five = [...four, hard, well];
    expect(await read("t2@example.com", five)).toMatchObject({ parentNote: "heads-up" });
    expect(await read("t3@example.com", [...five, passed])).toMatchObject({
      parentNote: "heads-up",
      improved: false,
    });
    // Control: a fifth hard sitting that is not a transfer check does count.
    expect(await read("t4@example.com", [...four, hard])).toMatchObject({ parentNote: "heads-up" });
  });

  it("the evidence rule is not loosened: answers after exposure-only teaching are never the child's own", async () => {
    // Two meaningful sittings, all right, each after a scene moved through with no choice, on
    // "check" questions (independent when nothing was taught before them).
    const shownOnly: Sit[] = [
      ...sits,
      { teaching: "scene", sceneChoice: false, right: [true, true], purpose: "check" },
      { teaching: "scene", sceneChoice: false, right: [true, true], purpose: "check" },
    ];
    const plain: Sit[] = [
      ...sits,
      { teaching: null, right: [true, true], purpose: "check" },
      { teaching: null, right: [true, true], purpose: "check" },
    ];
    for (const version of [V43, B51]) {
      const kid = await makeChild(`n-${version}@example.com`, "Ed");
      const h = await journeyEarlyHelp(db, kid, await journeyWith(kid, version, shownOnly));
      // Went well, but only with teaching shown before: never "improved" alone.
      expect(h!.improved, version).toBe(false);
      expect(h!.improvedWithHelp, version).toBe(true);
      // Control: the same answers with no teaching before them are the child's own.
      const kid2 = await makeChild(`p-${version}@example.com`, "Fi");
      const h2 = await journeyEarlyHelp(db, kid2, await journeyWith(kid2, version, plain));
      expect(h2!.improved, version).toBe(true);
    }
  });
});
