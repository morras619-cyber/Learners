/**
 * The shared skill step (issue #6, FD-0127) as a made-up child meets it: once on the website, with
 * its real pages and actions, and once on the phone, with its real routes, where it is not offered: the
 * app that is out now says right or wrong after every answer. Days pass by moving the child's work back in time.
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
import { POST as phoneHome } from "@/app/api/mobile/v1/home/route";
import { POST as phoneMemory } from "@/app/api/mobile/v1/practice/memory/route";
import { GET as phoneOpen } from "@/app/api/mobile/v1/practice/open/route";
import { POST as phoneExample } from "@/app/api/mobile/v1/practice/[sessionId]/example/route";
import { GET as phoneRound } from "@/app/api/mobile/v1/practice/[sessionId]/route";
import { POST as phoneStart } from "@/app/api/mobile/v1/practice/route";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { openInvitationAction, openStudyTopicAction } from "@/app/kids/home/actions";
import {
  answerAction,
  startInvitedAction,
  startMemoryAction,
  startPracticeAction,
  startTestCheckAction,
  startWithLessonAction,
} from "@/app/kids/practice/actions";
import PracticePage from "@/app/kids/practice/[sessionId]/page";
import TopicPage from "@/app/kids/topics/[topicId]/page";
import { learnerOptions } from "@/curriculum/browse";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { kindNameFor } from "@/i18n/kind-names";
import { resetConfigForTests } from "@/lib/config";
import { setClassTopic } from "@/lib/class-topics";
import { childLogin, createFamilyDevice } from "@/lib/family-device";
import { phoneNext } from "@/lib/mobile-tutor";
import { planOf, round, family } from "@/learning/planner/__fixtures__/skill-step";
import { AT_END, explainedNow } from "@/practice/explained-at-end";
import { formatNumber } from "@/practice/numbers";
import { scriptedAnswer } from "@/practice/session";
import { showMeHow } from "@/practice/show-me-how";
import * as todaysHolds from "@/practice/todays-holds";
import { finishTitle, isChallenge } from "../../../mobile/challengeWords.cjs";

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
    wait: "After the last question we look at all your answers.",
    did: (n: number) => `You did ${n} of these on your own.`,
  },
  af: {
    own: (k: string) => `Op jou eie: ${k}`,
    later: (k: string) => `Onthou jy dit? ${k}`,
    wait: "Ná die laaste vraag kyk ons saam na al jou antwoorde.",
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
    // Nothing about right or wrong, and no explanation, before the last answer.
    expect(await practicePage(alone)).toContain(SAY[language].wait);
    await quietly(kid, alone, 1);
    const shown = await practicePage(alone);
    expect(shown).toContain(SAY[language].did(4));
    await explains(shown, alone, 1);

    await wait(kid, 7);
    expect(await topicPage(topicId)).toContain(SAY[language].later(name));
    const later = roundOf(await goesTo(openInvitationAction(topicId)));
    expect(await planOf(db, later)).toMatchObject({ skillCheck: { step: "later" } });
    expect(await count(later)).toBe(3);
    // The switch goes off half-way: it stays the round it was, silent and with its own end.
    await quietly(kid, later, -1, 1);
    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    await quietly(kid, later);
    const end = await practicePage(later);
    expect(end).toContain(SAY[language].did(3));
    // Never the memory challenge's own words, and nothing is said to be learnt.
    expect(end).not.toMatch(/You remembered|onthou!|mastered|bemeester/i);
    // No second look back that day.
    expect(await goesTo(startMemoryAction("MATH"))).not.toContain("/kids/practice/");
  });
});

describe("the end list", () => {
  it("shows a typed number as the question does: 87 000, not 87000", async () => {
    const kid = await child(5, "en");
    const topicId = await hard(kid, "G5-T1-01", "round-off");
    const objective = await db.objective.findFirstOrThrow({ where: { topicId } });
    const session = await db.practiceSession.create({
      data: {
        learnerProfileId: kid.child.id,
        topicId,
        completedAt: new Date(),
        plan: { items: [], skillCheck: { kind: "round-off", step: "alone", explained: AT_END } },
      },
    });
    const question = await db.question.findFirstOrThrow({ where: { objectiveId: objective.id } });
    const shown = { prompt: "Round off", correctAnswer: "87000", workedStep: "So" };
    for (const [questionIndex, extra] of [{}, { choices: ["86000", "87000"] }].entries())
      await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: kid.child.id,
          objectiveId: objective.id,
          questionId: question.id,
          questionIndex,
          shown: { ...shown, ...extra },
          answerGiven: "86000",
          isCorrect: false,
        },
      });
    const list = await explainedNow(db, kid.child.id, session.id);
    expect(list?.map((x) => [x.given, x.correctAnswer])).toEqual([
      [formatNumber(86000), formatNumber(87000)],
      ["86000", "87000"],
    ]);
  });
});

describe("the app's own invitation while the later questions wait", () => {
  it("leaves those parts out, on the website and on the phone; the child's own start does not", async () => {
    const kid = await child(4, "en");
    const topicId = await hard(kid, "G4-T1-05", "multiply");
    await setClassTopic(db, kid.child.id, topicId, learnerOptions(kid.child, true));
    const all = async (sessionId: string) => {
      for (let i = 0; i < (await count(sessionId)); i++) {
        const answer = await scriptedAnswer(db, sessionId, i, true);
        expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
      }
    };
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await all(lesson);
    await wait(kid, 1);
    const alone = roundOf(await goesTo(openStudyTopicAction(topicId)));
    await all(alone);
    await wait(kid, 1);
    const parts = async (id: string) => (await planOf(db, id)).items.map((i) => i.objectiveId);
    const waiting = await parts(alone);
    const clean = async (id: string) => (await parts(id)).every((part) => !waiting.includes(part));
    const start = vi.spyOn(todaysHolds, "startOwnPractice");
    const heldNow = () => [...(start.mock.lastCall?.[3].heldObjectives ?? [])].sort();
    const all4 = [...new Set(waiting)].sort();

    // The home's button.
    expect(await clean(roundOf(await goesTo(openInvitationAction(topicId))))).toBe(true);
    expect(heldNow()).toEqual(all4);
    // The topic page, opened from the subject page's invitation, and opened by the child.
    const page = (query: object) =>
      renderPage(
        TopicPage({
          params: Promise.resolve({ topicId }),
          searchParams: Promise.resolve(query) as never,
        }),
      );
    expect(await page({ invited: "1" })).toContain("<form");
    await goesTo(startInvitedAction(topicId));
    expect(heldNow()).toEqual(all4);
    await goesTo(startPracticeAction(topicId));
    expect(heldNow()).toEqual([]);

    // The phone is told how to begin, and never gets an untouched round back that asks them.
    const headers = { "content-type": "application/json", authorization: `Bearer ${kid.token}` };
    const post = (body: unknown) =>
      phoneStart(
        new Request("https://example.test/api", {
          method: "POST",
          headers,
          body: JSON.stringify(body),
        }),
      );
    const next = () => phoneNext(db, { deviceId: kid.deviceId, learner: kid.child });
    expect((await next()).next).toMatchObject({ topicId, begin: "fresh" });
    const { sessionId } = await (await post({ topicId, fresh: true })).json();
    expect(await clean(sessionId)).toBe(true);
    start.mockClear();
    await post({ topicId, size: 10 });
    expect(heldNow()).toEqual([]);

    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    expect((await next()).next).not.toHaveProperty("begin");
    await goesTo(openInvitationAction(topicId));
    expect(heldNow()).toEqual([]);
    start.mockRestore();
  });
});

/** Answers on the website, and looks that the screen learns nothing between two questions. */
async function quietly(kid: Kid, sessionId: string, wrongAt = -1, to = Infinity) {
  const total = await count(sessionId);
  let i = await db.attempt.count({ where: { practiceSessionId: sessionId } });
  for (; i < Math.min(total, to); i++) {
    const answer = await scriptedAnswer(db, sessionId, i, i !== wrongAt);
    const sent = { sessionId, index: i, answer };
    expect(await answerAction(sent)).toEqual({ ok: true, kept: true });
    // Sent again after a lost reply: no more than that either.
    expect(await answerAction({ ...sent, resend: true })).toEqual({ ok: true, kept: true });
    if (i + 1 === total) return;
    const page = await practicePage(sessionId);
    expect(page).not.toContain("explained-at-end");
    const { shown } = await db.attempt.findFirstOrThrow({
      where: { practiceSessionId: sessionId, questionIndex: i, learnerProfileId: kid.child.id },
      select: { shown: true },
    });
    expect(page).not.toContain((shown as { workedStep: string }).workedStep);
  }
}
/** The end shows every question again, and how the one that was not right is done. */
async function explains(page: string, sessionId: string, wrongAt: number) {
  const plain = (x: string) => x.replace(/<[^>]*>/g, "").replaceAll("&quot;", '"');
  const list = page.slice(page.indexOf("explained-at-end"));
  expect(list.match(/data-right="true"/g)).toHaveLength((await count(sessionId)) - 1);
  expect(list.match(/data-right="false"/g)).toHaveLength(1);
  const { shown } = await db.attempt.findFirstOrThrow({
    where: { practiceSessionId: sessionId, questionIndex: wrongAt },
    select: { shown: true },
  });
  expect(plain(list)).toContain((shown as { workedStep: string }).workedStep);
}

describe("on the phone, as the app is now", () => {
  const url = "https://example.test/api/mobile/v1";
  const phone = (kid: Kid) => {
    const headers = {
      "content-type": "application/json",
      authorization: `Bearer ${kid.token}`,
    };
    const post = (body: unknown) =>
      new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
    const get = () => new Request(url, { headers });
    const ok = async (r: Promise<Response>) => {
      const res = await r;
      const body = await res.json();
      expect([200, 201], JSON.stringify(body)).toContain(res.status);
      return body;
    };
    return {
      post,
      get,
      ok,
      view: (sessionId: string) => phoneRound(get(), at({ sessionId })),
      answer: (sessionId: string, body: unknown) => phoneAnswer(post(body), at({ sessionId })),
      next: () => phoneNext(db, { deviceId: kid.deviceId, learner: kid.child }),
    };
  };
  const onWebsite = async (sessionId: string) => {
    for (let i = 0; i < (await count(sessionId)); i++) {
      const answer = await scriptedAnswer(db, sessionId, i, true);
      expect((await answerAction({ sessionId, index: i, answer })).ok).toBe(true);
    }
  };

  it.each([
    ["af", 5, "G5-T1-01", "round-off"],
    ["en", 2, "G2-T1-02", "add-subtract-within"],
  ] as const)("the step is not there (%s, Grade %i)", async (language, grade, code, key) => {
    const kid = await child(grade, language);
    const topicId = await hard(kid, code, key);
    const { post, get, ok, view, answer, next } = phone(kid);
    expect((await next()).next).toMatchObject({ topicId, begin: "lesson" });
    const lesson = (await ok(phoneStart(post({ topicId, lesson: true, size: 5 })))).sessionId;
    await ok(phoneExample(post({}), at({ sessionId: lesson })));
    for (let i = 0; i < (await count(lesson)); i++)
      await ok(answer(lesson, { index: i, answer: await scriptedAnswer(db, lesson, i, true) }));
    const name = kindNameFor((await planOf(db, lesson)).items[0].templateKey!, language)!;
    await wait(kid, 1);
    // The website offers it; the phone offers what it offered without the step.
    expect(await topicPage(topicId)).toContain(SAY[language].own(name));
    const now = await next();
    expect(now.board?.mission).not.toBe(SAY[language].own(name));
    vi.stubEnv("SKILL_STEP", "false");
    resetConfigForTests();
    expect(await next()).toEqual(now);
    vi.stubEnv("SKILL_STEP", "true");
    resetConfigForTests();
    const tap = await ok(phoneHome(post({ topicId })));
    expect(JSON.stringify(tap)).not.toContain("fresh");

    // An untouched check is never given back as another round, and no other round as a check.
    const check = roundOf(await goesTo(openStudyTopicAction(topicId)));
    for (const body of [
      { topicId, size: 5 },
      { topicId, fresh: true },
    ]) {
      const { sessionId } = await ok(phoneStart(post(body)));
      expect(sessionId).not.toBe(check);
      expect(await planOf(db, sessionId)).not.toHaveProperty("skillCheck");
    }
    expect(roundOf(await goesTo(openStudyTopicAction(topicId)))).toBe(check);
    await db.practiceSession.delete({ where: { id: check } });
    const anew = roundOf(await goesTo(openStudyTopicAction(topicId)));
    expect(await planOf(db, anew)).toHaveProperty("skillCheck");

    // To the phone it is not there, and no answer can be given or read.
    expect((await view(anew)).status).toBe(404);
    const right = { index: 0, answer: await scriptedAnswer(db, anew, 0, true) };
    expect((await answer(anew, right)).status).toBe(404);
    expect(await db.attempt.count({ where: { practiceSessionId: anew } })).toBe(0);
    const { open } = await ok(phoneOpen(get()));
    expect(open.map((o: { sessionId: string }) => o.sessionId)).not.toContain(anew);
  });

  it("a later check done on the website never ends with 'You remembered' on the phone", async () => {
    const kid = await child(5, "en");
    const topicId = await hard(kid, "G5-T1-01", "round-off");
    const { post, ok, view } = phone(kid);
    const lesson = roundOf(await goesTo(startWithLessonAction(topicId)));
    await showMeHow(db, kid.child.id, lesson, { drafts: true });
    await onWebsite(lesson);
    await wait(kid, 1);
    await onWebsite(roundOf(await goesTo(openStudyTopicAction(topicId))));
    await wait(kid, 7);
    const later = roundOf(await goesTo(openInvitationAction(topicId)));
    expect(await planOf(db, later)).toMatchObject({ skillCheck: { step: "later" } });
    // It is stored as a look back, but the phone's memory challenge never goes on with it.
    const memory = await phoneMemory(post({ subjectCode: "MATH" }));
    expect((await memory.json()).sessionId).not.toBe(later);
    await onWebsite(later);
    const seen = await ok(view(later));
    expect(seen.activity).toBe("round");
    expect(finishTitle(seen, 0)).toBeNull();
    expect(finishTitle({ ...seen, activity: "memory" }, 0)).toMatch(/You remembered 3/);
    expect(isChallenge(seen)).toBe(false);
    expect(seen.end.lines).toContain(SAY.en.did(3));
  });
});
