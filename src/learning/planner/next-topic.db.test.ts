/**
 * FD-0064 behaviour 4 (#38), with a real database: when the Brain itself calls the class topic
 * done (real check-up answers over several days), the child gets the next topic of the teaching
 * plan on the home, the subject page and the phone alike, when the Brain itself has no step to
 * offer (Grade 4: both Maths topics it leads are done, with one between them that it does not lead).
 * Made-up children only.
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

import { GET as nextRoute } from "@/app/api/mobile/v1/next/route";
import { GET as subjectRoute } from "@/app/api/mobile/v1/subjects/[code]/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import SubjectPage from "@/app/kids/subjects/[code]/page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { startCheckup } from "@/diagnosis/checkup";
import { loopKit } from "@/diagnosis/loop-test-kit";
import { homeEn } from "@/i18n/home-en";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import * as tutor from "@/learning/tutor";
import { classTopicIds, setClassTopic } from "@/lib/class-topics";
import { resetConfigForTests } from "@/lib/config";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";
import { plannerFacts } from "./facts";
import { homeInvitation, subjectStep } from "./home";
import { plan } from "./plan";

const db = testDb();
state.db = db;
const opts = { allowDraftContent: true };
const kit = loopKit(db, opts);
/**
 * A row of days counted from one moment. The kit draws a day's questions from that day's time
 * (modulo 997), and a day later is 20 less. Counted from a moving clock, check-ups of about 20 ms
 * each got the same questions every day, and the Brain rightly did not count those as new evidence.
 */
const daysAgo = (n: number, from: number) => new Date(from - n * 86_400_000);

/** Grade 6 Maths in the plan's order. The Brain leads the first and the last two of these. */
let topics: { id: string; title: string; diagnosticSkills: { id: string }[] }[];
let addSub: string, multiply: string, fractions: string, decimals: string;
/** Grade 4 Maths: a topic the Brain leads, the next in the plan (not led), and the other led one. */
let four: string, fourNext: string, fourLater: string;

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const maths = (gradeNumber: number) =>
    db.topic.findMany({
      where: { subject: { code: "MATH" }, grade: { number: gradeNumber }, kind: "topic" },
      orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
      select: { id: true, title: true, diagnosticSkills: { select: { id: true } } },
    });
  const grade4 = await maths(4);
  const at = grade4.findIndex((t) => t.diagnosticSkills.length > 0);
  [four, fourNext, fourLater] = grade4.slice(at, at + 3).map((t) => t.id);
  const isLed = grade4.map((t) => t.diagnosticSkills.length > 0);
  expect([isLed[at + 1], isLed[at + 2], isLed.filter(Boolean).length]).toEqual([false, true, 2]);
  topics = await maths(6);
  const led = topics.filter((t) => t.diagnosticSkills.length > 0).map((t) => t.id);
  [addSub, fractions, decimals] = led;
  multiply = topics[topics.findIndex((t) => t.id === addSub) + 1].id;
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber = 6) {
  const parent = await db.user.create({
    data: { email: `next-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { device, token } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, token, c.id, "1234");
  if (!login.ok) throw new Error("login failed");
  const learner = await getChild(db, parent.id, c.id);
  return { id: c.id, parentId: parent.id, deviceId: device.id, token: login.sessionToken, learner };
}
type Kid = Awaited<ReturnType<typeof child>>;

const inClass = async (kid: Kid, topicId: string) =>
  expect(await setClassTopic(db, kid.id, topicId, learnerOptions(kid.learner, true))).toBe(true);
/** Well past what the Brain asks for, because each day's questions are chosen anew. */
const TWELVE_DAYS = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4];
/** Every check-up question right, alone, on several days, until the Brain itself says done. */
async function allRight(kid: Kid, topicId: string, days = TWELVE_DAYS) {
  const from = Date.now();
  for (const n of days) await kit.checkup(kid.learner, topicId, daysAgo(n, from), () => "right");
  if (days !== TWELVE_DAYS) return;
  // The questions are drawn by chance: now and then one skill was asked too seldom, and the Brain
  // rightly wants more ("more_evidence"). Then the child does what it asks, all right again.
  // Each on a day of its own: there is one check-up a day in a topic, at every hour of the clock.
  for (const n of [3, 2, 1]) {
    const step = await tutor.tutorStepInTopic(db, kid.learner, topicId, opts);
    if (step?.kind !== "checkup" || step.why !== "more_evidence") break;
    await kit.checkup(kid.learner, topicId, daysAgo(n, from), () => "right");
  }
}
/** A child whose class topic the Brain calls done. */
async function finished(gradeNumber = 6, topicId = addSub) {
  const kid = await child(gradeNumber);
  await inClass(kid, topicId);
  await allRight(kid, topicId);
  expect(await tutor.tutorStepInTopic(db, kid.learner, topicId, opts)).toMatchObject({
    kind: "rest",
    why: "well_done",
  });
  return kid;
}

/** The topic each surface invites to, asked through each surface's own code. */
async function surfaces(kid: Kid) {
  state.learner = kid.learner;
  state.deviceId = kid.deviceId;
  const request = () =>
    new Request("https://example.test/api/mobile/v1", {
      headers: { authorization: `Bearer ${kid.token}` },
    });
  const params = Promise.resolve({ code: "MATH" });
  const home = await homeInvitation(db, kid.deviceId, kid.learner, homeEn, opts);
  const html = await renderPage(SubjectPage({ params, searchParams: Promise.resolve({}) }));
  const part = html.split('data-testid="subject-invitation"')[1]?.split("</section>")[0] ?? "";
  const phone = await (await nextRoute(request())).json();
  const phoneSubject = await (await subjectRoute(request(), { params })).json();
  return {
    said: JSON.stringify([home.board, part, phone, phoneSubject.invitation]),
    home,
    phone,
    ids: {
      home: home.activity?.topicId,
      subject: part.match(/\/kids\/topics\/([0-9a-f-]+)/)?.[1],
      phone: phone.next.topicId,
      phoneSubject: phoneSubject.invitation?.step.topicId,
    },
  };
}
const everywhere = (id: string) => ({ home: id, subject: id, phone: id, phoneSubject: id });

describe("the next topic after one the Brain calls done", () => {
  it("is offered on the home, the subject page and the phone alike; nothing else changes", async () => {
    const other = await child(4);
    await inClass(other, four);
    const before = await surfaces(other);
    expect(before.ids).toEqual(everywhere(four));

    const kid = await finished(4, four);
    // While the other topic the Brain leads was never looked at, its first check-up comes first.
    expect((await surfaces(kid)).ids).toEqual(everywhere(fourLater));
    await allRight(kid, fourLater);
    const now = await surfaces(kid);
    expect(now.ids).toEqual(everywhere(fourNext));
    expect(now.home.board.title).toBe(homeEn.invitation.practice.title);
    expect(now.phone.next).toEqual({ kind: "topic", topicId: fourNext, subjectCode: "MATH" });
    expect(now.said).not.toMatch(/\b(ahead|behind|finished|mastered|next_topic|well_done)\b/i);
    // The parent's own choice stays as it was.
    expect((await classTopicIds(db, kid.id)).get("MATH")).toBe(four);

    // Another family's child is untouched, and their phone can never read this one.
    expect((await surfaces(other)).ids).toEqual(before.ids);
    const stranger = await homeInvitation(db, other.deviceId, kid.learner, homeEn, opts);
    expect(stranger.activity).toBeNull();
  }, 240_000);

  it("a finished topic keeps its later check: a week on, that leads again", async () => {
    const kid = await finished(4, four);
    const later = { ...opts, now: new Date(Date.now() + 8 * 86_400_000) };
    const p = plan(await plannerFacts(db, kid.parentId, kid.id, later), "home");
    expect(p.primary).toMatchObject({ topicId: four, kind: "checkup" });
  }, 240_000);

  it("the Brain's first check-up in another topic still leads; the next topic is a choice", async () => {
    const kid = await finished();
    const now = await surfaces(kid);
    expect(now.ids).toEqual(everywhere(fractions));
    expect(now.home.activity).toMatchObject({ kind: "checkup" });
    const p = plan(await plannerFacts(db, kid.parentId, kid.id, opts), "home");
    expect(p.alternatives.at(-1)).toMatchObject({ topicId: multiply, source: "next_topic" });
  }, 240_000);

  it("teaching or open work in another topic still leads", async () => {
    const kid = await finished();
    const from = Date.now();
    for (const n of [4, 3, 2])
      await kit.checkup(kid.learner, fractions, daysAgo(n, from), (it) =>
        it.skillCode.endsWith("EQUIV") ? "wrong" : "right",
      );
    const teach = await surfaces(kid);
    expect(teach.ids).toEqual(everywhere(fractions));

    const open = await finished();
    expect((await startCheckup(db, open.learner, decimals, opts)).ok).toBe(true);
    const carryOn = await surfaces(open);
    expect(carryOn.ids).toEqual(everywhere(decimals));
    expect(carryOn.home.activity).toMatchObject({ inProgress: true });
  }, 240_000);

  it("after a round on the next topic, a memory check that is due elsewhere still leads", async () => {
    const kid = await child(4);
    let due = true;
    vi.spyOn(tutor, "tutorStepInTopic").mockImplementation(async (_db, _kid, topicId) =>
      topicId === fourLater && due
        ? { kind: "journey", topicId, skillId: "made-up", why: "memory_check" }
        : { kind: "rest", topicId, on: null, why: "well_done" },
    );
    const step = async (ids: { topicIds?: string[]; notYetIds?: string[] }) =>
      (await subjectStep(db, kid.deviceId, kid.learner, "MATH", homeEn, { ...opts, ...ids }))
        ?.activity;
    for (const ids of [{ topicIds: [fourNext] }, { notYetIds: [fourNext] }])
      expect(await step(ids)).toMatchObject({ topicId: fourLater, purpose: "retention_check" });
    // Nothing else due: the next topic, in its own place.
    due = false;
    expect(await step({ topicIds: [fourNext] })).toMatchObject({ source: "next_topic" });
  }, 240_000);

  it("a class topic that is not done always leads", async () => {
    const kid = await finished(4, four);
    await inClass(kid, fourLater);
    expect((await surfaces(kid)).ids).toEqual(everywhere(fourLater));
  }, 240_000);

  it("a next topic the Brain rests is passed over", async () => {
    const kid = await finished();
    // Only for this test: the topics between the finished one and fractions are not shown.
    const at = (id: string) => topics.findIndex((t) => t.id === id);
    const between = topics.slice(at(addSub) + 1, at(fractions)).map((t) => t.id);
    const { status } = await db.topic.findUniqueOrThrow({ where: { id: multiply } });
    await db.topic.updateMany({ where: { id: { in: between } }, data: { status: "retired" } });
    try {
      const facts = async () => plannerFacts(db, kid.parentId, kid.id, opts);
      // Its skill rests after a grown-up was asked to help, and today's check-up is done.
      await referredJourney(db, kid.id, new Date());
      await allRight(kid, fractions, [6, 5, 4, 3, 2, 0]);
      expect(await tutor.tutorStepInTopic(db, kid.learner, fractions, opts)).toMatchObject({
        kind: "rest",
        why: "grown_up",
      });
      await allRight(kid, decimals);
      const after = topics[at(decimals) + 1].id;
      expect(plan(await facts(), "subject", "MATH").primary).toMatchObject({
        topicId: after,
        source: "next_topic",
      });
    } finally {
      await db.topic.updateMany({ where: { id: { in: between } }, data: { status } });
    }
  }, 240_000);

  it("a language the child does not take, and drafts where they are off, are never offered", async () => {
    const kid = await child();
    const language = (code: string) =>
      db.topic.findFirstOrThrow({
        where: { subject: { code }, grade: { number: 6 }, kind: "topic" },
        orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
        select: { id: true, subjectId: true },
      });
    // Marked before the language was changed: a topic of each English subject.
    for (const t of [await language("ENGHL"), await language("ENGFAL")])
      await db.classTopic.create({
        data: { learnerProfileId: kid.id, subjectId: t.subjectId, topicId: t.id },
      });
    // Pretend the Brain calls every topic it is asked about done.
    vi.spyOn(tutor, "tutorStepInTopic").mockImplementation(async (_db, _kid, topicId) => ({
      kind: "rest",
      topicId,
      on: null,
      why: "well_done",
    }));
    const facts = await plannerFacts(db, kid.parentId, kid.id, opts);
    expect(Object.keys(facts.sequences!).sort()).toEqual(["ENGHL", "MATH"]);
    const p = plan(facts, "home");
    const offered = [p.primary!, ...p.alternatives];
    expect(offered.map((c) => c.subjectCode)).toContain("ENGHL");
    expect(offered.map((c) => c.subjectCode)).not.toContain("ENGFAL");
    expect(plan(facts, "subject", "ENGFAL").primary).toBeNull();

    const approvedOnly = await plannerFacts(db, kid.parentId, kid.id, {
      allowDraftContent: false,
    });
    expect(plan(approvedOnly, "home").primary).toBeNull();
  }, 240_000);
});
