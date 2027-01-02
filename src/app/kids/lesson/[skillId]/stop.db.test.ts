/**
 * Closing a teaching sitting's LESSON is the child's stop, as closing its questions is (review
 * F10, 25 December 2026; "v4.3-b51" only). The page itself is rendered, with made-up children;
 * its close button carries the stop, and running that stop keeps the sitting from today's work.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, learner: undefined as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/db/client")>()),
  getDb: () => state.db,
}));
vi.mock("@/lib/child-session", () => ({ requireChild: async () => ({ learner: state.learner }) }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));

import { isValidElement, type ReactElement, type ReactNode } from "react";
import { ActivityHeader } from "@/components/kids/ui";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { checkupAnswers, makeFamily, skillRow } from "@/learning/engine/__fixtures__/journeys";
import { sittingView, startSkillSitting } from "@/learning/engine/sitting";
import LessonPage from "./page";

const db = testDb();
state.db = db;
const SKILL = "FR6-ADDSUB";

function set(on: Record<string, string>) {
  for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "B51_SLICE1"]) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}
const V43 = { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true" };

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => set({}));
afterAll(() => db.$disconnect());

/** The first element of a kind in a tree, going into the page's own async part. */
async function find(node: ReactNode, type: unknown): Promise<ReactElement | null> {
  if (Array.isArray(node)) {
    for (const n of node) {
      const hit = await find(n, type);
      if (hit) return hit;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  if (node.type === type) return node;
  if (typeof node.type === "function" && node.type.name === "Lesson")
    return find(await (node.type as (p: unknown) => Promise<ReactNode>)(node.props), type);
  return find((node.props as { children?: ReactNode }).children, type);
}

async function lessonOpen(on: Record<string, string>, email: string) {
  set(on);
  const now = new Date();
  const f = await makeFamily(db, email, "Naledi");
  await checkupAnswers(db, f.childId, SKILL, now, {
    answers: 6,
    right: 0,
    days: 3,
    code: "ADDS_TOPS_AND_BOTTOMS",
  });
  const skill = await skillRow(db, SKILL);
  const s = await startSkillSitting(db, f.learner, skill.id, now);
  if (!s.ok) throw new Error("no sitting");
  state.learner = f.learner;
  const page = () =>
    find(
      LessonPage({
        params: Promise.resolve({ skillId: skill.id }),
        searchParams: Promise.resolve({ journey: s.sessionId }),
      } as Parameters<typeof LessonPage>[0]),
      ActivityHeader,
    );
  return { ...f, skill, sessionId: s.sessionId, page };
}

describe("closing the lesson of a teaching sitting", () => {
  it("stops the sitting for today, and the lesson page then goes back to the topic", async () => {
    const k = await lessonOpen({ ...V43, B51_SLICE1: "true" }, "close@example.com");
    const header = await k.page();
    const close = (header!.props as { closeAction?: () => Promise<void> }).closeAction;
    expect(close).toBeTypeOf("function");
    const back = `REDIRECT /kids/topics/${k.skill.topicId}`;
    await expect(close!()).rejects.toThrow(back);
    expect((await sittingView(db, k.childId, k.sessionId))?.stopped).toBe(true);
    await expect(k.page()).rejects.toThrow(back);
    expect((await startSkillSitting(db, k.learner, k.skill.id)).ok).toBe(false);
  });

  it("control: a v4.3 journey's lesson keeps its plain close link", async () => {
    const k = await lessonOpen(V43, "plain@example.com");
    const header = await k.page();
    expect((header!.props as { closeAction?: unknown }).closeAction).toBeUndefined();
  });

  it("another child cannot open, or stop through, this lesson", async () => {
    const k = await lessonOpen({ ...V43, B51_SLICE1: "true" }, "mine@example.com");
    state.learner = (await makeFamily(db, "other@example.com", "Other")).learner;
    await expect(k.page()).rejects.toThrow("NOT_FOUND");
  });
});
