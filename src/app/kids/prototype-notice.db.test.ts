/**
 * CLAUDE.md: any screen showing non-approved content shows the prototype notice. The child pages
 * say a short "Prototype" at the top (its spoken name is the whole notice) and the full notice at
 * the foot (night review, 26 December 2026, item 11). This test keeps both on every such page, for
 * every grade group. Real curriculum, made-up children.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ReactElement, type ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
  getDeviceToken: async () => undefined,
}));

import { learnerOptions, topicsForSubject } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { messagesFor } from "@/i18n";
import { homeMessagesFor } from "@/i18n/home";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { scriptedAnswer, startPractice, submitAnswer } from "@/practice/session";
import { topicsWithWork } from "@/practice/topics-with-work";
import { renderPage } from "./__fixtures__/render-page";
import ExamStart from "./exams/[code]/[term]/page";
import ExamTopics from "./exams/[code]/page";
import ExamCentre from "./exams/page";
import Home from "./home/page";
import Homework from "./homework/page";
import Progress from "./progress/page";
import Subject from "./subjects/[code]/page";
import Topic from "./topics/[topicId]/page";
import Pizza from "./world/pizza/page";

const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

function drafts(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("PIZZA_SHOP", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", String(on));
  resetConfigForTests();
}

let made = 0;
async function child(gradeNumber: number, language: "en" | "af") {
  const parent = await db.user.create({
    data: { email: `notice-${++made}@example.test`, emailVerified: true },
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
  // One finished answer, so My Progress has something to show.
  const opts = learnerOptions(learner, true);
  const topics = (await topicsForSubject(db, "MATH", opts))!.terms.flatMap((t) => t.topics);
  const work = await topicsWithWork(
    db,
    learner,
    topics.map((t) => t.id),
    true,
  );
  // Without a check-up: that panel streams in by itself, which this simple renderer cannot do.
  const checkups = new Set(
    (await db.diagnosticSkill.findMany({ select: { topicId: true } })).map((k) => k.topicId),
  );
  const topicId = topics.find((t) => work.has(t.id) && !checkups.has(t.id))!.id;
  const id = (await startPractice(db, learner, topicId, { allowDraftContent: true, size: 5 }))!;
  await submitAnswer(db, c.id, {
    sessionId: id,
    index: 0,
    answer: await scriptedAnswer(db, id, 0, true),
  } as never);
  return { topicId };
}

const at = (params: object) =>
  ({ params: Promise.resolve(params), searchParams: Promise.resolve({}) }) as never;
/** The Pizza page has one more layer (its frame is chosen per request): open that one first. */
async function PizzaPart() {
  const outer = Pizza(at({})) as unknown as { props: { children: ReactElement<object> } };
  const { type, props } = outer.props.children;
  const inner = (await (type as (p: object) => Promise<ReactNode>)(props)) as ReactElement<object>;
  return (inner.type as (p: object) => Promise<ReactNode>)(inner.props);
}
const pages = (topicId: string, grade: number) =>
  Object.entries({
    home: (Home() as unknown as { props: { children: ReactNode } }).props.children,
    subject: Subject(at({ code: "MATH" })),
    topic: Topic(at({ topicId })),
    exams: ExamCentre(),
    ...(grade >= 4 && {
      "exam topics": ExamTopics(at({ code: "MATH" })),
      "practice exam": ExamStart(at({ code: "MATH", term: "1" })),
    }),
    homework: Homework(),
    progress: Progress(),
    world: createElement("div", null, createElement(PizzaPart)),
  });

describe.each([
  [2, "af"],
  [5, "en"],
  [7, "en"],
] as const)("Grade %i, %s", (grade, language) => {
  it("every page says Prototype at the top and the whole notice at the foot", async () => {
    drafts(true);
    const { topicId } = await child(grade, language);
    const full = messagesFor(language).prototype;
    const short = homeMessagesFor(language).sketch.prototype;
    for (const [name, page] of pages(topicId, grade)) {
      const html = await renderPage(page);
      const pill = html.indexOf(`aria-label="${full}"`);
      expect(pill, `${name}: at the top`).toBeGreaterThan(-1);
      expect(html.slice(html.indexOf(">", pill)), name).toMatch(new RegExp(`^>${short}<`));
      const foot = html.lastIndexOf(`${full}<`);
      expect(foot, `${name}: at the foot`).toBeGreaterThan(pill);
      expect(html.slice(html.lastIndexOf("<footer")), name).toContain(`${full}<`);
    }
  }, 60_000);
});

/** Every page file under src/app/kids that draws the shared frame. */
const FILES = readdirSync(path.join(process.cwd(), "src/app/kids"), {
  recursive: true,
  encoding: "utf8",
})
  .filter((f) => f.endsWith("page.tsx"))
  .map((f) => ({ f, text: readFileSync(path.join(process.cwd(), "src/app/kids", f), "utf8") }))
  .filter(({ text }) => text.includes("<SketchPage"));

it("no page with the shared frame forgets the notice", () => {
  // Before a child is chosen: no curriculum content, so nothing that needs the notice.
  const none = ["page.tsx", "[childId]/page.tsx", "link/page.tsx"];
  expect(FILES.length).toBeGreaterThan(10);
  for (const { f, text } of FILES) {
    if (none.includes(f)) continue;
    const both = /<SketchPage[^>]*\sdraft=/.test(text) && /<SketchTop[^>]*\sdraft=/.test(text);
    expect(both || text.includes("<PrototypeBanner"), f).toBe(true);
  }
});
