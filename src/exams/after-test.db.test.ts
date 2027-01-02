/**
 * After a practice test (LE4.09, LE4.16, LE4.17, LE4.23), with a real database and made-up
 * children: the child's result page says calmly what went well, offers the planner's own next step
 * for a topic that did not go so well, names a topic the test could not ask about, and says when
 * questions were not new. The parent's page says the last two as well. Nothing is stored, marked
 * or concluded here. Everything new only with the intelligent homepage switch.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
  parentId: "",
  /** The parent's kept language (LE8.25). */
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

import TestListPage from "@/app/account/children/[childId]/tests/page";
import TestReportPage from "@/app/account/children/[childId]/tests/[testId]/page";
import TestPage from "@/app/kids/test/[testId]/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { homeEn } from "@/i18n/home-en";
import { parentWords } from "@/i18n/parent";
import { dashboardWords } from "@/i18n/parent/dashboard-v1";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { plannerFacts } from "@/learning/planner/facts";
import { childView } from "@/learning/planner/view";
import { plan } from "@/learning/planner/plan";
import { startTestCheck } from "@/learning/planner/test-check";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { seededRng } from "@/practice/numbers";
import { parentProgress } from "@/dashboard/parent-progress";
import { WRITTEN_DB_TYPES } from "@/questions/written";
import { examTopics } from "./centre";
import {
  inTests,
  scriptedTestAnswer,
  startChosenTest,
  submitTestAnswer,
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
async function child(language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `after-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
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
  state.parentId = parent.id;
  return { parentId: parent.id, childId: c.id, learner };
}
type Learner = Awaited<ReturnType<typeof child>>["learner"];
type StoredPlan = { items: { questionId: string; topicId: string }[]; missingTopicIds: string[] };

const topicsOf = async (learner: Learner) =>
  (await examTopics(db, learner, "MATH", opts))!.terms.flatMap((t) => t.topics);
const planOf = async (testId: string) =>
  (await db.practiceTest.findUniqueOrThrow({ where: { id: testId } }))
    .plan as unknown as StoredPlan;
const start = async (learner: Learner, topicIds: string[], seed = 7, subjectCode = "MATH") =>
  (await startChosenTest(
    db,
    learner,
    { subjectCode, topicIds },
    { ...opts, rng: seededRng(seed) },
  ))!;
/** Sit the test; `right` says which topics are answered right. */
async function finish(learner: Learner, testId: string, right: (topicId: string) => boolean) {
  const { items } = await planOf(testId);
  for (const [i, item] of items.entries()) {
    const answer = await scriptedTestAnswer(db, testId, i, right(item.topicId));
    expect((await submitTestAnswer(db, learner.id, { testId, index: i, answer })).ok).toBe(true);
  }
  // Written answers a parent still has to check would hide the result: give or take the marks.
  for (const a of await db.practiceTestAnswer.findMany({
    where: { practiceTestId: testId, markedBy: "waiting" },
  }))
    await db.practiceTestAnswer.update({
      where: {
        practiceTestId_questionIndex: { practiceTestId: testId, questionIndex: a.questionIndex },
      },
      data: {
        markedBy: "parent",
        marksAwarded: right(a.topicId) ? a.marks : 0,
        isCorrect: right(a.topicId),
      },
    });
}
const childPage = (testId: string) =>
  renderPage(TestPage({ params: Promise.resolve({ testId }) } as never));
const parentPage = (childId: string, testId: string) => {
  const page = TestReportPage({
    params: Promise.resolve({ childId, testId }),
    searchParams: Promise.resolve({}),
  } as never) as unknown as { props: { children: never } };
  return renderPage(page.props.children);
};
/** One marked part of a page, as plain text (undefined: not there). */
const part = (html: string, id: string) =>
  html
    .split(`data-testid="${id}"`)[1]
    ?.split(/<\/(?:p|section|div)>/)[0]
    .replace(/^[^>]*>/, "")
    .replace(/<[^>]+>/g, "");
const nextLink = (html: string) =>
  html.split('data-testid="next-step"')[1]?.match(/href="\/kids\/topics\/([^"]+)"/)?.[1];
const CALM = /weak|struggl|fail|bad|poor|behind|diagnos|master|%/i;

/** Every question of a practice round answered alone and right. */
async function answerRound(id: string, learnerProfileId: string) {
  const { items } = (await db.practiceSession.findUniqueOrThrow({ where: { id } }))
    .plan as unknown as { items: { questionId: string; objectiveId: string }[] };
  await db.attempt.createMany({
    data: items.map((x, questionIndex) => ({
      practiceSessionId: id,
      learnerProfileId,
      objectiveId: x.objectiveId,
      questionId: x.questionId,
      questionIndex,
      shown: { prompt: `${id}-${questionIndex}` },
      answerGiven: "1",
      isCorrect: true,
    })),
  });
  await db.practiceSession.update({
    where: { id },
    data: { completedAt: new Date(), questionCount: items.length, correctCount: items.length },
  });
}

describe("the child's result page", () => {
  it("says what went well, and offers a step on the topic that did not", async () => {
    const f = await child();
    const [a, b] = await topicsOf(f.learner);
    // The class topic would come first on its own: the other topic is the one with wrong answers.
    await setClassTopic(db, f.childId, b.id, learnerOptions(f.learner, true));
    const facts = await plannerFacts(db, f.parentId, f.childId, opts);
    const view = childView(plan(facts, "subject", "MATH"));
    const eligible = [view.invitation!, ...view.choices].map((s) => s.topicId);
    expect(eligible[0]).toBe(b.id);
    // A topic the planner itself has on offer, and not first.
    const missed = eligible.find((id) => id !== b.id) ?? a.id;
    const id = await start(f.learner, [missed, b.id]);
    await finish(f.learner, id, (t) => t === b.id);
    const html = await childPage(id);
    expect(part(html, "went-well")).toContain("You got everything right on:");
    expect(eligible).toContain(missed);
    expect(nextLink(html)).toBe(missed);
    expect(part(html, "not-yet")).toContain("One test does not show everything.");
    for (const p of ["went-well", "not-yet"]) expect(part(html, p)).not.toMatch(CALM);
  });

  it("everything right: nothing said about anything missing", async () => {
    const f = await child();
    const [a, b] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id, b.id]);
    await finish(f.learner, id, () => true);
    const html = await childPage(id);
    expect(part(html, "went-well")).toContain("You got everything right on:");
    expect(part(html, "not-yet")).toBeUndefined();
  });

  it("nothing right: only what is true, and still kind", async () => {
    const f = await child("af");
    const [a] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id]);
    await finish(f.learner, id, () => false);
    const html = await childPage(id);
    expect(part(html, "went-well")).toBe("Jy het die hele toets sonder wenke gedoen.");
  });

  it("a mark never lifts a rest: teaching a skill the Brain rests is not offered", async () => {
    const f = await child();
    const [a] = await topicsOf(f.learner);
    const topic = await db.topic.findFirstOrThrow({
      where: { code: "G6-T2-05", curriculumVersion: { isActive: true } },
    });
    // The test was sat first; the request for a grown-up came after it.
    const id = await start(f.learner, [topic.id, a.id]);
    await finish(f.learner, id, (t) => t !== topic.id);
    const { topicId, skillId } = await referredJourney(db, f.childId, new Date());
    expect(topicId).toBe(topic.id);
    await setClassTopic(db, f.childId, topicId, learnerOptions(f.learner, true));
    const step = plan(await plannerFacts(db, f.parentId, f.childId, opts), "subject", "MATH");
    expect(step.excluded).toContainEqual(
      expect.objectContaining({
        why: "resting",
        candidate: expect.objectContaining({ topicId, skillId, purpose: "teach" }),
      }),
    );
    const html = await childPage(id);
    const offer = [step.primary!, ...step.alternatives].find((c) => c.topicId === topicId)!;
    expect(offer.purpose).not.toBe("teach");
    expect(nextLink(html)).toBe(topicId);
    expect(html.split('data-testid="next-step"')[1]).toContain(
      homeEn.invitation[offer.purpose].action.replace("'", "&#x27;"),
    );
    expect(html).not.toMatch(/rest(s|ing)\b|paused|grown-up/i);
  });

  it("a topic the planner has no step on is not pointed at, whatever its marks", async () => {
    const f = await child();
    const all = await topicsOf(f.learner);
    const view = childView(
      plan(await plannerFacts(db, f.parentId, f.childId, opts), "subject", "MATH"),
    );
    const offered = [view.invitation!, ...view.choices].map((s) => s.topicId);
    const missed = all.find((t) => !offered.includes(t.id))!;
    const id = await start(f.learner, [missed.id, offered[0]]);
    await finish(f.learner, id, (t) => t !== missed.id);
    // Since #176 (E3) the planner does have a step on it: a few new questions on what was missed.
    expect(nextLink(await childPage(id))).toBe(missed.id);
    // Those were answered since, all right: no step on it is left, and the page points elsewhere.
    for (let n = 0, round; (round = await startTestCheck(db, f.learner, missed.id, opts)); n++) {
      expect(n).toBeLessThan(10);
      await answerRound(round, f.childId);
    }
    const html = await childPage(id);
    expect(nextLink(html)).toBe(offered[0]);
    expect(part(html, "not-yet")).toBeUndefined();
  });

  it("switch off: the page is as it was", async () => {
    const f = await child();
    const [a, b] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id, b.id]);
    await finish(f.learner, id, (t) => t === a.id);
    switchTo(false);
    const html = await childPage(id);
    for (const p of ["went-well", "not-yet", "met-before", "not-asked"])
      expect(part(html, p)).toBeUndefined();
  });

  it("never opens for another family's child", async () => {
    const f = await child();
    const [a] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id]);
    await finish(f.learner, id, () => true);
    await child();
    await expect(childPage(id)).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});

describe("a topic the test could not ask about", () => {
  /** A Mathematics topic of this grade with no question that may be in a test. */
  async function withGap() {
    const f = await child();
    const [a, b] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id]);
    const row = await db.practiceTest.findUniqueOrThrow({ where: { id } });
    // The stored plan, as buildTest writes it for a ticked topic with no questions yet.
    await db.practiceTest.update({
      where: { id },
      data: { plan: { ...(row.plan as object), missingTopicIds: [b.id] } },
    });
    await finish(f.learner, id, () => true);
    const title = (await db.topic.findUniqueOrThrow({ where: { id: b.id } })).title;
    return { ...f, id, title };
  }

  it("is told plainly to the child and to the parent", async () => {
    const f = await withGap();
    const html = await childPage(f.id);
    expect(part(html, "not-asked")).toContain("This test had no questions on:");
    expect(part(html, "not-asked")!.toLowerCase()).toContain(f.title.toLowerCase().slice(0, 8));
    const page = await parentPage(f.childId, f.id);
    expect(page).toContain("have no questions in the app yet");
    expect(page).toContain(f.title.replace(/&/g, "&amp;"));
  });

  it("and nothing is said when every topic was asked", async () => {
    const f = await child();
    const [a] = await topicsOf(f.learner);
    const id = await start(f.learner, [a.id]);
    await finish(f.learner, id, () => true);
    expect(part(await childPage(id), "not-asked")).toBeUndefined();
    expect(await parentPage(f.childId, id)).not.toContain("have no questions in the app yet");
  });
});

describe("fresh papers", () => {
  /** A topic with hand-written questions only, and more of them than one test needs. */
  async function bank(learner: Learner) {
    for (const { code } of await db.subject.findMany({ orderBy: { code: "asc" } })) {
      const data = await examTopics(db, learner, code, opts);
      for (const t of data?.terms.flatMap((x) => x.topics) ?? []) {
        const all = await db.question.findMany({
          where: { objective: { topicId: t.id } },
          select: { id: true, content: true, objectiveId: true, source: true },
        });
        const list = all.filter((q) => inTests(q.content));
        if (all.every((q) => q.source === "authored") && list.length >= 40)
          return { code, topicId: t.id, list };
      }
    }
    throw new Error("no topic with enough question-bank questions");
  }

  it("a question met as the second question after help also counts as met", async () => {
    const f = await child();
    const { code, topicId, list } = await bank(f.learner);
    const first = await start(f.learner, [topicId], 7, code);
    const asked = (await planOf(first)).items.map((i) => i.questionId);
    await db.practiceTest.deleteMany();
    // This child met those very questions as "twins" after help in practice, never as a question.
    const other = list.find((q) => !asked.includes(q.id))!;
    const s = await db.practiceSession.create({
      data: { learnerProfileId: f.childId, topicId },
    });
    for (const [i, questionId] of asked.entries()) {
      const a = await db.attempt.create({
        data: {
          practiceSessionId: s.id,
          learnerProfileId: f.childId,
          objectiveId: other.objectiveId,
          questionId: other.id,
          questionIndex: i,
          shown: { prompt: "?" },
          answerGiven: "1",
          isCorrect: false,
          timeTakenMs: 1000,
        },
      });
      await db.helpTry.create({
        data: {
          attemptId: a.id,
          learnerProfileId: f.childId,
          step: "twin",
          help: "example",
          questionId,
          shown: { prompt: "?" },
          answerGiven: "1",
          isCorrect: true,
        },
      });
    }
    // The same seed picked exactly those questions before.
    const again = (await planOf(await start(f.learner, [topicId], 7, code))).items.map(
      (i) => i.questionId,
    );
    expect(again.length).toBe(asked.length);
    expect(again.filter((id) => asked.includes(id)).length).toBeLessThan(asked.length / 2);
    // Control: another child, who met nothing, gets the first test's questions again.
    const g = await child();
    const theirs = (await planOf(await start(g.learner, [topicId], 7, code))).items.map(
      (i) => i.questionId,
    );
    expect(theirs).toEqual(asked);
  });

  it("says so, to child and parent, when questions were not new; the mark stays the mark", async () => {
    const f = await child();
    const { code, topicId } = await bank(f.learner);
    const first = await start(f.learner, [topicId], 7, code);
    await finish(f.learner, first, () => true);
    expect(part(await childPage(first), "met-before")).toBeUndefined();
    expect(part(await parentPage(f.childId, first), "met-before")).toBeUndefined();
    // Sit tests until the question bank runs out of new ones.
    let id = first;
    for (let n = 0; n < 8 && !part(await childPage(id), "met-before"); n++) {
      id = await start(f.learner, [topicId], 20 + n, code);
      await finish(f.learner, id, () => true);
    }
    const html = await childPage(id);
    expect(part(html, "met-before")).toMatch(/^You had seen \d+ of these questions before\.$/);
    expect(part(await parentPage(f.childId, id), "met-before")).toMatch(
      /^\d+ of these questions (was|were) not new to Lindi/,
    );
    // LE8.25: the same report in the parent's own language, whatever the child's is.
    state.language = "af";
    const af = await parentPage(f.childId, id);
    state.language = undefined;
    expect(part(af, "met-before")).toMatch(/^Lindi het \d+ van hierdie vrae al voorheen gesien/);
    const own = parentWords("af").report;
    for (const w of [own.perTopic, own.every, "Lindi se antwoord:"]) expect(af).toContain(w);
    for (const w of ["Marks per topic", "Every answer", "right answer:", "Delete this"])
      expect(af).not.toContain(w);
    const view = (await testView(db, f.childId, id))!;
    expect((await db.practiceTest.findUniqueOrThrow({ where: { id } })).questionCount).toBe(
      view.total,
    );
  });

  it("marks are 'so far' while an answer waits, on the report, the list and the dashboard alike (FD-0139)", async () => {
    const f = await child();
    const topics = await db.topic.findMany({
      where: {
        subject: { code: "NST" },
        grade: { number: 6 },
        curriculumVersion: { isActive: true },
        objectives: { some: { questions: { some: { type: { in: WRITTEN_DB_TYPES } } } } },
      },
      orderBy: { code: "asc" },
      take: 4,
    });
    const id = await start(
      f.learner,
      topics.map((t) => t.id),
      13,
      "NST",
    );
    await finish(f.learner, id, () => true);
    const written = (
      await db.practiceTestAnswer.findMany({
        where: { practiceTestId: id, markedBy: "parent" },
        orderBy: { questionIndex: "asc" },
      })
    ).slice(0, 2);
    expect(written).toHaveLength(2);
    const set = (a: (typeof written)[number], data: object) =>
      db.practiceTestAnswer.update({
        where: {
          practiceTestId_questionIndex: { practiceTestId: id, questionIndex: a.questionIndex },
        },
        data,
      });
    const cardOf = (html: string, a: (typeof written)[number]) =>
      html.split(`id="answer-${a.questionIndex + 1}"`)[1].split("</li><li")[0];

    // A written answer without marks: a good answer stands in sight, not behind the fold.
    await set(written[1], { marksAwarded: 0, isCorrect: false });
    const wrong = cardOf(await parentPage(f.childId, id), written[1]);
    const before = wrong.split("<details")[0];
    expect(before).toContain(parentWords("en").report.good);
    expect(before).not.toContain("Right answer");

    await set(written[0], { markedBy: "waiting", marksAwarded: null, isCorrect: false });
    await db.practiceTest.update({ where: { id }, data: { waitingCount: 1 } });
    const answers = await db.practiceTestAnswer.findMany({ where: { practiceTestId: id } });
    const marked = answers.filter((a) => a.markedBy !== "waiting");
    const got = marked.reduce((s, a) => s + (a.marksAwarded ?? 0), 0);
    const of = marked.reduce((s, a) => s + a.marks, 0);
    const progress = await parentProgress(db, f.parentId, f.childId, {
      ...opts,
      language: "en",
      teachingEngine: false,
    });
    expect(progress.finished).toMatchObject([{ waiting: 1, marks: got, of }]);
    for (const language of ["en", "af"] as const) {
      state.language = language;
      const sentence = dashboardWords(language).finishedSoFar(got, of);
      expect(await parentPage(f.childId, id)).toContain(sentence);
      const list = TestListPage({
        params: Promise.resolve({ childId: f.childId }),
        searchParams: Promise.resolve({}),
      } as never) as unknown as { props: { children: never } };
      expect(await renderPage(list.props.children)).toContain(sentence);
    }
    state.language = undefined;
    // While it waits it has no "good answer" in sight before the parent opens the guide.
    const waits = cardOf(await parentPage(f.childId, id), written[0]);
    expect(waits.split("<details")[0]).not.toContain(parentWords("en").report.good);
  });
});
