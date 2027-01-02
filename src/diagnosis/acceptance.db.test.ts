/**
 * Stage 24f: the acceptance tests of the fractions learning loop, one per point of
 * docs/specs/stage-24-fractions-learning-loop.md section 10 (points 11 and 12 are in
 * acceptance.test.ts). Made-up children only, a controlled clock, the real code throughout.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { resetConfigForTests } from "@/lib/config";
import { ChildNotFoundError } from "@/lib/learners";
import { lessonFor, startSkillSession, type Learner } from "./checkup";
import { day, loopKit, type Answer, type KitItem } from "./loop-test-kit";
import { parentDiagnosis, startPlannedStep, topicDiagnosis } from "./report";

const db = testDb();
const DRAFTS = { allowDraftContent: true };
const kit = loopKit(db, DRAFTS);
const { at } = kit;
let topicId = "";
let skillIds: Record<string, string> = {};

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  topicId = (await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } })).id;
  const skills = await db.diagnosticSkill.findMany();
  skillIds = Object.fromEntries(skills.map((s) => [s.code, s.id]));
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

let family = 0;
/** A made-up Grade 6 child and their parent. */
async function makeFamily(nickname = "Lindi") {
  family++;
  const parent = await db.user.create({
    data: { email: `parent${family}@example.com`, role: "parent" },
  });
  const child = await db.learnerProfile.create({
    data: { nickname, gradeNumber: 6, avatarKey: "zebra", pinHash: "x" },
  });
  await db.guardianLink.create({
    data: { userId: parent.id, learnerProfileId: child.id, relationship: "primary" },
  });
  const learner: Learner = { id: child.id, gradeNumber: 6, language: "en" };
  return { parent, child, learner };
}

/** Wrong on equivalent fractions (and the Grade 5 one too, if `earlierToo`), right elsewhere. */
const wrongOnEquiv =
  (earlierToo = false): Answer =>
  (it) =>
    it.skillCode === "FR6-EQUIV" || (earlierToo && it.skillCode === "FR5-EQUIV")
      ? "wrong"
      : "right";

async function struggling(days: number[], earlierToo = false) {
  const f = await makeFamily();
  for (const n of days) await kit.checkup(f.learner, topicId, day(n), wrongOnEquiv(earlierToo));
  return f;
}
const report = (learner: Learner, d: Date) => topicDiagnosis(db, learner, topicId, at(d));
const equivOf = (d: Awaited<ReturnType<typeof report>>) =>
  d!.skills.find((s) => s.code === "FR6-EQUIV")!;

describe("Stage 24 acceptance tests (spec section 10)", () => {
  it("1. Whole cycle, success path: check-ups, steps, re-check, later re-check: 'Learnt' with dates", async () => {
    const { learner, parent, child } = await struggling([0, 1, 2]);
    expect(equivOf(await report(learner, day(2, 30))).word).toBe("needs_help");

    const { plan } = await kit.round(learner, topicId, 3, 4, "right");
    expect(plan.steps.map((s) => s.kind)).toEqual(["lesson", "guided", "independent", "retest"]);
    // MIF1.2 (founder, 20 December 2026): the "on my own" step came straight after the lesson,
    // so it shows immediate recall, not what she can do alone; this report reads answers the
    // way the learning page does. One re-check day is not yet enough to lift her own earlier
    // answers.
    expect(equivOf(await report(learner, day(4, 30))).word).toBe("needs_help");
    // She practises on her own on a day without a lesson (as the learning page advises).
    const own = await startSkillSession(db, learner, plan.skillId, "independent", at(day(5)));
    if (!own.ok) throw new Error(own.reason);
    await kit.play(learner.id, own.sessionId, () => "right", day(5));
    expect(equivOf(await report(learner, day(5, 30))).word).toBe("strong");

    // About a week later the re-check is mixed into the next check-up: 2 of 3 right.
    let later = 0;
    await kit.checkup(learner, topicId, day(11), (it) =>
      it.laterRecheck ? (later++ < 2 ? "right" : "wrong") : "right",
    );
    expect(later).toBe(3);

    const mine = await parentDiagnosis(db, parent.id, child.id, at(day(11, 30)));
    // The fractions topic of the parent's report (other Grade 6 topics are listed, unanswered).
    const found = mine.topics.find((t) => t.topic.id === topicId);
    expect(found).toBeDefined();
    const fractions = found!;
    const equiv = equivOf(fractions);
    expect(equiv.word).toBe("learnt");
    expect(equiv.laterRecheck).toMatchObject({ answered: 3, right: 2, outcome: "learnt" });
    // 5 Nov (practice straight after the lesson) and 6 Nov (one re-check day) change nothing
    // yet; 7 Nov (practice on her own, no lesson that day) moves it to "strong", and the re-check
    // a week later to "learnt".
    expect(equiv.history).toEqual([
      { day: "2026-11-04", word: "needs_help" },
      { day: "2026-11-07", word: "strong" },
      { day: "2026-11-13", word: "learnt" },
    ]);
    expect(fractions.plans.map((p) => p.code)).not.toContain("FR6-EQUIV");
  });

  it("1b. 'Needs help' needs two separate days: one day of wrong answers is never enough, under v4.3, v4.4 and v4.5", async () => {
    // Review of the 22 db failures, row 1 (FD-0067): the evidence rule is unchanged. v4.5 asks
    // more questions after a wrong answer, but more answers on ONE day never make "needs help".
    const engines: [string, Record<string, string>][] = [
      ["v4.3 (default)", {}],
      ["v4.4", { RETEACH_V44: "true" }],
      ["v4.5", { RETEACH_V44: "true", TEACHING_V45: "true" }],
    ];
    for (const [name, env] of engines) {
      Object.assign(process.env, env);
      resetConfigForTests();
      try {
        const { learner } = await struggling([0]);
        const equiv = equivOf(await report(learner, day(0, 30)));
        const wrong = await db.attempt.count({
          where: { learnerProfileId: learner.id, skillId: skillIds["FR6-EQUIV"], isCorrect: false },
        });
        expect(wrong, name).toBeGreaterThan(0);
        expect(equiv.word, name).not.toBe("needs_help");
        await db.learnerProfile.deleteMany();
        await db.user.deleteMany();
      } finally {
        delete process.env.RETEACH_V44;
        delete process.env.TEACHING_V45;
        resetConfigForTests();
      }
    }
  });

  it("2. Struggle path: 2 of 5 offers 'Learn it another way', which shows the second lesson", async () => {
    const { learner } = await struggling([0, 1, 2]);
    await kit.round(learner, topicId, 3, 2);
    const p = (await report(learner, day(4, 30)))!.plans[0];
    expect(p).toMatchObject({ code: "FR6-EQUIV", why: "another_way", explanation: 2 });
    const step = await startPlannedStep(db, learner, topicId, p.skillId, "lesson", at(day(4, 31)));
    expect(step).toEqual({ ok: true, kind: "lesson", skillId: p.skillId, explanation: 2 });
    const second = (await lessonFor(db, learner, p.skillId, true, 2))!;
    const first = (await lessonFor(db, learner, p.skillId, true, 1))!;
    expect(second.explanation).toBe(2);
    expect(second.steps[0].text).not.toBe(first.steps[0].text);
  });

  it("3. Go back a step: two rounds without progress and a weak earlier skill", async () => {
    const { learner } = await struggling([0, 1, 2, 3], true);
    await kit.round(learner, topicId, 4, 1);
    await kit.round(learner, topicId, 6, 2);
    const plans = (await report(learner, day(7, 30)))!.plans;
    expect(plans[0]).toMatchObject({
      code: "FR5-EQUIV",
      why: "go_back",
      stepBackFor: { childName: expect.any(String) },
    });
  });

  it("4. Stop after 3 rounds: the parent sees 'taking longer than usual'", async () => {
    const { learner } = await struggling([0, 1, 2]);
    for (const n of [3, 5, 7]) await kit.round(learner, topicId, n, 1);
    const d = (await report(learner, day(8, 30)))!;
    expect(d.resting).toEqual(["Equivalent fractions"]);
    expect(d.plans.map((p) => p.code)).not.toContain("FR6-EQUIV");
  });

  it("5. Not enough evidence: one check-up gives no words and no numbers", async () => {
    const { learner } = await struggling([0]);
    const d = (await report(learner, day(0, 30)))!;
    for (const s of d.skills) {
      expect(["not_enough_evidence", "not_checked"]).toContain(s.word);
      expect(s.change).toBeNull();
      expect(s.history).toEqual([]);
    }
    expect(d.overall).toBe("not_enough_evidence");
    expect(d.sure.word).toBe("not_sure_yet");
    expect(d.findings).toEqual([]);
  });

  it("6. Hints never count: practice with hints changes no word or number", async () => {
    const { learner } = await struggling([0, 1, 2]);
    const shown = (d: Awaited<ReturnType<typeof report>>) =>
      d!.skills.map((s) => ({
        code: s.code,
        word: s.word,
        evidence: s.evidence,
        change: s.change,
        history: s.history,
      }));
    const before = shown(await report(learner, day(3, 0)));
    const r = await startSkillSession(db, learner, skillIds["FR6-EQUIV"], "guided", at(day(3)));
    if (!r.ok) throw new Error(r.reason);
    await kit.play(learner.id, r.sessionId, () => "right", day(3, 1), true);
    const d = await report(learner, day(3, 30));
    expect(shown(d)).toEqual(before);
    expect(d!.sure.answers).toBe((await report(learner, day(3, 0)))!.sure.answers);
    // The hint was recorded as opened.
    expect(
      await db.attempt.count({ where: { practiceSessionId: r.sessionId, hintShown: true } }),
    ).toBeGreaterThan(0);
  });

  it("7. Fresh re-checks: never a form from the child's practice of the skill in the last 3 days", async () => {
    // Spec 6.7. (Two re-checks close together may share re-check forms: the spec only rules
    // out practice forms, and each skill has 3 re-check forms. Open question 60.)
    const { learner } = await struggling([0, 1, 2]);
    for (const [n, right] of [
      [3, 3],
      [5, 5],
    ] as const) {
      const { retestId } = await kit.round(learner, topicId, n, right, "right");
      const retest = await db.practiceSession.findUniqueOrThrow({ where: { id: retestId } });
      const practised = await db.attempt.findMany({
        where: {
          learnerProfileId: learner.id,
          skillId: skillIds["FR6-EQUIV"],
          practiceSession: { kind: { in: ["guided", "independent"] } },
          answeredAt: { gte: new Date(retest.startedAt.getTime() - 3 * 24 * 3600_000) },
        },
        select: { diagnosticItemId: true },
      });
      expect(practised.length).toBeGreaterThan(0);
      const practisedForms = new Set(practised.map((p) => p.diagnosticItemId));
      for (const it of await kit.items(retestId)) {
        expect(practisedForms.has(it.itemId), it.itemId).toBe(false);
      }
    }
  });

  it("8. Later re-check fails: 'Learnt' falls back to 'Still developing' and a short round is offered", async () => {
    const { learner } = await struggling([0, 1, 2]);
    await kit.round(learner, topicId, 3, 5, "right");
    await kit.checkup(learner, topicId, day(11), (it: KitItem) =>
      it.laterRecheck ? "wrong" : "right",
    );
    const d = (await report(learner, day(11, 30)))!;
    const equiv = equivOf(d);
    expect(equiv.laterRecheck).toMatchObject({ outcome: "fell_back" });
    expect(equiv.word).not.toBe("learnt");
    expect(equiv.word).not.toBe("strong");
    const p = d.plans.find((x) => x.code === "FR6-EQUIV")!;
    expect(p.why).toBe("fell_back");
    expect(p.steps.map((s) => s.kind)).toEqual(["independent", "retest"]);
  });

  it("9. Steps in order: the server refuses a step that is not next", async () => {
    const { learner } = await struggling([0, 1, 2]);
    const id = skillIds["FR6-EQUIV"];
    const step = (kind: "lesson" | "guided" | "independent" | "retest", d: Date) =>
      startPlannedStep(db, learner, topicId, id, kind, at(d));
    // Before the lesson: no practice and no re-check.
    expect(await step("guided", day(3))).toEqual({ ok: false, reason: "not_next" });
    expect(await step("retest", day(3))).toEqual({ ok: false, reason: "not_next" });
    expect(await step("lesson", day(3))).toMatchObject({ ok: true, kind: "lesson" });

    await kit.round(learner, topicId, 3, 1); // "not yet" on day 4
    const r2 = await kit.round(learner, topicId, 5, 3, "right"); // "nearly" on day 6
    expect(r2.plan.why).toBe("another_way");
    // Once more on my own, then the re-check: never on the same day as the practice.
    expect(await step("retest", day(6, 30))).toEqual({ ok: false, reason: "not_next" });
    const ind = await step("independent", day(6, 30));
    if (!ind.ok || ind.kind !== "session") throw new Error("independent not started");
    await kit.play(learner.id, ind.sessionId, () => "right", day(6, 31));
    expect(await step("retest", day(6, 40))).toEqual({ ok: false, reason: "not_next" });
    expect(await step("retest", day(7))).toMatchObject({ ok: true, kind: "session" });

    // Another child (no plan for this skill) cannot start it.
    const other = await makeFamily("Sipho");
    expect(await startPlannedStep(db, other.learner, topicId, id, "guided", at(day(7)))).toEqual({
      ok: false,
      reason: "not_next",
    });
  });

  it("10. Privacy: another family sees nothing; the download has the new fields; delete removes them", async () => {
    const { parent, child, learner } = await struggling([0, 1, 2]);
    await kit.round(learner, topicId, 3, 4, "right");
    const g = await startSkillSession(db, learner, skillIds["FR6-ADDSUB"], "guided", at(day(5)));
    if (!g.ok) throw new Error(g.reason);
    await kit.play(learner.id, g.sessionId, () => "right", day(5), true);

    const other = await makeFamily("Sipho");
    await expect(parentDiagnosis(db, other.parent.id, child.id, DRAFTS)).rejects.toThrow(
      ChildNotFoundError,
    );
    await expect(exportChildData(db, other.parent.id, child.id)).rejects.toThrow(
      ChildNotFoundError,
    );

    const data = await exportChildData(db, parent.id, child.id);
    const sessions = data.practiceSessions as {
      kind: string;
      explanation?: number;
      attempts: { hintShown: boolean; laterRecheck: boolean }[];
    }[];
    expect(sessions.find((s) => s.kind === "lesson")).toMatchObject({ explanation: 1 });
    expect(sessions.some((s) => s.attempts.some((a) => a.hintShown))).toBe(true);
    expect(
      sessions.every((s) => s.attempts.every((a) => typeof a.laterRecheck === "boolean")),
    ).toBe(true);

    await deleteChild(db, parent.id, child.id, "Lindi");
    expect(await db.practiceSession.count({ where: { learnerProfileId: child.id } })).toBe(0);
    expect(await db.attempt.count({ where: { learnerProfileId: child.id } })).toBe(0);
  });
});
