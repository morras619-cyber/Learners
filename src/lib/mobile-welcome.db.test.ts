/**
 * The child's welcome (founder, 18 December 2026): who gets it, what the child may pick, where the
 * first questions go, which game follows, and that what the child SAYS is never evidence.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  allowDraft: true,
  production: false,
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      isProduction: state.production,
      allowDraftContent: state.allowDraft,
    }),
  };
});

import { GET as welcomeRoute, POST as picksRoute } from "@/app/api/mobile/v1/welcome/route";
import { GET as firstRoute } from "@/app/api/mobile/v1/welcome/first/route";
import { GET as gameRoute } from "@/app/api/mobile/v1/welcome/game/route";
import { POST as doneRoute } from "@/app/api/mobile/v1/welcome/done/route";
import { POST as checkupStart } from "@/app/api/mobile/v1/checkups/route";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { topicDiagnosis } from "@/diagnosis/report";
import { checkupTopicsToLookAt, lookFirst, welcomeFirst } from "@/learning/welcome";
import { setClassTopic } from "@/lib/class-topics";
import { tutorNextStep } from "@/learning/tutor";
import { giveAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";

const db = testDb();
state.db = db;
let made = 0;
const URL_ = "http://localhost/api/mobile/v1/welcome";
const get = (token: string) => new Request(URL_, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body?: unknown) =>
  new Request(URL_, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  state.allowDraft = true;
  state.production = false;
});
afterAll(() => db.$disconnect());

async function phoneChild(gradeNumber = 6) {
  const parent = await db.user.create({
    data: { email: `welcome-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Lerato",
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return { token: login.sessionToken, learner };
}

/** The Grade 6 fractions check-up topic and its subject. */
async function fractionsTopic() {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: "FR6-ADDSUB" },
    orderBy: { createdAt: "desc" },
    select: { topicId: true, topic: { select: { subject: { select: { code: true } } } } },
  });
  return { topicId: skill.topicId, code: skill.topic.subject.code };
}

async function welcome(token: string) {
  const res = await welcomeRoute(get(token));
  expect(res.status).toBe(200);
  return res.json() as Promise<{ needed: boolean; subjects: { code: string; name: string }[] }>;
}

describe("the child's welcome", () => {
  it("is for a new child in Grade 4 and up, once", async () => {
    const kid = await phoneChild();
    const w = await welcome(kid.token);
    expect(w.needed).toBe(true);
    expect(w.subjects.length).toBeGreaterThan(2);
    // Grades 1-3 wait for read-aloud.
    expect((await welcome((await phoneChild(3)).token)).needed).toBe(false);
    // Finished: never again (sending it twice is fine).
    expect((await doneRoute(post(kid.token))).status).toBe(200);
    expect((await doneRoute(post(kid.token))).status).toBe(200);
    expect((await welcome(kid.token)).needed).toBe(false);
  });

  it("carries on for a new child cut short, but is not for a child who practised long ago", async () => {
    const kid = await phoneChild();
    const { topicId } = await fractionsTopic();
    await picksRoute(post(kid.token, { avatarKey: "owl", enjoys: [], hard: [] }));
    expect((await checkupStart(post(kid.token, { topicId }))).status).toBe(201);
    // Closed the app after the first questions: the welcome carries on, with the buddy kept.
    const again = await (await welcomeRoute(get(kid.token))).json();
    expect(again).toMatchObject({ needed: true, said: { avatarKey: "owl", hard: [] } });
    // A child added weeks ago who has practised: no welcome.
    await db.learnerProfile.update({
      where: { id: kid.learner.id },
      data: { createdAt: new Date(Date.now() - 8 * 86_400_000) },
    });
    expect((await welcome(kid.token)).needed).toBe(false);
  });

  it("saves the buddy and the child's own picks, and refuses anything else", async () => {
    const kid = await phoneChild();
    const codes = (await welcome(kid.token)).subjects.map((s) => s.code);
    const ok = { avatarKey: "owl", enjoys: [codes[1]], hard: [codes[0]] };
    expect((await picksRoute(post(kid.token, ok))).status).toBe(200);
    expect(
      await db.learnerProfile.findUniqueOrThrow({
        where: { id: kid.learner.id },
        select: { avatarKey: true, saysEnjoys: true, saysHard: true },
      }),
    ).toEqual({ avatarKey: "owl", saysEnjoys: [codes[1]], saysHard: [codes[0]] });

    for (const bad of [
      { ...ok, hard: codes.slice(0, 4) }, // "everything is hard" is not a pick
      { ...ok, hard: [codes[0], codes[0]] },
      { ...ok, hard: ["NOPE"] }, // not this child's subject
      { ...ok, hard: ["maths; drop"] },
      { ...ok, avatarKey: "dragon" },
      { ...ok, note: "free text" }, // no free text, ever
      {},
    ])
      expect((await picksRoute(post(kid.token, bad))).status).toBe(400);
  });

  it("looks first where the child says it feels hard; the answers decide the rest", async () => {
    expect(
      lookFirst(
        [
          { subjectCode: "MATH", n: 1 },
          { subjectCode: "ENG", n: 2 },
          { subjectCode: "NST", n: 3 },
          { subjectCode: "ENG", n: 4 },
        ],
        ["NST", "ENG"],
      ).map((x) => x.n),
    ).toEqual([3, 2, 4, 1]);

    const kid = await phoneChild();
    const fr = await fractionsTopic();
    const other = (await welcome(kid.token)).subjects.find((s) => s.code !== fr.code)!;
    const opts = { allowDraftContent: true };
    // Without a class topic, the first Grade 6 maths check-up in the year's order comes first.
    await picksRoute(post(kid.token, { avatarKey: "lion", enjoys: [], hard: [fr.code] }));
    const [firstMaths] = await checkupTopicsToLookAt(db, kid.learner, true, [fr.code]);
    expect(await welcomeFirst(db, kid.learner, opts)).toEqual({ kind: "checkup", ...firstMaths });
    // The child's class is on fractions ("What I'm doing in class now"): that check-up leads.
    expect(
      await setClassTopic(db, kid.learner.id, fr.topicId, {
        gradeNumber: 6,
        allowDraftContent: true,
      }),
    ).toBe(true);
    // Says maths feels hard: the fractions check-up (it can find a mix-up).
    await picksRoute(post(kid.token, { avatarKey: "lion", enjoys: [], hard: [fr.code] }));
    expect(await welcomeFirst(db, kid.learner, opts)).toEqual({
      kind: "checkup",
      topicId: fr.topicId,
      subjectCode: fr.code,
    });
    // Says another subject feels hard: questions in that subject, as far as it has any.
    await picksRoute(post(kid.token, { avatarKey: "lion", enjoys: [], hard: [other.code] }));
    const first = await welcomeFirst(db, kid.learner, opts);
    expect(first?.subjectCode === other.code || first?.kind === "checkup").toBe(true);
    // Says nothing feels hard: the first check-up.
    await picksRoute(post(kid.token, { avatarKey: "lion", enjoys: [], hard: [] }));
    const res = await firstRoute(get(kid.token));
    expect((await res.json()).first).toMatchObject({ kind: "checkup", topicId: fr.topicId });
  });

  it("what the child says is never evidence: nothing is recorded or claimed from a pick", async () => {
    const kid = await phoneChild();
    const fr = await fractionsTopic();
    const opts = { allowDraftContent: true };
    const before = await topicDiagnosis(db, kid.learner, fr.topicId, opts);
    await picksRoute(post(kid.token, { avatarKey: "lion", enjoys: [], hard: [fr.code] }));
    expect(await db.attempt.count({ where: { learnerProfileId: kid.learner.id } })).toBe(0);
    expect(await db.mastery.count({ where: { learnerProfileId: kid.learner.id } })).toBe(0);
    expect(await topicDiagnosis(db, kid.learner, fr.topicId, opts)).toEqual(before);
    expect(await tutorNextStep(db, kid.learner, opts)).toMatchObject({
      kind: "checkup",
      why: "discover",
    });
  });

  it("the game goes to today's topic with the most wrong answers", async () => {
    const kid = await phoneChild();
    expect((await (await gameRoute(get(kid.token))).json()).game).toBeNull();
    const fr = await fractionsTopic();
    const objective = await db.objective.findFirstOrThrow({ where: { topicId: fr.topicId } });
    const session = await db.practiceSession.create({
      data: { learnerProfileId: kid.learner.id, topicId: fr.topicId, kind: "checkup" },
    });
    for (const k of [0, 1, 2])
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: kid.learner.id,
          objectiveId: objective.id,
          questionIndex: k,
          shown: {},
          answerGiven: "1",
          isCorrect: k === 0,
        },
      });
    expect((await (await gameRoute(get(kid.token))).json()).game).toEqual({
      topicId: fr.topicId,
      subjectCode: "MATH",
    });
  });

  it("needs a signed-in child, and works in production too (one application)", async () => {
    expect((await welcomeRoute(new Request(URL_))).status).toBe(401);
    expect((await picksRoute(new Request(URL_, { method: "POST" }))).status).toBe(401);
    const kid = await phoneChild();
    state.production = true;
    const w = await welcomeRoute(get(kid.token));
    expect(w.status).toBe(200);
    const body = await w.json();
    expect(body.needed).toBe(true);
    expect(Array.isArray(body.subjects)).toBe(true);
    const first = await firstRoute(get(kid.token));
    expect(first.status).toBe(200);
    expect(await first.json()).toHaveProperty("first");
    const game = await gameRoute(get(kid.token));
    expect(game.status).toBe(200);
    expect((await game.json()).game).toBeNull();
    expect((await doneRoute(post(kid.token))).status).toBe(200);
    expect((await welcome(kid.token)).needed).toBe(false);
    expect((await welcomeRoute(get("x".repeat(43)))).status).toBe(401);
  });
});
