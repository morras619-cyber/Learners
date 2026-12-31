/**
 * The practice exam (LE4.02, 4.05, 4.07, 4.09, 4.22, LE9.25), with a real database and made-up
 * children: the child's own choice, a calm start page that says exactly what the paper is, saved
 * and carried on, new questions first, the Brain's rests, no comparison, nothing concluded; the
 * parent's report; and nothing at all with the switch off or without drafts.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
  parentId: "",
  language: undefined as string | undefined,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => state.language && { value: state.language } }),
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: "p@example.test", role: "parent" }),
}));

import TestReportPage from "@/app/account/children/[childId]/tests/[testId]/page";
import TestsPage from "@/app/account/children/[childId]/tests/page";
import { freshTest } from "@/practice/no-repeats";
import { anotherChosenTestAction, startExamAction } from "@/app/kids/exams/actions";
import ExamCentrePage from "@/app/kids/exams/page";
import ExamSubjectPage from "@/app/kids/exams/[code]/page";
import ExamStartPage from "@/app/kids/exams/[code]/[term]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { parentProgress } from "@/dashboard/parent-progress";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { SUBJECTS } from "./blueprints";
import { examCentre, examTopics } from "./centre";
import { examBlueprint, examChoices, examStart, startExam } from "./practice-exam";
import {
  practiceTestReport,
  readPlan,
  scriptedTestAnswer,
  startChosenTest,
  submitTestAnswer,
  testResult,
  testView,
} from "./practice-test";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const LONG = 600_000;

function setUp(home: boolean, drafts = true) {
  vi.stubEnv("INTELLIGENT_HOME", String(home));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(drafts));
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, LONG);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  state.language = undefined;
  setUp(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `exam-${++made}@example.test`, emailVerified: true },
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
  Object.assign(state, { learner, deviceId: device.id, parentId: parent.id });
  return { parentId: parent.id, childId: c.id, learner };
}
type Learner = Awaited<ReturnType<typeof child>>["learner"];

const planOf = async (testId: string) =>
  readPlan((await db.practiceTest.findUniqueOrThrow({ where: { id: testId } })).plan);
const answer = async (learner: Learner, testId: string, i: number, right = true) =>
  expect(
    (
      await submitTestAnswer(db, learner.id, {
        testId,
        index: i,
        answer: await scriptedTestAnswer(db, testId, i, right),
      })
    ).ok,
  ).toBe(true);
async function finish(learner: Learner, testId: string, right = true) {
  const { items } = await planOf(testId);
  for (let i = 0; i < items.length; i++) await answer(learner, testId, i, right);
}
const startPage = (code: string, term: number | string) =>
  renderPage(ExamStartPage({ params: Promise.resolve({ code, term: String(term) }) }));
const subjectPage = (code: string) =>
  renderPage(
    ExamSubjectPage({ params: Promise.resolve({ code }), searchParams: Promise.resolve({}) }),
  );
const testPage = (testId: string) =>
  renderPage(TestPage({ params: Promise.resolve({ testId }) } as never));
const page = (p: unknown) => (p as { props: { children: never } }).props.children;
const reportPage = (childId: string, testId: string) =>
  renderPage(
    page(
      TestReportPage({
        params: Promise.resolve({ childId, testId }),
        searchParams: Promise.resolve({}),
      } as never),
    ),
  );
async function sentTo(action: Promise<unknown>) {
  const error = await action.then(
    () => null,
    (e: { digest?: string }) => e,
  );
  return error?.digest?.split(";")[2] ?? error?.digest ?? null;
}
const missing = { digest: expect.stringContaining("404") };

describe("every subject's own pattern", () => {
  it(
    "makes a whole paper for every exam pattern of Grades 4 to 7, inside the limits",
    async () => {
      const none: string[] = [];
      for (const grade of [4, 5, 6, 7]) {
        const { learner } = await child(grade);
        for (const code of SUBJECTS) {
          for (const { term, covers } of examChoices(learner, code, opts)) {
            const name = `${code} ${grade} T${term}`;
            const b = examBlueprint(code, grade, term)!;
            const id = await startExam(db, learner, code, term, opts);
            if (!id) {
              none.push(name);
              continue;
            }
            const plan = await planOf(id);
            expect(plan.items.length, name).toBeLessThanOrEqual(20);
            expect(plan.items.length, name).toBeGreaterThanOrEqual(10);
            const waiting = plan.items.filter((i) =>
              ["written", "on_paper"].includes(i.written?.memo.format ?? ""),
            );
            expect(waiting.length, name).toBeLessThanOrEqual(8);
            // Every question stands in a part of this pattern, and the parts keep their order.
            const keys = b.sections.map((s) => s.key);
            const order = plan.items.map((i) => keys.indexOf(i.section!));
            expect(Math.min(...order), name).toBeGreaterThanOrEqual(0);
            expect(order, name).toEqual([...order].sort((x, y) => x - y));
            const topics = await db.topic.findMany({
              where: { id: { in: plan.items.map((i) => i.topicId) } },
              select: { term: { select: { number: true } }, subject: { select: { code: true } } },
            });
            for (const t of topics) {
              expect(covers, name).toContain(t.term.number);
              expect(t.subject.code, name).toBe(code);
            }
            // The same question is never asked twice in one paper.
            const shown = plan.items.map((i) => `${i.questionId} ${i.variant?.prompt ?? ""}`);
            expect(new Set(shown).size, name).toBe(shown.length);
            // So opening it changes nothing: the number the start page gave stays true.
            expect(await freshTest(db, learner.id, id), name).toBe(false);
            const row = await db.practiceTest.findUniqueOrThrow({ where: { id } });
            expect(row, name).toMatchObject({
              calendarEventId: null,
              kind: "full",
              blueprintId: b.id,
            });
          }
        }
      }
      // A child takes one home and one additional language: the other two give no paper.
      expect(new Set(none.map((x) => x.split(" ")[0]))).toEqual(new Set(["ENGFAL", "AFRHL"]));
    },
    LONG,
  );
});

describe("the child's own choice, said calmly", () => {
  it("the subject page offers it beside the topics; looking stores nothing", async () => {
    await child();
    const page = await subjectPage("MATH");
    expect(page).toContain('href="/kids/exams/MATH/2"');
    expect(page).toContain('href="/kids/exams/MATH/4"');
    // The topics come first; the exams, only by name, are below them.
    expect(page.indexOf("/kids/exams/MATH/2")).toBeGreaterThan(page.indexOf('type="submit"'));
    expect(page).toContain("You choose the topics.");
    const start = await startPage("MATH", 4);
    // What a child needs to decide comes first; every other fact is there, behind one tap.
    const [first, facts] = start.split('data-testid="exam-facts"');
    expect(first.replace(/<!-- -->/g, "")).toMatch(/20 questions · About \d+ minutes/);
    expect(first).toContain('type="submit"');
    expect(first).toContain("Not now");
    expect(facts).toContain("<summary>What is in this paper?</summary>");
    expect(facts).toMatch(/\d+ marks/);
    expect(facts).toContain("Only if you want to.");
    expect(start).toContain("End-of-year practice exam");
    expect(start).toContain("Questions from the whole year&#x27;s work.");
    expect(start).toContain("Not every topic is in this paper.");
    expect(start).toContain("Your school&#x27;s paper can be different.");
    expect(start).toContain("This one is shorter.");
    expect(start).toContain("Not now");
    expect(start).toContain("not yet teacher-reviewed");
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("the paper that opens is the paper that was described", async () => {
    const { learner } = await child();
    for (const [code, term] of [
      ["MATH", 4],
      ["NST", 2],
      ["ENGHL", 4],
    ] as const) {
      const said = (await examStart(db, learner, code, term, opts))!.paper!;
      const id = (await sentTo(startExamAction(code, term)))!.replace("/kids/test/", "");
      const plan = await planOf(id);
      const row = await db.practiceTest.findUniqueOrThrow({ where: { id } });
      const marks = plan.items.reduce((s, i) => s + (i.written?.memo.marks ?? 1), 0);
      expect(said).toMatchObject({ questions: plan.items.length, marks, minutes: row.minutes });
      expect(said.sections.reduce((s, x) => s + x.marks, 0)).toBe(marks);
    }
  });

  it("opening twice gives the one untouched paper; a begun one is carried on with", async () => {
    const { learner } = await child();
    const id = (await startExam(db, learner, "MATH", 4, opts))!;
    expect(await startExam(db, learner, "MATH", 4, opts)).toBe(id);
    expect(await db.practiceTest.count()).toBe(1);
    const page = await testPage(id);
    expect(page).toContain("End-of-year practice exam");
    expect(page).toContain('data-testid="exam-section"');
    // Never "just like the real test": the pattern is a draft.
    expect(page).toContain("There are no hints. You see your marks at the end.");
    expect(page).not.toContain("real test");
    await answer(learner, id, 0);
    expect((await testView(db, learner.id, id))!.index).toBe(1);
    const start = await startPage("MATH", 4);
    expect(start).toContain(`href="/kids/test/${id}"`);
    expect(start).toContain("Carry on: 1 of 20 answered");
    expect(start).toContain("Or open a new one");
    expect(await renderPage(ExamCentrePage())).toContain("End-of-year practice exam");
    // Another child has nothing to carry on with, and cannot open this paper.
    const other = await child();
    expect((await examStart(db, other.learner, "MATH", 4, opts))!.carryOn).toBeNull();
    expect(await testView(db, other.learner.id, id)).toBeNull();
  });

  it("in Afrikaans for an Afrikaans child", async () => {
    await child(6, "af");
    expect(await subjectPage("MATH")).toContain("Oefenvraestelle");
    const start = await startPage("MATH", 2);
    expect(start).toContain("Junie-oefeneksamen");
    expect(start).toContain("Vat jou tyd.");
  });

  it("June maths: parts whose work comes later in the year are said, not called missing", async () => {
    const { learner } = await child();
    const paper = (await examStart(db, learner, "MATH", 2, opts))!.paper!;
    expect(paper.missingSections).toEqual([]);
    expect(paper.otherTermSections).toContain("Measurement");
    expect(paper.sections.map((x) => x.title)).not.toContain("Measurement");
    expect(await startPage("MATH", 2)).toContain("Not in this work: ");
  });

  it("no exam pattern, a made-up term or subject: no paper", async () => {
    const { learner } = await child(4);
    expect(examChoices(learner, "SSG", opts)).toEqual([]);
    expect(await examStart(db, learner, "SSG", 4, opts)).toBeNull();
    expect(await startPage("SSG", 4)).toContain("You can still choose topics.");
    await expect(startPage("MATH", 9)).rejects.toMatchObject(missing);
    await expect(startPage("NOPE", 4)).rejects.toMatchObject(missing);
    expect(await startExam(db, learner, "MATH", 1.5, opts)).toBeNull();
    expect(await db.practiceTest.count()).toBe(0);
  });
});

describe("who gets no practice exam", () => {
  it("Grades 1 to 3: none, whatever is sent", async () => {
    const { learner } = await child(3);
    expect(examChoices(learner, "MATH", opts)).toEqual([]);
    expect(await startExam(db, learner, "MATH", 4, opts)).toBeNull();
    expect(await sentTo(startPage("MATH", 4))).toBe("/kids/subjects/MATH");
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("switch off: no choice, no page, no paper", async () => {
    const { learner } = await child();
    setUp(false);
    await expect(startPage("MATH", 4)).rejects.toMatchObject(missing);
    await expect(startExamAction("MATH", 4)).rejects.toMatchObject(missing);
    expect(examChoices(learner, "MATH", opts)).toEqual([]);
    expect(await startExam(db, learner, "MATH", 4, opts)).toBeNull();
    expect(await db.practiceTest.count()).toBe(0);
  });

  it("drafts not allowed: the draft patterns are not used", async () => {
    const { learner } = await child();
    setUp(true, false);
    const strict = { allowDraftContent: false };
    await expect(startPage("MATH", 4)).rejects.toMatchObject(missing);
    expect(examChoices(learner, "MATH", strict)).toEqual([]);
    expect(await startExam(db, learner, "MATH", 4, strict)).toBeNull();
    expect(await db.practiceTest.count()).toBe(0);
  });
});

describe("a child who changes grade or language", () => {
  const now = async (parentId: string, childId: string, data: object) => {
    await db.learnerProfile.update({ where: { id: childId }, data });
    const learner = await getChild(db, parentId, childId);
    state.learner = learner;
    return learner;
  };
  it("gets this grade's paper, never last year's, opened or begun", async () => {
    const { learner, childId, parentId } = await child(6);
    const begun = (await startExam(db, learner, "MATH", 4, opts))!;
    await answer(learner, begun, 0);
    const untouched = (await startExam(db, learner, "MATH", 4, opts))!;
    expect(untouched).not.toBe(begun);
    expect((await examStart(db, learner, "MATH", 4, opts))!.carryOn!.testId).toBe(begun);
    const seven = await now(parentId, childId, { gradeNumber: 7 });
    expect((await examStart(db, seven, "MATH", 4, opts))!.carryOn).toBeNull();
    expect((await examCentre(db, seven, opts)).carryOn).toEqual([]);
    const paper = (await startExam(db, seven, "MATH", 4, opts))!;
    expect([begun, untouched]).not.toContain(paper);
    expect((await planOf(paper)).blueprint!.id).toBe("MATH-G7-EXAM");
  });
  it("gets an untouched paper in the language of now; a begun one stays as it was", async () => {
    const { learner, childId, parentId } = await child(6);
    const begun = (await startExam(db, learner, "MATH", 4, opts))!;
    await answer(learner, begun, 0);
    const untouched = (await startExam(db, learner, "MATH", 4, opts))!;
    const af = await now(parentId, childId, { language: "af" });
    const paper = (await startExam(db, af, "MATH", 4, opts))!;
    expect(paper).not.toBe(untouched);
    expect((await planOf(paper)).language).toBe("af");
    expect((await examStart(db, af, "MATH", 4, opts))!.carryOn!.testId).toBe(begun);
  });
});

describe("the Brain's rests", () => {
  it("leaves a resting topic out without a reason; an open paper with it is not offered", async () => {
    const { learner, childId } = await child();
    // Several begun papers, so that one surely asks the topic that is going to rest.
    const papers: string[] = [];
    for (let i = 0; i < 6; i++) {
      papers.push((await startExam(db, learner, "MATH", 4, opts))!);
      await answer(learner, papers[i], 0);
    }
    expect((await examStart(db, learner, "MATH", 4, opts))!.carryOn).not.toBeNull();
    const { topicId } = await referredJourney(db, childId, new Date());
    const had: string[] = [];
    for (const id of papers)
      if ((await planOf(id)).items.some((i) => i.topicId === topicId)) had.push(id);
    expect(had.length).toBeGreaterThan(0);
    await db.practiceTest.deleteMany({ where: { id: { in: papers, notIn: had } } });
    const start = (await examStart(db, learner, "MATH", 4, opts))!;
    expect(start.paper!.leftOut).toBe(true);
    expect(start.carryOn).toBeNull();
    const after = (await startExam(db, learner, "MATH", 4, opts))!;
    expect(papers).not.toContain(after);
    const plan = await planOf(after);
    expect(plan.items.some((i) => i.topicId === topicId)).toBe(false);
    expect(plan.missingTopicIds).not.toContain(topicId);
    expect(await startPage("MATH", 4)).toContain("Some work is left out for now.");
  });
});

describe("after the paper", () => {
  it("another one asks new questions first and is honest when there are too few", async () => {
    const { learner } = await child();
    const code = "NST";
    const first = (await startExam(db, learner, code, 4, opts))!;
    const met = new Set((await planOf(first)).items.map((i) => i.questionId));
    await finish(learner, first);
    // The child is sent to the calm start page or a new paper, never the same one.
    const said = (await examStart(db, learner, code, 4, opts))!.paper!;
    const second = (await sentTo(anotherChosenTestAction(first)))!.replace("/kids/test/", "");
    expect(second).not.toBe(first);
    const again = (await planOf(second)).items.filter((i) => met.has(i.questionId)).length;
    expect(again).toBe(0);
    expect(said.metBefore).toBe(0);
    // Use the bank up: the start page then says how many are not new, and the count is right.
    const topics = (await examTopics(db, learner, code, opts))!.terms.flatMap((t) => t.topics);
    const questions = await db.question.findMany({
      where: { objective: { topicId: { in: topics.map((t) => t.id) } }, source: "authored" },
      select: { id: true },
    });
    const test = await db.practiceTest.findUniqueOrThrow({
      where: { id: first },
    });
    const seen = await db.practiceTestAnswer.findFirstOrThrow({
      where: { practiceTestId: first },
    });
    // The table holds at most 100 answers per test, so they are spread over a few.
    for (let from = 0; from < questions.length; from += 90)
      await db.practiceTest.create({
        data: {
          ...test,
          id: undefined,
          plan: { ...(test.plan as object), paper: undefined },
          answers: {
            create: questions.slice(from, from + 90).map((q, k) => ({
              ...seen,
              practiceTestId: undefined,
              shown: seen.shown as object,
              pointsTicked: undefined,
              questionId: q.id,
              questionIndex: k,
            })),
          },
        } as never,
      });
    await db.practiceTest.delete({ where: { id: second } });
    const worn = (await examStart(db, learner, code, 4, opts))!.paper!;
    expect(worn.metBefore).toBe(worn.questions);
    expect(await startPage(code, 4)).toContain(`You have seen ${worn.metBefore} of these`);
  });

  it("says which parts are on paper without calling it the real test, and marks once", async () => {
    const { learner } = await child();
    const words = "The draft pattern we follow also has parts on paper.";
    const start = await startPage("SSH", 4);
    expect(start).toContain(words);
    const id = (await startExam(db, learner, "SSH", 4, opts))!;
    const { items } = await planOf(id);
    for (const [i, item] of items.entries()) {
      // A written question says its marks beside the answer; a tap question beside its part.
      const line = (await testPage(id)).match(/data-testid="exam-section">(.*?)<\/p>/)![1];
      expect(/\d+ marks?$/.test(line), line).toBe(!item.written);
      await answer(learner, id, i);
    }
    expect(items.some((i) => i.written) && items.some((i) => !i.written)).toBe(true);
    const result = await testPage(id);
    expect(result).toContain(words);
    for (const html of [start, result]) expect(html).not.toContain("real test");
  });

  it("a controlled test is called that everywhere, never an exam (#102)", async () => {
    const { learner, childId } = await child();
    const name = "Practice for the end-of-year controlled test";
    expect(await subjectPage("SSH")).toContain(name);
    expect(await startPage("SSH", 4)).toContain(name);
    const id = (await startExam(db, learner, "SSH", 4, opts))!;
    expect(await testPage(id)).toContain(name);
    await answer(learner, id, 0);
    const shown = [await renderPage(ExamCentrePage()), await startPage("SSH", 4)];
    const { items } = await planOf(id);
    for (let i = 1; i < items.length; i++) await answer(learner, id, i);
    shown.push(await testPage(id), await reportPage(childId, id));
    for (const html of shown) {
      expect(html).toContain(name);
      expect(html).not.toContain("practice exam");
    }
    // Mathematics in the same grade has an examination.
    expect(await subjectPage("MATH")).toContain("End-of-year practice exam");
  });

  it("says no comparison with another paper, on either side, and concludes nothing", async () => {
    const { learner, childId, parentId } = await child();
    const topics = (await examTopics(db, learner, "MATH", opts))!.terms.flatMap((t) => t.topics);
    const scope = { subjectCode: "MATH", topicIds: [topics[0].id] };
    const plain = (await startChosenTest(db, learner, scope, opts))!;
    await finish(learner, plain);
    const brain = async () => [
      await db.mastery.findMany({ where: { learnerProfileId: childId } }),
      await db.attempt.count({ where: { learnerProfileId: childId } }),
    ];
    const before = await brain();
    const exam = (await startExam(db, learner, "MATH", 4, opts))!;
    await finish(learner, exam, false);
    expect(await brain()).toEqual(before);
    expect((await testResult(db, learner.id, exam))!.previous).toBeNull();
    const second = (await startChosenTest(db, learner, scope, opts))!;
    await finish(learner, second);
    // The last ordinary test, never the practice exam between them.
    expect((await testResult(db, learner.id, second))!.previous).toMatchObject({
      marksAwarded: (await testResult(db, learner.id, plain))!.marksAwarded,
    });
    const result = await testPage(exam);
    expect(result).toContain('href="/kids/exams/MATH/4"');
    expect(result).toContain("Another practice paper");
    // The parent's side-by-side marks hold ordinary tests only.
    const p = await parentProgress(db, parentId, childId, {
      language: "en",
      allowDraftContent: true,
      now: new Date(),
    } as never);
    expect(p.tests.map((t) => t.id).sort()).toEqual([plain, second].sort());
  });

  it("the parent sees the parts, what it is not, and the thinking levels only as a draft", async () => {
    const { learner, childId, parentId } = await child();
    const exam = (await startExam(db, learner, "MATH", 4, opts))!;
    await finish(learner, exam, false);
    const html = await reportPage(childId, exam);
    expect(html).toContain("End-of-year practice exam");
    expect(html).toContain("does not predict the school&#x27;s own paper");
    expect(html).toContain("should not be compared");
    expect(html).toContain("Marks per part");
    expect(html).toContain("Kinds of thinking (draft)");
    expect(html).toContain("No teacher has checked them yet.");
    expect(html).toMatch(/Knowledge: \d+ of 20 marks \(the pattern asks for about 5 of 20\)/);
    expect(html.split('data-testid="exam-report"')[1].split("</section>")[0]).not.toContain("%");
    expect(html).toContain("Topics of these terms that were not asked in this paper:");
    // Low marks on this paper give no "work on next" list.
    expect(html).not.toContain('id="work-on"');
    const list = await renderPage(
      page(
        TestsPage({
          params: Promise.resolve({ childId }),
          searchParams: Promise.resolve({}),
        } as never),
      ),
    );
    expect(list).toContain("End-of-year practice exam");
    state.language = "af";
    expect(await reportPage(childId, exam)).toContain("Soorte denke (konsep)");
    state.language = undefined;
    setUp(true, false);
    expect(await reportPage(childId, exam)).not.toContain('data-testid="thinking-mix"');
    // Another family gets nothing.
    const other = await child();
    state.parentId = other.parentId;
    await expect(reportPage(childId, exam)).rejects.toMatchObject(missing);
    expect(parentId).not.toBe(other.parentId);
  });

  it("names every topic of the year for the parent: asked, not asked or without questions", async () => {
    const { learner, childId, parentId } = await child();
    const exam = (await startExam(db, learner, "MATH", 4, opts))!;
    const { items, paper, missingTopicIds } = await planOf(exam);
    const asked = new Set(items.map((i) => i.topicId));
    expect(paper!.notAskedTopicIds.length).toBeGreaterThan(0);
    for (const id of paper!.notAskedTopicIds) expect(asked).not.toContain(id);
    const all = (await examTopics(db, learner, "MATH", opts))!.terms.flatMap((t) => t.topics);
    const named = [...asked, ...paper!.notAskedTopicIds, ...missingTopicIds];
    for (const t of all) expect(named, t.title).toContain(t.id);
    const report = (await practiceTestReport(db, parentId, childId, exam, opts))!;
    expect(report.exam!.notAsked).toHaveLength(paper!.notAskedTopicIds.length);
    expect(report.exam!.notAsked).not.toContain("");
  });

  it("a topic with no questions is named, to the child and the parent, never as ticked", async () => {
    const { learner, childId } = await child();
    const first = (await planOf((await startExam(db, learner, "NST", 4, opts))!)).items[0].topicId;
    await db.practiceTest.deleteMany();
    const questions = await db.question.findMany({
      where: { objective: { topicId: first } },
      select: { id: true, status: true },
    });
    const { title } = await db.topic.findUniqueOrThrow({ where: { id: first } });
    const ids = questions.map((q) => q.id);
    await db.question.updateMany({ where: { id: { in: ids } }, data: { status: "retired" } });
    try {
      expect((await examStart(db, learner, "NST", 4, opts))!.paper!.missingTopics).toContain(title);
      expect(await startPage("NST", 4)).toContain("These topics have no questions in the app yet:");
      const exam = (await startExam(db, learner, "NST", 4, opts))!;
      expect((await planOf(exam)).paper!.notAskedTopicIds).not.toContain(first);
      const html = await reportPage(childId, exam);
      expect(html).toContain("These topics have no questions in the app yet (revise");
      expect(html).not.toContain("ticked topics");
    } finally {
      for (const status of new Set(questions.map((q) => q.status)))
        await db.question.updateMany({
          where: { id: { in: questions.filter((q) => q.status === status).map((q) => q.id) } },
          data: { status },
        });
    }
  });

  it("one wrong tap in an exam names no kind of mistake; an ordinary test still does", async () => {
    const { learner, childId, parentId } = await child();
    const [topic] = (await examTopics(db, learner, "NST", opts))!.terms.flatMap((t) => t.topics);
    const exam = (await startExam(db, learner, "NST", 4, opts))!;
    const plain = (await startChosenTest(
      db,
      learner,
      { subjectCode: "NST", topicIds: [topic.id] },
      opts,
    ))!;
    for (const id of [exam, plain]) {
      await finish(learner, id, false);
      await db.practiceTestAnswer.updateMany({
        where: { practiceTestId: id, questionIndex: 0 },
        data: { misconceptionCode: "SOME_MIX_UP" },
      });
    }
    const mixUps = async (id: string) =>
      (await practiceTestReport(db, parentId, childId, id, opts))!.mixUps;
    expect(await mixUps(exam)).toEqual([]);
    expect(await reportPage(childId, exam)).not.toContain('id="mix-ups"');
    expect((await mixUps(plain)).length).toBeGreaterThan(0);
    expect(await reportPage(childId, plain)).toContain('id="mix-ups"');
  });

  it("follows the pattern's thinking mix as far as the questions allow", async () => {
    const { learner } = await child(7);
    const id = (await startExam(db, learner, "MATH", 4, opts))!;
    const plan = await planOf(id);
    const { draftThinkingMix } = await import("./thinking-mix");
    const mix = (await draftThinkingMix(
      db,
      plan.blueprint!.id,
      plan.items.map((i) => ({ questionId: i.questionId, marks: 1 })),
    ))!;
    expect(mix.total).toBe(20);
    // At least knowledge and routine are both there, and neither is the whole paper.
    expect(mix.levels[0].marks).toBeGreaterThan(0);
    expect(mix.levels[1].marks).toBeGreaterThan(0);
    expect(mix.levels[0].marks).toBeLessThan(mix.total);
  });
});
