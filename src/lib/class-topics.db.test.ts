/**
 * "In class now": a child or their parent marks the topic the class is busy with, one per
 * subject, and only topics the child may see. Another family can neither read nor change it.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { classTopicsForLearner, learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { exportChildData } from "./child-data";
import {
  classTopicChoices,
  classTopicIds,
  clearClassTopic,
  saveClassTopicChoices,
  setClassTopic,
} from "./class-topics";
import { giveAccountConsent } from "./consent";
import { ChildNotFoundError, createChild, getChild } from "./learners";

const db = testDb();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
});
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string, gradeNumber = 4, extra = {}) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const created = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
    ...extra,
  });
  const child = await getChild(db, parent.id, created.id);
  return { parentId: parent.id, child, opts: learnerOptions(child, true) };
}

/** The n-th teachable topic of a subject and grade. */
const topicOf = async (subject: string, grade: number, n = 0, kind = "topic" as const) =>
  (
    await db.topic.findMany({
      where: { subject: { code: subject }, grade: { number: grade }, kind },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      skip: n,
      take: 1,
    })
  )[0];

describe("the child marks what they are doing in class", () => {
  it("one topic per subject; marking another replaces it; unmarking removes it", async () => {
    const { child, opts } = await family("p@example.com");
    const [maths1, maths2, ns] = [
      await topicOf("MATH", 4, 0),
      await topicOf("MATH", 4, 3),
      await topicOf("NST", 4, 1),
    ];
    expect(await setClassTopic(db, child.id, maths1.id, opts)).toBe(true);
    expect(await setClassTopic(db, child.id, maths2.id, opts)).toBe(true);
    expect(await setClassTopic(db, child.id, ns.id, opts)).toBe(true);
    expect(Object.fromEntries(await classTopicIds(db, child.id))).toEqual({
      MATH: maths2.id,
      NST: ns.id,
    });
    const list = await classTopicsForLearner(db, child.id, opts);
    expect(list.map((c) => [c.subjectCode, c.title])).toEqual([
      ["MATH", maths2.title],
      ["NST", ns.title],
    ]);
    expect(list.every((c) => c.draft)).toBe(true);

    await clearClassTopic(db, child.id, maths1.id); // not the marked one: nothing changes
    expect((await classTopicIds(db, child.id)).size).toBe(2);
    await clearClassTopic(db, child.id, maths2.id);
    expect([...(await classTopicIds(db, child.id)).keys()]).toEqual(["NST"]);
  });

  it("only topics the child may see: own grade, own subjects, no assessment rows", async () => {
    const { child, opts } = await family("p@example.com");
    for (const topic of [
      await topicOf("MATH", 6),
      await topicOf("MATH", 4, 0, "assessment" as "topic"),
      await topicOf("ENGFAL", 4), // English Home Language child: not First Additional Language
    ]) {
      expect(await setClassTopic(db, child.id, topic.id, opts)).toBe(false);
    }
    expect(await setClassTopic(db, child.id, "not-an-id", opts)).toBe(false);
    expect(await db.classTopic.count()).toBe(0);

    const g7 = await family("q@example.com", 7, { artForms: ["CADRAMA", "CAVISUAL"] });
    expect(await setClassTopic(db, g7.child.id, (await topicOf("CAMUSIC", 7)).id, g7.opts)).toBe(
      false,
    );
    expect(await setClassTopic(db, g7.child.id, (await topicOf("CADRAMA", 7)).id, g7.opts)).toBe(
      true,
    );
  });

  it("is in the parent's data download and goes when the child is deleted", async () => {
    const { parentId, child, opts } = await family("p@example.com");
    const topic = await topicOf("MATH", 4);
    await setClassTopic(db, child.id, topic.id, opts);
    const data = await exportChildData(db, parentId, child.id);
    expect(data.inClassNow).toEqual([
      {
        subject: { code: "MATH", name: "Mathematics" },
        topic: { code: topic.code, title: topic.title },
        updatedAt: expect.any(Date),
      },
    ]);
    await db.learnerProfile.delete({ where: { id: child.id } });
    expect(await db.classTopic.count()).toBe(0);
  });
});

describe("the parent chooses what the child is doing in class", () => {
  it("lists the child's own subjects with their topics, and saves or clears each", async () => {
    const { parentId, child } = await family("p@example.com");
    const before = await classTopicChoices(db, parentId, child.id, true);
    const codes = before.subjects.map((s) => s.code);
    expect(codes).toContain("MATH");
    expect(codes).toContain("ENGHL");
    expect(codes).not.toContain("ENGFAL");
    expect(before.showsDraft).toBe(true);
    const maths = await topicOf("MATH", 4, 2);
    const ns = await topicOf("NST", 4);
    expect(
      await saveClassTopicChoices(db, parentId, child.id, { MATH: maths.id, NST: ns.id }, true),
    ).toBe(true);
    const after = await classTopicChoices(db, parentId, child.id, true);
    expect(after.subjects.find((s) => s.code === "MATH")!.marked).toBe(maths.id);
    expect(await saveClassTopicChoices(db, parentId, child.id, { MATH: "" }, true)).toBe(true);
    expect(Object.fromEntries(await classTopicIds(db, child.id))).toEqual({ NST: ns.id });
  });

  it("refuses a topic of another subject, grade or a subject the child does not take", async () => {
    const { parentId, child } = await family("p@example.com");
    const ns = await topicOf("NST", 4);
    await saveClassTopicChoices(db, parentId, child.id, { NST: ns.id }, true);
    for (const choices of <Record<string, string>[]>[
      { MATH: ns.id }, // topic of another subject
      { MATH: (await topicOf("MATH", 5)).id },
      { ENGFAL: (await topicOf("ENGFAL", 4)).id },
      { NOPE: "" },
      { MATH: "not-an-id" },
    ]) {
      expect(await saveClassTopicChoices(db, parentId, child.id, choices, true)).toBe(false);
    }
    expect(Object.fromEntries(await classTopicIds(db, child.id))).toEqual({ NST: ns.id });
  });

  it("another parent can neither see nor change it", async () => {
    const owner = await family("owner@example.com");
    const nosy = await family("nosy@example.com");
    const ns = await topicOf("NST", 4);
    await saveClassTopicChoices(db, owner.parentId, owner.child.id, { NST: ns.id }, true);
    await expect(classTopicChoices(db, nosy.parentId, owner.child.id, true)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(
      saveClassTopicChoices(db, nosy.parentId, owner.child.id, { NST: "" }, true),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect(Object.fromEntries(await classTopicIds(db, owner.child.id))).toEqual({ NST: ns.id });
  });
});
