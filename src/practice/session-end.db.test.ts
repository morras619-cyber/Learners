/**
 * The end of a practice round (LE1.06, LE2.13), with a real database and made-up children: it says
 * what was worked on, that this is a good place to stop, and at most the planner's own next step.
 * Only with the intelligent homepage switch.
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
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { displayTitle } from "@/components/kids/title";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { homeEn } from "@/i18n/home-en";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { startMemory } from "./activities";
import { seededRng } from "./numbers";
import { JUST_STARTED_MS, justStarted } from "./just-started";
import { scriptedAnswer, startPractice, submitAnswer } from "./session";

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
    data: { email: `end-${++made}@example.test`, emailVerified: true },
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
  return { parentId: parent.id, childId: c.id, learner };
}
type Learner = Awaited<ReturnType<typeof child>>["learner"];

const topics = () =>
  db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: 3,
  });
async function play(learner: Learner, id: string, now = new Date(), upTo = Infinity) {
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const n = (plan as { items: unknown[] }).items.length;
  for (let i = 0; i < Math.min(n, upTo); i++) {
    const answer = await scriptedAnswer(db, id, i, true);
    expect((await submitAnswer(db, learner.id, { sessionId: id, index: i, answer }, now)).ok).toBe(
      true,
    );
  }
}
async function round(learner: Learner, topicId: string, now = new Date(), upTo?: number) {
  const id = (await startPractice(db, learner, topicId, { ...opts, now, rng: seededRng(7) }))!;
  await play(learner, id, now, upTo);
  return id;
}
const page = (sessionId: string) =>
  renderPage(PracticePage({ params: Promise.resolve({ sessionId }) } as never));
const part = (html: string, id: string) =>
  html
    .split(`data-testid="${id}"`)[1]
    ?.split(/<\/(?:p|section)>/)[0]
    .replace(/^[^>]*>/, "")
    .replace(/<[^>]+>/g, "");

describe("the end of a round", () => {
  it("says what was worked on, that stopping is fine, and one step from the planner", async () => {
    const f = await child();
    const [a] = await topics();
    await setClassTopic(db, f.childId, a.id, learnerOptions(f.learner, true));
    const html = await page(await round(f.learner, a.id));
    expect(part(html, "worked-on")).toBe(`You worked on: ${displayTitle(a.title)}`);
    // #86: it went well, so carrying on and stopping are equally easy: the same kind of button.
    expect(part(html, "good-stop")).toBe("Carry on or stop? You choose.");
    expect(html).toMatch(/href="\/kids\/home"[^>]*>Stop for now</);
    expect(html.match(/data-testid="next-step"/g)).toHaveLength(1);
    expect(html.split('data-testid="next-step"')[1]).toMatch(/href="\/kids\/topics\/[0-9a-f-]+"/);
    // Facts only: nothing learnt is claimed, and nobody is pushed.
    for (const id of ["worked-on", "good-stop", "next-step"])
      expect(part(html, id)).not.toMatch(
        /learnt|master|know it|understand|must|hurry|don.t stop|streak|almost|%/i,
      );
  });

  it("before the last answer nothing of it is there", async () => {
    const f = await child();
    const [a] = await topics();
    const html = await page(await round(f.learner, a.id, new Date(), 2));
    for (const id of ["worked-on", "good-stop", "next-step"])
      expect(part(html, id)).toBeUndefined();
  });

  it("a round on several topics names them all, each once", async () => {
    const f = await child();
    const list = await topics();
    const before = new Date(Date.now() - 10 * 86_400_000);
    // Three answers a topic: fewer objectives than the memory round asks, so it never fits in one.
    for (const t of list) await round(f.learner, t.id, before, 3);
    const id = (await startMemory(db, f.learner, { subjectCode: "MATH" }, opts))!;
    await play(f.learner, id);
    const asked = await db.attempt.findMany({
      where: { practiceSessionId: id },
      select: { objective: { select: { topic: { select: { title: true } } } } },
    });
    const titles = new Set(asked.map((x) => displayTitle(x.objective.topic.title)));
    expect(titles.size).toBeGreaterThan(1);
    const said = part(await page(id), "worked-on")!
      .replace("You worked on: ", "")
      .split("; ");
    expect([...said].sort()).toEqual([...titles].sort());
  });

  it("suggestions switched off, or a resting skill: only a good place to stop, no lesson", async () => {
    const f = await child();
    const [a] = await topics();
    const id = await round(f.learner, a.id);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    let html = await page(id);
    expect(part(html, "good-stop")).toBe("Carry on or stop? You choose.");
    expect(part(html, "next-step")).toBeUndefined();
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: true } });
    const { topicId } = await referredJourney(db, f.childId, new Date());
    await setClassTopic(db, f.childId, topicId, learnerOptions(f.learner, true));
    html = await page(id);
    expect(html).not.toContain(homeEn.invitation.teach.title.replace("'", "&#x27;"));
    expect(html).not.toContain("Learn about Common fractions");
    expect(html).not.toMatch(/rest(s|ing)\b|grown-up/i);
  });

  it("in Afrikaans for an Afrikaans child", async () => {
    const f = await child("af");
    const [a] = await topics();
    const html = await page(await round(f.learner, a.id));
    expect(part(html, "worked-on")).toMatch(/^Jy het gewerk aan: /);
    expect(part(html, "good-stop")).toBe("Gaan aan of stop? Jy kies.");
    expect(html).toContain("Stop vir eers");
  });

  it("switch off: the end screen is as it was; another family's round is not found", async () => {
    const f = await child();
    const [a] = await topics();
    const id = await round(f.learner, a.id);
    switchTo(false);
    const html = await page(id);
    for (const x of ["worked-on", "good-stop", "next-step"]) expect(part(html, x)).toBeUndefined();
    expect(html).toContain("You got 10 out of 10");
    switchTo(true);
    await child();
    await expect(page(id)).rejects.toMatchObject({ digest: expect.stringContaining("404") });
  });
});

describe("a round that has only just started (the website's hint note)", () => {
  it("is this child's own, untouched and seconds old; anything else is carried on", async () => {
    const f = await child();
    const [a] = await topics();
    const at = new Date();
    const later = (ms: number) => new Date(at.getTime() + ms);
    const id = await round(f.learner, a.id, at, 0);
    expect(await justStarted(db, f.childId, id, later(1000))).toBe(true);
    expect(await justStarted(db, f.childId, id, later(JUST_STARTED_MS + 1))).toBe(false);
    const other = await child();
    expect(await justStarted(db, other.childId, id, later(1000))).toBe(false);
    await play(f.learner, id, at, 1);
    expect(await justStarted(db, f.childId, id, later(1000))).toBe(false);
  });
});
