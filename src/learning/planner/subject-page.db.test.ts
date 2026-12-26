/**
 * LE1, LE3 (gap 6), with a real database: the subject page shows the shared planner's ONE
 * invitation for the subject the child chose; what the Brain rests stays left out. The class topic
 * is not shown twice. Only with the intelligent homepage switch. Made-up children only.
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

import SubjectPage from "@/app/kids/subjects/[code]/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { invitationsEn } from "@/i18n/invitations/en";
import { homeEn } from "@/i18n/home-en";
import { plannerFacts } from "./facts";
import { plan } from "./plan";
import { setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";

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
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `subject-${++made}@example.test`, emailVerified: true },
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

const page = (code = "MATH") =>
  renderPage(SubjectPage({ params: Promise.resolve({ code }), searchParams: Promise.resolve({}) }));
const part = (html: string, id: string) =>
  html.split(`data-testid="${id}"`)[1]?.split("</section>")[0];
const topicIn = (html?: string) => html?.match(/\/kids\/topics\/([0-9a-f-]+)/)?.[1];
const mathsTopics = (gradeNumber = 6) =>
  db.topic.findMany({
    where: {
      subject: { code: "MATH" },
      grade: { number: gradeNumber },
      kind: "topic",
      objectives: { some: { questions: { some: {} } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

describe("the subject page's invitation", () => {
  it("invites to the class topic once, with its own words and the full list below", async () => {
    const f = await child();
    const [, b] = await mathsTopics();
    expect(await setClassTopic(db, f.childId, b.id, learnerOptions(f.learner!, true))).toBe(true);
    const html = await page();
    expect(topicIn(part(html, "subject-invitation"))).toBe(b.id);
    expect(part(html, "in-class")).toBeUndefined();
    // The child's own choice stays: every topic is still a link.
    expect(html.match(/href="\/kids\/topics\//g)!.length).toBeGreaterThan(5);
  });

  it("is the planner's own step: teaching a skill the Brain rests is left out, with no reason", async () => {
    const f = await child();
    const { topicId, skillId } = await referredJourney(db, f.childId, new Date());
    await setClassTopic(db, f.childId, topicId, learnerOptions(f.learner!, true));
    const facts = await plannerFacts(db, f.parentId, f.childId, { allowDraftContent: true });
    const step = plan(facts, "subject", "MATH");
    expect(step.excluded).toContainEqual(
      expect.objectContaining({
        why: "resting",
        candidate: expect.objectContaining({ topicId, skillId, purpose: "teach" }),
      }),
    );
    const html = await page();
    const invitation = part(html, "subject-invitation")!;
    expect(topicIn(invitation)).toBe(step.primary!.topicId);
    expect(step.primary!.purpose).not.toBe("teach");
    expect(invitation).not.toContain(homeEn.invitation.teach.title.replace("'", "&#x27;"));
    // Nor in the draft mascot library's words, which this page speaks with here.
    for (const w of Object.values(invitationsEn.words.teach).flat())
      expect(invitation).not.toContain(w.hook.replaceAll("'", "&#x27;"));
    expect(html).not.toMatch(/rest(s|ing)\b|paused|grown-up/i);
  });

  it("a parent who switched suggestions off, another family's phone, or the switch off: none", async () => {
    const f = await child();
    const [a] = await mathsTopics();
    await setClassTopic(db, f.childId, a.id, learnerOptions(f.learner!, true));
    expect(part(await page(), "subject-invitation")).toBeDefined();

    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: false } });
    let html = await page();
    expect(part(html, "subject-invitation")).toBeUndefined();
    expect(topicIn(part(html, "in-class"))).toBe(a.id);
    await db.learnerProfile.update({ where: { id: f.childId }, data: { missionsOn: true } });

    const own = state.deviceId;
    await child();
    state.learner = f.learner; // their phone, this child
    expect(part(await page(), "subject-invitation")).toBeUndefined();
    state.deviceId = own;

    switchTo(false);
    html = await page();
    expect(html).not.toContain("subject-invitation");
    expect(html).toContain(`href="/kids/topics/${a.id}"`);
  });
});
