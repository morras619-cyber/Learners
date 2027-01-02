/**
 * Night review, 26 December 2026, item 1: a child is never led to a page with nothing to do. With
 * the real curriculum and made-up children, for every grade group: the list check says the same as
 * the topic page's own two questions, and no page offers a topic that fails it.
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

import { renderPage } from "@/app/kids/__fixtures__/render-page";
import SubjectPage from "@/app/kids/subjects/[code]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { topicContent } from "@/diagnosis/checkup";
import { childPageWordsFor } from "@/i18n/child-pages";
import { plannerFacts } from "@/learning/planner/facts";
import { addDays, createEvent, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { mobileSubject } from "@/lib/mobile-curriculum";
import { hasPracticeQuestions } from "./session";
import { topicsWithWork } from "./topics-with-work";

const db = testDb();
state.db = db;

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
async function child(gradeNumber: number, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `work-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "owl",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const { device } = await createFamilyDevice(db, parent.id);
  const learner = (await getChild(db, parent.id, c.id))!;
  state.learner = learner;
  state.deviceId = device.id;
  return { parentId: parent.id, childId: c.id, learner };
}
type Learner = Awaited<ReturnType<typeof child>>["learner"];

/** Every subject of this child with its topics, as the pages list them. */
async function subjects(learner: Learner) {
  const opts = learnerOptions(learner, true);
  const { subjects } = await subjectsForGrade(db, opts);
  return Promise.all(
    subjects.map(async (s) => ({
      code: s.code,
      topics: (await topicsForSubject(db, s.code, opts))!.terms.flatMap((t) => t.topics),
    })),
  );
}
const subjectPage = (code: string) =>
  renderPage(SubjectPage({ params: Promise.resolve({ code }), searchParams: Promise.resolve({}) }));
const topicPage = (topicId: string) =>
  renderPage(
    TopicPage({ params: Promise.resolve({ topicId }), searchParams: Promise.resolve({}) } as never),
  );
const links = (html: string) =>
  [...html.matchAll(/href="\/kids\/topics\/([0-9a-f-]{36})/g)].map((m) => m[1]);
const workOf = (learner: Learner, topics: { id: string }[]) =>
  topicsWithWork(
    db,
    learner,
    topics.map((t) => t.id),
    true,
  );
/** A maths-less gap: a subject with a topic that has nothing to do, and that topic. */
async function emptyTopic(learner: Learner) {
  for (const s of await subjects(learner)) {
    const work = await workOf(learner, s.topics);
    const dead = s.topics.find((t) => !work.has(t.id));
    if (dead) return { code: s.code, topic: dead, work };
  }
  throw new Error("every topic has work now: this test needs another example");
}

describe.each([
  [2, "af"],
  [5, "en"],
  [7, "en"],
] as const)("Grade %i, %s", (grade, language) => {
  it("the list check agrees with the topic page's own two questions, for every topic", async () => {
    const { learner } = await child(grade, language);
    let without = 0;
    for (const s of await subjects(learner)) {
      const work = await workOf(learner, s.topics);
      for (const t of s.topics) {
        const has =
          (await hasPracticeQuestions(db, learner, t.id, true)) ||
          !!(await topicContent(db, learner, t.id, true));
        expect(work.has(t.id), `${s.code} ${t.title}`).toBe(has);
        if (!has) without++;
      }
    }
    expect(without).toBeGreaterThan(0);
  }, 120_000);

  it("a subject page links only topics with work, and still names every other one", async () => {
    const { learner } = await child(grade, language);
    const w = childPageWordsFor(language);
    for (const s of await subjects(learner)) {
      const work = await workOf(learner, s.topics);
      const html = await subjectPage(s.code);
      const linked = new Set(links(html));
      expect([...linked].sort(), s.code).toEqual([...work].sort());
      // With nothing at all to open, the page says so about the subject itself.
      expect(html.includes(w.noneInSubject), s.code).toBe(work.size === 0);
      const [, rest] = html.split('data-testid="class-only"');
      expect(rest !== undefined, s.code).toBe(work.size < s.topics.length);
      if (rest) {
        expect(rest).toContain(w.classOnlyWhy);
        expect(links(rest)).toEqual([]);
        const named = rest.split("<ul")[1].split("</ul>")[0].match(/<li/g)!.length;
        expect(named).toBeGreaterThan(0);
        expect(named).toBeLessThanOrEqual(s.topics.length - work.size);
      }
      // No term is shown that has nothing in it.
      for (const part of html.split("<details").slice(1))
        if (part.includes("<h2"))
          expect(links(part.split("</details>")[0]).length).toBeGreaterThan(0);
    }
  }, 120_000);

  it("a class topic with nothing to do gets no card and no invitation", async () => {
    const f = await child(grade, language);
    const { code, topic } = await emptyTopic(f.learner);
    expect(await setClassTopic(db, f.childId, topic.id, learnerOptions(f.learner, true))).toBe(
      true,
    );
    const html = await subjectPage(code);
    expect(html).not.toContain('data-testid="in-class"');
    expect(links(html)).not.toContain(topic.id);
  });
});

it("a test about a topic with nothing to do is never the invitation", async () => {
  const f = await child(5);
  const { code, topic, work } = await emptyTopic(f.learner);
  const withWork = [...work][0];
  await createEvent(
    db,
    f.parentId,
    f.childId,
    {
      kind: "test",
      title: "Test",
      date: addDays(todayInSA(), 3),
      subjectCode: code,
      topicIds: [topic.id, withWork],
      reminderDaysBefore: 1,
    } as never,
    { allowDraftContent: true },
  );
  const facts = await plannerFacts(db, f.parentId, f.childId, { allowDraftContent: true });
  const ids = JSON.stringify(facts.assessments);
  expect(ids).toContain(withWork);
  expect(ids).not.toContain(topic.id);
});

it("an old link to a topic with nothing to do has one main button, back to the subject", async () => {
  const { learner } = await child(5);
  const { code, topic } = await emptyTopic(learner);
  const html = await topicPage(topic.id);
  const words = childPageWordsFor("en");
  expect(html).toMatch(new RegExp(`href="/kids/subjects/${code}"[^>]*>${words.otherTopic}<`));
});

it("the phone's subject page offers the same topics; with the switch off, all of them as before", async () => {
  const { learner } = await child(5);
  const { code, topic, work } = await emptyTopic(learner);
  const ids = async () =>
    (await mobileSubject(db, learner, code, true))!.terms.flatMap((t) => t.topics.map((x) => x.id));
  expect((await ids()).sort()).toEqual([...work].sort());
  switchTo(false);
  expect(await ids()).toContain(topic.id);
  expect(links(await subjectPage(code))).toContain(topic.id);
});

it("keeps to the child's own grade and subjects, and to content that may be shown", async () => {
  const five = await child(5);
  const seven = await child(7);
  const ids = (await subjects(five.learner)).flatMap((s) => s.topics.map((t) => t.id));
  expect((await topicsWithWork(db, five.learner, ids, true)).size).toBeGreaterThan(0);
  // Another grade's child gets nothing for these topics; nor does anyone where drafts are hidden.
  expect((await topicsWithWork(db, seven.learner, ids, true)).size).toBe(0);
  expect((await topicsWithWork(db, five.learner, ids, false)).size).toBe(0);
  expect((await topicsWithWork(db, five.learner, ["not-an-id"], true)).size).toBe(0);
});

it("asks the database once, however long the list is", async () => {
  const { learner } = await child(7);
  const topics = (await subjects(learner)).flatMap((s) => s.topics);
  let asked = 0;
  const counting = db.$extends({
    query: {
      $allModels: {
        $allOperations: ({ args, query }) => {
          asked++;
          return query(args);
        },
      },
    },
  });
  await topicsWithWork(
    counting as never,
    learner,
    topics.map((t) => t.id),
    true,
  );
  expect(topics.length).toBeGreaterThan(50);
  expect(asked).toBe(1);
});
