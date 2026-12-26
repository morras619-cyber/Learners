/**
 * Founder decision #86: after a round that went well, carrying on and stopping are two equal
 * buttons; after few right answers, a stop or a rest, "Stop for now" comes first and the stopped
 * skill is not offered. The same on the website and the phone. Made-up children only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", () => ({
  requireChild: async () => ({ learner: state.learner, deviceId: "d" }),
}));

import { GET as viewRoute } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { renderWholePage } from "@/app/kids/__fixtures__/render-page";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { childOnSkill, phoneOf, stopSwitches } from "@/learning/planner/__fixtures__/stopped";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { resetConfigForTests } from "@/lib/config";
import { roundEnding } from "./round-ending";
import { scriptedAnswer, submitAnswer } from "./session";
import { startOwnPractice } from "./todays-holds";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const [k, v] of stopSwitches) vi.stubEnv(k, v);
  resetConfigForTests();
});
afterEach(async () => {
  vi.unstubAllEnvs();
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterAll(() => db.$disconnect());

type Kid = Awaited<ReturnType<typeof childOnSkill>>;
/** A finished round of this topic: `right` says which answers are right. */
async function round(k: Kid, topicId: string, right: boolean) {
  const id = (await startOwnPractice(db, k.learner, topicId, opts))!;
  const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  for (let i = 0; i < (plan as { items: unknown[] }).items.length; i++) {
    const answer = await scriptedAnswer(db, id, i, right);
    await submitAnswer(db, k.learner.id, { sessionId: id, index: i, answer });
  }
  // Help left open after the last wrong answer: finished with it, as the child would.
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  await db.practiceSession.update({
    where: { id },
    data: { plan: { ...(s.plan as object), pending: undefined } as never },
  });
  return id;
}
async function ends(k: Kid, id: string) {
  state.learner = k.learner;
  const html = await renderWholePage(
    PracticePage({ params: Promise.resolve({ sessionId: id }) } as never),
  );
  const phone = await phoneOf(db, k.parentId, k.learner.id);
  const r = await viewRoute(phone(`practice/${id}`), {
    params: Promise.resolve({ sessionId: id }),
  });
  return { html, end: (await r.json()).end };
}
const otherTopic = () =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: 6 },
      kind: "topic",
      diagnosticSkills: { none: {} },
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });
const PRESSURE =
  /streak|\bXP\b|almost|hurry|don.t (stop|give)|miss out|\blose\b|only \d+ (more|to go)/i;
/** What the child reads: no addresses, class names or picture names. */
const words = (html: string) =>
  html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ");

describe("the end of a round (#86)", () => {
  it("went well: two buttons of the same kind, and no pressure", async () => {
    const k = await childOnSkill(db, "well@example.test");
    const { html, end } = await ends(k, await round(k, (await otherTopic()).id, true));
    const pair = html.split('data-testid="carry-on-or-stop"')[1];
    const [carryOn, stop] = [...pair.matchAll(/<(?:a|button)[^>]*class="([^"]*)"/g)].map(
      (m) => m[1],
    );
    expect(carryOn).toBe(stop);
    expect(pair).toContain("Stop for now");
    expect(html).toContain("Carry on or stop? You choose.");
    expect(words(html)).not.toMatch(PRESSURE);
    expect(end).toMatchObject({ carryOn: "Carry on", stop: "Stop for now" });
    expect(!!end.next || !!end.again).toBe(true);
  });

  it("few right: stopping comes first, and there is still a quiet way on", async () => {
    const k = await childOnSkill(db, "few@example.test");
    const { html, end } = await ends(k, await round(k, (await otherTopic()).id, false));
    expect(html).not.toContain("carry-on-or-stop");
    expect(html).toContain("This is a good place to stop.");
    expect(end.carryOn).toBeUndefined();
    expect(end.goodStop).toBe("This is a good place to stop.");
    expect(words(html)).not.toMatch(PRESSURE);
  });

  it("the skill was stopped today: stopping first, also after a round that went well", async () => {
    const k = await childOnSkill(db, "stopped@example.test");
    await k.stop();
    const id = await round(k, k.topicId, true);
    const { html, end } = await ends(k, id);
    expect(html).not.toContain("carry-on-or-stop");
    expect(html).toContain("This is a good place to stop.");
    expect(end.carryOn).toBeUndefined();
    // Whatever is offered never asks the stopped skill again today.
    const again = (await startOwnPractice(db, k.learner, k.topicId, opts))!;
    const { plan } = await db.practiceSession.findUniqueOrThrow({ where: { id: again } });
    const asked = (plan as { items: { objectiveId: string }[] }).items;
    expect(asked.some((i) => k.held.has(i.objectiveId))).toBe(false);
    // Control: another topic's round that went well still ends with the free choice.
    const other = await otherTopic();
    const good = { correctCount: 9, total: 10, topicIds: [other.id] };
    expect(await roundEnding(db, k.learner, good, opts)).toBe("choose");
    expect(await roundEnding(db, k.learner, { ...good, topicIds: [k.topicId] }, opts)).toBe("stop");
  });

  it("a topic that rests after a grown-up was asked: stopping first; another child is not touched", async () => {
    const k = await childOnSkill(db, "rests@example.test");
    const other = await makeFamily(db, "free@example.test");
    const { topicId } = await referredJourney(db, other.childId, new Date());
    const good = { correctCount: 9, total: 10, topicIds: [topicId] };
    expect(await roundEnding(db, other.learner, good, opts)).toBe("stop");
    const mine = { ...good, topicIds: [k.topicId] };
    expect(await roundEnding(db, k.learner, mine, opts)).toBe("choose");
  });
});
