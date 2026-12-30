/**
 * WP05: the joined line of the Brain on real sittings in the database: what the app tells it (work
 * done elsewhere, and that no new question is left) and what the child and the parent then get.
 * The line stays test-only: here alone, the pack is given it in memory. Made-up children: this
 * shows what the software does, never that children learn.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { todayInSA } from "@/lib/calendar";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import {
  DAY,
  checkupAnswers,
  driveSitting,
  makeFamily,
  planItems,
  skillRow,
} from "../__fixtures__/journeys";
import { wrong } from "../../../../scripts/review/repeated-kind";
import { NoFreshQuestionError } from "../pack";
import { parentJourneyBoxes } from "../parent-boxes";
import {
  sittingView,
  startExtraPractice,
  startSkillSitting,
  submitJourneyAnswer,
} from "../sitting";
import { historyOf } from "../store";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { B51_NOT_YET_NOTES } from "./review";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number, hours = 0) => new Date(START.getTime() + d * DAY + hours * 3_600_000);

const pack = grade6Fractions;
const slice = pack.b51Rules!;
const realChoose = pack.choose;
type Input = Parameters<typeof realChoose>[0];

/** The pack as this test needs it. `line`: the rules a new journey starts with. */
function use(line: "joined" | "slice", none: (i: Input) => boolean = () => false) {
  pack.b51Rules = line === "joined" ? { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 } : slice;
  pack.choose = (i) => {
    if (none(i)) throw new NoFreshQuestionError("made-up: no question left");
    return realChoose(i);
  };
}
const versions = pack.ruleVersions;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) vi.stubEnv(k, "true");
  for (const k of ["B51_REPEATED_KIND", "B51_TRANSFER"]) vi.stubEnv(k, "");
  vi.stubEnv("RETEACH_V44", "false");
  resetConfigForTests();
  pack.ruleVersions = [...versions, { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 }];
});
afterEach(() => {
  [pack.b51Rules, pack.choose, pack.ruleVersions] = [slice, realChoose, versions];
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

async function begin(email: string) {
  const f = await makeFamily(db, email, "Ana");
  await checkupAnswers(db, f.childId, SKILL, START, { answers: 6, right: 0, days: 3, code: MIX });
  await checkupAnswers(db, f.childId, "FR5-EQUIV", START, { answers: 5, right: 5, days: 3 });
  return { ...f, skill: await skillRow(db, SKILL) };
}
type Child = Awaited<ReturnType<typeof begin>>;
type Answer = Parameters<typeof driveSitting>[4]["answer"];
const right: Answer = (q) => q.answer;

const journeyOf = (childId: string) =>
  db.skillJourney.findFirstOrThrow({
    where: { learnerProfileId: childId },
    include: { decisions: { orderBy: { seq: "asc" } } },
  });
type Row = Awaited<ReturnType<typeof journeyOf>>;
type Kept = { type: string; practisedOn?: number[]; meanwhile?: { practisedOn?: number[] } };
const kept = (r: Row) => r.events as unknown as Kept[];
const kindsOf = (r: Row) => r.decisions.map((d) => d.kind);

/** One day after another, answering with `answer`, until the journey is over or `to`. */
async function days(c: Child, from: number, to: number, answer: Answer = right) {
  for (let d = from; d < to; d++) {
    const s = await startSkillSitting(db, c.learner, c.skill.id, at(d));
    if (s.ok) expect(await driveSitting(db, c.learner, s.sessionId, at(d), { answer })).toBeNull();
    if ((await journeyOf(c.childId)).finishedAt) return;
  }
}
/** Until the child has shown "can do it alone"; returns that day. */
async function toAlone(c: Child) {
  for (let d = 0; d < 20; d++) {
    await days(c, d, d + 1);
    if (kindsOf(await journeyOf(c.childId)).includes("independent_confirmed")) return d;
  }
  throw new Error("never shown alone");
}
/** Ordinary practice on the skill's own objective, outside the journey. */
async function practise(childId: string, when: Date) {
  const o = await db.objective.findFirstOrThrow({ where: { code: "G6-T2-05-02" } });
  const q = await db.question.findFirstOrThrow({
    where: { objectiveId: o.id, templateKey: { not: null } },
  });
  const s = await db.practiceSession.create({
    data: {
      learnerProfileId: childId,
      kind: "practice",
      topicId: o.topicId,
      startedAt: when,
      completedAt: when,
    },
  });
  await db.attempt.create({
    data: {
      practiceSessionId: s.id,
      learnerProfileId: childId,
      questionIndex: 0,
      objectiveId: o.id,
      questionId: q.id,
      shown: {},
      answerGiven: "1",
      isCorrect: true,
      answeredAt: when,
    },
  });
}
const boxOf = async (c: Child, d: number) =>
  (
    await parentJourneyBoxes(db, c.parentId, c.childId, "Ana", todayInSA(at(d)), {
      teachingEngine: true,
    })
  ).boxesOf(c.skill.code, c.skill.name)[0];
/** The stored record rebuilds exactly the stored conclusions. */
const expectReplay = (r: Row) =>
  expect(historyOf(r)!.trace.decisions.map((d) => d.note)).toEqual(r.decisions.map((d) => d.note));

describe("work done elsewhere reaches the joined line", () => {
  it.each([
    ["joined", "alone_while_practising"],
    ["slice", "remembered"],
  ] as const)(
    "%s: ordinary practice two days before the one-week check gives '%s'",
    async (line, first) => {
      use(line);
      const c = await begin(`${line}@example.test`);
      const alone = await toAlone(c);
      const due = (await journeyOf(c.childId)).nextDueOn!;
      const check = Math.round((due.getTime() - at(alone).getTime()) / DAY) + alone;
      await practise(c.childId, at(check - 2));
      await days(c, alone + 1, check + 3);
      const row = await journeyOf(c.childId);
      const later = kindsOf(row).filter((k) =>
        ["remembered", "alone_while_practising"].includes(k),
      );
      expect(later[0]).toBe(first);
      expect(kept(row).some((e) => e.practisedOn?.length)).toBe(line === "joined");
      expectReplay(row);
    },
    600_000,
  );

  it("with no practice in between it is still 'remembered'", async () => {
    use("joined");
    const c = await begin("clean@example.test");
    await days(c, 0, 45);
    const row = await journeyOf(c.childId);
    expect(row.rulesVersion).toBe("v4.3-b51-joined");
    expect(kindsOf(row)).toContain("remembered");
    expect(kindsOf(row)).not.toContain("alone_while_practising");
    expect(row.finishedAt).not.toBeNull();
    expectReplay(row);
  }, 600_000);

  it("practice between two questions of one sitting is kept with the next answer, once", async () => {
    use("joined");
    const c = await begin("between@example.test");
    const s = await startSkillSitting(db, c.learner, c.skill.id, at(0));
    if (!s.ok) throw new Error("no sitting");
    // The lesson and the scene first, then the questions one at a time.
    const asked: number[] = [];
    await driveSitting(db, c.learner, s.sessionId, at(0), {
      answer: (q) => {
        asked.push(1);
        return q.answer;
      },
    });
    expect(asked.length).toBeGreaterThan(1);
    const two = await startSkillSitting(db, c.learner, c.skill.id, at(1));
    if (!two.ok) throw new Error("no second sitting");
    const answerOne = async () => {
      const v = (await sittingView(db, c.childId, two.sessionId, at(1)))!;
      const item = (await planItems(db, two.sessionId))[v.index];
      const r = await submitJourneyAnswer(
        db,
        c.learner,
        { sessionId: two.sessionId, index: v.index, answer: item.q.answer },
        at(1, 2),
      );
      expect(r.ok).toBe(true);
    };
    await practise(c.childId, at(1, 1));
    await answerOne();
    await answerOne();
    const asks = kept(await journeyOf(c.childId))
      .filter((e) => e.type === "ask")
      .slice(-2);
    expect(asks.map((e) => e.meanwhile)).toEqual([{ practisedOn: [1] }, undefined]);
  }, 600_000);
});

describe("no new question left, in the app", () => {
  it("checks have none: it ends with 'we don't know yet', no error and nobody is asked", async () => {
    let gone = false;
    use("joined", (i) => gone && i.request.purpose === "check");
    const c = await begin("empty@example.test");
    await days(c, 0, 2);
    gone = true;
    await days(c, 2, 12);
    const row = await journeyOf(c.childId);
    expect(row.finishedAt).not.toBeNull();
    expect(kept(row).some((e) => e.type === "no-question")).toBe(true);
    expect(kindsOf(row)).not.toContain("parent_suggested");
    expect(kindsOf(row)).not.toContain("independent_confirmed");
    expect(row.decisions.at(-1)!.kind).toBe("not_yet_confirmed");
    expect(row.decisions.at(-1)!.note).toBe(B51_NOT_YET_NOTES.poolEmpty);
    expectReplay(row);
    const box = await boxOf(c, 12);
    expect(box.view.status).toMatch(/don't know yet.*no new questions left/);
    expect(box.update?.request ?? null).toBeNull();
  }, 600_000);

  it("only story questions are gone: 'can do it alone' is not said, and the parent reads why", async () => {
    use("joined", (i) => i.request.kind === "application");
    // The one story kind is also an ordinary kind here: used up means used up in both.
    const other = pack.choose;
    pack.choose = (i) => {
      const q = other(i);
      if (q.category !== "application") return q;
      const request = { ...i.request, kind: "same-as-example" as const };
      return other({ ...i, request, exampleForm: "add-sub" });
    };
    const c = await begin("story@example.test");
    await days(c, 0, 30);
    const row = await journeyOf(c.childId);
    expect(kindsOf(row)).not.toContain("independent_confirmed");
    expect(row.decisions.at(-1)!.note).toBe(B51_NOT_YET_NOTES.noStory);
    expect((await boxOf(c, 30)).view.status).toMatch(/story question: there was no new one left/);
  }, 600_000);

  it("a sitting with nothing to ask closes at once and gives no reward", async () => {
    let gone = false;
    use("joined", () => gone);
    const c = await begin("nothing@example.test");
    const alone = await toAlone(c);
    gone = true;
    await days(c, alone + 1, alone + 12);
    const row = await journeyOf(c.childId);
    expect(row.finishedAt).not.toBeNull();
    const last = await db.practiceSession.findFirstOrThrow({
      where: { learnerProfileId: c.childId, kind: "journey" },
      orderBy: { startedAt: "desc" },
      include: { _count: { select: { attempts: true } }, xpEntries: true },
    });
    expect([last.completedAt !== null, last._count.attempts, last.xpEntries.length]).toEqual([
      true,
      0,
      0,
    ]);
    // What was shown before is still told, and the child sees no judgement.
    expect(row.decisions.map((d) => d.kind)).toContain("independent_confirmed");
    const v = (await sittingView(db, c.childId, last.id, at(alone + 12)))!;
    expect([v.completed, v.end?.finished]).toEqual([true, "not-yet"]);
  }, 600_000);

  it("extra practice with none left is simply not offered, and is not counted as practice", async () => {
    let gone = false;
    use("joined", (i) => gone && i.request.purpose === "extra-practice");
    const c = await begin("extra@example.test");
    await days(c, 0, 1);
    gone = true;
    const before = (await journeyOf(c.childId)).eventCount;
    expect(await startExtraPractice(db, c.learner, c.skill.id, at(0, 2))).toEqual({
      ok: false,
      reason: "not_available",
    });
    expect((await journeyOf(c.childId)).eventCount).toBe(before);
    gone = false;
    expect((await startExtraPractice(db, c.learner, c.skill.id, at(0, 2))).ok).toBe(true);
  }, 600_000);

  it("the reviewed slice keeps what it did: the fault stops the sitting and nothing is saved", async () => {
    let gone = false;
    use("slice", () => gone);
    const c = await begin("slice-empty@example.test");
    await days(c, 0, 2);
    const before = await journeyOf(c.childId);
    gone = true;
    await expect(startSkillSitting(db, c.learner, c.skill.id, at(2))).rejects.toThrow(
      NoFreshQuestionError,
    );
    expect((await journeyOf(c.childId)).events).toEqual(before.events);
  }, 600_000);
});

describe("a kind the Brain names", () => {
  const KIND = "add-missing";
  it("none left of that kind: no other kind is passed off as it", async () => {
    // As the real pack does when the named kind is used up: it hands over another kind.
    use("joined");
    let gone = false;
    const other = pack.choose;
    pack.choose = (i) =>
      other(gone && i.exampleForm === KIND ? { ...i, exampleForm: "add-estimate" } : i);
    const c = await begin("named@example.test");
    const named: Answer = (q, kind) =>
      kind === KIND ? wrong(q as Parameters<typeof wrong>[0]) : q.answer;
    const misses = async () =>
      new Set(
        historyOf(await journeyOf(c.childId))!
          .trace.answers.filter((a) => a.form === KIND && !a.correct && a.purpose === "check")
          .map((a) => a.day),
      ).size;
    await days(c, 0, 1, named);
    let d = 1;
    for (; d < 40 && (await misses()) < 2; d++) await days(c, d, d + 1, named);
    gone = true;
    await days(c, d, 60, named);
    const row = await journeyOf(c.childId);
    expect(kept(row).some((e) => e.type === "no-question")).toBe(true);
    expect(row.decisions.at(-1)!.kind).toBe("not_yet_confirmed");
    expect(kindsOf(row)).not.toContain("independent_confirmed");
    expectReplay(row);
  }, 600_000);
});

describe("the claimed mix-up comes back", () => {
  it.each(["joined", "slice"] as const)(
    "%s",
    async (line) => {
      use(line);
      const c = await begin(`back-${line}@example.test`);
      const alone = await toAlone(c);
      // The next check: the old mix-up in every answer that can show it.
      const mix: Answer = (q) =>
        Object.entries(q.wrong).find(([, m]) => m === MIX)?.[0] ?? q.answer;
      await days(c, alone + 1, alone + 9, mix);
      const text = JSON.stringify((await boxOf(c, alone + 9)).update);
      if (line === "joined") expect(text).toMatch(/seen again/i);
      else expect(text).not.toMatch(/seen again/i);
    },
    600_000,
  );
});
