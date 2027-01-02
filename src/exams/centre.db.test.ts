/**
 * LE4.12, EXP-18 (#67 Q6-a), with a real database: a child gets ready for a test with no calendar
 * event. Subjects and topics to choose from, a practice test on that choice, held topics left out
 * and refused, new questions first when trying again, and the planner's own next step after a
 * result. Everything only with the intelligent homepage switch. Made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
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

import { anotherChosenTestAction, startChosenTestAction } from "@/app/kids/exams/actions";
import ExamCentrePage from "@/app/kids/exams/page";
import ExamSubjectPage from "@/app/kids/exams/[code]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { examTopics, startChosen } from "./centre";
import {
  inTests,
  scriptedTestAnswer,
  startChosenTest,
  submitTestAnswer,
  testResult,
  testView,
} from "./practice-test";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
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
    data: { email: `centre-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { device } = await createFamilyDevice(db, parent.id);
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  state.deviceId = device.id;
  return { parentId: parent.id, childId: c.id, learner };
}
type Learner = Awaited<ReturnType<typeof child>>["learner"];

const topicsOf = async (learner: Learner, code = "MATH") =>
  (await examTopics(db, learner, code, opts))!.terms.flatMap((t) => t.topics);
const centre = () => renderPage(ExamCentrePage());
const subjectPage = (code: string, note?: string) =>
  renderPage(
    ExamSubjectPage({
      params: Promise.resolve({ code }),
      searchParams: Promise.resolve(note ? { note } : {}),
    }),
  );
const resultPage = (testId: string) =>
  renderPage(TestPage({ params: Promise.resolve({ testId }) } as never));
const items = async (testId: string) =>
  (
    (await db.practiceTest.findUniqueOrThrow({ where: { id: testId } })).plan as unknown as {
      items: { questionId: string; topicId: string }[];
    }
  ).items;
/** Where a server action sends the child. */
async function sentTo(action: Promise<unknown>) {
  const error = await action.then(
    () => null,
    (e: { digest?: string }) => e,
  );
  return error?.digest?.split(";")[2] ?? error?.digest ?? null;
}
async function finish(learner: Learner, testId: string, right: boolean) {
  const total = (await testView(db, learner.id, testId))!.total;
  for (let i = 0; i < total; i++) {
    const answer = await scriptedTestAnswer(db, testId, i, right);
    expect((await submitTestAnswer(db, learner.id, { testId, index: i, answer })).ok).toBe(true);
  }
}
const form = (ids: string[]) => {
  const f = new FormData();
  ids.forEach((id) => f.append("topic", id));
  return f;
};

describe("getting ready without a calendar event", () => {
  it("lists every subject, then its topics to practise or tick, as a prototype", async () => {
    const { learner } = await child();
    const html = await centre();
    expect(html).toContain('href="/kids/exams/MATH"');
    expect(html).toContain("not yet teacher-reviewed");
    const topics = await topicsOf(learner);
    expect(topics.length).toBeGreaterThan(3);
    const page = await subjectPage("MATH");
    for (const t of topics) expect(page).toContain(`value="${t.id}"`);
    // Here a child ticks; practising a topic is under Learn & Practise. One term is open.
    expect(page).not.toContain('href="/kids/topics/');
    expect(page.match(/<details[^>]* open=/g)).toHaveLength(1);
    expect(page).toContain("You choose the topics.");
    expect(page).toContain("not yet teacher-reviewed");
    // Nothing is ticked for the child.
    expect(page).not.toContain("checked");
  });

  it("starts a practice test on the ticked topics only, with no event, kept as a draft", async () => {
    const { learner } = await child();
    const [a, b] = await topicsOf(learner);
    const to = await sentTo(startChosenTestAction("MATH", form([a.id, b.id])));
    const testId = to!.replace("/kids/test/", "");
    const row = await db.practiceTest.findUniqueOrThrow({ where: { id: testId } });
    expect(row).toMatchObject({
      learnerProfileId: learner.id,
      calendarEventId: null,
      kind: "full",
    });
    expect(new Set((await items(testId)).map((i) => i.topicId))).toEqual(new Set([a.id, b.id]));
    const view = (await testView(db, learner.id, testId))!;
    expect(view).toMatchObject({ onCalendar: false, showsDraft: true, title: null });
    // Closing it goes back to the Exam Centre.
    expect(await resultPage(testId)).toContain('href="/kids/exams"');
  });

  it("no topic ticked: a kind line, and no test", async () => {
    await child();
    expect(await sentTo(startChosenTestAction("MATH", form([])))).toBe(
      "/kids/exams/MATH?note=pick",
    );
    expect(await subjectPage("MATH", "pick")).toContain("Tick at least one topic first.");
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("refuses topics of another subject or grade, a made-up id, and every draft when drafts are off", async () => {
    const { learner } = await child();
    const [a] = await topicsOf(learner);
    const [other] = await topicsOf(learner, "NST");
    const grade5 = await db.topic.findFirstOrThrow({
      where: { subject: { code: "MATH" }, grade: { number: 5 }, kind: "topic" },
    });
    for (const id of [other.id, grade5.id, "00000000-0000-4000-8000-000000000000", "x"])
      expect(
        await startChosenTest(db, learner, { subjectCode: "MATH", topicIds: [a.id, id] }, opts),
      ).toBeNull();
    expect(
      await startChosenTest(
        db,
        learner,
        { subjectCode: "MATH", topicIds: [a.id] },
        { allowDraftContent: false },
      ),
    ).toBeNull();
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("a Grade 2 child practises topics: no test to start themselves", async () => {
    const { learner, parentId, childId } = await child(2);
    // Nothing recorded: one sentence and the way to Learn, never a list of subjects.
    const html = await centre();
    expect(html).toContain('data-testid="no-test"');
    expect(html).toContain('href="/kids/home#subjects"');
    expect(html).not.toMatch(/href="\/kids\/(subjects|exams)\//);
    // A test a grown-up recorded is what the page is for.
    const [first] = await topicsOf(learner);
    await createEvent(
      db,
      parentId,
      childId,
      {
        kind: "test",
        title: "Number test",
        date: addDays(todayInSA(), 3),
        subjectCode: "MATH",
        topicIds: [first.id],
      },
      opts,
    );
    const recorded = await centre();
    expect(recorded).toContain("Number test");
    expect(recorded).not.toContain('data-testid="no-test"');
    const topic = await db.topic.findFirstOrThrow({
      where: { subject: { code: "MATH" }, grade: { number: 2 }, kind: "topic" },
    });
    expect(
      await startChosenTest(db, learner, { subjectCode: "MATH", topicIds: [topic.id] }, opts),
    ).toBeNull();
  });

  it("a recorded test, an unfinished test and a finished one are all reachable; never a mark", async () => {
    const { parentId, childId, learner } = await child();
    const [a] = await topicsOf(learner);
    await createEvent(
      db,
      parentId,
      childId,
      {
        kind: "test",
        title: "Friday maths",
        date: todayInSA(new Date(Date.now() + 3 * 86_400_000)),
        subjectCode: "MATH",
        topicIds: [a.id],
      },
      opts,
    );
    const start = () =>
      startChosenTest(db, learner, { subjectCode: "MATH", topicIds: [a.id] }, opts);
    const done = (await start())!;
    await finish(learner, done, true);
    const open = (await start())!;
    await submitTestAnswer(db, learner.id, {
      testId: open,
      index: 0,
      answer: await scriptedTestAnswer(db, open, 0, true),
    });
    const html = await centre();
    expect(html).toContain("Friday maths");
    expect(html).toContain("Try a practice test");
    expect(html).toContain(`href="/kids/test/${open}"`);
    expect(html).toContain(`href="/kids/test/${done}"`);
    expect(html).not.toMatch(/out of|%/);
    // Another child sees none of it.
    await child();
    const theirs = await centre();
    expect(theirs).not.toContain("Friday maths");
    expect(theirs).not.toContain("/kids/test/");
  });

  it("in Afrikaans for an Afrikaans child", async () => {
    await child(6, "af");
    expect(await centre()).toContain("Eksamensentrum");
    expect(await subjectPage("MATH")).toContain("Begin ’n oefentoets");
  });

  it("switch off: there is no Exam Centre and nothing can be started", async () => {
    const { learner } = await child();
    const [a] = await topicsOf(learner);
    switchTo(false);
    const missing = { digest: expect.stringContaining("404") };
    await expect(centre()).rejects.toMatchObject(missing);
    await expect(subjectPage("MATH")).rejects.toMatchObject(missing);
    await expect(startChosenTestAction("MATH", form([a.id]))).rejects.toMatchObject(missing);
    expect(await db.practiceTest.count()).toBe(0);
  });
});

describe("one Brain (planner decision 1)", () => {
  it("a topic the Brain rests is not listed and cannot be started, on its own or with others", async () => {
    const { childId, learner } = await child();
    const before = await topicsOf(learner);
    const { topicId } = await referredJourney(db, childId, new Date());
    expect(before.map((t) => t.id)).toContain(topicId);
    const after = await topicsOf(learner);
    expect(after.map((t) => t.id)).not.toContain(topicId);
    expect(after).toHaveLength(before.length - 1);
    expect(await subjectPage("MATH")).not.toContain(topicId);
    for (const topicIds of [[topicId], [after[0].id, topicId]])
      expect(await startChosen(db, learner, { subjectCode: "MATH", topicIds }, opts)).toEqual({
        ok: false,
        reason: "held",
      });
    expect(await sentTo(startChosenTestAction("MATH", form([topicId])))).toBe(
      "/kids/exams/MATH?note=other",
    );
    // The child is told only to choose something else.
    expect(await subjectPage("MATH", "other")).toContain("Choose other topics for now.");
    expect(await db.practiceTest.count()).toBe(0);
  });
});

describe("trying again", () => {
  /** A topic whose questions are all from the question bank, with more than one test needs. */
  async function bankTopic(learner: Learner) {
    for (const code of (
      await db.subject.findMany({ where: { code: { not: "MATH" } }, orderBy: { code: "asc" } })
    ).map((x) => x.code)) {
      const data = await examTopics(db, learner, code, opts);
      for (const t of data?.terms.flatMap((x) => x.topics) ?? []) {
        const n = await db.question.count({
          where: { objective: { topicId: t.id }, source: "authored" },
        });
        const made = await db.question.count({
          where: { objective: { topicId: t.id }, source: "template" },
        });
        if (made === 0 && n >= 26) return { code, id: t.id };
      }
    }
    throw new Error("no topic with enough question-bank questions");
  }

  it("asks questions the child has not met before the ones they have", async () => {
    const { learner } = await child();
    const t = await bankTopic(learner);
    const scope = { subjectCode: t.code, topicIds: [t.id] };
    const first = (await startChosenTest(db, learner, scope, opts))!;
    await finish(learner, first, false);
    const met = new Set((await items(first)).map((i) => i.questionId));
    const again = await sentTo(anotherChosenTestAction(first));
    const second = (await items(again!.replace("/kids/test/", ""))).map((i) => i.questionId);
    // Tap questions that may be in a test: an old one comes only when no new one was left.
    const bank = await db.question.findMany({
      where: {
        objective: { topicId: t.id },
        source: "authored",
        type: { notIn: WRITTEN_DB_TYPES },
      },
      select: { id: true, content: true },
    });
    const ids = new Set(bank.filter((q) => inTests(q.content)).map((q) => q.id));
    const asked = second.filter((id) => ids.has(id));
    const fresh = [...ids].filter((id) => !met.has(id)).length;
    expect(fresh).toBeGreaterThan(0);
    expect(asked.filter((id) => met.has(id)).length).toBe(Math.max(0, asked.length - fresh));
    expect(second.filter((id) => !met.has(id)).length).toBeGreaterThan(0);
  });

  it("another child's test cannot be used to start one", async () => {
    const { learner } = await child();
    const [a] = await topicsOf(learner);
    const theirs = (await startChosenTest(
      db,
      learner,
      { subjectCode: "MATH", topicIds: [a.id] },
      opts,
    ))!;
    await child();
    await expect(anotherChosenTestAction(theirs)).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
    expect(await db.practiceTest.count()).toBe(1);
  });
});

describe("after a practice test: the planner's own next step", () => {
  async function finished(right: boolean) {
    const f = await child();
    const [a, b] = await topicsOf(f.learner);
    expect(await setClassTopic(db, f.childId, b.id, learnerOptions(f.learner, true))).toBe(true);
    const id = (await startChosenTest(
      db,
      f.learner,
      { subjectCode: "MATH", topicIds: [a.id, b.id] },
      opts,
    ))!;
    await finish(f.learner, id, right);
    return { ...f, id, classTopic: b };
  }
  const section = (html: string) =>
    html.split('data-testid="next-step"')[1]?.split("</section>")[0];

  it("offers the eligible step, the same whatever the mark, with another choice beside it", async () => {
    const steps: string[] = [];
    for (const right of [true, false]) {
      const f = await finished(right);
      const html = section(await resultPage(f.id))!;
      expect(html).toContain(`href="/kids/topics/${f.classTopic.id}"`);
      expect(html).toContain('href="/kids/home"');
      expect(html).not.toMatch(/weak|struggl|wrong|mistake|need|difficult|%/i);
      steps.push(html);
    }
    expect(steps[0]).toBe(steps[1]);
  });

  it("none when the parent switched suggestions off, or the switch is off", async () => {
    const f = await finished(false);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    expect(section(await resultPage(f.id))).toBeUndefined();
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: true } });
    switchTo(false);
    expect(section(await resultPage(f.id))).toBeUndefined();
  });

  it("never from another family's phone", async () => {
    const f = await finished(false);
    await child();
    state.learner = f.learner; // their phone, this child
    expect(section(await resultPage(f.id))).toBeUndefined();
  });

  it("the marking is untouched", async () => {
    const f = await finished(true);
    const r = (await testResult(db, f.childId, f.id))!;
    expect(r.correct + r.waitingCount).toBe(r.total);
  });
});
