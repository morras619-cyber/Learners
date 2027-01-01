/**
 * The shared skill step (issue #6, FD-0127) as a made-up child meets it: once on the website, with
 * its real pages and actions, and once on the phone, with its real routes and no other request than
 * the app that is out now already sends. Days pass by moving the child's work back in time.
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

import { POST as phoneAnswer } from "@/app/api/mobile/v1/practice/[sessionId]/answer/route";
import { POST as phoneExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as phoneRound } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as phoneStart } from "@/app/api/mobile/v1/practice/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { openInvitationAction, openStudyTopicAction } from "@/app/kids/home/actions";
import {
  answerAction,
  startMemoryAction,
  startTestCheckAction,
  startWithLessonAction,
} from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { kindNameFor } from "@/i18n/kind-names";
import { resetConfigForTests } from "@/lib/config";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { phoneNext } from "@/lib/mobile-tutor";
import { planOf, round, family } from "@/learning/planner/__fixtures__/skill-step";
import { scriptedAnswer } from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";

const db = testDb();
state.db = db;
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(() => {
  for (const k of ["INTELLIGENT_HOME", "TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "SKILL_STEP"])
    vi.stubEnv(k, "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

async function child(grade: number, language: "en" | "af") {
  const f = await family(db, grade, language);
  const { device, token } = await createFamilyDevice(db, f.parentId);
  const login = await childLogin(db, token, f.child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  state.learner = f.child;
  state.deviceId = device.id;
  return { ...f, deviceId: device.id, token: login.sessionToken };
}
type Kid = Awaited<ReturnType<typeof child>>;

/** So many days pass: everything this child did moves back. */
async function wait(kid: Kid, days: number) {
  const id = kid.child.id;
  await db.$executeRaw`
    UPDATE app.practice_sessions SET "startedAt" = "startedAt" - make_interval(days => ${days}::int),
      "completedAt" = "completedAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
  await db.$executeRaw`
    UPDATE app.attempts SET "answeredAt" = "answeredAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
  await db.$executeRaw`
    UPDATE app.mastery
    SET "lastPractisedAt" = "lastPractisedAt" - make_interval(days => ${days}::int)
    WHERE "learnerProfileId" = ${id}::uuid`;
}

/** The topic, and the part where everything goes wrong at first. */
async function hard(kid: Kid, code: string, templateKey: string) {
  const q = await db.question.findFirstOrThrow({
    where: { templateKey, objective: { topic: { code } } },
    orderBy: [{ objective: { sortOrder: "asc" } }, { id: "asc" }],
    select: { objective: { select: { id: true, topicId: true } } },
  });
  const { id: part, topicId } = q.objective;
  await round(db, kid, topicId, [part], () => false, new Date());
  await wait(kid, 1);
  return topicId;
}

const goesTo = async (action: Promise<unknown>) => {
  const e = await action.then(
    () => null,
    (x: { digest?: string }) => x,
  );
  return e?.digest?.split(";")[2] ?? "";
};
const at = <T>(params: T) => ({ params: Promise.resolve(params) }) as never;
const read = async (html: Promise<string>) => (await html).replaceAll("&#x27;", "'");
const practicePage = (sessionId: string) =>
  read(
    renderPage(
      PracticePage({ params: Promise.resolve({ sessionId }), searchParams: Promise.resolve({}) }),
    ),
  );
const topicPage = (topicId: string) =>
  read(
    renderPage(
      TopicPage({ params: Promise.resolve({ topicId }), searchParams: Promise.resolve({}) }),
    ),
  );
const roundOf = (to: string) => to.replace("/kids/practice/", "");
const count = async (id: string) => (await planOf(db, id)).items.length;

const SAY = {
  en: {
    own: (k: string) => `On your own: ${k}`,
    later: (k: string) => `Remember this? ${k}`,
    did: (n: number) => `You did ${n} of these on your own.`,
  },
  af: {
    own: (k: string) => `Op jou eie: ${k}`,
    later: (k: string) => `Onthou jy dit? ${k}`,
    did: (n: number) => `Jy het ${n} hiervan op jou eie gedoen.`,
  },
};

describe("on the website", () => {
  it.each([
    ["en", 5, "G5-T1-01", "round-off"],
    ["af", 2, "G2-T1-02", "add-subtract-within"],
  ] as const)("the whole way (%s, Grade %i)", async (language, grade, code, templateKey) => {
    const kid = await child(grade, language);
    const topicId = await hard(kid, code, templateKey);
    const play = async (sessionId: string, wrongAt = -1) => {
      for (let i = 0; i < (await count(sessionId)); i++) {
        const answer = await scriptedAnswer(db, sessionId, i, i !== wrongAt);
        expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
      }
    };
    // The lesson, from the topic's own page.
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await play(lesson);
    const { items } = await planOf(db, lesson);
    const name = kindNameFor(items[0].templateKey!, language)!;
    expect(await topicPage(topicId)).not.toContain(SAY[language].own(name));

    await wait(kid, 1);
    expect(await topicPage(topicId)).toContain(SAY[language].own(name));
    const alone = roundOf(await goesTo(openStudyTopicAction(topicId)));
    expect(await planOf(db, alone)).toMatchObject({ noHints: true, skillCheck: { step: "alone" } });
    // The home's invitation, tapped again: the same round.
    expect(roundOf(await goesTo(startTestCheckAction(topicId)))).toBe(alone);
    await play(alone, 1);
    expect(await practicePage(alone)).toContain(SAY[language].did(4));

    await wait(kid, 7);
    expect(await topicPage(topicId)).toContain(SAY[language].later(name));
    const later = roundOf(await goesTo(openInvitationAction(topicId)));
    expect(await planOf(db, later)).toMatchObject({ skillCheck: { step: "later" } });
    expect(await count(later)).toBe(3);
    await play(later);
    const end = await practicePage(later);
    expect(end).toContain(SAY[language].did(3));
    // Never the memory challenge's own words, and nothing is said to be learnt.
    expect(end).not.toMatch(/You remembered|onthou!|mastered|bemeester/i);
    // No second look back that day.
    expect(await goesTo(startMemoryAction("MATH"))).not.toContain("/kids/practice/");
  });
});

describe("on the phone, with the requests it already has", () => {
  it.each([
    ["af", 5, "G5-T1-01", "round-off"],
    ["en", 2, "G2-T1-02", "add-subtract-within"],
  ] as const)("the whole way (%s, Grade %i)", async (language, grade, code, templateKey) => {
    const kid = await child(grade, language);
    const topicId = await hard(kid, code, templateKey);
    const url = "https://example.test/api/mobile/v1";
    const headers = {
      "content-type": "application/json",
      authorization: `Bearer ${kid.token}`,
    };
    const post = (body: unknown) =>
      new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
    const ok = async (r: Promise<Response>) => {
      const res = await r;
      const body = await res.json();
      expect([200, 201], JSON.stringify(body)).toContain(res.status);
      return body;
    };
    const view = (sessionId: string) =>
      ok(phoneRound(new Request(url, { headers }), at({ sessionId })));
    const play = async (sessionId: string, wrongAt = -1) => {
      for (let i = 0; i < (await count(sessionId)); i++) {
        const answer = await scriptedAnswer(db, sessionId, i, i !== wrongAt);
        await ok(phoneAnswer(post({ index: i, answer }), at({ sessionId })));
      }
    };
    const next = () => phoneNext(db, { deviceId: kid.deviceId, learner: kid.child });

    expect((await next()).next).toMatchObject({ topicId, begin: "lesson" });
    const lesson = (await ok(phoneStart(post({ topicId, lesson: true, size: 5 })))).sessionId;
    await ok(phoneExample(post({}), at({ sessionId: lesson })));
    await play(lesson);
    const name = kindNameFor((await planOf(db, lesson)).items[0].templateKey!, language)!;

    await wait(kid, 1);
    const own = await next();
    expect(own.next).toEqual({ kind: "topic", topicId, subjectCode: "MATH", begin: "fresh" });
    expect(own.board?.mission).toBe(SAY[language].own(name));
    const started = await ok(phoneStart(post({ topicId, fresh: true })));
    expect(Object.keys(started).sort()).toEqual(["resumed", "sessionId", "version"]);
    // A lost reply: the same round again.
    expect((await ok(phoneStart(post({ topicId, fresh: true })))).sessionId).toBe(
      started.sessionId,
    );
    const shown = await view(started.sessionId);
    expect(shown).toMatchObject({ noHints: true, activity: "round", total: 5 });
    expect((await phoneExample(post({}), at({ sessionId: started.sessionId }))).status).not.toBe(
      200,
    );
    await play(started.sessionId, 1);
    expect((await view(started.sessionId)).end.lines).toContain(SAY[language].did(4));

    await wait(kid, 7);
    expect((await next()).next).toMatchObject({ topicId, begin: "fresh" });
    const { sessionId } = await ok(phoneStart(post({ topicId, fresh: true })));
    expect((await ok(phoneStart(post({ topicId, fresh: true })))).sessionId).toBe(sessionId);
    expect(await view(sessionId)).toMatchObject({ noHints: true, activity: "memory", total: 3 });
    await play(sessionId);
    expect((await view(sessionId)).end.lines).toContain(SAY[language].did(3));
  });
});
