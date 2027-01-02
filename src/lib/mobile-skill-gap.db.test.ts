/**
 * D1, D2 and D3 skill-gap journeys on the phone (P2-b), end to end through the real mobile route
 * handlers with made-up children only. The same journey as the website (the server decides
 * everything): lesson A first with its own pictures (sticks in groups of five, decimal bars and
 * hundred grids, rows of dots), lesson B "another way" when the engine asks, typed answers, and
 * the end with the day to come back. No question or lesson ever reaches the phone with its
 * answer, the marking or any future teaching before the child answers; the fraction explorer is
 * offered only for fractions lessons; another family can never read or move a sitting. The
 * check-up reason question (decision 271) through the phone too. Only the needed switches:
 * TEACHING_ENGINE, draft content and RETEACH_V44 (draft content stays refused in production).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});

import { POST as checkupStart } from "@/app/api/mobile/v1/checkups/route";
import { GET as checkupView } from "@/app/api/mobile/v1/checkups/[sessionId]/route";
import { POST as checkupAnswer } from "@/app/api/mobile/v1/checkups/[sessionId]/answer/route";
import { POST as checkupReason } from "@/app/api/mobile/v1/checkups/[sessionId]/reason/route";
import { GET as lessonRoute } from "@/app/api/mobile/v1/lessons/[skillId]/route";
import { POST as journeyStart } from "@/app/api/mobile/v1/journeys/route";
import { GET as journeyView } from "@/app/api/mobile/v1/journeys/[sessionId]/route";
import { POST as journeyAnswer } from "@/app/api/mobile/v1/journeys/[sessionId]/answer/route";
import { POST as journeyHelp } from "@/app/api/mobile/v1/journeys/[sessionId]/help/route";
import { POST as journeyLesson } from "@/app/api/mobile/v1/journeys/[sessionId]/lesson-done/route";
import { scriptedDxAnswer } from "@/diagnosis/checkup";
import { checkupReasonChoices } from "@/learning/checkup-reasons";
import type { DxQuestion } from "@/diagnosis/generators";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { createChild } from "@/lib/learners";

const db = testDb();
state.db = db;
const DAY = 86_400_000;
let made = 0;

const SWITCHES = ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "RETEACH_V44", "APP_ENV"] as const;
function set(on: Partial<Record<(typeof SWITCHES)[number], string>>) {
  for (const k of SWITCHES) delete process.env[k];
  Object.assign(process.env, on);
  resetConfigForTests();
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() =>
  set({ TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "true" }),
);
afterEach(() => set({}));
afterAll(() => db.$disconnect());

async function phoneChild(gradeNumber: number, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `mobile-gap-${++made}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: "Tumi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: language,
    pin: "1234",
    consent: true,
  });
  const { token: device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, device, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  return { childId: child.id, token: login.sessionToken };
}

/** Made-up check-up answers with no mix-up: 1 of 6 right over 3 earlier days ("needs help"). */
async function gapCheckup(learnerId: string, code: string) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code } });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id, use: "practice" },
    orderBy: [{ category: "asc" }, { generatorKey: "asc" }],
  });
  const now = Date.now();
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      startedAt: new Date(now - 4 * DAY),
      completedAt: new Date(now - DAY),
    },
  });
  for (let k = 0; k < 6; k++) {
    const it = items[k % items.length];
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: it.objectiveId,
        questionIndex: k,
        shown: {},
        answerGiven: "4",
        isCorrect: k === 0,
        diagnosticItemId: it.id,
        skillId: skill.id,
        category: it.category,
        misconceptionCode: null,
        answeredAt: new Date(now - ((k % 3) + 1) * DAY),
      },
    });
  }
  return skill;
}

const URL_ = "https://example.test/api/mobile/v1/x";
const get = (token: string, url = URL_) =>
  new Request(url, { headers: { authorization: `Bearer ${token}` } });
const post = (token: string, body: unknown) =>
  new Request(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
const sp = (sessionId: string) => ({ params: Promise.resolve({ sessionId }) });
const kp = (skillId: string) => ({ params: Promise.resolve({ skillId }) });

function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      out.add(k);
      keys(x, out);
    }
  return out;
}
/** Keys that would give an answer, the marking, the plan or future teaching away. */
const SECRET_KEYS = [
  "answer",
  "correctAnswer",
  "workedStep",
  "wrong",
  "plan",
  "items",
  "findings",
  "evidence",
  "frames",
  "route",
  "correct",
  "generatorKey",
  "misconceptionCode",
];
/** A sitting before the child answers: a worked example may show its own answer (teaching). */
const noSecrets = (v: Record<string, unknown>) => {
  const found = keys({ ...v, example: null });
  for (const k of SECRET_KEYS) expect(found.has(k), k).toBe(false);
};

async function planQuestion(sessionId: string, index: number): Promise<DxQuestion> {
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
  return (s.plan as unknown as { items: { q: DxQuestion }[] }).items[index].q;
}

const JOURNEYS = [
  { d: "D1", code: "PV2-TENS", grade: 2, language: "en", a: ["bundles"], b: ["numberLine"] },
  {
    d: "D2",
    code: "DEC6-COMPARE",
    grade: 6,
    language: "af",
    a: ["grid", "bars"],
    b: ["placeValue"],
  },
  { d: "D3", code: "OPS7-ORDER", grade: 7, language: "en", a: ["dots"], b: ["table"] },
] as const;

describe("D1, D2 and D3 skill-gap journeys on the phone", () => {
  for (const j of JOURNEYS) {
    it(`${j.d} ${j.code}: lesson A, typed answers, the end; no answer key before answering`, async () => {
      const kid = await phoneChild(j.grade, j.language);
      const skill = await gapCheckup(kid.childId, j.code);
      const start = await journeyStart(post(kid.token, { skillId: skill.id }));
      expect(start.status).toBe(200);
      const { sessionId } = await start.json();
      const journey = await db.skillJourney.findFirstOrThrow({
        where: { learnerProfileId: kid.childId, skillId: skill.id },
      });
      expect(journey).toMatchObject({ basis: "skill_gap", rulesVersion: "v4.4", mixUp: null });

      let v = await (await journeyView(get(kid.token), sp(sessionId))).json();
      // Lesson A first, in the child's language, with its own pictures; no teaching scene.
      expect(v).toMatchObject({
        lessonExplanation: 1,
        current: null,
        scene: null,
        showsDraft: true,
      });
      expect(v.lesson).toMatchObject({ explanation: 1, english: false, explore: false });
      const kindsA = new Set(
        v.lesson.steps.map((s: { visual: { kind: string } | null }) => s.visual?.kind),
      );
      for (const k of j.a) expect(kindsA.has(k), k).toBe(true);
      for (const s of v.lesson.steps) if (s.visual) expect(s.visualText).toBeTruthy();
      if (j.language === "af")
        expect(JSON.stringify(v.lesson)).toMatch(/desimale|honderdstes|tiendes/i);
      noSecrets(v);
      // Its lessons come from the journey alone; no answers before the lesson is read.
      expect((await lessonRoute(get(kid.token), kp(skill.id))).status).toBe(409);
      const tooSoon = await journeyAnswer(
        post(kid.token, { index: 0, answer: "1" }),
        sp(sessionId),
      );
      expect(tooSoon.status).toBe(409);
      // Another family can never read or move it.
      const other = await phoneChild(j.grade);
      expect((await journeyView(get(other.token), sp(sessionId))).status).toBe(404);
      expect(
        (await journeyLesson(post(other.token, { explanation: 1 }), sp(sessionId))).status,
      ).toBe(404);
      expect(
        (await journeyAnswer(post(other.token, { index: 0, answer: "1" }), sp(sessionId))).status,
      ).toBe(404);

      expect((await journeyLesson(post(kid.token, { explanation: 1 }), sp(sessionId))).status).toBe(
        200,
      );
      // The child works through the sitting, typing answers (a wrong one first, to see help).
      let typed = 0;
      let wrongOnce = false;
      for (let guard = 0; guard < 60; guard++) {
        v = await (await journeyView(get(kid.token), sp(sessionId))).json();
        noSecrets(v);
        if (v.completed) break;
        if (v.lesson) {
          expect(
            (
              await journeyLesson(
                post(kid.token, { explanation: v.lessonExplanation }),
                sp(sessionId),
              )
            ).status,
          ).toBe(200);
          continue;
        }
        const q = await planQuestion(sessionId, v.index);
        if (v.help) {
          const twin = v.help.step === "twin";
          const r = await journeyHelp(
            post(kid.token, {
              index: v.index,
              step: v.help.step,
              gaveUp: twin ? true : undefined,
              answer: twin ? undefined : q.answer,
            }),
            sp(sessionId),
          );
          expect(r.status).toBe(200);
          continue;
        }
        expect(v.current).toBeTruthy();
        expect(["numeric", "multiple_choice", "fraction"]).toContain(v.current.type);
        if (v.current.type === "numeric") typed++;
        const answer: string =
          !wrongOnce && q.type === "numeric" ? String(Number(q.answer) + 1) : q.answer;
        wrongOnce ||= answer !== q.answer;
        const r = await journeyAnswer(post(kid.token, { index: v.index, answer }), sp(sessionId));
        expect(r.status).toBe(200);
        const body = await r.json();
        // Right or wrong comes only after the answer, never before.
        expect(body).toMatchObject({ version: 1, replayed: false });
      }
      expect(v.completed).toBe(true);
      expect(typed).toBeGreaterThan(0);
      expect(v.answered).toBeGreaterThan(0);
      // The end: the day to come back (the phone words it as the website does), never "mastered".
      expect(v.end).toMatchObject({ finished: null });
      expect(v.end.nextOn).toBeTruthy();
      expect(["alone", "another-way", "not-yet", null]).toContain(v.end.howItWent ?? null);
      expect(JSON.stringify(v)).not.toMatch(/master/i);
    });
  }

  it("the fractions lessons keep the hands-on explorer; journeys are off without the switch", async () => {
    const kid = await phoneChild(6);
    const fr = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-EQUIV" },
      orderBy: { createdAt: "desc" },
    });
    const l = await lessonRoute(get(kid.token), kp(fr.id));
    expect(l.status).toBe(200);
    expect(await l.json()).toMatchObject({ explore: true });
    set({ ALLOW_DRAFT_CONTENT: "true", RETEACH_V44: "false" });
    const d3 = await phoneChild(7);
    const skill = await gapCheckup(d3.childId, "OPS7-ORDER");
    expect((await journeyStart(post(d3.token, { skillId: skill.id }))).status).toBe(404);
  });
});

describe("check-up reason question through the phone (decision 271)", () => {
  it("only for a question the check-up asked about, once, a choice offered; never another family", async () => {
    const kid = await phoneChild(6);
    const fr = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      orderBy: { createdAt: "desc" },
    });
    // A check-up whose plan holds a question flagged for the reason question as its skill's last
    // (the engine's own choice is random: other check-ups are removed and started again).
    let sessionId = "";
    for (let tries = 0; tries < 60 && !sessionId; tries++) {
      const start = await checkupStart(post(kid.token, { topicId: fr.topicId }));
      expect(start.status).toBe(201);
      const id = (await start.json()).sessionId as string;
      const items = (await db.practiceSession.findUniqueOrThrow({ where: { id } })).plan as {
        items: (Parameters<typeof checkupReasonChoices>[0] & {
          skillId: string;
          followUp?: boolean;
          laterRecheck?: boolean;
        })[];
      };
      const i = items.items.findIndex(
        (x) => !x.followUp && !x.laterRecheck && checkupReasonChoices(x) !== null,
      );
      const last =
        i >= 0 && !items.items.slice(i + 1).some((x) => x.skillId === items.items[i].skillId);
      if (last) sessionId = id;
      else await db.practiceSession.delete({ where: { id } });
    }
    expect(sessionId).not.toBe("");
    let asked: { index: number; code: string } | null = null;
    for (let guard = 0; guard < 60 && !asked; guard++) {
      const v = await (await checkupView(get(kid.token), sp(sessionId))).json();
      if (!v.current) break;
      const raw = await scriptedDxAnswer(db, sessionId, v.index, "wrong");
      const r = await checkupAnswer(
        post(kid.token, { index: v.index, answer: raw }),
        sp(sessionId),
      );
      expect(r.status).toBe(200);
      const body = await r.json();
      // A check-up never says right or wrong; the reason question carries no mark either.
      expect(body.feedback).toBeNull();
      expect("reasonAsk" in body).toBe(true);
      if (body.reasonAsk) {
        expect(keys(body.reasonAsk).has("correct")).toBe(false);
        asked = { index: v.index, code: body.reasonAsk.choices[0].code };
      } else {
        const no = await checkupReason(
          post(kid.token, { index: v.index, code: null }),
          sp(sessionId),
        );
        expect(no.status).toBe(409);
        expect(await no.json()).toEqual({ error: "not_asked" });
      }
    }
    // Free text and unknown codes are refused before anything is read.
    expect(
      (await checkupReason(post(kid.token, { index: 0, code: "I just knew" }), sp(sessionId)))
        .status,
    ).toBe(400);
    expect(
      (await checkupReason(post(kid.token, { index: 0, code: "guessed", extra: 1 }), sp(sessionId)))
        .status,
    ).toBe(400);
    const other = await phoneChild(6);
    expect(
      (await checkupReason(post(other.token, { index: 0, code: null }), sp(sessionId))).status,
    ).toBe(404);
    expect(asked).not.toBeNull();
    if (asked) {
      const ok = await checkupReason(post(kid.token, asked), sp(sessionId));
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({ version: 1, saved: true });
      const again = await checkupReason(post(kid.token, asked), sp(sessionId));
      expect(again.status).toBe(409);
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
      expect(JSON.stringify(s.plan)).toContain(asked.code);
    }
  });
});
