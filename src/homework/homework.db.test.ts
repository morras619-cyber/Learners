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
  lessonAction,
  openDoorAction,
  practiceTopicAction,
  readSumAction,
} from "@/app/kids/homework/actions";
import HomeworkPage from "@/app/kids/homework/page";
import { topicForLearner, learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { scriptedDxAnswer, startCheckup, submitDx } from "@/diagnosis/checkup";
import { topicDiagnosis } from "@/diagnosis/report";
import { practiceTopic } from "@/homework/child";
import { readHomework } from "@/homework/read";
import * as home from "@/learning/planner/home";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { homeworkMessagesFor } from "@/i18n/homework";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { seededRng } from "@/practice/numbers";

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
      await expect(lessonAction("24 + 13")).rejects.toThrow(/NOT_FOUND|404/);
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
    // The child does the steps; the second way comes along.
    expect(said[1]).toMatchObject({ ok: true, handsOn: { ask: true }, own: expect.any(String) });
    expect(said[1]).toHaveProperty("another");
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
      data: {
        learnerProfileId: childId,
        subjectId: topic.subjectId,
        minutes: 20,
        plan: {},
      },
    });
    expect(await readSumAction("24 + 13")).toEqual({ ok: false, why: "check_open" });
  }, 60_000);

  it("a check on a topic the Brain rests still pauses help today, and nobody is told to finish it", async () => {
    const { childId } = await child();
    const { topicId, topic } = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      select: { topicId: true, topic: { select: { subjectId: true } } },
    });
    await referredJourney(db, childId, new Date());
    expect(await readSumAction("31 + 25")).toMatchObject({ ok: true });
    const mine = { learnerProfileId: childId, plan: { items: [], missingTopicIds: [] } };
    for (const activity of ["memory", "mastery", "game_check"] as const) {
      const s = await db.practiceSession.create({
        data: { ...mine, topicId, kind: "practice", activity },
      });
      expect(await readSumAction("31 + 25"), activity).toEqual({ ok: false, why: "check_open" });
      await db.practiceSession.delete({ where: { id: s.id } });
    }
    for (const kind of ["full", "check"] as const) {
      const t = await db.practiceTest.create({
        data: { ...mine, subjectId: topic.subjectId, minutes: 20, kind },
      });
      expect(await readSumAction("31 + 25"), kind).toEqual({ ok: false, why: "check_open" });
      await db.practiceTest.delete({ where: { id: t.id } });
    }
    for (const language of ["en", "af"] as const) {
      expect(homeworkMessagesFor(language).checkOpen).not.toMatch(/finish it first|eers klaar/i);
      expect(homeworkMessagesFor(language).checkOpen).toMatch(/tomorrow|môre/);
    }
  }, 60_000);

  it("one button leads back to exactly what is open, when it can be finished now", async () => {
    const { childId, learner } = await child();
    expect(await openDoorAction()).toBeNull();
    const { topicId, topic, objectives } = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      select: {
        topicId: true,
        topic: { select: { subjectId: true } },
        objectives: { select: { objectiveId: true } },
      },
    });
    const c = await startCheckup(db, learner!, topicId, { allowDraftContent: true });
    if (!c.ok) throw new Error(c.reason);
    // Opened and left with nothing answered: still no help, but a way out.
    expect(await readSumAction("24 + 13")).toEqual({ ok: false, why: "check_open" });
    expect(await openDoorAction()).toMatchObject({
      href: `/kids/checkup/${c.sessionId}`,
      label: "Finish it now",
    });
    // A test open as well: the newest first, with the true number of questions left.
    const items = [0, 1, 2].map(() => ({ objectiveId: objectives[0].objectiveId }));
    const test = {
      learnerProfileId: childId,
      subjectId: topic.subjectId,
      minutes: 20,
      plan: { items },
    };
    await db.practiceSession.deleteMany({ where: { learnerProfileId: childId } });
    const t = await db.practiceTest.create({ data: test });
    expect(await openDoorAction()).toMatchObject({
      href: `/kids/test/${t.id}`,
      label: "Finish it now: 3 questions left",
    });
    // The topic rests: it cannot be finished now, so no button and no promise.
    await referredJourney(db, childId, new Date());
    expect(await openDoorAction()).toBeNull();
    // Another child never gets a way into it.
    await child();
    expect(await openDoorAction()).toBeNull();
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

  it("a word sum in parts: helps, never says which sum or the answer, and keeps nothing", async () => {
    await child(5);
    const before = await kept();
    const sum = "#story-take:712:395:left"; // 317
    const read = await readSumAction(sum);
    expect(read).toMatchObject({ ok: true, answer: "story", kind: "story-take" });
    const said: unknown[] = [read];
    for (let i = 0; i < 10; i++) said.push(await exampleAction(sum));
    for (const [tries, answer] of ["+ 1107", "+ 1107", "÷ 2"].entries())
      said.push(await answerAction({ sum, answer, tries }));
    expect(said.at(-3)).toMatchObject({ status: "wrong", last: false });
    // Still the wrong sum: more to think about, never the sign.
    expect(said.at(-2)).toMatchObject({ say: homeworkKindsFor("en").storyThink, last: false });
    expect(said.at(-1)).toMatchObject({ status: "wrong", last: true });
    expect(JSON.stringify(said.slice(-3))).not.toMatch(/−|subtract|take away 395/);
    expect(JSON.stringify(said).replace(/[\s\u00a0]/g, "")).not.toContain("317");
    expect(await answerAction({ sum, answer: "− 317", tries: 0 })).toMatchObject({
      status: "right",
    });
    const fresh = await freshAction({ sum, seen: [] });
    expect(fresh).toMatchObject({ ok: true, answer: "story" });
    expect(await kept()).toEqual(before);
    expect(await readSumAction("#story-take:712:395:each")).toEqual({
      ok: false,
      why: "find_mismatch",
    });
  }, 120_000);

  it("a Grade 1 child who counts on hears that the number is right, never which sign", async () => {
    await child(1);
    const sum = "#story-more:35:12:more";
    expect(await readSumAction(sum)).toMatchObject({ ok: true, answer: "story" });
    const first = await answerAction({ sum, answer: "+ 23", tries: 0 });
    expect(first).toMatchObject({ status: "wrong", last: false });
    expect(first).toMatchObject({ say: homeworkMessagesFor("en").hint.story_sign });
    expect(await answerAction({ sum, answer: "+ 23", tries: 1 })).toMatchObject({
      say: homeworkKindsFor("en").storyThink,
    });
    expect(await answerAction({ sum, answer: "− 23", tries: 2 })).toMatchObject({
      status: "right",
    });
    expect(await readSumAction("8 − □ = 3")).toMatchObject({ ok: true, answer: "whole" });
    expect(await readSumAction("2 × □ = 10")).toEqual({ ok: false, why: "later_grade" });
  }, 60_000);

  it("not with a picked question or a sum with steps that waits in open practice", async () => {
    const { childId } = await child(7);
    const topic = await mathsTopic();
    const item = (templateKey: string, prompt: string, visual?: object) => ({
      templateKey,
      variants: [{ prompt, visual }],
    });
    await db.practiceSession.create({
      data: {
        learnerProfileId: childId,
        topicId: topic.id,
        kind: "practice",
        plan: {
          items: [
            item("word-problem", "Sipho has 24 sweets and gives 9 away. How many are left?"),
            item("order-of-operations", "Work out: 3 + 4 × 2"),
            item("perimeter", "What is the perimeter?", {
              kind: "shape",
              shape: "square",
              sideLabels: ["7", "7", "7", "7"],
            }),
            item("round-off", "Round 347 off to the nearest 10."),
          ],
        },
      },
    });
    for (const waiting of [
      "#story-take:24:9:left",
      "3 + 4 x 2",
      "#perimeter-square:7",
      "#round:347:10",
    ])
      expect(await readSumAction(waiting), waiting).toEqual({ ok: false, why: "in_practice" });
    for (const other of [
      "#story-take:24:8:left",
      "3 + 4 x 3",
      "#perimeter-square:8",
      "#round:347:100",
      "24 - 9",
    ])
      expect(await readSumAction(other), other).toMatchObject({ ok: true });
  }, 60_000);

  it("offers the app's own lesson only when the child's plan has it next (LE6.12), never when it rests", async () => {
    const { learner } = await child(6);
    const same = "2/3 = □/12";
    expect(await lessonAction(same)).toBeNull(); // no check-up yet, so no plan
    const topic = await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } });
    // Two check-ups on two days, wrong on equal fractions only.
    for (const ago of [2, 1]) {
      const at = new Date(Date.now() - ago * 86_400_000);
      const r = await startCheckup(db, learner, topic.id, {
        allowDraftContent: true,
        now: at,
        rng: seededRng(ago),
      });
      if (!r.ok) throw new Error(r.reason);
      for (let i = 0; ; i++) {
        const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
        const item = (plan as { items: { skillCode: string }[] }).items[i];
        if (!item) break;
        const how = item.skillCode.endsWith("-EQUIV") ? "wrong" : "right";
        const answer = await scriptedDxAnswer(db, r.sessionId, i, how);
        const done = await submitDx(
          db,
          learner.id,
          { sessionId: r.sessionId, index: i, answer, notSure: false },
          { allowDraftContent: true, now: new Date(+at + i * 30_000), rng: seededRng(i + 1) },
        );
        expect(done.ok).toBe(true);
      }
    }
    const before = await kept();
    const offer = await lessonAction(same);
    expect(offer).toMatchObject({ topicId: topic.id, title: expect.any(String) });
    // It is the lesson the plan itself would start.
    const plan = (await topicDiagnosis(db, learner, topic.id, { allowDraftContent: true }))!.plans;
    expect(plan.find((p) => p.skillId === offer!.skillId)?.steps[0]).toEqual({
      kind: "lesson",
      status: "next",
    });
    expect(await lessonAction("1/2 + 1/4")).toBeNull(); // another skill: not next in the plan
    expect(await kept()).toEqual(before); // only offered: nothing opened, nothing kept
    await referredJourney(db, learner.id, new Date());
    expect(await lessonAction(same)).toBeNull();
  }, 120_000);

  it("Afrikaans child: Afrikaans page and words", async () => {
    await child(6, "af");
    expect(await renderPage(HomeworkPage())).toContain("Huiswerkhulp");
    const r = await answerAction({ sum: "24 + 13", answer: "38", tries: 2 });
    expect(r).toMatchObject({ status: "wrong", last: true });
    expect(JSON.stringify(r)).toMatch(/onderwyser/);
  }, 60_000);
});
