/**
 * Practice-test answers with the database (audit WMI3, items B1, B2 and B4): what waits is never
 * counted as answered or wrong, the slip note stands only at a real slip, signs can be sent and
 * are kept as typed, and none of this changes a mark or shows another family's test.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { readWrittenFile, writtenFiles } from "@/questions/import-written";
import { writtenKey, writtenMemo } from "@/questions/written";
import { checkedTestReport, checkedTestResult, checkedTestsForParent } from "./checked-answers";
import { checkTestAnswer, practiceTestReport, type Plan } from "./practice-test";
import { sameTypedAnswer, submitTypedAnswer } from "./typed-answer";

const db = testDb();
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

async function family(email: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

const bank = new Map(
  writtenFiles().flatMap((p) => {
    const { file } = readWrittenFile(p);
    return file.questions.map((q) => [q.id, { q, subject: file.subject }] as const);
  }),
);

/** A test with exactly these written questions, as startPracticeTest stores it. */
async function testOf(
  childId: string,
  keys: string[],
  language: "en" | "af" = "en",
  /** Made before #144: an unknown word got 0 at once. The rule is kept in the test itself. */
  before144 = false,
) {
  const items = [];
  for (const key of keys) {
    const { q } = bank.get(key)!;
    const row = await db.question.findUniqueOrThrow({
      where: { authoredKey: key },
      select: { id: true, objective: { select: { id: true, topicId: true } } },
    });
    const rule = writtenKey(q, language);
    const wk = before144 && q.format === "type_word" ? { ...rule, closed: true } : rule;
    items.push({
      questionId: row.id,
      objectiveId: row.objective.id,
      topicId: row.objective.topicId,
      written: {
        key: wk,
        memo: writtenMemo(q, language),
        view: {
          format: q.format,
          prompt: q[language].prompt,
          marks: q.marks,
          maxLength: { type_word: 30, type_short: 120, written: 300, on_paper: 0 }[q.format],
          language,
        },
      },
    });
  }
  const subject = await db.subject.findUniqueOrThrow({
    where: { code: bank.get(keys[0])!.subject },
  });
  const plan = {
    items,
    showsDraft: true,
    language,
    blueprint: null,
    onPaper: [],
    missingTopicIds: [],
  };
  const t = await db.practiceTest.create({
    data: {
      learnerProfileId: childId,
      subjectId: subject.id,
      minutes: 10,
      plan: JSON.parse(JSON.stringify(plan)),
    },
  });
  return t.id;
}
const answer = async (childId: string, testId: string, answers: string[]) => {
  for (const [index, a] of answers.entries())
    expect(await submitTypedAnswer(db, childId, { testId, index, answer: a }), a).toMatchObject({
      ok: true,
    });
};
/** Two questions of one topic: a word and a sentence answer. */
function pair() {
  for (const [id, { q, subject }] of bank)
    if (subject === "NST" && q.format === "type_word" && !q.spellingCounts)
      for (const [id2, b] of bank)
        if (b.q.format === "written" && b.q.objective.slice(0, 12) === q.objective.slice(0, 12))
          return [id, id2];
  throw new Error("no pair");
}

describe("what waits is not counted", () => {
  it("one wrong word and one waiting sentence give no 'work on next'; checked, they do", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, pair(), "en", true);
    await answer(f.childId, testId, ["zebra", "something about it"]);
    // The stored report alone would suggest the topic: this is what the door puts right.
    const raw = (await practiceTestReport(db, f.parentId, f.childId, testId))!;
    expect(raw.perTopic).toHaveLength(1);
    expect(raw.workOnNext).toHaveLength(1);

    const r = (await checkedTestReport(db, f.parentId, f.childId, testId))!;
    expect(r.workOnNext).toEqual([]);
    expect(r.notKnownYet).toMatchObject([{ checked: 1, waiting: 1 }]);
    expect(r.test).toMatchObject({ marksAwarded: 0, marksChecked: 1 });
    expect(r.test.marksTotal).toBeGreaterThan(1);
    const { tests } = await checkedTestsForParent(db, f.parentId, f.childId);
    expect(tests).toMatchObject([{ marksAwarded: 0, marksChecked: 1, waitingCount: 1 }]);

    await checkTestAnswer(db, f.parentId, { childId: f.childId, testId, index: 1, ticked: [] });
    const after = (await checkedTestReport(db, f.parentId, f.childId, testId))!;
    expect(after.workOnNext).toHaveLength(1);
    expect(after.notKnownYet).toEqual([]);
    expect(after.test.marksChecked).toBe(after.test.marksTotal);
  });

  it("the child is not told last time's marks while answers of last time wait", async () => {
    const f = await family("a@example.com");
    const first = await testOf(f.childId, pair(), "en", true);
    await answer(f.childId, first, ["zebra", "something"]);
    const second = await testOf(f.childId, pair(), "en", true);
    await answer(f.childId, second, ["zebra", "something"]);
    expect((await checkedTestResult(db, f.childId, second))!.previous).toBeNull();
    await checkTestAnswer(db, f.parentId, {
      childId: f.childId,
      testId: first,
      index: 1,
      ticked: [0],
    });
    expect((await checkedTestResult(db, f.childId, second))!.previous).toMatchObject({
      marksAwarded: 1,
    });
  });
});

it("a practice exam names what waits in each section, never 0 out of 0 (review C5)", async () => {
  const f = await family("a@example.com");
  const testId = await testOf(f.childId, pair(), "en", true);
  const { plan } = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
  const p = plan as unknown as Plan;
  p.items.forEach((item, i) => (item.section = i === 0 ? "a" : "b"));
  p.paper = {
    kind: "exam",
    term: 2,
    covers: [1, 2],
    sections: ["a", "b"].map((key) => ({ key, title: { en: key, af: key }, schoolMarks: 10 })),
    schoolMarks: 20,
    missingSections: [],
    otherTermSections: [],
    notAskedTopicIds: [],
    leftOut: false,
  };
  await db.practiceTest.update({
    where: { id: testId },
    data: { plan: JSON.parse(JSON.stringify(p)) },
  });
  await answer(f.childId, testId, ["zebra", "something about it"]);
  const r = (await checkedTestReport(db, f.parentId, f.childId, testId))!;
  expect(r.exam!.sections).toMatchObject([
    { title: "a", marksChecked: 1, waiting: 0 },
    { title: "b", marksChecked: 0, waiting: 1 },
  ]);
});

describe("an unknown word in a content question (#144)", () => {
  const word = "NST-G6-T1-01-01-W1"; // the process in which plants make their own food

  it("waits for the parent, who gives the mark; the child is not told it was wrong", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, [word]);
    await answer(f.childId, testId, ["fotosinthesis"]);
    const child = async () => (await checkedTestResult(db, f.childId, testId))!.answers[0];
    expect(await child()).toMatchObject({ markedBy: "waiting", marksAwarded: null });
    const report = (await checkedTestReport(db, f.parentId, f.childId, testId))!;
    expect(report.test).toMatchObject({ marksChecked: 0, waitingCount: 1 });
    expect(report.workOnNext).toEqual([]);
    await checkTestAnswer(db, f.parentId, { childId: f.childId, testId, index: 0, ticked: [0] });
    expect(await child()).toMatchObject({ correct: true, marksAwarded: 1 });
  });

  it("a test made before the change keeps the rule it was made with", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, [word], "en", true);
    await answer(f.childId, testId, ["fotosinthesis"]);
    const result = (await checkedTestResult(db, f.childId, testId))!;
    expect(result.answers[0]).toMatchObject({ markedBy: "app", marksAwarded: 0 });
  });
});

describe("the slip note", () => {
  const note = async (key: string, typed: string, language: "en" | "af" = "en") => {
    const f = await family(`${key}${language}@example.com`.toLowerCase());
    const testId = await testOf(f.childId, [key], language);
    await answer(f.childId, testId, [typed]);
    const args = [db, f.parentId, f.childId, testId] as const;
    const raw = (await practiceTestReport(...args))!.answers[0];
    const { nearMiss, marksAwarded, markedBy } = (await checkedTestReport(...args))!.answers[0];
    expect({ marksAwarded, markedBy }).toEqual({
      marksAwarded: raw.marksAwarded,
      markedBy: raw.markedBy,
    });
    return { raw: raw.nearMiss, shown: nearMiss };
  };
  it("stands at a real slip", async () => {
    expect(await note("NST-G6-T3-02-01-W1", "conducter")).toEqual({
      raw: "conductor",
      shown: "conductor",
    });
  });
  it.each([
    ["ENGFAL-G7-T1-04-01-W2", "Precious dances at school.", "en"],
    ["ENGHL-G7-T1-04-01-W1", "worse", "en"],
    ["ENGHL-G7-T2-04-02-W2", "the drummers' sticks", "en"],
    ["AFRFAL-G7-T1-04-01-W1", "kindere", "af"],
  ] as const)("not in %s: %s", async (key, typed, language) => {
    const n = await note(key, typed, language);
    expect(n.raw).not.toBeNull();
    expect(n.shown).toBeNull();
  });
});

describe("signs in a typed answer", () => {
  it("2% is right, and is kept as typed; the same answer sent again is known", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, ["ENGHL-G7-T1-02-01-W3"]);
    const input = { testId, index: 0, answer: " 2% " };
    expect(await submitTypedAnswer(db, f.childId, input)).toEqual({ ok: true, finished: true });
    const row = await db.practiceTestAnswer.findFirstOrThrow({ where: { practiceTestId: testId } });
    expect(row).toMatchObject({ answerGiven: "2%", isCorrect: true, markedBy: "app" });
    expect(await sameTypedAnswer(db, f.childId, input)).toEqual({ finished: true });
    expect(await sameTypedAnswer(db, f.childId, { ...input, answer: "3%" })).toBeNull();
    const other = await family("b@example.com");
    expect(await sameTypedAnswer(db, other.childId, input)).toBeNull();
  });

  it("a refused answer stores nothing and says what to do", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, ["ENGHL-G7-T1-02-01-W3"]);
    const send = (a: string) => submitTypedAnswer(db, f.childId, { testId, index: 0, answer: a });
    expect(await send("082,555,1234")).toMatchObject({
      ok: false,
      reason: "long_number",
      line: expect.stringMatching(/private/),
    });
    expect(await send("a@b.co.za")).toMatchObject({ ok: false, reason: "not_allowed" });
    expect(await send("2 ★")).toMatchObject({ ok: false, line: expect.stringContaining("★") });
    expect(await send("x".repeat(121))).toMatchObject({ ok: false, reason: "too_long" });
    expect(await send("  ")).toMatchObject({ ok: false, reason: "empty" });
    expect(await db.practiceTestAnswer.count({ where: { practiceTestId: testId } })).toBe(0);
    // An answer that fits the box is not "too long" because of its signs (review C2).
    const full = "Winter 12°, 14°, 11°; summer 28°, 31°, 30°: 17° hotter, 60% more rain, 5% snow";
    expect(await send(full)).toMatchObject({ ok: true });
    const row = await db.practiceTestAnswer.findFirstOrThrow({ where: { practiceTestId: testId } });
    expect(row.answerGiven).toBe(full);
  });

  it("the line is in the child's own language, not the question's (review C7)", async () => {
    const key = "AFRFAL-G7-T4-04-04-W1";
    for (const [language, line] of [
      ["en", /private/],
      ["af", /privaat/],
    ] as const) {
      const f = await family(`${language}@example.com`);
      await db.learnerProfile.update({ where: { id: f.childId }, data: { language } });
      const testId = await testOf(f.childId, [key], "af");
      const answer = "082+555+1234";
      expect(await submitTypedAnswer(db, f.childId, { testId, index: 0, answer })).toMatchObject({
        ok: false,
        line: expect.stringMatching(line),
      });
      // Review C1, through the real door: "=" does not stand for "is".
      expect(
        await submitTypedAnswer(db, f.childId, { testId, index: 0, answer: "Ruan = nie bang nie" }),
      ).toMatchObject({ ok: false, reason: "not_allowed" });
      expect(await db.practiceTestAnswer.count({ where: { practiceTestId: testId } })).toBe(0);
    }
  });

  it("still in words (the second step not done yet), the same answer is known", async () => {
    const f = await family("a@example.com");
    const testId = await testOf(f.childId, ["ENGHL-G7-T1-02-01-W3"]);
    const input = { testId, index: 0, answer: "2%" };
    await submitTypedAnswer(db, f.childId, input);
    await db.practiceTestAnswer.updateMany({
      where: { practiceTestId: testId },
      data: { answerGiven: "2 per cent" },
    });
    expect(await sameTypedAnswer(db, f.childId, input)).toEqual({ finished: true });
    expect(await sameTypedAnswer(db, f.childId, { ...input, answer: "3%" })).toBeNull();
  });
});

it("another family sees and sends nothing", async () => {
  const mine = await family("a@example.com");
  const other = await family("b@example.com");
  const testId = await testOf(mine.childId, ["ENGHL-G7-T1-02-01-W3"]);
  expect(
    await submitTypedAnswer(db, other.childId, { testId, index: 0, answer: "2%" }),
  ).toMatchObject({ ok: false, reason: "not_found" });
  await answer(mine.childId, testId, ["2%"]);
  await expect(checkedTestReport(db, other.parentId, mine.childId, testId)).rejects.toThrow(
    ChildNotFoundError,
  );
  await expect(checkedTestsForParent(db, other.parentId, mine.childId)).rejects.toThrow(
    ChildNotFoundError,
  );
  expect(await checkedTestReport(db, other.parentId, other.childId, testId)).toBeNull();
  expect(await checkedTestResult(db, other.childId, testId)).toBeNull();
});
