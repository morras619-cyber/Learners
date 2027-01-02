/**
 * LE5.08, with a real database and made-up families: on the calendar form a scope the parent chose
 * is shown as theirs, a scope from the school plan as a suggestion that is not confirmed, and a
 * test with neither as "not known yet". Showing a suggestion stores nothing and plans nothing.
 */
import type { ReactElement } from "react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown, parentId: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/session", () => ({
  requireParent: async () => ({ userId: state.parentId, email: "p@example.test", role: "parent" }),
}));

import EditEventPage from "@/app/account/calendar/event/[eventId]/page";
import CalendarPage from "@/app/account/calendar/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { makeFamily } from "@/learning/engine/__fixtures__/journeys";
import { addDays, createEvent, eventFormChoices, todayInSA } from "./calendar";
import { setClassTopic } from "./class-topics";
import { resetConfigForTests } from "./config";
import { getChild } from "./learners";
import { studyPlanForParent } from "./study";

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
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family() {
  const f = await makeFamily(db, `scope-${++made}@example.test`, "Neo");
  state.parentId = f.parentId;
  const { subjects } = await eventFormChoices(db, f.parentId, f.childId, true);
  const maths = subjects.find((s) => s.code === "MATH")!;
  return { ...f, learner: await getChild(db, f.parentId, f.childId), maths };
}
const addTest = (
  f: { parentId: string; childId: string },
  topicIds: string[],
  kind: "test" | "exam" = "test",
) =>
  createEvent(
    db,
    f.parentId,
    f.childId,
    { kind, title: "Maths", date: addDays(todayInSA(), 5), subjectCode: "MATH", topicIds },
    opts,
  ).then(() => db.calendarEvent.findFirstOrThrow({ where: { learnerProfileId: f.childId } }));
/** The streamed part of a parent page. */
const inside = (page: unknown) =>
  renderPage((page as ReactElement<{ children: ReactElement[] }>).props.children[0]);
const form = (eventId: string) =>
  inside(EditEventPage({ params: Promise.resolve({ eventId }) } as never));
const calendar = () => inside(CalendarPage({ searchParams: Promise.resolve({}) } as never));
const status = (html: string) => html.match(/data-scope="(\w+)"/)?.[1];
const ticked = (html: string) =>
  (html.match(/<input[^>]*name="topicIds"[^>]*checked/g) ?? []).length;

describe("the scope of a test", () => {
  it("topics the parent ticked are the parent's, with no suggestion beside them", async () => {
    const f = await family();
    const [a, b] = f.maths.terms[0].topics;
    await setClassTopic(db, f.childId, b.id, learnerOptions(f.learner, true));
    const html = await form((await addTest(f, [a.id])).id);
    expect(status(html)).toBe("chosen");
    expect(html).toContain("You chose 1 topic");
    expect(html).not.toContain('data-testid="scope-suggestion"');
    expect(await calendar()).toContain("1 topic you chose");
  });

  it("from the school plan: named, marked as a suggestion, not ticked, stored or planned", async () => {
    const f = await family();
    const [a, b, c] = f.maths.terms[0].topics;
    await setClassTopic(db, f.childId, b.id, learnerOptions(f.learner, true));
    const event = await addTest(f, []);
    const html = await form(event.id);
    expect(status(html)).toBe("unknown");
    const box = html.split('data-testid="scope-suggestion"')[1].split("</section>")[0];
    expect(box).toContain("A suggestion, not confirmed");
    for (const t of [a, b]) expect(box).toContain(t.title.replace(/&/g, "&amp;"));
    if (c) expect(box).not.toContain(`>${c.title}<`);
    expect(ticked(html)).toBe(0);
    expect(await db.calendarEventTopic.count({ where: { eventId: event.id } })).toBe(0);
    const plan = await studyPlanForParent(db, f.parentId, f.childId, opts);
    expect(plan.tests).toEqual([]);
    expect(await calendar()).toContain("topics not known yet");
  });

  it("no class topic: we don't know yet, and nothing is guessed", async () => {
    const f = await family();
    const html = await form((await addTest(f, [])).id);
    expect(status(html)).toBe("unknown");
    expect(html).toContain("We don&#x27;t know yet what the test covers.");
    expect(html).not.toContain('data-testid="scope-suggestion"');
  });

  it("an exam may cover more than one term: no suggestion for it", async () => {
    const f = await family();
    await setClassTopic(
      db,
      f.childId,
      f.maths.terms[0].topics[0].id,
      learnerOptions(f.learner, true),
    );
    const html = await form((await addTest(f, [], "exam")).id);
    expect(status(html)).toBe("unknown");
    expect(html).not.toContain("scope-suggestion");
  });

  it("another family's class topic never reaches the form, nor their test", async () => {
    const other = await family();
    const theirs = await addTest(other, []);
    await setClassTopic(
      db,
      other.childId,
      other.maths.terms[0].topics[0].id,
      learnerOptions(other.learner, true),
    );
    const f = await family();
    expect(await form((await addTest(f, [])).id)).not.toContain("scope-suggestion");
    await expect(form(theirs.id)).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });

  it("switch off: the form and the calendar are as they were", async () => {
    const f = await family();
    await setClassTopic(
      db,
      f.childId,
      f.maths.terms[0].topics[0].id,
      learnerOptions(f.learner, true),
    );
    const event = await addTest(f, []);
    switchTo(false);
    const html = await form(event.id);
    expect(html).not.toMatch(/data-scope|scope-suggestion/);
    expect(await calendar()).not.toContain("topics not known yet");
  });
});
