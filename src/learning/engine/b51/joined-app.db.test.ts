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
import { B51_NOT_YET_NOTES } from "./review";

vi.mock("server-only", () => ({}));

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-06-01T08:00:00Z");
const at = (d: number, hours = 0) => new Date(START.getTime() + d * DAY + hours * 3_600_000);

const pack = grade6Fractions;
const realChoose = pack.choose;
type Input = Parameters<typeof realChoose>[0];

/** The settings and the pack as this test needs them. `line`: the rules a new journey starts with. */
function use(line: "joined" | "slice", none: (i: Input) => boolean = () => false) {
  vi.stubEnv("B51_JOINED", line === "joined" ? "true" : "");
  resetConfigForTests();
  pack.choose = (i) => {
    if (none(i)) throw new NoFreshQuestionError("made-up: no question left");
    return realChoose(i);
  };
}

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
});
afterEach(() => {
  pack.choose = realChoose;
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
type Kept = {
  type: string;
  workedOn?: number[];
  practisedOn?: number[];
  meanwhile?: { practisedOn?: number[] };
};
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

/** The question the sitting waits on: its place in the sitting, its kind and its record. */
async function waiting(c: Child, sessionId: string, now: Date) {
  const v = await sittingView(db, c.childId, sessionId, now);
  const item = v && !v.completed ? (await planItems(db, sessionId))[v.index] : undefined;
  return v && item ? { index: v.index, item } : null;
}
const giveAnswer = async (c: Child, sessionId: string, now: Date) => {
  const w = (await waiting(c, sessionId, now))!;
  const r = await submitJourneyAnswer(
    db,
    c.learner,
    { sessionId, index: w.index, answer: w.item.q.answer },
    now,
  );
  expect(r.ok).toBe(true);
};

describe("which line a new journey starts with", () => {
  it.each([
    ["joined", "v4.3-b51-joined"],
    ["slice", "v4.3-b51"],
    ["off", "v4.3"],
  ] as const)(
    "%s: %s, and it keeps it when the setting changes",
    async (line, version) => {
      use(line === "off" ? "slice" : line);
      if (line === "off") vi.stubEnv("B51_SLICE1", "");
      resetConfigForTests();
      const c = await begin(`line-${line}@example.test`);
      await days(c, 0, 1);
      expect((await journeyOf(c.childId)).rulesVersion).toBe(version);
      // Switched the other way: a journey under way goes on with its own rules.
      vi.stubEnv("B51_SLICE1", "true");
      vi.stubEnv("B51_JOINED", line === "joined" ? "" : "true");
      resetConfigForTests();
      await days(c, 1, 3);
      const row = await journeyOf(c.childId);
      expect(row.rulesVersion).toBe(version);
      expect(historyOf(row)!.trace.answers.length).toBeGreaterThan(0);
    },
    600_000,
  );
});

describe("a check opened on one day and finished on another", () => {
  it.each([
    [0, 0, "alone_while_practising"],
    [1, 1, "alone_while_practising"],
    [3, 3, "alone_while_practising"],
    [null, 3, "remembered"],
  ] as const)(
    "practice %s days after it was opened, answered %s days after: %s",
    async (practisedAfter, answeredAfter, expected) => {
      use("joined");
      const c = await begin(`late-${practisedAfter}-${answeredAfter}@example.test`);
      const alone = await toAlone(c);
      const due = (await journeyOf(c.childId)).nextDueOn!;
      const open = Math.ceil((due.getTime() - at(alone).getTime()) / DAY) + alone;
      const s = await startSkillSitting(db, c.learner, c.skill.id, at(open));
      if (!s.ok) throw new Error("no check");
      expect((await waiting(c, s.sessionId, at(open)))?.item.purpose).toBe("later-check");
      if (practisedAfter !== null) await practise(c.childId, at(open + practisedAfter, 1));
      const later = at(open + answeredAfter, 2);
      while (await waiting(c, s.sessionId, later)) await giveAnswer(c, s.sessionId, later);
      const row = await journeyOf(c.childId);
      const LATER = ["remembered", "alone_while_practising", "forgotten"];
      expect(kindsOf(row).filter((k) => LATER.includes(k))).toEqual([expected]);
      expect(row.decisions.map((d) => d.note).join()).not.toMatch(/last -/);
      expectReplay(row);
    },
    600_000,
  );
});

describe("a practice sitting opened on one day and worked through on another", () => {
  it.each([
    [6, "alone_while_practising"],
    [0, "remembered"],
  ] as const)(
    "worked through %s days later: at the check, %s",
    async (wait, expected) => {
      use("joined");
      const c = await begin(`own-late-${wait}@example.test`);
      // The last practice before "can do it alone" is the sitting opened on day `open`.
      let open = 0;
      for (; open < 30; open++) {
        const s = await startSkillSitting(db, c.learner, c.skill.id, at(open));
        if (!s.ok) continue;
        const w = await waiting(c, s.sessionId, at(open));
        const done = at(open + (w?.item.purpose === "practice" ? wait : 0), 1);
        await driveSitting(db, c.learner, s.sessionId, done, { answer: right });
        if (w?.item.purpose === "practice") open += wait;
        if (kindsOf(await journeyOf(c.childId)).includes("independent_confirmed")) break;
      }
      const due = (await journeyOf(c.childId)).nextDueOn!;
      const check = Math.max(
        open + (wait ? 1 : 0),
        Math.ceil((due.getTime() - at(open).getTime()) / DAY) + open,
      );
      await days(c, check, check + 1);
      const row = await journeyOf(c.childId);
      const LATER = ["remembered", "alone_while_practising", "forgotten"];
      expect(kindsOf(row).filter((k) => LATER.includes(k))).toEqual([expected]);
      const told = kept(row).flatMap((e) => (e.type === "visit" ? (e.workedOn ?? []) : []));
      expect(told.length > 0).toBe(wait > 0);
      expectReplay(row);
    },
    600_000,
  );
});

describe("a sitting whose practice and checks were answered on different days", () => {
  it("the day the child showed it alone counts: a check the day after is not a week's break", async () => {
    use("joined");
    const c = await begin("split-sitting@example.test");
    let last = 0;
    let split = false;
    for (let open = 0; open < 60; open = last + 1) {
      last = open;
      const s = await startSkillSitting(db, c.learner, c.skill.id, at(open));
      if (!s.ok) continue;
      // Practice on the day it was opened, the checks alone six days later.
      const done = await driveSitting(db, c.learner, s.sessionId, at(open), {
        answer: right,
        stopBefore: (item) => item.purpose === "check",
      });
      split = done === "stopped";
      if (split) {
        last = open + 6;
        await driveSitting(db, c.learner, s.sessionId, at(last, 1), { answer: right });
      }
      if (kindsOf(await journeyOf(c.childId)).includes("independent_confirmed")) break;
    }
    expect(split).toBe(true);
    const due = (await journeyOf(c.childId)).nextDueOn!;
    const check = Math.max(last + 1, Math.ceil((due.getTime() - at(0).getTime()) / DAY));
    expect(check - last).toBeLessThan(7);
    await days(c, check, check + 1);
    const row = await journeyOf(c.childId);
    expect(kindsOf(row)).toContain("alone_while_practising");
    expect(kindsOf(row)).not.toContain("remembered");
    expectReplay(row);
  }, 600_000);
});

describe("question records withdrawn while a journey is open", () => {
  const withdrawn: string[] = [];
  const withdraw = async (forms: string[]) => {
    const xs = await db.diagnosticItem.findMany({
      where: { generatorKey: { in: forms }, status: { not: "retired" } },
      select: { id: true, status: true },
    });
    expect(xs.length).toBeGreaterThan(0);
    withdrawn.push(...xs.map((x) => x.id));
    await db.diagnosticItem.updateMany({
      where: { id: { in: xs.map((x) => x.id) } },
      data: { status: "retired" },
    });
  };
  afterEach(async () => {
    await db.diagnosticItem.updateMany({
      where: { id: { in: withdrawn.splice(0) } },
      data: { status: "draft" },
    });
  });

  it("between sittings: no error, and only kinds the child may see are asked", async () => {
    use("joined");
    const c = await begin("withdrawn@example.test");
    await days(c, 0, 1);
    const n = historyOf(await journeyOf(c.childId))!.trace.answers.length;
    const gone = ["add-missing", "add-sub"];
    await withdraw(gone);
    await days(c, 1, 45);
    const row = await journeyOf(c.childId);
    const after = historyOf(row)!.trace.answers.slice(n);
    expect(after.length).toBeGreaterThan(5);
    expect(after.filter((a) => gone.includes(a.form))).toEqual([]);
    expect(row.finishedAt).not.toBeNull();
    expect(kindsOf(row)).not.toContain("parent_suggested");
    expectReplay(row);
  }, 600_000);

  it("the waiting question's kind: the child goes on with another, never the withdrawn one", async () => {
    use("joined");
    const c = await begin("waiting@example.test");
    await days(c, 0, 2);
    const s = await startSkillSitting(db, c.learner, c.skill.id, at(2));
    if (!s.ok) throw new Error("no sitting");
    const w = (await waiting(c, s.sessionId, at(2)))!;
    await withdraw([w.item.generatorKey]);
    const next = (await waiting(c, s.sessionId, at(2, 1)))!;
    expect(next.index).toBe(w.index);
    expect(next.item.generatorKey).not.toBe(w.item.generatorKey);
    expect(await driveSitting(db, c.learner, s.sessionId, at(2, 1), { answer: right })).toBeNull();
    expectReplay(await journeyOf(c.childId));
  }, 600_000);

  it.each(["named kind", "every kind"] as const)(
    "%s waiting, then withdrawn: the sitting goes on or ends, never stuck",
    async (which) => {
      use("joined");
      const c = await begin(`stuck-${which.replace(" ", "-")}@example.test`);
      const KIND = "add-missing";
      const answer: Answer = (q, kind) =>
        which === "named kind" && kind === KIND
          ? wrong(q as Parameters<typeof wrong>[0])
          : q.answer;
      await days(c, 0, 1, answer);
      // Open sittings day by day until the engine's own request names the kind.
      let stuck: { id: string; now: Date } | null = null;
      for (let d = 1; d < 40 && !stuck; d++) {
        const s = await startSkillSitting(db, c.learner, c.skill.id, at(d));
        if (!s.ok) continue;
        for (let w = await waiting(c, s.sessionId, at(d)); w;) {
          const next = historyOf(await journeyOf(c.childId))!.next;
          if (which === "every kind" || (next?.type === "ask" && next.form === KIND)) {
            stuck = { id: s.sessionId, now: at(d, 1) };
            break;
          }
          const r = await submitJourneyAnswer(
            db,
            c.learner,
            {
              sessionId: s.sessionId,
              index: w.index,
              answer: answer(w.item.q, w.item.generatorKey),
            },
            at(d),
          );
          if (!r.ok) break;
          w = await waiting(c, s.sessionId, at(d));
        }
        if (!stuck) await driveSitting(db, c.learner, s.sessionId, at(d), { answer });
      }
      expect(stuck).not.toBeNull();
      await withdraw(
        which === "named kind"
          ? [KIND]
          : ["add-sub", "mixed-add-sub", "mixed-story", "add-estimate", KIND],
      );
      const v = await sittingView(db, c.childId, stuck!.id, stuck!.now);
      expect(v).not.toBeNull();
      const row = await journeyOf(c.childId);
      expect(kept(row).at(-1)!.type).toBe("no-question");
      expect(kindsOf(row)).not.toContain("parent_suggested");
      if (which === "every kind") {
        expect([v!.completed, row.finishedAt !== null]).toEqual([true, true]);
        expect(row.decisions.at(-1)!.kind).toBe("not_yet_confirmed");
      }
      expectReplay(row);
    },
    600_000,
  );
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
    // The right answers here were all one kind, so the parent reads that (question 578).
    expect(row.decisions.at(-1)!.note).toBe(B51_NOT_YET_NOTES.noStoryOneKind);
    const read = (await boxOf(c, 30)).view.status;
    expect(read).toMatch(/Ana got one kind of question about this right without help/);
    expect(read).toMatch(/don't know yet whether Ana can also do other kinds/);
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
