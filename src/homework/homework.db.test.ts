/**
 * LE6 with a real database: the Homework Helper's screen and actions for one signed-in child.
 * What it refuses, that it keeps nothing, that the answer never leaves the server, and that it is
 * only there with the intelligent homepage switch and where drafts may be shown. Made-up children.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "00000000-0000-4000-8000-000000000000",
}));
vi.mock("@/learning/planner/home", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/learning/planner/home")>()),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));

import { renderPage } from "@/app/kids/__fixtures__/render-page";
import {
  answerAction,
  exampleAction,
  freshAction,
  practiceTopicAction,
  readSumAction,
} from "@/app/kids/homework/actions";
import HomeworkPage from "@/app/kids/homework/page";
import { topicForLearner, learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { practiceTopic } from "@/homework/child";
import { readHomework } from "@/homework/read";
import * as home from "@/learning/planner/home";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";

const db = testDb();
state.db = db;

function switchTo(on: boolean, drafts = true) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(drafts));
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `homework-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Sipho",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  return { childId: c.id, learner, parentId: parent.id };
}
const mathsTopic = () =>
  db.topic.findFirstOrThrow({
    where: { subject: { code: "MATH" }, grade: { number: 6 } },
    select: { id: true, subjectId: true },
  });
/** The number of rows in every table of the database. */
async function kept() {
  const tables = await db.$queryRaw<{ name: string }[]>`
    SELECT format('%I.%I', table_schema, table_name) AS name FROM information_schema.tables
    WHERE table_schema IN ('app', 'curriculum') AND table_type = 'BASE TABLE'`;
  const out: Record<string, number> = {};
  for (const { name } of tables) {
    const [row] = await db.$queryRawUnsafe<{ n: bigint }[]>(`SELECT count(*) AS n FROM ${name}`);
    out[name] = Number(row.n);
  }
  return out;
}

describe("the Homework Helper (LE6)", () => {
  it("only with the switch, and only where drafts may be shown: page and every action", async () => {
    await child();
    for (const [on, drafts] of [
      [false, true],
      [true, false],
    ]) {
      switchTo(on, drafts);
      await expect(renderPage(HomeworkPage())).rejects.toThrow(/NOT_FOUND|404/);
      await expect(readSumAction("24 + 13")).rejects.toThrow(/NOT_FOUND|404/);
      await expect(exampleAction("24 + 13")).rejects.toThrow(/NOT_FOUND|404/);
      await expect(answerAction({ sum: "24 + 13", answer: "37", tries: 0 })).rejects.toThrow(
        /NOT_FOUND|404/,
      );
      await expect(practiceTopicAction("24 + 13")).rejects.toThrow(/NOT_FOUND|404/);
      await expect(freshAction({ sum: "24 + 13", seen: [] })).rejects.toThrow(/NOT_FOUND|404/);
    }
    switchTo(true);
    const html = await renderPage(HomeworkPage());
    expect(html).toContain("Type one sum from your homework");
    expect(html).toContain("Prototype - content not yet teacher-reviewed");
  }, 60_000);

  it("a whole visit: helps, never shows the answer, and keeps nothing", async () => {
    await child();
    const before = await kept();
    expect(Object.keys(before).length).toBeGreaterThan(20);
    const sum = "4 375 + 2 648"; // 7 023
    const said: unknown[] = [];
    said.push(await readSumAction(sum));
    for (let i = 0; i < 20; i++) said.push(await exampleAction(sum));
    for (let tries = 0; tries < 3; tries++)
      said.push(await answerAction({ sum, answer: "6 913", tries }));
    said.push(await practiceTopicAction(sum));
    const text = JSON.stringify(said).replace(/[\s\u00a0\u202f]/g, "");
    expect(text).not.toContain("7023");
    expect(said[0]).toMatchObject({ ok: true });
    expect(said.at(-2)).toMatchObject({ status: "wrong", last: true });
    expect(await answerAction({ sum, answer: "7023", tries: 0 })).toMatchObject({
      status: "right",
    });
    // A fresh one to do alone (LE6.17): sent without its answer, marked, and kept nowhere.
    const fresh = await freshAction({ sum, seen: [] });
    if (!fresh?.ok) throw new Error("no fresh sum");
    expect(Object.keys(fresh).sort()).toEqual(["answer", "ok", "shown", "sum"]);
    const read = readHomework(fresh.sum);
    if (!read.ok || read.sum.kind !== "add") throw new Error("not the same kind of sum");
    const right = String(read.sum.a + read.sum.b);
    expect(JSON.stringify(fresh).replace(/[\s\u00a0\u202f]/g, "")).not.toContain(right);
    expect(await answerAction({ sum: fresh.sum, answer: right, tries: 0 })).toMatchObject({
      status: "right",
    });
    expect(await kept()).toEqual(before);
  }, 60_000);

  it("not while something the child must do alone is open today; tomorrow it helps again", async () => {
    const { childId } = await child();
    const topic = await mathsTopic();
    const skill = await db.diagnosticSkill.findFirstOrThrow({ select: { id: true } });
    for (const o of [
      { kind: "checkup" },
      { kind: "independent", skillId: skill.id },
      { kind: "retest", skillId: skill.id },
      { kind: "journey", skillId: skill.id },
      { kind: "practice", activity: "memory" },
      { kind: "practice", activity: "mastery" },
      { kind: "practice", activity: "game_check" },
    ] as const) {
      const s = await db.practiceSession.create({
        data: { learnerProfileId: childId, topicId: topic.id, plan: { items: [] }, ...o },
      });
      for (const r of [
        await readSumAction("24 + 13"),
        await exampleAction("24 + 13"),
        await answerAction({ sum: "24 + 13", answer: "37", tries: 0 }),
        await freshAction({ sum: "24 + 13", seen: [] }),
      ])
        expect(r).toEqual({ ok: false, why: "check_open" });
      expect(await practiceTopicAction("24 + 13")).toBeNull();
      await db.practiceSession.update({
        where: { id: s.id },
        data: { startedAt: new Date(Date.now() - 2 * 86_400_000) },
      });
      expect(await readSumAction("24 + 13")).toMatchObject({ ok: true });
      await db.practiceSession.update({
        where: { id: s.id },
        data: { startedAt: new Date(), completedAt: new Date() },
      });
      expect(await readSumAction("24 + 13")).toMatchObject({ ok: true });
    }
    await db.practiceTest.create({
      data: { learnerProfileId: childId, subjectId: topic.subjectId, minutes: 20, plan: {} },
    });
    expect(await readSumAction("24 + 13")).toEqual({ ok: false, why: "check_open" });
  }, 60_000);

  it("another child's open check-up does not stop this child", async () => {
    const other = await child();
    const topic = await mathsTopic();
    await db.practiceSession.create({
      data: {
        learnerProfileId: other.childId,
        topicId: topic.id,
        kind: "checkup",
        plan: { items: [] },
      },
    });
    await child();
    expect(await readSumAction("24 + 13")).toMatchObject({ ok: true });
  }, 60_000);

  it("not with a sum that is waiting in the child's own open practice round", async () => {
    const { childId } = await child();
    const topic = await mathsTopic();
    await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId: topic.id,
        kind: "practice",
        plan: { items: [{ prompt: "4 375 + 2 648 = ?" }] },
      },
    });
    expect(await readSumAction("4375+2648")).toEqual({ ok: false, why: "in_practice" });
    expect(await readSumAction("4375+2649")).toMatchObject({ ok: true });
  }, 60_000);

  it("links to a topic of the child's own grade that practises this kind of sum", async () => {
    const { learner } = await child(4);
    const t = await practiceTopicAction("345 + 267");
    expect(t).not.toBeNull();
    const own = await topicForLearner(db, t!.id, learnerOptions(learner, true));
    expect(own?.title).toBe(t!.title);
  }, 60_000);

  it("never names a topic the Brain rests today (LE6.11); another child still gets it", async () => {
    const { learner } = await child(6);
    const before = await practiceTopicAction("1/2 + 1/4");
    const { topicId } = await referredJourney(db, learner.id, new Date());
    expect(before?.id).toBe(topicId); // named before the rest, so the check below means something
    expect((await practiceTopicAction("1/2 + 1/4"))?.id).not.toBe(topicId);
    await child(6);
    expect((await practiceTopicAction("1/2 + 1/4"))?.id).toBe(topicId);
  }, 60_000);

  it("names the topic the planner invites to first, but only if it practises this kind of sum", async () => {
    const { learner, parentId } = await child(7);
    const deviceId = (await createFamilyDevice(db, parentId)).device.id;
    const topic = () =>
      practiceTopic(db, learner, "25% of 80", { allowDraftContent: true, deviceId });
    const first = await topic();
    const byCode = (code: string) =>
      db.topic.findFirstOrThrow({
        where: { code, subject: { code: "MATH" }, curriculumVersion: { isActive: true } },
        select: { id: true },
      });
    const other = await byCode("G7-T1-03"); // also practises percentages
    expect(other.id).not.toBe(first!.id);
    const asked = vi.spyOn(home, "subjectInvitation");
    const invites = (id: string) =>
      asked.mockResolvedValueOnce({
        title: "",
        mission: "",
        action: "",
        target: `/kids/topics/${id}`,
      });
    invites(other.id);
    expect((await topic())?.id).toBe(other.id);
    expect(asked.mock.calls[0]).toMatchObject([{}, deviceId, { id: learner.id }, "MATH", {}, {}]);
    invites((await byCode("G7-T1-04")).id); // decimals: not this kind of sum
    expect((await topic())?.id).toBe(first!.id);
    asked.mockRestore();
  }, 60_000);

  it("Afrikaans child: Afrikaans page and words", async () => {
    await child(6, "af");
    expect(await renderPage(HomeworkPage())).toContain("Huiswerkhulp");
    const r = await answerAction({ sum: "24 + 13", answer: "38", tries: 2 });
    expect(r).toMatchObject({ status: "wrong", last: true });
    expect(JSON.stringify(r)).toMatch(/onderwyser/);
  }, 60_000);
});
